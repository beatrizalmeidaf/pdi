"""Comparação justa: todos os preditores com a MESMA função de ligação e o MESMO ajuste do IRE.

Cada métrica m (>= 0, maior = mais perturbação) entra em  P(flip) = 1 - exp(-sum_j w_j m_j^gamma),  w >= 0,
ajustada por máxima verossimilhança binomial no flip por condição (thresholds.fit_ire), por modelo,
em leave-one-technique-out. É o mesmo alvo e o mesmo protocolo do IRE; as métricas escalares ganham 2 parâmetros
(w, gamma), a energia por banda de Yin et al. ganha 3 pesos + gamma.

Transformações para "distância" (monótonas, não mudam a ordem):
  PSNR  -> 10^(-PSNR/10)   (MSE normalizado)
  SSIM  -> 1 - SSIM
  LPIPS, distância cosseno entre features, parâmetro nominal (posto da dose) -> como estão

O IRE é o do artigo (ajustado por imagem, LOTO), lido de analysis/ire_summary.csv.
Saída: docs/resultados/pub/preditores_mesma_ligacao.csv e resumo no stdout.
"""
from pathlib import Path

import numpy as np
import pandas as pd

from pdi_spectral.thresholds import fit_ire, ire_prob

R = Path("results")
OUT = Path("docs/resultados/pub/preditores_mesma_ligacao.csv")
RUNS = {"cifar10": [f"pub_cifar10_s{s}" for s in range(3)],
        "imagenette": [f"pub_imagenette_s{s}" for s in range(3)],
        "imagenet_val": ["pub_imagenet"]}

PRED = {
    "parâmetro nominal": lambda d: d[["dose_rank"]].to_numpy(float),
    "PSNR": lambda d: (10 ** (-d[["psnr"]].to_numpy(float) / 10)),
    "SSIM": lambda d: 1 - d[["ssim"]].to_numpy(float),
    "LPIPS": lambda d: d[["lpips"]].to_numpy(float),
    "energia por banda (Yin)": lambda d: d[["D_low", "D_mid", "D_high"]].to_numpy(float),
    "distância entre features": lambda d: d[["feat_cos"]].to_numpy(float),
}


def r2(y, yhat):
    return 1 - ((y - yhat) ** 2).sum() / ((y - y.mean()) ** 2).sum()


def loto_same_link(d, fx):
    X = np.clip(np.nan_to_num(fx(d), nan=0.0), 0, None)
    y = d.flip.to_numpy(float)
    yhat = np.full_like(y, np.nan)
    for t in d.technique.unique():
        te = (d.technique == t).to_numpy()
        yhat[te] = ire_prob(X[te], fit_ire(X[~te], y[~te]))
    return r2(y, yhat)


def main():
    rows = []
    for base, runs in RUNS.items():
        for run in runs:
            a = R / run / "analysis"
            ct = pd.read_csv(a / "conditions_main.csv")
            ire = pd.read_csv(a / "ire_summary.csv")
            for model, d in ct.groupby("model"):
                d = d.reset_index(drop=True)
                for name, fx in PRED.items():
                    cols_ok = True
                    try:
                        val = loto_same_link(d, fx)
                    except KeyError:
                        cols_ok = False
                    if cols_ok:
                        rows.append(dict(base=base, run=run, model=model, predictor=name, r2=val))
                m = ire[ire.model == model]
                if len(m):
                    rows.append(dict(base=base, run=run, model=model, predictor="IRE", r2=float(m.r2_p_loto.iloc[0])))
    res = pd.DataFrame(rows)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    res.to_csv(OUT, index=False)
    # média dos modelos por run, depois média ± dp entre sementes
    per_run = res.groupby(["base", "run", "predictor"]).r2.mean().reset_index()
    tab = per_run.groupby(["base", "predictor"]).r2.agg(["mean", "std"]).reset_index()
    piv = tab.pivot(index="predictor", columns="base", values="mean")[["cifar10", "imagenette", "imagenet_val"]]
    print(piv.sort_values("imagenet_val", ascending=False).round(2).to_string())
    print("\nmin–max por modelo:")
    mm = res.groupby(["base", "predictor", "model"]).r2.mean().groupby(["base", "predictor"]).agg(["min", "max"])
    print(mm.round(2).to_string())


if __name__ == "__main__":
    main()
