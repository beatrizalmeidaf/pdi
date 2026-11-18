"""Material didático da apresentação (para quem nunca viu o assunto).

- Cada técnica aplicada na mesma foto (zoom), para mostrar o que ela faz.
- Espectro antes e depois de desfocar, aguçar e comprimir + "quanto de cada frequência" (perfil radial).
- Exemplos das três bases (CIFAR-10 em 32 px, Imagenette, ImageNet) e a mesma foto em 32 e 224 px.
- Nossa implementação × OpenCV (e a diferença ampliada).
- O "oráculo": apagar uma faixa de frequência (baixa ou alta).
- PSNR na prática: original, processada e mapa de diferença.
- Subamostragem de cor do JPEG (canal de cor em resolução inteira × metade).
- Estudos da revisão (antes → depois), R² ilustrado e os três ingredientes da fórmula numa foto.

Rodar da raiz:  PYTHONPATH=src .venv/bin/python slide/gerar_didatico_slide.py
"""
import glob
import json
import pickle
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image

from pdi_spectral.techniques import apply

OUT = Path("slide/figuras")
AZUL, LARANJA, VERDE, CINZA, AMARELO, NAVY, ROXO = "#005CA1", "#E0661F", "#16A06F", "#9AA6B5", "#F2B132", "#0A3D6B", "#7D4CC9"
plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 15, "axes.titlesize": 15, "axes.labelsize": 15,
    "xtick.labelsize": 13, "ytick.labelsize": 13, "legend.fontsize": 13, "axes.spines.top": False,
    "axes.spines.right": False, "axes.edgecolor": "#888888", "axes.titleweight": "bold",
    "axes.titlecolor": "#333333", "axes.labelcolor": "#333333", "xtick.color": "#333333",
    "ytick.color": "#333333", "axes.grid": True, "grid.color": "#E3E3E3", "grid.linewidth": 0.8,
    "savefig.dpi": 200, "savefig.bbox": "tight", "savefig.facecolor": "white",
})
CAO = "data/imagenette2-320/val/n02102040/ILSVRC2012_val_00008162.JPEG"
IGREJA = "data/imagenette2-320/val/n03028079/ILSVRC2012_val_00003682.JPEG"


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


def salvar(arr, nome, lado=448, nearest=False):
    Image.fromarray(arr).resize((lado, lado), Image.NEAREST if nearest else Image.LANCZOS).save(OUT / nome)


def luma(a):
    return a.astype(float) @ np.array([0.299, 0.587, 0.114])


def psnr(a, b):
    mse = np.mean((a.astype(float) - b.astype(float)) ** 2)
    return 10 * np.log10(255 ** 2 / mse)


cao, igreja = load224(CAO), load224(IGREJA)
ZOOM = (slice(10, 122), slice(56, 168))  # rosto do cachorro, para ver o efeito de perto
dados = {}

# ---------------------------------------------------------------- 1) o que cada técnica faz (zoom)
TECS = {
    "original": None,
    "gaussiano": ("gaussian", {"sigma": 2.0}), "mediana": ("median", {"k": 7}),
    "bilateral": ("bilateral", {"sigma_s": 3.0, "sigma_r": 0.15}), "wiener": ("wiener", {"k": 7}),
    "unsharp": ("unsharp", {"amount": 2.0, "sigma": 1.0}), "laplaciano": ("laplacian", {"c": 0.75}),
    "equalizacao": ("hist_eq", {"alpha": 1.0}), "clahe": ("clahe", {"clip_limit": 4.0}),
    "jpeg": ("jpeg", {"quality": 10}), "reamostragem": ("sr_bicubic", {"scale": 4}),
}
for nome, tk in TECS.items():
    y = cao if tk is None else apply(tk[0], cao, tk[1])
    salvar(y[ZOOM], f"t_{nome}.png", 360)

# ---------------------------------------------------------------- 2) espectro: desfocar, aguçar, comprimir
win = np.outer(np.hanning(224), np.hanning(224))
fy, fx = np.meshgrid(np.fft.fftfreq(224), np.fft.fftfreq(224), indexing="ij")
r = np.hypot(fx, fy)
bins = np.linspace(0, 0.5, 26)


def espectro(a):
    g = luma(a)
    return np.abs(np.fft.fft2((g - g.mean()) * win)) ** 2


casos = [("original", cao, NAVY), ("desfocar (gaussiano σ 2)", apply("gaussian", cao, {"sigma": 2.0}), LARANJA),
         ("aguçar (unsharp 2)", apply("unsharp", cao, {"amount": 2.0, "sigma": 1.0}), VERDE),
         ("comprimir (JPEG q 10)", apply("jpeg", cao, {"quality": 10}), ROXO)]
P0 = espectro(cao)
vmin, vmax = np.log1p(P0).min() + 2, np.log1p(P0).max()
for i, (nome, y, _) in enumerate(casos):
    P = np.fft.fftshift(np.log1p(espectro(y)))
    P = np.clip((P - vmin) / (vmax - vmin), 0, 1)
    Image.fromarray((plt.cm.magma(P)[..., :3] * 255).astype(np.uint8)).resize((448, 448)).save(OUT / f"esp_{i}.png")
    salvar(y, f"esp_img_{i}.png")
fig, ax = plt.subplots(figsize=(7.2, 4.2))
for nome, y, cor in casos:
    P = espectro(y)
    perf = [P[(r > a) & (r <= b)].sum() for a, b in zip(bins[:-1], bins[1:])]
    ax.semilogy(0.5 * (bins[:-1] + bins[1:]), perf, color=cor, lw=3 if nome == "original" else 2.5,
                ls="--" if nome == "original" else "-", label=nome)
ax.axvspan(0, 0.1, color="#EAF1F8", zorder=0)
ax.text(0.05, ax.get_ylim()[0] * 3, "baixas\n(formas)", ha="center", fontsize=12, color=AZUL)
ax.text(0.42, ax.get_ylim()[0] * 3, "altas\n(detalhes)", ha="center", fontsize=12, color=AZUL)
ax.set_xlabel("frequência  (graves → agudos)")
ax.set_ylabel("quanto existe (escala log)")
ax.set_yticklabels([])
ax.legend(loc="upper right", frameon=False, fontsize=12)
fig.savefig(OUT / "esp_perfil.png")
plt.close(fig)

# ---------------------------------------------------------------- 3) as bases de dados
with open("data/cifar10/cifar-10-batches-py/test_batch", "rb") as f:
    cif = pickle.load(f, encoding="bytes")
X = cif[b"data"].reshape(-1, 3, 32, 32).transpose(0, 2, 3, 1)
lab = np.array(cif[b"labels"])
nomes_cifar = ["avião", "carro", "pássaro", "gato", "cervo", "cachorro", "sapo", "cavalo", "navio", "caminhão"]
for k, c in enumerate([0, 1, 3, 5, 7, 8]):
    salvar(X[np.flatnonzero(lab == c)[3]], f"base_cifar_{k}.png", 256, nearest=True)
dados["cifar_rotulos"] = [nomes_cifar[c] for c in [0, 1, 3, 5, 7, 8]]
nette = sorted(glob.glob("data/imagenette2-320/val/*/"))
for k, d in enumerate([nette[i] for i in [0, 2, 5, 8]]):
    salvar(load224(sorted(glob.glob(d + "*.JPEG"))[4]), f"base_nette_{k}.png", 256)
inet = sorted(glob.glob("data/imagenet/val/*/"))
for k, d in enumerate([inet[i] for i in [130, 340, 560, 880]]):
    salvar(load224(sorted(glob.glob(d + "*.JPEG"))[0]), f"base_inet_{k}.png", 256)
pequeno = np.asarray(Image.fromarray(cao).resize((32, 32), Image.BICUBIC))
salvar(pequeno, "base_cao32.png", 448, nearest=True)
salvar(cao, "base_cao224.png", 448)

# ---------------------------------------------------------------- 4) nossa implementação × OpenCV
nossa = apply("bilateral", cao, {"sigma_s": 3.0, "sigma_r": 0.15})
ref = apply("bilateral", cao, {"sigma_s": 3.0, "sigma_r": 0.15}, backend="reference")
dif = np.abs(nossa.astype(float) - ref.astype(float)).mean(2)
salvar(nossa[ZOOM], "verif_nossa.png", 360)
salvar(ref[ZOOM], "verif_opencv.png", 360)
dmap = np.clip(dif[ZOOM] * 20, 0, 255).astype(np.uint8)
salvar(np.stack([255 - dmap] * 3, -1), "verif_dif.png", 360)
dados["verif"] = {"dif_media": round(float(dif.mean()), 2), "psnr": round(float(psnr(nossa, ref)), 1)}

# ---------------------------------------------------------------- 5) oráculo: apagar uma faixa de frequência


def apaga_faixa(a, lo, hi):
    out = np.empty(a.shape, float)
    m = ~((r > lo) & (r <= hi))
    m[0, 0] = True
    for c in range(3):
        out[..., c] = np.real(np.fft.ifft2(np.fft.fft2(a[..., c].astype(float)) * m))
    return np.clip(out, 0, 255).astype(np.uint8)


salvar(apaga_faixa(cao, 0.0, 0.06), "oraculo_sem_baixa.png")
salvar(apaga_faixa(cao, 0.25, 0.75), "oraculo_sem_alta.png")
for nome, (lo, hi) in {"mask_baixa": (0.0, 0.06), "mask_alta": (0.25, 0.75)}.items():
    m = ~((np.fft.fftshift(r) > lo) & (np.fft.fftshift(r) <= hi))
    img = np.where(m, 235, 40).astype(np.uint8)
    salvar(np.stack([img] * 3, -1), f"oraculo_{nome}.png", 300, nearest=True)

# ---------------------------------------------------------------- 6) PSNR na prática
jp = apply("jpeg", cao, {"quality": 40})
eq = apply("hist_eq", cao, {"alpha": 0.2})
for nome, y in [("jpeg", jp), ("eq", eq)]:
    d = np.abs(luma(y) - luma(cao))
    salvar(np.stack([np.clip(255 - 8 * d, 0, 255).astype(np.uint8)] * 3, -1), f"psnr_dif_{nome}.png", 360)
dados["psnr_foto"] = {"jpeg": round(float(psnr(cao, jp)), 1), "eq": round(float(psnr(cao, eq)), 1)}

# ---------------------------------------------------------------- 7) subamostragem de cor (4:2:0)
def cr(a):
    x = a.astype(float) / 255
    return 0.5 * x[..., 0] - 0.418688 * x[..., 1] - 0.081312 * x[..., 2]


crop = (slice(104, 136), slice(70, 102))  # borda do telhado vermelho contra o céu
C_ = cr(igreja)[crop]
meia = np.kron(C_.reshape(16, 2, 16, 2).mean((1, 3)), np.ones((2, 2)))
for nome, c in [("cor_inteira", C_), ("cor_metade", meia)]:
    v = np.clip((c + 0.5) * 255, 0, 255).astype(np.uint8)
    rgb = (plt.cm.RdBu_r(v / 255.0)[..., :3] * 255).astype(np.uint8)
    salvar(rgb, f"jpeg_{nome}.png", 320, nearest=True)
salvar(igreja[crop], "jpeg_cor_original.png", 320, nearest=True)

# ---------------------------------------------------------------- 8) revisão: estudos antes → depois
estudos = [("Desfoque forte\n(VGG-16, ImageNet, top-5)", 90.9, 61.0), ("Desfoque muito forte\n(VGG-16, ImageNet, top-5)", 90.9, 17.4),
           ("Rede que tira ruído em foto limpa\n(Inception-v3, ImageNet)", 76.7, 58.3),
           ("Filtro passa-baixa só no teste\n(CIFAR-10)", 93.0, 27.5), ("CLAHE: equalização local\n(ResNet-50, ImageNet)", 76.1, 76.5)]
fig, ax = plt.subplots(figsize=(8.6, 4.6))
for i, (t, a, b) in enumerate(estudos):
    y = len(estudos) - 1 - i
    cor = VERDE if b > a else LARANJA
    ax.plot([a, b], [y, y], color=cor, lw=4, zorder=1)
    ax.scatter([a], [y], color=NAVY, s=110, zorder=2)
    ax.scatter([b], [y], color=cor, s=110, zorder=2)
    if b > a:
        ax.text(a - 2, y + 0.25, f"{br(a)}% → {br(b)}% (melhora pouco)", fontsize=12, color=cor, ha="right", fontweight="bold")
    else:
        ax.text(a + 1.5, y + 0.22, f"{br(a)}%", fontsize=12, color=NAVY)
        ax.text(b - 1.5, y + 0.22, f"{br(b)}%", fontsize=12, color=cor, ha="right", fontweight="bold")
ax.set_yticks(range(len(estudos))[::-1], [e[0] for e in estudos], fontsize=12)
ax.set_xlim(0, 100)
ax.scatter([], [], color=NAVY, s=80, label="antes da técnica")
ax.scatter([], [], color=LARANJA, s=80, label="depois (piorou)")
ax.scatter([], [], color=VERDE, s=80, label="depois (melhorou)")
ax.legend(loc="lower center", bbox_to_anchor=(0.45, 1.0), ncol=3, frameon=False, fontsize=12)
ax.set_xlabel("acerto da rede (%)")
ax.grid(axis="y", visible=False)
fig.savefig(OUT / "r_estudos.png")
plt.close(fig)

# ---------------------------------------------------------------- 9) R² ilustrado (dados sintéticos, só para explicar)
rng = np.random.default_rng(0)
xv = rng.uniform(0, 40, 60)
fig, axs = plt.subplots(1, 2, figsize=(8.4, 3.8), sharey=True)
for a, ruido, titulo in [(axs[0], 18, "R² ≈ 0,1: previsão quase chute"), (axs[1], 3, "R² ≈ 0,9: previsão boa")]:
    yv = xv + rng.normal(0, ruido, xv.size)
    a.scatter(xv, yv, color=AZUL if ruido < 10 else CINZA, s=28)
    a.plot([0, 40], [0, 40], color=LARANJA, lw=2)
    a.set_title(titulo, fontsize=13)
    a.set_xlabel("dano real")
    a.set_xlim(0, 40); a.set_ylim(-20, 60)
axs[0].set_ylabel("dano previsto")
fig.text(0.5, -0.04, "exemplo ilustrativo (dados inventados para explicar o conceito)", ha="center", fontsize=11, color="#777777")
fig.tight_layout()
fig.savefig(OUT / "r2_ilustrado.png")
plt.close(fig)

# ---------------------------------------------------------------- 10) os três ingredientes da fórmula (JPEG q 40)
def cbcr(a):
    x = a.astype(float) / 255
    cb = -0.168736 * x[..., 0] - 0.331264 * x[..., 1] + 0.5 * x[..., 2]
    return np.hypot(cb, cr(a))


d_luma = np.abs(luma(jp) - luma(cao))
d_cor = np.abs(cbcr(jp) - cbcr(cao)) * 255
salvar(np.stack([np.clip(255 - 8 * d_luma, 0, 255).astype(np.uint8)] * 3, -1), "ingr_energia.png", 360)
salvar(np.stack([np.clip(255 - 12 * d_cor, 0, 255).astype(np.uint8)] * 3, -1), "ingr_cor.png", 360)
salvar(jp, "ingr_jpeg.png", 360)

Path("slide/dados_didatico.json").write_text(json.dumps(dados, indent=1, ensure_ascii=False))
print(json.dumps(dados, indent=1, ensure_ascii=False))
