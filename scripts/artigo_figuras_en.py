"""Figuras da versão em inglês do artigo (IJCNN), em artigo/figuras/*_en.png.

  PYTHONPATH=src python scripts/artigo_figuras_en.py

- curvas_dose_en.png      dose-resposta (regerada de conditions_main_agregado.csv)
- ire_decomposicao_en.png decomposição do risco (regerada de ire_decomposicao_pub_*.csv), CIFAR-10 e ImageNet-val
- perfil_arquiteturas_en.png perfil de vulnerabilidade por arquitetura (ImageNet-val)
- amostras_en.png         faixa de amostras (docs/samples + conditions_main_agregado.csv do Imagenette)
- bandas_criticas_en.png, ire_dispersao_en.png: os dados brutos da rodada final não estão nesta máquina, então os
  rótulos de eixo em português são reescritos sobre os PNGs (o restante dessas figuras já é neutro de língua).
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parent))
import artigo_figuras_coluna as col  # noqa: E402
from pdi_spectral import report as R  # noqa: E402

FIG = Path("artigo/figuras")
PUB = Path("docs/resultados/pub")
TR = [  # substituições em ordem (as mais longas primeiro)
    ("Equalização (HE)", "Hist. equalization"), ("CLAHE misturado", "Blended CLAHE"), ("SR bicúbica", "Bicubic SR"),
    ("Equalização", "Hist. eq."), ("Gaussiano", "Gaussian"), ("Laplaciano", "Laplacian"), ("Mediana", "Median"),
    ("100 − qualidade", "100 − quality"), ("escala", "scale"), ("Δ acurácia (p.p.)", "Δ accuracy (pp)"),
    ("p.p.", "pp"),
]


def tr(s: str) -> str:
    for a, b in TR:
        s = s.replace(a, b)
    return s


def decomposicao():
    plt = R._style()
    parts = [("coerencia", "structure/phase loss", R.C["s1"]),
             ("lum_media_alta", "luminance energy", R.C["s2"]),
             ("cor", "color energy", R.C["s3"])]
    runs = [("pub_cifar10_s0", "CIFAR-10"), ("pub_imagenet", "ImageNet-val")]
    fig, axes = plt.subplots(1, 2, figsize=(3.5, 3.3), sharey=True)
    for ax, (run, title) in zip(axes, runs):
        d = pd.read_csv(PUB / f"ire_decomposicao_{run}.csv")
        m = d.groupby("technique")[["lum_baixa", "lum_media_alta", "cor", "coerencia"]].mean()
        m = m.reindex([t for t in R.TECH_ORDER if t in m.index])
        y, left = np.arange(len(m)), np.zeros(len(m))
        for key, lab, c in parts:
            v = 100 * m[key].to_numpy()
            ax.barh(y, v, left=left, color=c, height=0.72, label=lab)
            for i, (l, w) in enumerate(zip(left, v)):
                if w >= 14:
                    ax.text(l + w / 2, i, f"{w:.0f}", ha="center", va="center", fontsize=5, color="white")
            left += v
        ax.set_yticks(y, [tr(R.TECH_LABEL[t]) for t in m.index], fontsize=6)
        ax.set_ylim(len(m) - 0.5, -0.5)
        ax.set_xlim(0, 100)
        ax.set_title(title, fontsize=7.5, pad=3)
        ax.tick_params(axis="x", labelsize=6)
        ax.set_xlabel("% of predicted risk", fontsize=6.5, labelpad=1)
        ax.grid(axis="x"), ax.grid(axis="y", visible=False)
    h, l = axes[0].get_legend_handles_labels()
    fig.legend(h, l, loc="lower center", ncol=3, fontsize=5.8, frameon=False, bbox_to_anchor=(0.55, -0.01),
               handlelength=1.2, columnspacing=0.8)
    fig.tight_layout(rect=[0, 0.05, 1, 1], w_pad=0.5)
    fig.savefig(FIG / "ire_decomposicao_en.png", dpi=300)
    plt.close(fig)


PROFILE_MODELS = [("resnet18", "ResNet-18"), ("resnet50", "ResNet-50"), ("vgg16_bn", "VGG-16-BN"),
                  ("efficientnet_b0", "EffNet-B0"), ("convnext_tiny", "ConvNeXt-T"),
                  ("swin_t", "Swin-T"), ("vit_b_16", "ViT-B/16")]
FAMILIES = {"gaussian": "smooth", "median": "smooth", "wiener": "smooth", "bilateral": "smooth",
            "unsharp": "sharp", "laplacian": "sharp", "jpeg": "jpeg", "jpeg444": "jpeg"}


def curvas_impressao():
    """Dose-resposta para impressão (IJCNN, 6 páginas): gerada no tamanho final (3.5 x 2.45 in, incluída com
    width=\\columnwidth, sem redução) e com fontes de 7-8 pt. O parâmetro da dose vai no título do painel e o
    rótulo do eixo y aparece uma vez, para que a altura não cresça em relação à versão anterior (0.8 colunas)."""
    plt = R._style()
    c = pd.read_csv(PUB / "conditions_main_agregado.csv")
    fig, axes = plt.subplots(2, 2, figsize=(3.5, 2.45))
    nomes = {"gaussian": r"Gaussian ($\sigma$)", "unsharp": "Unsharp (amount)", "laplacian": "Laplacian ($c$)",
             "jpeg444": "JPEG 4:4:4 (100 − quality)"}
    for ax, (t, _, _, ident) in zip(axes.flat, col.TECHS):
        for ds, lab, cor in col.DS:
            g = c[(c.dataset == ds) & (c.technique == t)]
            p = g.pivot_table(index="dose", columns="model", values="delta_acc_mean") * 100
            x = p.index.to_numpy(dtype=float)
            if t.startswith("jpeg"):
                x = 100 - x
            o = np.argsort(x)
            x, m, lo, hi = x[o], p.mean(1).to_numpy()[o], p.min(1).to_numpy()[o], p.max(1).to_numpy()[o]
            if ident is not None or t.startswith("jpeg"):
                x, m, lo, hi = np.r_[0, x], np.r_[0, m], np.r_[0, lo], np.r_[0, hi]
            ax.fill_between(x, lo, hi, color=cor, alpha=0.14, lw=0)
            ax.plot(x, m, color=cor, lw=1.4, label=lab)
        ax.axhline(0, color=R.C["axis"], lw=0.8)
        ax.axhline(-1, color=R.C["muted"], lw=0.6)
        ax.set_title(nomes[t], fontsize=8, pad=2)
        ax.tick_params(labelsize=7, pad=1)
        ax.locator_params(axis="both", nbins=4)
    for ax in axes[:, 0]:
        ax.set_ylabel("Δ accuracy (pp)", fontsize=7.5, labelpad=1)
    h, l = axes[0, 0].get_legend_handles_labels()
    fig.legend(h, l, loc="lower center", ncol=2, fontsize=7.5, bbox_to_anchor=(0.5, -0.01), frameon=False,
               handlelength=1.2, columnspacing=1.0)
    fig.tight_layout(rect=[0, 0.07, 1, 1], h_pad=0.4, w_pad=0.5)
    fig.savefig(FIG / "curvas_dose_en.png", dpi=300)
    plt.close(fig)


def perfil():
    """Perfil de vulnerabilidade espectral por arquitetura (ImageNet-val).
    Esquerda: Δacc médio (todas as doses) por família; direita: fatia do IRE por componente.
    Cada componente tem a cor da família que ele explica (estrutura↔suavização, energia↔aguçamento, cor↔JPEG)."""
    plt = R._style()
    c = pd.read_csv(PUB / "conditions_main_agregado.csv")
    c = c[c.dataset == "imagenet_val"].assign(fam=lambda x: x.technique.map(FAMILIES)).dropna(subset=["fam"])
    dmg = c.groupby(["model", "fam"]).delta_acc_mean.mean().unstack() * 100
    d = pd.read_csv(PUB / "ire_decomposicao_pub_imagenet.csv")
    share = d.groupby("model")[["coerencia", "lum_media_alta", "cor"]].mean() * 100
    keys = [m for m, _ in PROFILE_MODELS]
    dmg, share = dmg.loc[keys], share.loc[keys]
    comps = [("smooth", "coerencia", "smoothing / structure", R.C["s1"]),
             ("sharp", "lum_media_alta", "sharpening / lum. energy", R.C["s2"]),
             ("jpeg", "cor", "JPEG / color", R.C["s3"])]
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(3.5, 2.45), sharey=True, gridspec_kw={"width_ratios": [1.15, 1]})
    y = np.arange(len(keys))
    h = 0.26
    for j, (fam, _, lab, col) in enumerate(comps):
        a1.barh(y + (j - 1) * h, -dmg[fam].to_numpy(), height=h * 0.92, color=col, label=lab)
    a1.set_yticks(y, [n for _, n in PROFILE_MODELS], fontsize=7)
    a1.set_ylim(len(keys) - 0.5, -0.5)
    a1.set_xlabel("accuracy loss (pp)", fontsize=7, labelpad=1)
    a1.set_title("observed damage", fontsize=8, pad=2)
    left = np.zeros(len(keys))
    for fam, key, lab, col in comps:
        v = share[key].to_numpy()
        a2.barh(y, v, left=left, color=col, height=0.7, edgecolor=R.C["surface"], linewidth=0.6)
        for i, (l, w) in enumerate(zip(left, v)):
            if w >= 12:
                a2.text(l + w / 2, i, f"{w:.0f}", ha="center", va="center", fontsize=6.5, color="white")
        left += v
    a2.set_xlim(0, 100)
    a2.set_xlabel("share of SRI risk (%)", fontsize=7, labelpad=1)
    a2.set_title("SRI profile", fontsize=8, pad=2)
    for ax in (a1, a2):
        ax.tick_params(axis="x", labelsize=6.5, pad=1)
        ax.locator_params(axis="x", nbins=4)
        ax.grid(axis="x"), ax.grid(axis="y", visible=False)
        for yy in (2.5, 4.5):  # separadores: CNNs clássicas | CNNs modernas | transformers
            ax.axhline(yy, color=R.C["axis"], lw=0.5)
    hd, lb = a1.get_legend_handles_labels()
    fig.legend(hd, lb, loc="lower center", ncol=3, fontsize=6.5, frameon=False, bbox_to_anchor=(0.5, -0.01),
               handlelength=0.9, handletextpad=0.4, columnspacing=0.6)
    fig.tight_layout(rect=[0, 0.08, 1, 1], w_pad=0.4)
    fig.savefig(FIG / "perfil_arquiteturas_en.png", dpi=300)
    plt.close(fig)


def amostras():
    import matplotlib.figure

    c = pd.read_csv(PUB / "conditions_main_agregado.csv")
    c = c[c.dataset == "imagenette"].rename(columns={"delta_acc_mean": "delta_acc"})
    R.MODEL_ORDER["imagenette"] = [m for m in R.ORDER_ALL["imagenette"] if m in set(c.model)]
    manifest = json.loads(Path("docs/samples/manifest.json").read_text(encoding="utf-8"))
    orig = matplotlib.figure.Figure.savefig

    def savefig(fig, path, *a, **k):  # traduz todos os textos antes de salvar
        for t in fig.findobj(matplotlib.text.Text):
            s = t.get_text()
            s2 = re.sub(r"variação média de acurácia dos (\d+) modelos no (.+?) \((\d+) imagens\)\.",
                        r"mean top-1 accuracy change of the \1 models on \2 (\3 images).", s)
            t.set_text(tr(s2))
        return orig(fig, FIG / "amostras_en.png", *a, dpi=300, **k)

    matplotlib.figure.Figure.savefig = savefig
    try:
        R.fig_samples_strip(Path("docs/samples"), manifest, {"imagenette": {"cond": c}}, FIG)
    finally:
        matplotlib.figure.Figure.savefig = orig


FONT = "C:/Windows/Fonts/DejaVuSans.ttf"


def _font(size):
    for f in (FONT, "DejaVuSans.ttf", "C:/Windows/Fonts/arial.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def _relabel(src, dst, boxes):
    """boxes: (x0, y0, x1, y1, texto, rotação). Cobre a caixa com a cor de fundo e escreve o texto centrado."""
    im = Image.open(FIG / src).convert("RGB")
    bg = im.getpixel((3, 3))
    ink = (82, 81, 78)
    dr = ImageDraw.Draw(im)
    for x0, y0, x1, y1, text, rot, size in boxes:
        dr.rectangle((x0, y0, x1, y1), fill=bg)
        f = _font(size)
        w, h = dr.textbbox((0, 0), text, font=f)[2:]
        tile = Image.new("RGB", (w + 4, h + 6), bg)
        ImageDraw.Draw(tile).text((2, 1), text, font=f, fill=ink)
        if rot:
            tile = tile.rotate(rot, expand=True)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        im.paste(tile, (cx - tile.width // 2, cy - tile.height // 2))
    im.save(FIG / dst)


def _find_label_boxes(path, region):
    """Caixa delimitadora do texto escuro dentro de uma região (x0, y0, x1, y1)."""
    a = np.asarray(Image.open(FIG / path).convert("L")).astype(int)
    x0, y0, x1, y1 = region
    sub = a[y0:y1, x0:x1] < 160
    ys, xs = np.nonzero(sub)
    return (x0 + xs.min() - 3, y0 + ys.min() - 3, x0 + xs.max() + 3, y0 + ys.max() + 3)


def relabel_figs():
    # dispersão: rótulo y à esquerda e rótulo x embaixo
    im = Image.open(FIG / "ire_dispersao.png")
    W, H = im.size
    by = _find_label_boxes("ire_dispersao.png", (0, 0, 60, H - 60))
    bx = _find_label_boxes("ire_dispersao.png", (120, H - 50, W, H))
    _relabel("ire_dispersao.png", "ire_dispersao_en.png",
             [(*by, "predicted by SRI (%)", 90, 22), (*bx, "decisions that changed, observed (%)", 0, 22)])
    # bandas (coluna única: dois painéis empilhados)
    im = Image.open(FIG / "bandas_criticas_col.png")
    W, H = im.size
    h = (H - 10) // 2
    boxes = []
    for top in (0, h + 10):
        boxes.append((*_find_label_boxes("bandas_criticas_col.png", (0, top + 60, 50, top + h - 80)),
                      "Δ accuracy (pp)", 90, 22))
        boxes.append((*_find_label_boxes("bandas_criticas_col.png", (150, top + h - 45, W, top + h)),
                      "center of the removed ring (cycles/pixel)", 0, 22))
    _relabel("bandas_criticas_col.png", "bandas_criticas_en.png", boxes)


if __name__ == "__main__":
    col.curvas("en")
    decomposicao()
    perfil()
    amostras()
    relabel_figs()
    print("ok")
