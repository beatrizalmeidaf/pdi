"""Demonstrações da fórmula (IRE) e gráficos extras para a apresentação final.

- Mesmo PSNR, dano diferente: pares reais de condições do ImageNet-val com PSNR igual e flip muito diferente.
- Anatomia: o que cada termo do IRE mede numa foto (diferença, espectro da diferença, perda de coerência).
- Calculadora: o IRE calculado de verdade numa foto, com os pesos aprendidos da ResNet-50 no ImageNet-val.
- Gráficos da revisão (qualidade dos estudos, corpus), da curva risco -> probabilidade e da cobertura da dose segura.
- Recortes (sem título embutido) de figuras do projeto usadas nos slides.

Rodar da raiz:  PYTHONPATH=src .venv/bin/python slide/gerar_demos_slide.py
"""
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from PIL import Image

from pdi_spectral.spectral import SpectralAnalyzer, SpectralConfig
from pdi_spectral.techniques import apply

OUT = Path("slide/figuras")
AZUL, LARANJA, VERDE, CINZA, AMARELO, NAVY, ROXO = "#005CA1", "#E0661F", "#16A06F", "#9AA6B5", "#F2B132", "#0A3D6B", "#7D4CC9"
plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 15, "axes.titlesize": 15, "axes.labelsize": 15,
    "xtick.labelsize": 14, "ytick.labelsize": 14, "legend.fontsize": 13, "axes.spines.top": False,
    "axes.spines.right": False, "axes.edgecolor": "#888888", "axes.titleweight": "bold",
    "axes.titlecolor": "#333333", "axes.labelcolor": "#333333", "xtick.color": "#333333",
    "ytick.color": "#333333", "axes.grid": True, "grid.color": "#E3E3E3", "grid.linewidth": 0.8,
    "savefig.dpi": 200, "savefig.bbox": "tight", "savefig.facecolor": "white",
})
CAO = "data/imagenette2-320/val/n02102040/ILSVRC2012_val_00008162.JPEG"
R = Path("results/pub_imagenet/analysis")


def br(v, nd=1):
    return f"{v:.{nd}f}".replace(".", ",")


def load224(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    s = 256 / min(w, h)
    im = im.resize((round(w * s), round(h * s)), Image.BICUBIC)
    w, h = im.size
    l, t = (w - 224) // 2, (h - 224) // 2
    return np.asarray(im.crop((l, t, l + 224, t + 224)))


def save_tile(arr, name):
    Image.fromarray(arr).resize((448, 448), Image.LANCZOS).save(OUT / name)


cao = load224(CAO)
cond = pd.read_csv(R / "conditions_main.csv")
pred = pd.read_csv(R / "ire_condition_predictions.csv")
dados = {}

# ---------------------------------------------------------------- 1) mesmo PSNR, dano diferente
PARES = [("hist_eq@2", "jpeg@10"), ("unsharp@4", "bilateral@4")]
TEC = {"hist_eq": ("hist_eq", lambda d: {"alpha": d}), "jpeg": ("jpeg", lambda d: {"quality": int(round(100 - d)) if d <= 100 and d > 1 else int(d)}),
       "unsharp": ("unsharp", lambda d: {"amount": d, "sigma": 1.0}), "bilateral": ("bilateral", None)}
m = cond.groupby(["cond_id", "technique", "dose"])[["psnr", "flip"]].mean().reset_index()
p = pred.groupby("cond_id").p_loto.mean()
params = {"hist_eq@2": ("hist_eq", {"alpha": 0.2}), "jpeg@10": ("jpeg", {"quality": 40}),
          "unsharp@4": ("unsharp", {"amount": 0.75, "sigma": 1.0}), "bilateral@4": ("bilateral", {"sigma_s": 3.0, "sigma_r": 0.15})}
dados["mesmo_psnr"] = {}
for c in sum(PARES, ()):
    row = m[m.cond_id == c].iloc[0]
    dados["mesmo_psnr"][c] = {"psnr": round(float(row.psnr), 1), "flip": round(float(row.flip) * 100, 1),
                              "ire": round(float(p[c]) * 100, 1), "dose": float(row.dose)}
    t, kw = params[c]
    save_tile(apply(t, cao, kw), f"demo_{c.replace('@', '_')}.png")
print(json.dumps(dados["mesmo_psnr"], indent=1))

# ---------------------------------------------------------------- 2) espectro e coerência na foto
an = SpectralAnalyzer(SpectralConfig(), (224, 224))
x = cao[None]


def feats(y):
    return {k: float(v[0]) for k, v in an.compare(x, y[None], with_quality=True).items()}


def luma(a):
    return a.astype(float) @ np.array([0.299, 0.587, 0.114])


fig, axs = plt.subplots(2, 3, figsize=(10.5, 7.0), gridspec_kw={"width_ratios": [1, 1, 1.05]})
for i, c in enumerate(["unsharp@4", "bilateral@4"]):
    t, kw = params[c]
    y = apply(t, cao, kw)
    f = feats(y)
    d = luma(y) - luma(cao)
    axs[i, 0].imshow(np.clip(128 + 6 * d, 0, 255), cmap="gray", vmin=0, vmax=255)
    Fd = np.fft.fftshift(np.abs(np.fft.fft2(d * np.outer(np.hanning(224), np.hanning(224)))))
    axs[i, 1].imshow(np.log1p(Fd), cmap="magma")
    inc = [1 - f["coh_low"], 1 - f["coh_mid"], 1 - f["coh_high"]]
    axs[i, 2].bar(["baixa", "média", "alta"], inc, color=[AZUL, LARANJA, VERDE])
    axs[i, 2].set_ylim(0, 0.55)
    for k, v in enumerate(inc):
        axs[i, 2].text(k, v + 0.015, br(v, 3), ha="center", fontsize=13)
    nome = "Aguçamento (unsharp 0,75)" if i == 0 else "Bilateral (σs = 3)"
    axs[i, 0].set_ylabel(nome, fontsize=14, fontweight="bold")
    for a in axs[i, :2]:
        a.set_xticks([]); a.set_yticks([]); a.grid(False)
    axs[i, 2].grid(axis="x", visible=False)
axs[0, 0].set_title("o que mudou\n(diferença ampliada)")
axs[0, 1].set_title("onde mudou\n(espectro da diferença)")
axs[0, 2].set_title("perda de estrutura\n(1 − coerência)")
fig.tight_layout()
fig.savefig(OUT / "d_anatomia.png")
plt.close(fig)

# ---------------------------------------------------------------- 3) calculadora: IRE da ResNet-50 nesta foto
W = pd.read_csv(R / "ire_weights.csv")
W = W[(W.model == "resnet50") & (W.fit == "all")].set_index("feature").w
gamma = W.pop("_gamma")
calc = []
casos = [("unsharp@4", "Aguçamento\n(unsharp 0,75)"), ("hist_eq@2", "Equalização\n(α = 0,2)"),
         ("bilateral@4", "Bilateral\n(σs = 3)"), ("jpeg@10", "JPEG\n(qualidade 40)")]
for c, rot in casos:
    t, kw = params[c]
    f = feats(apply(t, cao, kw))
    val = lambda k: (max(1 - min(max(f["coh_" + k[6:]], -1), 1), 0) if k.startswith("incoh_") else max(f[k], 0))
    comp = {"energia": 0.0, "cor": 0.0, "estrutura": 0.0}
    for k, w in W.items():
        if w <= 0:
            continue
        g = "estrutura" if k.startswith("incoh") else ("cor" if k.startswith("Dc") else "energia")
        comp[g] += w * val(k) ** gamma
    ire = sum(comp.values())
    obs = cond[(cond.model == "resnet50") & (cond.cond_id == c)].flip.iloc[0] * 100
    calc.append(dict(cond=c, rotulo=rot, **comp, ire=ire, p=100 * (1 - np.exp(-ire)), obs=obs, psnr=f["psnr"]))
calc = pd.DataFrame(calc)
print(calc.round(3).to_string())
dados["calculadora"] = calc.drop(columns="rotulo").round(4).to_dict(orient="records")
fig, ax = plt.subplots(figsize=(10.0, 4.3))
yy = np.arange(len(calc))[::-1]
left = np.zeros(len(calc))
for comp, cor in [("estrutura", LARANJA), ("energia", AZUL), ("cor", VERDE)]:
    ax.barh(yy, calc[comp], left=left, color=cor, label=comp, height=0.6)
    left += calc[comp].values
for yi, (_, r) in zip(yy, calc.iterrows()):
    ax.text(r.ire + 0.006, yi, f"risco {br(r.ire, 2)}  →  P(mudar) ≈ {br(r.p, 0)}%", va="center", fontsize=14,
            fontweight="bold", color=NAVY)
ax.set_yticks(yy, calc.rotulo)
ax.set_xlim(0, calc.ire.max() * 1.9)
ax.set_xlabel("risco calculado pelo IRE (ResNet-50), nesta foto")
ax.legend(ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1.0), frameon=False)
ax.grid(axis="y", visible=False)
fig.savefig(OUT / "d_calculadora.png")
plt.close(fig)

# ---------------------------------------------------------------- 4) risco -> probabilidade
r = np.linspace(0, 3, 300)
fig, ax = plt.subplots(figsize=(6.2, 4.6))
ax.plot(r, 100 * (1 - np.exp(-r)), color=LARANJA, lw=3.5)
for rv, dx, dy in [(0.01, 0.45, 2), (0.1, 0.45, 12), (0.5, 0.25, -12), (1.0, 0.25, -10), (2.0, 0.15, -12)]:
    pv = 100 * (1 - np.exp(-rv))
    ax.plot([rv], [pv], "o", color=NAVY, ms=8)
    ax.annotate(f"risco {br(rv, 2)} → {br(pv, 0)}%", (rv, pv), (rv + dx, pv + dy), fontsize=13, color=NAVY,
                arrowprops=dict(arrowstyle="-", color="#999999"))
ax.set_xlabel("risco (soma dos três termos)")
ax.set_ylabel("chance de a rede mudar de ideia (%)")
ax.set_ylim(0, 100)
fig.savefig(OUT / "d_risco_prob.png")
plt.close(fig)

# ---------------------------------------------------------------- 5) revisão: qualidade dos estudos (n = 20)
crit = ["Q1 métricas\nquantitativas", "Q2 mecanismo\nexplicativo", "Q3 análise\nem frequência", "Q4 vários\ndatasets",
        "Q5 várias\narquiteturas", "Q6 código ou\ndados"]
sim, par, nao = [20, 20, 12, 16, 16, 10], [0, 0, 2, 0, 0, 0], [0, 0, 6, 4, 4, 10]
fig, ax = plt.subplots(figsize=(6.4, 4.8))
yy = np.arange(len(crit))[::-1]
ax.barh(yy, sim, color=VERDE, label="Sim")
ax.barh(yy, par, left=sim, color=AMARELO, label="Parcial")
ax.barh(yy, nao, left=np.add(sim, par), color=CINZA, label="Não")
for yi, s_ in zip(yy, sim):
    ax.text(s_ / 2, yi, str(s_), ha="center", va="center", color="white", fontweight="bold")
ax.set_yticks(yy, crit, fontsize=12)
ax.set_xlim(0, 20)
ax.set_xlabel("estudos (de 20 com extração formal)")
ax.legend(ncol=3, loc="lower center", bbox_to_anchor=(0.45, 1.0), frameon=False)
ax.grid(axis="y", visible=False)
fig.savefig(OUT / "r_qualidade.png")
plt.close(fig)

# ---------------------------------------------------------------- 6) revisão: o corpus (n = 20)
fig, axs = plt.subplots(1, 2, figsize=(7.4, 3.6))
axs[0].bar(["misto", "piora", "melhora"], [14, 5, 1], color=[AMARELO, LARANJA, VERDE])
axs[0].set_title("efeito relatado")
axs[1].bar(["2016–18", "2019–21", "2022–26"], [6, 10, 4], color=AZUL)
axs[1].set_title("ano de publicação")
for a, vals in zip(axs, [[14, 5, 1], [6, 10, 4]]):
    for k, v in enumerate(vals):
        a.text(k, v + 0.2, str(v), ha="center", fontsize=14, fontweight="bold")
    a.set_ylim(0, 16); a.grid(axis="x", visible=False); a.tick_params(axis="x", labelsize=13)
fig.tight_layout()
fig.savefig(OUT / "r_corpus.png")
plt.close(fig)

# ---------------------------------------------------------------- 7) dose segura: cobertura
bases = ["CIFAR-10", "Imagenette", "ImageNet"]
fig, ax = plt.subplots(figsize=(6.2, 4.4))
xx = np.arange(3)
ax.bar(xx - 0.2, [38, 36, 57], 0.4, color=CINZA, label="sem margem")
ax.bar(xx + 0.2, [93, 93, 93], 0.4, color=VERDE, label="com margem conformal")
for k, (a, b) in enumerate(zip([38, 36, 57], [93, 93, 93])):
    ax.text(k - 0.2, a + 2, f"{a}%", ha="center", fontsize=13)
    ax.text(k + 0.2, b + 2, f"{b}%", ha="center", fontsize=13, fontweight="bold")
ax.set_xticks(xx, bases)
ax.set_ylim(0, 110)
ax.set_ylabel("técnicas novas seguras\nem todas as redes (%)")
ax.legend(loc="upper left", frameon=False, ncol=2, bbox_to_anchor=(0, 1.12))
ax.grid(axis="x", visible=False)
fig.savefig(OUT / "d_cobertura.png")
plt.close(fig)

# ---------------------------------------------------------------- 8) recortes de figuras do projeto (sem o título)
for nome, topo in [("janelas_operacionais", 150), ("tradeoff_brisque", 170), ("cnn_vit", 150)]:
    im = Image.open(f"docs/figures/{nome}.png").convert("RGB")
    im.crop((0, topo, im.width, im.height)).save(OUT / f"p_{nome}.png")

Path("slide/dados_demos.json").write_text(json.dumps(dados, indent=1, ensure_ascii=False))
print("ok")
