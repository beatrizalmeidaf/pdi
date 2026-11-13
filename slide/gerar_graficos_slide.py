"""Gráficos da apresentação como imagens PNG (aparecem em qualquer visualizador de slides).

Dados: slide/dados.json (gerado por gerar_figuras_slide.py) e números da rodada final
(docs/resultados/pub/*.csv, results.md, artigo/main.tex).
Rodar da raiz:  .venv/bin/python slide/gerar_graficos_slide.py
"""
import json
import subprocess
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = Path("slide/figuras")
D = json.loads(Path("slide/dados.json").read_text())
AZUL, LARANJA, VERDE, CINZA, AMARELO, NAVY = "#005CA1", "#E0661F", "#16A06F", "#9AA6B5", "#F2B132", "#0A3D6B"
plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 15, "axes.titlesize": 15, "axes.labelsize": 15,
    "xtick.labelsize": 14, "ytick.labelsize": 14, "legend.fontsize": 14, "axes.spines.top": False,
    "axes.spines.right": False, "axes.edgecolor": "#888888", "axes.titleweight": "bold",
    "axes.titlecolor": "#333333", "axes.labelcolor": "#333333", "xtick.color": "#333333",
    "ytick.color": "#333333", "axes.grid": True, "grid.color": "#E3E3E3", "grid.linewidth": 0.8,
    "savefig.dpi": 200, "savefig.bbox": "tight", "savefig.facecolor": "white",
})


def br(v, nd=1):
    return f"{v:.{nd}f}".replace(".", ",")


# 1) desfoque x acerto, com o limiar de -1 p.p.
g = D["gauss_inet"]
fig, ax = plt.subplots(figsize=(6.2, 5.4))
ax.axhline(-1, color=LARANJA, lw=2, ls="--")
ax.plot(g["dose"], g["dacc"], "-o", color=AZUL, lw=3, ms=7)
ax.axvline(0.55, color=LARANJA, lw=1.2, ls=":")
ax.annotate("limiar: σ ≈ 0,55 px", xy=(0.55, -1), xytext=(1.3, -4.5), color=LARANJA,
            fontsize=15, fontweight="bold", arrowprops=dict(arrowstyle="->", color=LARANJA, lw=1.5))
ax.set_xlabel("intensidade do desfoque (σ, em pixels)")
ax.set_ylabel("variação de acerto (p.p.)")
ax.set_title("ImageNet, média de 7 redes")
ax.set_ylim(-37, 3)
fig.savefig(OUT / "g_limiar.png")
plt.close(fig)

# 2) hormese: 1000 classes x 10 classes (laplaciano c=0,2, Imagenette, 3 sementes)
nomes = ["ResNet-50", "VGG-16", "ConvNeXt", "ResNet-18", "Swin", "EffNet-B0", "ViT"]
v1000 = [2.73, 1.78, 1.30, 1.22, 0.97, 0.87, 0.68]
v10 = [-0.13, -0.20, -0.03, -0.13, -0.05, -0.03, 0.05]
fig, ax = plt.subplots(figsize=(6.4, 5.4))
x = range(len(nomes))
b1 = ax.bar([i - 0.2 for i in x], v1000, 0.4, color=LARANJA, label="contando as 1000 classes")
b2 = ax.bar([i + 0.2 for i in x], v10, 0.4, color=VERDE, label="só entre as 10 classes")
for b, v in zip(b1, v1000):
    ax.text(b.get_x() + b.get_width() / 2, v + 0.05, br(v), ha="center", fontsize=12, color="#333333")
ax.axhline(0, color="#555555", lw=1)
ax.set_xticks(list(x), nomes, rotation=30, ha="right")
ax.set_ylabel("ganho de acerto (p.p.)")
ax.set_title("Nitidez leve no Imagenette")
ax.legend(loc="upper right", frameon=False)
ax.set_ylim(-0.5, 3.2)
ax.grid(axis="x", visible=False)
fig.savefig(OUT / "g_hormese.png")
plt.close(fig)

# 3) preditores (R² LOTO, ImageNet-val; concorrentes no melhor de ridge e mesma ligação)
lab = ["Distância na própria rede*", "IRE (nosso)", "LPIPS", "SSIM", "Parâmetro da técnica",
       "Energia por banda (Yin)", "PSNR"]
val = [0.98, 0.91, 0.67, 0.55, 0.48, 0.42, 0.12]
cores = [CINZA, LARANJA] + [AZUL] * 5
fig, ax = plt.subplots(figsize=(6.4, 4.8))
ax.barh(range(len(lab))[::-1], val, color=cores)
for i, v in enumerate(val):
    ax.text(v + 0.015, len(lab) - 1 - i, br(v, 2), va="center", fontsize=14,
            fontweight="bold" if i == 1 else "normal")
ax.set_yticks(range(len(lab))[::-1], lab)
ax.set_xlim(0, 1.1)
ax.set_xlabel("R² prevendo técnicas nunca vistas")
ax.set_title("ImageNet, 50 mil imagens")
ax.grid(axis="y", visible=False)
fig.savefig(OUT / "g_preditores.png")
plt.close(fig)

# 4) ablação: o segredo é a fase
lab = ["Só\nenergia", "+ curva\nnão linear", "+ fase\n(estrutura)", "+ cor"]
val = [0.13, 0.23, 0.85, 0.87]
fig, ax = plt.subplots(figsize=(6.2, 5.4))
b = ax.bar(lab, val, color=[AZUL, AZUL, LARANJA, LARANJA], width=0.6)
for bb, v in zip(b, val):
    ax.text(bb.get_x() + bb.get_width() / 2, v + 0.02, br(v, 2), ha="center", fontsize=16, fontweight="bold")
ax.set_ylim(0, 1)
ax.set_ylabel("R² (técnica nunca vista)")
ax.set_title("Adicionando um ingrediente por vez")
ax.grid(axis="x", visible=False)
fig.savefig(OUT / "g_ablacao.png")
plt.close(fig)

# 5) de onde vem o risco do JPEG 4:2:0 (docs/resultados/pub/ire_decomposicao_pub_*.csv)
import pandas as pd

bases = ["32 px (CIFAR-10)", "224 px (Imagenette)", "224 px (ImageNet)"]
est, ene, cor = [], [], []
for f in ["cifar10_s0", "imagenette_s0", "imagenet"]:
    dd = pd.read_csv(f"docs/resultados/pub/ire_decomposicao_pub_{f}.csv")
    m = dd[dd.technique == "jpeg"][["lum_baixa", "lum_media_alta", "cor", "coerencia"]].mean() * 100
    est.append(m.coerencia); ene.append(m.lum_baixa + m.lum_media_alta); cor.append(m.cor)
fig, ax = plt.subplots(figsize=(9.0, 2.5))
y = range(len(bases))[::-1]
ax.barh(y, est, color=AZUL, label="estrutura (fase)")
ax.barh(y, ene, left=est, color=LARANJA, label="energia")
ax.barh(y, cor, left=[a + b for a, b in zip(est, ene)], color=VERDE, label="cor")
for yi, a, b_, c in zip(y, est, ene, cor):
    ax.text(a / 2, yi, f"{a:.0f}%", ha="center", va="center", color="white", fontweight="bold")
    ax.text(a + b_ + c / 2, yi, f"{c:.0f}%", ha="center", va="center", color="white", fontweight="bold")
ax.set_yticks(list(y), bases)
ax.set_xlim(0, 100)
ax.set_xlabel("% do risco do JPEG padrão previsto pelo IRE")
ax.legend(ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1.0), frameon=False)
ax.grid(False)
fig.savefig(OUT / "g_jpeg_risco.png")
plt.close(fig)

# 6) re-treinar resolve? (CIFAR-10, 5 modelos x 3 sementes)
lab = ["Unsharp\n1,0", "Laplac.\n0,5", "Gauss.\nσ=1", "Mediana\nk=3", "Wiener\nk=5", "JPEG\nq=30"]
cong = [91.6, 85.4, 39.3, 80.8, 73.5, 68.5]
bn = [90.3, 89.5, 85.1, 83.4, 83.1, 67.8]
ft = [93.0, 92.7, 89.5, 87.4, 87.2, 80.9]
fig, ax = plt.subplots(figsize=(6.6, 5.4))
x = range(len(lab))
ax.bar([i - 0.27 for i in x], cong, 0.27, color=LARANJA, label="rede original")
ax.bar(list(x), bn, 0.27, color=AMARELO, label="só reajustar estatísticas")
ax.bar([i + 0.27 for i in x], ft, 0.27, color=VERDE, label="re-treinar (ajuste fino)")
ax.axhline(93.8, color=NAVY, lw=2, ls="--")
ax.text(5.45, 95, "sem processar: 93,8%", ha="right", color=NAVY, fontsize=13, fontweight="bold")
ax.set_xticks(list(x), lab, fontsize=12)
ax.set_ylim(30, 100)
ax.set_ylabel("acerto (%)")
ax.set_title("CIFAR-10, média de 5 redes")
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.16), ncol=2, frameon=False, fontsize=12)
ax.grid(axis="x", visible=False)
fig.savefig(OUT / "g_retreino.png")
plt.close(fig)

# 7) funil da revisão sistemática
fig, ax = plt.subplots(figsize=(6.0, 4.6))
etapas = [("Importados (7 bases)", 76, AZUL), ("Lidos na íntegra", 34, AZUL),
          ("Incluídos na revisão", 29, LARANJA), ("Com extração formal", 20, VERDE)]
for i, (t, n, c) in enumerate(etapas):
    w = n / 76
    ax.barh(-i, w, left=(1 - w) / 2, color=c, height=0.75)
    ax.text(0.5, -i, str(n), ha="center", va="center", color="white", fontsize=20, fontweight="bold")
    ax.text(1.03, -i, t, ha="left", va="center", fontsize=14, color="#333333")
ax.set_xlim(0, 1.0)
ax.axis("off")
fig.savefig(OUT / "g_funil.png")
plt.close(fig)

# 8) diagrama do pipeline em PNG (a partir do .dot do artigo)
subprocess.run(["dot", "-Tpng", "-Gdpi=220", "artigo/figuras/pipeline_artigo.dot", "-o",
                str(OUT / "pipeline.png")], check=True)
print("ok")
