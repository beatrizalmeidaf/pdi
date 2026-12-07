"""Figuras do artigo em coluna única (versão de 6 páginas): dose-resposta e bandas críticas.

  PYTHONPATH=src python scripts/artigo_figuras_coluna.py

- curvas_dose_col.png: 4 técnicas, CIFAR-10 × ImageNet-val (média dos modelos; faixa = pior a melhor
  modelo), a partir de docs/resultados/pub/conditions_main_agregado.csv.
- bandas_criticas_col.png: recorta os painéis CIFAR-10 e ImageNet-val de artigo/figuras/bandas_criticas.png
  (sem o Imagenette) e os empilha.
"""
from pathlib import Path

import numpy as np
import pandas as pd
from PIL import Image

from pdi_spectral.report import C, _style

FIG = Path("artigo/figuras")
TECHS = [("gaussian", "Gaussiano", r"$\sigma$", 0.0), ("unsharp", "Unsharp masking", "amount", 0.0),
         ("laplacian", "Laplaciano", "$c$", 0.0), ("jpeg444", "JPEG 4:4:4", "100 − qualidade", None)]
EN = {"Gaussiano": "Gaussian", "Laplaciano": "Laplacian", "100 − qualidade": "100 − quality",
      "Δ acurácia (p.p.)": "Δ accuracy (pp)"}
DS = [("cifar10", "CIFAR-10 (32 px)", C["s1"]), ("imagenet_val", "ImageNet-val (224 px)", C["s2"])]


def curvas(lang="pt"):
    tr = (lambda t: EN.get(t, t)) if lang == "en" else (lambda t: t)
    plt = _style()
    c = pd.read_csv("docs/resultados/pub/conditions_main_agregado.csv")
    fig, axes = plt.subplots(2, 2, figsize=(3.5, 3.1))
    for ax, (t, nome, param, ident) in zip(axes.flat, TECHS):
        for ds, lab, col in DS:
            g = c[(c.dataset == ds) & (c.technique == t)]
            p = g.pivot_table(index="dose", columns="model", values="delta_acc_mean") * 100
            x = p.index.to_numpy(dtype=float)
            if t.startswith("jpeg"):
                x = 100 - x
            o = np.argsort(x)
            x, m, lo, hi = x[o], p.mean(1).to_numpy()[o], p.min(1).to_numpy()[o], p.max(1).to_numpy()[o]
            if ident is not None or t.startswith("jpeg"):
                x, m, lo, hi = np.r_[0, x], np.r_[0, m], np.r_[0, lo], np.r_[0, hi]
            ax.fill_between(x, lo, hi, color=col, alpha=0.14, lw=0)
            ax.plot(x, m, color=col, lw=1.4, label=lab)
        ax.axhline(0, color=C["axis"], lw=0.8)
        ax.axhline(-1, color=C["muted"], lw=0.6)
        ax.set_title(tr(nome), fontsize=7.5, pad=3)
        ax.set_xlabel(tr(param), fontsize=6.5, labelpad=1)
        ax.tick_params(labelsize=6, pad=1)
    for ax in axes[:, 0]:
        ax.set_ylabel(tr("Δ acurácia (p.p.)"), fontsize=6.5)
    h, l = axes[0, 0].get_legend_handles_labels()
    fig.legend(h, l, loc="lower center", ncol=2, fontsize=6.5, bbox_to_anchor=(0.5, -0.01), frameon=False)
    fig.tight_layout(rect=[0, 0.06, 1, 1], h_pad=0.6, w_pad=0.6)
    fig.savefig(FIG / ("curvas_dose_col.png" if lang == "pt" else "curvas_dose_en.png"), dpi=300)
    plt.close(fig)


def bandas():
    im = Image.open(FIG / "bandas_criticas.png")
    w, h = im.size
    # painéis: CIFAR (com eixo y) | Imagenette | ImageNet-val ; cortes pelas linhas verticais dos eixos
    cifar = im.crop((0, 0, 905, h))
    inet = im.crop((1700, 0, w, h))
    # o painel do ImageNet-val não tem rótulo do eixo y: reaproveita a faixa de rótulos do CIFAR
    eixo = im.crop((0, 0, 132, h))
    inet_full = Image.new("RGB", (132 + inet.width, h), im.getpixel((5, 5)))
    inet_full.paste(eixo, (0, 0))
    inet_full.paste(inet, (132, 0))
    W = max(cifar.width, inet_full.width)
    out = Image.new("RGB", (W, 2 * h + 10), im.getpixel((5, 5)))
    out.paste(cifar, (0, 0))
    out.paste(inet_full, (0, h + 10))
    out.save(FIG / "bandas_criticas_col.png")


if __name__ == "__main__":
    curvas()
    bandas()
    print("ok")
