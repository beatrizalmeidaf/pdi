"""Medidas extras para os testes do ICIP, nas mesmas imagens e condições de uma rodada. Não roda classificador.

    python scripts/icip_medidas_extras.py --config configs/icip_local_cifar10.yaml --jobs 4
    python scripts/icip_medidas_extras.py --config configs/pub_imagenet.yaml --n-images 10000 --jobs 48 --iqa-images 2000

Reaplica cada técnica às imagens e grava results/<run>/<kind>/<ds>/icip_extras.parquet com image_id, cond_id e:

1. Coerência espectral decomposta em fase e amplitude, para vários esquemas de bandas.
   Em cada banda B, com F_x e F_y as transformadas (luminância, janela de Hann, como em spectral.py):
       rho     = Re<F_x, F_y>_B / sqrt(E_B(x) E_B(y))                 (a coerência do artigo)
       rho_amp = sum_B |F_x||F_y| / sqrt(E_B(x) E_B(y))               (forma da amplitude; 1 sse |F_y| ∝ |F_x|)
       rho_phi = Re<F_x, F_y>_B / sum_B |F_x||F_y|                    (fase; média de cos Δφ ponderada por |F_x||F_y|)
   e vale exatamente rho = rho_phi · rho_amp. Colunas: rho_<esquema>_<banda>, rhoamp_..., rhophi_...
   Esquemas (fronteiras em ciclos/pixel; a última banda vai até o canto, 0,707):
       b3 = 0,10 / 0,25 (o do artigo)   b3lo = 0,05 / 0,20   b3hi = 0,15 / 0,35
       b2 = 0,15                        b4 = 0,05 / 0,15 / 0,30   b6 = 0,03 / 0,06 / 0,10 / 0,18 / 0,30

2. Métricas de qualidade de referência completa (piq), nas primeiras --iqa-images imagens (NaN nas demais):
       ms_ssim  MS-SSIM em RGB; abaixo de 161 px usa só as escalas que cabem (32 px: 2 escalas, pesos renormalizados)
       vif      VIF no domínio do pixel (vif_p); exige >= 41 px (NaN no CIFAR-10)
       dists    DISTS (distância entre features da VGG-16 com textura e estrutura)

--device cuda: MS-SSIM, VIF e DISTS na GPU (as fatias dividem a mesma GPU); o resto é sempre CPU.
--saida: nome do arquivo (padrão icip_extras.parquet), para um teste não sobrescrever a rodada completa.
--n-images: subconjunto sorteado pela semente da config (no ImageNet, use 10000, o mesmo das outras análises).
"""
from __future__ import annotations

import argparse
import os
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

SCHEMES = {
    "b3": [0.10, 0.25],
    "b3lo": [0.05, 0.20],
    "b3hi": [0.15, 0.35],
    "b2": [0.15],
    "b4": [0.05, 0.15, 0.30],
    "b6": [0.03, 0.06, 0.10, 0.18, 0.30],
}
MSSSIM_W = [0.0448, 0.2856, 0.3001, 0.2363, 0.1333]  # pesos padrão (Wang et al., 2003)
EPS = 1e-12


def band_masks(r: np.ndarray) -> tuple[np.ndarray, list[str]]:
    """Máscaras (H*W, n) de todas as bandas de todos os esquemas, no mesmo critério (lo, hi] de spectral.py."""
    from pdi_spectral.spectral import R_MAX

    cols, names = [], []
    for sch, cuts in SCHEMES.items():
        edges = [0.0] + list(cuts) + [R_MAX + 1e-9]
        for j in range(len(edges) - 1):
            cols.append(((r > edges[j]) & (r <= edges[j + 1])).astype(float))
            names.append(f"{sch}_{j}")
    return np.column_stack(cols), names


class IQA:
    """MS-SSIM, VIF e DISTS do piq, em lotes pequenos (CPU ou GPU)."""

    def __init__(self, size: int, device: str = "cpu"):
        import torch

        torch.set_num_threads(1)
        self.size, self.device = size, device
        levels = 1
        while levels < 5 and (11 - 1) * 2 ** levels + 1 <= size:
            levels += 1
        w = np.array(MSSSIM_W[:levels])
        self.ms_w = torch.tensor(w / w.sum(), dtype=torch.float32)
        self._dists = None

    def __call__(self, x8: np.ndarray, y8: np.ndarray) -> dict[str, np.ndarray]:
        import piq
        import torch

        def t(a):
            return torch.from_numpy(np.ascontiguousarray(a)).to(self.device).permute(0, 3, 1, 2).float() / 255.0

        x, y = t(x8), t(y8)
        out = {}
        with torch.no_grad():
            try:
                out["ms_ssim"] = piq.multi_scale_ssim(x, y, data_range=1.0, reduction="none",
                                                      scale_weights=self.ms_w.to(self.device)).cpu().numpy()
            except Exception as e:  # noqa: BLE001
                print(f"[aviso] ms_ssim: {e}")
                out["ms_ssim"] = np.full(len(x), np.nan)
            if self.size >= 41:
                out["vif"] = piq.vif_p(x, y, data_range=1.0, reduction="none").cpu().numpy()
            else:
                out["vif"] = np.full(len(x), np.nan)
            try:
                if self._dists is None:
                    self._dists = piq.DISTS(reduction="none").to(self.device)
                out["dists"] = self._dists(x, y).cpu().numpy()
            except Exception as e:  # noqa: BLE001
                print(f"[aviso] dists: {e}")
                out["dists"] = np.full(len(x), np.nan)
        return out


def _work(args):
    cfg_path, overrides, kind, n_images, k, n, iqa_images, bs, device = args
    os.environ.setdefault("OMP_NUM_THREADS", "1")
    from pdi_spectral.config import load_config
    from pdi_spectral.datasets import load_dataset
    from pdi_spectral.pipeline import apply_batch, build_conditions, filter_available
    from pdi_spectral.spectral import SpectralAnalyzer, SpectralConfig

    cfg = load_config(cfg_path, overrides)
    ds_name, dcfg = next(iter(cfg["datasets"].items()))
    imgset = load_dataset(ds_name, "val", n_images or dcfg.get("n_images"), cfg["seed"], cfg["paths"])
    pos = np.arange(k, len(imgset), n)
    imgset = imgset.take(list(pos))
    conds = filter_available(build_conditions(cfg, kind))
    an = SpectralAnalyzer(SpectralConfig.from_dict(cfg.get("spectral")), imgset.image_size)
    M, names = band_masks(an.r)
    iqa = IQA(min(imgset.image_size), device) if iqa_images else None
    backend = cfg.get("backend", "scratch")
    parts, start = [], 0
    for ids, imgs, _, _ in imgset.batches(bs):
        p_batch = pos[start:start + len(ids)]
        start += len(ids)
        Fx, _ = an.transform(imgs)
        Ax = np.abs(Fx)
        ex = an._energy(Ax ** 2, M)
        sel = np.flatnonzero(p_batch < iqa_images) if iqa_images else np.array([], int)
        for c in conds:
            proc = apply_batch(c, imgs, backend, None)
            Fy, _ = an.transform(proc)
            Ay = np.abs(Fy)
            ey = an._energy(Ay ** 2, M)
            cxy = an._energy(np.real(Fx * np.conj(Fy)), M)
            mxy = an._energy(Ax * Ay, M)
            den = np.sqrt(ex * ey) + EPS
            cols = {}
            for j, nm in enumerate(names):
                cols[f"rho_{nm}"] = (cxy[:, j] / den[:, j]).astype(np.float32)
                cols[f"rhoamp_{nm}"] = (mxy[:, j] / den[:, j]).astype(np.float32)
                cols[f"rhophi_{nm}"] = (cxy[:, j] / (mxy[:, j] + EPS)).astype(np.float32)
            df = pd.DataFrame(cols)
            if iqa is not None:
                q = {m: np.full(len(ids), np.nan, np.float32) for m in ("ms_ssim", "vif", "dists")}
                if len(sel):
                    r = iqa(imgs[sel], proc[sel])
                    for m in q:
                        q[m][sel] = r[m]
                for m in q:
                    df[m] = q[m]
            df.insert(0, "image_id", ids)
            df.insert(1, "cond_id", c.cond_id)
            parts.append(df)
        print(f"  [icip extras {k}/{n}] {start}/{len(imgset)} imagens", flush=True)
    return pd.concat(parts, ignore_index=True), cfg["paths"]["results"], cfg["run_name"], ds_name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    ap.add_argument("--set", action="append", default=[])
    ap.add_argument("--kind", default="main", choices=["main"])
    ap.add_argument("--n-images", type=int)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--iqa-images", type=int, default=None,
                    help="métricas de qualidade só nas primeiras N imagens (padrão: todas; 0 desliga)")
    ap.add_argument("--batch", type=int, default=16)
    ap.add_argument("--device", default="cpu", help="cpu ou cuda (só as métricas de qualidade)")
    ap.add_argument("--saida", default="icip_extras.parquet")
    a = ap.parse_args()
    iqa = 10 ** 9 if a.iqa_images is None else a.iqa_images
    tasks = [(a.config, a.set, a.kind, a.n_images, k, a.jobs, iqa, a.batch, a.device) for k in range(a.jobs)]
    ctx = None
    if a.device != "cpu":  # CUDA não funciona em processo criado por fork
        from multiprocessing import get_context

        ctx = get_context("spawn")
    with ProcessPoolExecutor(a.jobs, mp_context=ctx) as ex:
        res = list(ex.map(_work, tasks))
    df = pd.concat([r[0] for r in res], ignore_index=True)
    _, root, run, ds = res[0]
    out = Path(root) / run / a.kind / ds / a.saida
    out.parent.mkdir(parents=True, exist_ok=True)
    df.to_parquet(out)
    print(f"[icip extras] {len(df)} linhas -> {out}")


if __name__ == "__main__":
    main()
