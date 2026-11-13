"""Amostras e dados para os slides da apresentação (slide/figuras/ e slide/dados.json).

Usa as técnicas implementadas do zero no projeto (pdi_spectral.techniques) e os resultados da rodada final.
Rodar da raiz do repositório:  PYTHONPATH=src .venv/bin/python slide/gerar_figuras_slide.py
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
from PIL import Image

from pdi_spectral.techniques import apply

OUT = Path("slide/figuras")
OUT.mkdir(parents=True, exist_ok=True)
CAO = "data/imagenette2-320/val/n02102040/ILSVRC2012_val_00008162.JPEG"
IGREJA = "data/imagenette2-320/val/n03028079/ILSVRC2012_val_00003682.JPEG"


def load224(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    s = 256 / min(w, h)
    im = im.resize((round(w * s), round(h * s)), Image.BICUBIC)
    w, h = im.size
    l, t = (w - 224) // 2, (h - 224) // 2
    return np.asarray(im.crop((l, t, l + 224, t + 224)))


def save(arr, name, scale=2):
    im = Image.fromarray(arr)
    im = im.resize((im.width * scale, im.height * scale), Image.LANCZOS)
    im.save(OUT / name)


cao, igreja = load224(CAO), load224(IGREJA)

# 1) doses crescentes de desfoque e de aguçamento
for s in [0.5, 1, 2, 3]:
    save(apply("gaussian", cao, {"sigma": s}), f"cao_gauss_{s}.png")
for a in [0.3, 1, 3]:
    save(apply("unsharp", cao, {"amount": a, "sigma": 1.0}), f"cao_unsharp_{a}.png")
save(cao, "cao_original.png")

# 2) frequências: baixa (formas) e alta (detalhes), na luminância
g = cao.astype(float) @ np.array([0.299, 0.587, 0.114])
F = np.fft.fftshift(np.fft.fft2(g))
fy, fx = np.meshgrid(np.fft.fftshift(np.fft.fftfreq(224)), np.fft.fftshift(np.fft.fftfreq(224)), indexing="ij")
r = np.hypot(fx, fy)
low = np.real(np.fft.ifft2(np.fft.ifftshift(F * (r <= 0.06))))
high = g - low
save(np.clip(g, 0, 255).astype(np.uint8), "freq_cinza.png")
save(np.clip(low, 0, 255).astype(np.uint8), "freq_baixa.png")
save(np.clip(128 + 2.5 * high, 0, 255).astype(np.uint8), "freq_alta.png")
spec = np.log1p(np.abs(F))
spec = (255 * (spec - spec.min()) / (spec.max() - spec.min())).astype(np.uint8)
save(spec, "freq_espectro.png")

# 3) amplitude x fase (Oppenheim & Lim): troca entre cão e igreja, por canal
def swap(a_img, p_img):
    out = np.empty_like(a_img, dtype=float)
    for c in range(3):
        A = np.abs(np.fft.fft2(a_img[..., c].astype(float)))
        P = np.angle(np.fft.fft2(p_img[..., c].astype(float)))
        out[..., c] = np.real(np.fft.ifft2(A * np.exp(1j * P)))
    return np.clip(out, 0, 255).astype(np.uint8)


save(igreja, "igreja_original.png")
save(swap(cao, igreja), "troca_amp_cao_fase_igreja.png")
save(swap(igreja, cao), "troca_amp_igreja_fase_cao.png")

# 4) JPEG: subamostragem de cor (zoom num recorte colorido da igreja)
crop = (slice(100, 160), slice(60, 120))  # telhado vermelho contra o céu azul


def save_zoom(arr, name):
    Image.fromarray(arr).resize((360, 360), Image.NEAREST).save(OUT / name)


for sub in ["jpeg", "jpeg444"]:
    save_zoom(apply(sub, igreja, {"quality": 20})[crop], f"jpeg_{sub}_q20.png")
save_zoom(igreja[crop], "jpeg_original_zoom.png")

# ---- dados para os gráficos nativos ----
R = Path("results")
dados = {}
inet = pd.read_csv(R / "pub_imagenet/analysis/conditions_main.csv")
nomes = {"resnet18": "ResNet-18", "resnet50": "ResNet-50", "vgg16_bn": "VGG-16", "efficientnet_b0": "EffNet-B0",
         "convnext_tiny": "ConvNeXt-T", "vit_b_16": "ViT-B/16", "swin_t": "Swin-T"}
g = inet[inet.technique == "gaussian"].groupby("dose").delta_acc.mean().mul(100)
dados["gauss_inet"] = {"dose": [0.0] + g.index.tolist(), "dacc": [0.0] + g.round(2).tolist()}
# Δacc médio (7 modelos, ImageNet-val) nas doses mostradas nas amostras
def d(tech, dose):
    s = inet[(inet.technique == tech) & np.isclose(inet.dose, dose)].delta_acc.mean() * 100
    return round(float(s), 1)
dados["amostras_inet"] = {f"gauss_{s}": d("gaussian", s) for s in [0.5, 1, 2, 3]}
dados["amostras_inet"].update({f"unsharp_{a}": d("unsharp", a) for a in [0.3, 1, 3]})
dados["amostras_inet"]["jpeg_50"] = d("jpeg", 50)
dados["amostras_inet"]["jpeg444_50"] = d("jpeg444", 50)
print(json.dumps(dados, indent=1))
Path("slide/dados.json").write_text(json.dumps(dados, indent=1))
