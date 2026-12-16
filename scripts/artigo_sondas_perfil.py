"""Teste independente do perfil de vulnerabilidade espectral (sem circularidade).

O perfil do IRE (fatia do risco por componente) foi ajustado às mesmas mudanças de decisão que ele
"explica". Aqui cada componente é testado com SONDAS SINTÉTICAS que não estão entre as 20 técnicas
usadas no ajuste nem na validação externa, e que isolam um único componente:

  hf_energy    ruído de fase aleatória SÓ na luminância e SÓ na banda (0,25; 0,5] ciclo/pixel,
               com energia relativa fixa D = E(ruído)/E(lum)  -> energia de alta frequência adicionada
  chroma_noise ruído de baixa/média frequência (0; 0,25] SÓ em Cb/Cr, luminância intacta
  chroma_blur  desfoque gaussiano SÓ em Cb/Cr (luminância intacta)

Previsões registradas antes de rodar (a partir da Fig. de perfis, ImageNet-val):
  (1) a fatia de energia do perfil ordena a sensibilidade a hf_energy entre os 7 modelos;
  (2) a fatia de cor do perfil ordena a sensibilidade a chroma_noise e chroma_blur.

Uso:
  TORCH_HOME=D:/torch_cache PYTHONPATH=src python scripts/artigo_sondas_perfil.py --n 500
Saídas: docs/resultados/pub/sondas_perfil_condicoes.csv e sondas_perfil_resumo.csv
"""
from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.stats import spearmanr

sys.path.insert(0, str(Path(__file__).parent))
from artigo_validade_ecologica import load_images, to_net  # noqa: E402

from pdi_spectral.models import Classifier  # noqa: E402

MODELS = ["resnet18", "resnet50", "vgg16_bn", "efficientnet_b0", "convnext_tiny", "swin_t", "vit_b_16"]
# Perfil medido (Fig. perfil_arquiteturas_en.png): fatia média do IRE por componente, ImageNet-val (%)
PROFILE = pd.DataFrame({
    "energy": [15.2, 12.1, 2.1, 0.2, 0.0, 0.0, 10.2],
    "color": [11.7, 13.6, 13.7, 10.9, 19.9, 23.0, 13.8],
}, index=MODELS)
PROBES = [("hf_energy", [0.002, 0.005, 0.01, 0.02]),
          ("chroma_noise", [0.005, 0.01, 0.02, 0.05]),
          ("chroma_blur", [2.0, 4.0, 8.0])]


def to_ycc(x):
    x = x.astype(np.float64)
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    y = 0.299 * r + 0.587 * g + 0.114 * b
    return y, 128 + (b - y) * 0.564, 128 + (r - y) * 0.713


def to_rgb(y, cb, cr):
    r = y + 1.403 * (cr - 128)
    b = y + 1.773 * (cb - 128)
    g = (y - 0.299 * r - 0.114 * b) / 0.587
    return np.clip(np.stack([r, g, b], -1).round(), 0, 255).astype(np.uint8)


def band_noise(shape, lo, hi, rng):
    """Ruído real de fase aleatória com espectro plano em lo < |f| <= hi (ciclos/pixel), variância 1."""
    h, w = shape
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None, :]
    mask = ((np.hypot(fy, fx) > lo) & (np.hypot(fy, fx) <= hi)).astype(float)
    n = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal(shape)) * mask))
    return n / n.std()


def probe(img, kind, level, rng):
    y, cb, cr = to_ycc(img)
    if kind == "hf_energy":  # energia relativa à variância da luminância
        y = y + np.sqrt(level * y.var()) * band_noise(y.shape, 0.25, 0.5, rng)
    elif kind == "chroma_noise":  # energia relativa à variância da LUMINÂNCIA (mesma escala do D^col do IRE)
        s = np.sqrt(level * y.var())
        cb = cb + s * band_noise(y.shape, 0.0, 0.25, rng)
        cr = cr + s * band_noise(y.shape, 0.0, 0.25, rng)
    elif kind == "chroma_blur":
        cb, cr = gaussian_filter(cb, level), gaussian_filter(cr, level)
    return to_rgb(y, cb, cr)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=500)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--batch", type=int, default=50)
    ap.add_argument("--root", default="D:/datasets/imagenette2/val")
    ap.add_argument("--out", default="docs/resultados/pub")
    a = ap.parse_args()

    files, labels = load_images(Path(a.root), a.n, a.seed)
    models = [Classifier(m, "cpu") for m in MODELS]
    conds = [(k, v) for k, vals in PROBES for v in vals]
    print(f"{len(files)} imagens, {len(conds)} condições, {len(models)} modelos", flush=True)
    acc = {}
    t0 = time.time()
    for s in range(0, len(files), a.batch):
        x = np.stack([to_net(np.asarray(Image.open(p).convert("RGB"))) for p in files[s:s + a.batch]])
        base = {m.name: m.logits(x).argmax(1) for m in models}
        for k, v in conds:
            rng = np.random.default_rng([s, conds.index((k, v))])
            y = np.stack([probe(im, k, v, rng) for im in x])
            for m in models:
                acc.setdefault((k, v, m.name), []).extend(list(m.logits(y).argmax(1) != base[m.name]))
        print(f"  {min(s + a.batch, len(files))}/{len(files)} ({(time.time() - t0) / 60:.1f} min)", flush=True)

    df = pd.DataFrame([dict(probe=k, level=v, model=m, n=len(f), flip=np.mean(f)) for (k, v, m), f in acc.items()])
    out = Path(a.out)
    df.to_csv(out / "sondas_perfil_condicoes.csv", index=False)
    sens = df.groupby(["model", "probe"]).flip.mean().unstack().loc[MODELS] * 100
    rows = []
    for k, comp in [("hf_energy", "energy"), ("chroma_noise", "color"), ("chroma_blur", "color")]:
        r = spearmanr(PROFILE[comp], sens[k])
        rows.append(dict(probe=k, component=comp, spearman=r.statistic, p=r.pvalue))
    res = pd.DataFrame(rows)
    res.to_csv(out / "sondas_perfil_resumo.csv", index=False)
    print(sens.round(2).to_string())
    print(res.round(3).to_string(index=False))


if __name__ == "__main__":
    main()
