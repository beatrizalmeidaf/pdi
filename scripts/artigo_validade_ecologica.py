"""Validade ecológica: técnica na resolução original (antes de redimensionar) × na entrada da rede.

Perguntas:
  (1) o limiar medido em unidades do PARÂMETRO muda quando o pré-processamento acontece
      na resolução do sensor, como em pipelines reais?
  (2) o IRE, calibrado no protocolo padrão e medido no sinal que chega à rede (224 px),
      continua prevendo a mudança de decisão no protocolo nativo?

Protocolos (mesmo valor de parâmetro):
  rede    redimensiona (lado menor 256, bilinear) + recorte central 224 e só então aplica a técnica
  nativo  aplica a técnica na imagem original do Imagenette (~500 px) e depois redimensiona + recorta

Uso:
  PYTHONPATH=src python scripts/artigo_validade_ecologica.py --n 1000 --models resnet50 efficientnet_b0
Saídas: docs/resultados/pub/validade_ecologica_condicoes.csv e validade_ecologica_resumo.csv
"""
from __future__ import annotations

import argparse
import time
from pathlib import Path

import numpy as np
import pandas as pd
from PIL import Image

from pdi_spectral import techniques as T
from pdi_spectral.config import load_config
from pdi_spectral.datasets import IMAGENETTE
from pdi_spectral.models import Classifier
from pdi_spectral.spectral import SpectralAnalyzer, SpectralConfig
from pdi_spectral.thresholds import crossing, ire_matrix, ire_prob

GRID = [
    ("gaussian", "sigma", [0.5, 0.75, 1.0, 1.5, 2.0, 3.0, 4.0], {}),
    ("unsharp", "amount", [0.5, 1.0, 2.0, 3.0], {"sigma": 1.0}),
    ("laplacian", "c", [0.1, 0.2, 0.5, 1.0, 1.5], {}),
    ("hist_eq", "alpha", [0.25, 0.5, 1.0], {}),
    ("clahe", "clip_limit", [1.0, 2.0, 4.0], {}),
    ("jpeg", "quality", [95, 80, 50, 30, 10], {}),
    ("median", "k", [3, 5, 7], {}),
    ("wiener", "k", [3, 5, 7], {}),
]
IDENTITY = {"gaussian": 0.0, "unsharp": 0.0, "laplacian": 0.0, "hist_eq": 0.0, "median": 1, "wiener": 1}


def to_net(arr: np.ndarray, resize: int = 256, crop: int = 224) -> np.ndarray:
    """Mesmo pré-processamento de datasets._imagenet_loader: lado menor 256 (bilinear) + recorte central 224."""
    im = Image.fromarray(arr)
    w, h = im.size
    s = resize / min(w, h)
    im = im.resize((max(crop, round(w * s)), max(crop, round(h * s))), Image.BILINEAR)
    w, h = im.size
    l, t = (w - crop) // 2, (h - crop) // 2
    return np.asarray(im.crop((l, t, l + crop, t + crop)))


def load_images(root: Path, n: int, seed: int):
    files, labels = [], []
    for wnid, idx in sorted(IMAGENETTE.items()):
        for p in sorted((root / wnid).glob("*.JPEG")):
            files.append(p)
            labels.append(idx)
    rng = np.random.default_rng(seed)
    sel = np.sort(rng.choice(len(files), size=min(n, len(files)), replace=False))
    return [files[i] for i in sel], np.asarray(labels)[sel]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=1000)
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--batch", type=int, default=50)
    ap.add_argument("--models", nargs="+", default=["resnet50", "efficientnet_b0"])
    ap.add_argument("--root", default="data/imagenette_full/imagenette2/val")
    ap.add_argument("--weights", default="results/sweep_imagenette/analysis/ire_weights.csv")
    ap.add_argument("--out", default="docs/resultados/pub")
    a = ap.parse_args()

    cfg = load_config("configs/sweep.yaml")
    an = SpectralAnalyzer(SpectralConfig.from_dict(cfg.get("spectral")), (224, 224))
    W = pd.read_csv(a.weights)
    W = W[W.fit == "all"]
    theta, feats = {}, {}
    for m in a.models:
        g = W[W.model == m]
        feats[m] = [f for f in g.feature if f != "_gamma"]
        theta[m] = np.r_[g[g.feature != "_gamma"].w.to_numpy(), g[g.feature == "_gamma"].w.iloc[0]]
    models = [Classifier(m, "cpu") for m in a.models]
    files, labels = load_images(Path(a.root), a.n, a.seed)
    conds = [(t, pname, v, {**fixed, pname: v}) for t, pname, vals, fixed in GRID for v in vals]
    print(f"{len(files)} imagens, {len(conds)} condições x 2 protocolos, modelos {a.models}", flush=True)

    acc = {}  # (proto, tech, dose, model) -> listas
    t0 = time.time()
    for s in range(0, len(files), a.batch):
        fb, lb = files[s:s + a.batch], labels[s:s + a.batch]
        native = [np.asarray(Image.open(p).convert("RGB")) for p in fb]
        x = np.stack([to_net(im) for im in native])
        base = {m.name: m.logits(x).argmax(1) for m in models}
        for m in models:
            k = ("orig", "original", 0.0, m.name)
            acc.setdefault(k, {"correct": [], "flip": [], "p": []})
            acc[k]["correct"] += list(base[m.name] == lb)
        Fx, dcx = an.transform(x)
        for t, pname, v, params in conds:
            ys = {
                "rede": np.stack([T.apply(t, im, params, "reference") for im in x]),
                "nativo": np.stack([to_net(T.apply(t, im, params, "reference")) for im in native]),
            }
            for proto, y in ys.items():
                sp = pd.DataFrame(an.compare(x, y, Fx, dcx, with_quality=False))
                for m in models:
                    pred = m.logits(y).argmax(1)
                    p = ire_prob(ire_matrix(sp, feats[m.name]), theta[m.name])
                    k = (proto, t, float(v), m.name)
                    d = acc.setdefault(k, {"correct": [], "flip": [], "p": []})
                    d["correct"] += list(pred == lb)
                    d["flip"] += list(pred != base[m.name])
                    d["p"] += list(p)
        print(f"  {min(s + a.batch, len(files))}/{len(files)} imagens ({(time.time() - t0) / 60:.1f} min)", flush=True)

    rows = []
    for (proto, t, v, m), d in acc.items():
        rows.append(dict(protocolo=proto, technique=t, dose=v, model=m, n=len(d["correct"]),
                         acc=np.mean(d["correct"]), flip=np.mean(d["flip"]) if d["flip"] else 0.0,
                         ire_flip=np.mean(d["p"]) if d["p"] else 0.0))
    df = pd.DataFrame(rows)
    a0 = df[df.protocolo == "orig"].set_index("model").acc
    df["delta_acc"] = df.acc - df.model.map(a0)
    out = Path(a.out)
    df.to_csv(out / "validade_ecologica_condicoes.csv", index=False)

    # resumo: limiar (flip 1 % e Δacc -1 p.p.) por protocolo, e R² do IRE por protocolo
    res = []
    for (t, m), g in df[df.protocolo != "orig"].groupby(["technique", "model"]):
        r = dict(technique=t, model=m)
        for proto, h in g.groupby("protocolo"):
            h = h.sort_values("dose", ascending=(t != "jpeg"))
            xs = (100 - h.dose.to_numpy()) if t == "jpeg" else h.dose.to_numpy()
            fl, da, pi = h.flip.to_numpy(), h.delta_acc.to_numpy(), h.ire_flip.to_numpy()
            if t in IDENTITY:
                xs, fl, da, pi = np.r_[IDENTITY[t], xs], np.r_[0, fl], np.r_[0, da], np.r_[0, pi]
            for nome, y, lvl, mode in (("bmd_flip", fl, 0.01, "above"), ("bmd_acc", da, -0.01, "below"),
                                       ("bmd_flip_ire", pi, 0.01, "above")):
                d0, st = crossing(xs, y[None], lvl, mode)
                val = d0[0] if st[0] == 0 else (np.nan if st[0] == 2 else -1.0)  # -1: já na 1a dose
                r[f"{nome}_{proto}"] = (100 - val) if (t == "jpeg" and val > 0) else val
        res.append(r)
    resumo = pd.DataFrame(res)
    fit = []
    for (proto, m), g in df[df.protocolo != "orig"].groupby(["protocolo", "model"]):
        y, yh = g.flip.to_numpy(), g.ire_flip.to_numpy()
        r2 = 1 - ((y - yh) ** 2).sum() / ((y - y.mean()) ** 2).sum()
        sp = pd.Series(y).corr(pd.Series(yh), method="spearman")
        fit.append(dict(protocolo=proto, model=m, r2_ire=r2, spearman_ire=sp, razao_media=yh.mean() / y.mean()))
    pd.DataFrame(fit).to_csv(out / "validade_ecologica_ire.csv", index=False)
    resumo.to_csv(out / "validade_ecologica_resumo.csv", index=False)
    print(pd.DataFrame(fit).round(3).to_string(index=False))
    print(resumo.round(2).to_string(index=False))


if __name__ == "__main__":
    main()
