"""Testes pedidos para o ICIP, com o mesmo protocolo do artigo (IRE ajustado por imagem; LOTO; R² do flip por condição).

    python scripts/icip_analise.py --runs icip_local_cifar10 icip_local_imagenette --tag local
    python scripts/icip_analise.py --runs pub_cifar10_s0 pub_imagenette_s0 pub_imagenet --tag pub

Precisa de results/<run>/main/<ds>/{predictions,spectral,icip_extras}.parquet (o último vem de
scripts/icip_medidas_extras.py). Saídas em docs/resultados/icip/<teste>_<tag>.csv:

  fase_amplitude  A coerência do IRE é fase ou forma da amplitude? rho = rho_phi · rho_amp (exato).
                  Variantes do IRE: sem coerência; atual (1 − rho, 3 bandas); só fase; só amplitude; fase + amplitude.
  bandas          Sensibilidade às fronteiras das bandas da coerência (esquemas b3, b3lo, b3hi, b2, b4, b6).
  metricas        IRE × métricas de qualidade (PSNR, SSIM, MS-SSIM, VIF, LPIPS, DISTS, energia por banda de Yin,
                  parâmetro nominal, distância entre features). Como no artigo: cada métrica pela média por condição,
                  ajustada por ridge e pela mesma ligação do IRE, em LOTO; vale a melhor das duas.
  perfis          Perfil de vulnerabilidade (parte de cada componente no risco do IRE) e dano observado por família
                  de técnica, por modelo — para comparar ResNet-50 V1 × V2 (mesma arquitetura, treino diferente).
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

from pdi_spectral.thresholds import _r2, fit_ire, ire_prob

R = Path("results")
OUT = Path("docs/resultados/icip")
MAX_ROWS = 150_000
SCHEMES = ["b3", "b3lo", "b3hi", "b2", "b4", "b6"]
FAMILIAS = {"suavização": ["gaussian", "median", "wiener", "bilateral"], "aguçamento": ["unsharp", "laplacian"],
            "JPEG": ["jpeg", "jpeg444"]}


def _ds_dir(run: str) -> Path:
    return next(p for p in (R / run / "main").iterdir() if p.is_dir() and not p.name.startswith("_"))


def load(run: str) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Linhas por (imagem, condição, modelo) com flip e todas as medidas; e as linhas da condição original."""
    d = _ds_dir(run)
    ex = pd.read_parquet(d / "icip_extras.parquet")
    ids = ex.image_id.unique()
    filt = [("image_id", "in", list(ids))]
    pcols = ["image_id", "model", "family", "cond_id", "technique", "level", "dose", "flip", "correct"]
    import pyarrow.parquet as pq

    if "feat_cos" in pq.ParquetFile(d / "predictions.parquet").schema.names:
        pcols.append("feat_cos")
    pred = pd.read_parquet(d / "predictions.parquet", columns=pcols, filters=filt)
    names = pq.ParquetFile(d / "spectral.parquet").schema.names
    scols = [c for c in names if c.startswith(("D_f", "Dc_f", "coh_")) or c in
             ("Dc_dc", "D_low", "D_mid", "D_high", "psnr", "ssim", "lpips")]
    spec = pd.read_parquet(d / "spectral.parquet", columns=["image_id", "cond_id"] + scols, filters=filt)
    bad = R / run / "analysis" / "excluded_flat_images.csv"
    if bad.exists():
        b = set(pd.read_csv(bad).image_id.astype(str))
        pred, spec, ex = (x[~x.image_id.astype(str).isin(b)] for x in (pred, spec, ex))
    orig = pred[pred.cond_id == "original"]
    df = pred[pred.cond_id != "original"].merge(spec, on=["image_id", "cond_id"]).merge(ex, on=["image_id", "cond_id"])
    return df, orig


def _incoh(df: pd.DataFrame, cols: list[str]) -> np.ndarray:
    return np.column_stack([1.0 - np.clip(df[c].to_numpy(float), -1, 1) for c in cols])


def variants(df: pd.DataFrame) -> dict[str, dict[str, np.ndarray]]:
    """Matrizes X >= 0 de cada variante, separadas por grupo (para a decomposição do risco)."""
    lum = sorted(c for c in df.columns if c.startswith("D_f"))
    cor = sorted(c for c in df.columns if c.startswith("Dc_f")) + (["Dc_dc"] if "Dc_dc" in df else [])
    coh = [f"coh_{b}" for b in ("low", "mid", "high")]
    base = {"lum": df[lum].to_numpy(float), "cor": df[cor].to_numpy(float)}

    def b(sch, kind="rho"):
        cols = sorted(c for c in df.columns if c.startswith(f"{kind}_{sch}_"))
        return _incoh(df, cols)

    fa = {
        "sem coerência": {**base},
        "atual: 1−ρ (3 bandas)": {**base, "coerencia": _incoh(df, coh)},
        "só fase: 1−ρ_φ": {**base, "coerencia": b("b3", "rhophi")},
        "só amplitude: 1−ρ_A": {**base, "coerencia": b("b3", "rhoamp")},
        "fase + amplitude": {**base, "coerencia": np.hstack([b("b3", "rhophi"), b("b3", "rhoamp")])},
    }
    bandas = {f"coerência {s}": {**base, "coerencia": b(s)} for s in SCHEMES}
    return {"fase_amplitude": fa, "bandas": bandas}


def _stack(groups: dict[str, np.ndarray]) -> tuple[np.ndarray, list[str]]:
    X = np.clip(np.hstack(list(groups.values())), 0, None)
    lab = sum(([k] * v.shape[1] for k, v in groups.items()), [])
    return X, lab


def loto_ire(g: pd.DataFrame, X: np.ndarray, rng) -> tuple[float, float, pd.DataFrame]:
    y = g.flip.to_numpy(float)
    p = np.full(len(g), np.nan)
    for t in g.technique.unique():
        te = (g.technique == t).to_numpy()
        tr = np.flatnonzero(~te)
        tr = rng.choice(tr, min(len(tr), MAX_ROWS), replace=False)
        p[te] = ire_prob(X[te], fit_ire(X[tr], y[tr], 1e-4, None))
    c = g.assign(p=p).groupby(["cond_id", "technique"])[["flip", "p"]].mean().reset_index()
    return _r2(c.flip.to_numpy(), c.p.to_numpy()), float(c[["flip", "p"]].corr("spearman").iloc[0, 1]), c


def perfil(g: pd.DataFrame, groups: dict[str, np.ndarray], lum_cols: list[str], rng) -> dict[str, float]:
    """Parte de cada componente no IRE médio (média das técnicas), como em scripts/ire_decomposicao.py."""
    X, lab = _stack(groups)
    lab = np.array(lab, dtype=object)
    lab[np.flatnonzero(lab == "lum")] = ["lum_baixa" if int(c[3:]) <= 2 else "lum_media_alta" for c in lum_cols]
    idx = rng.choice(len(g), min(len(g), MAX_ROWS), replace=False)
    th = fit_ire(X[idx], g.flip.to_numpy(float)[idx], 1e-4, None)
    terms = (X ** th[-1]) * th[:-1]
    out = {}
    for t, h in g.groupby("technique").indices.items():
        tot = terms[h].sum(1).mean() + 1e-12
        for k in ("lum_baixa", "lum_media_alta", "cor", "coerencia"):
            out.setdefault(k, []).append(terms[h][:, lab == k].sum(1).mean() / tot)
    return {f"parte_{k}": float(np.mean(v)) for k, v in out.items()}


def task_model(args) -> dict[str, list[dict]]:
    run, model = args
    rng = np.random.default_rng(0)
    df, orig = load(run)
    g = df[df.model == model].reset_index(drop=True)
    o = orig[orig.model == model]
    lum_cols = sorted(c for c in g.columns if c.startswith("D_f"))
    rows = {"fase_amplitude": [], "bandas": [], "perfis": [], "cond": []}
    # checagem: rho_b3 recalculado = coh_* do spectral.parquet
    chk = max(float(np.nanmax(np.abs(g[f"rho_b3_{j}"] - g[f"coh_{b}"]))) for j, b in enumerate(("low", "mid", "high")))
    for teste, vs in variants(g).items():
        for nome, groups in vs.items():
            X, _ = _stack(groups)
            r2, sp, c = loto_ire(g, X, rng)
            rows[teste].append(dict(run=run, model=model, variante=nome, r2=r2, spearman=sp, n_feats=X.shape[1],
                                    max_dif_rho_vs_coh=chk))
            if nome == "atual: 1−ρ (3 bandas)":
                rows["cond"] += c.assign(run=run, model=model).to_dict("records")
                acc0 = o.correct.mean()
                dano = {fam: 100 * (acc0 - g[g.technique.isin(ts)].groupby("cond_id").correct.mean().mean())
                        for fam, ts in FAMILIAS.items()}
                rows["perfis"].append(dict(run=run, model=model, acc_original=100 * acc0,
                                           **{f"dano_{k}_pp": v for k, v in dano.items()},
                                           **perfil(g, groups, lum_cols, rng)))
    print(f"[icip] {run} {model}: ok (máx |ρ_b3 − coh| = {chk:.1e})", flush=True)
    return rows


# --------------------------------------------------------------------------- métricas de qualidade
DIST = {  # distância >= 0 para a mesma ligação do IRE; ridge usa as colunas como estão (o sinal não importa)
    "parâmetro nominal": (["dose_rank"], lambda d: d[["dose_rank"]]),
    "PSNR": (["psnr"], lambda d: 10 ** (-d[["psnr"]] / 10)),
    "SSIM": (["ssim"], lambda d: 1 - d[["ssim"]]),
    "MS-SSIM": (["ms_ssim"], lambda d: 1 - d[["ms_ssim"]]),
    "VIF": (["vif"], lambda d: (1 - d[["vif"]]).abs()),
    "LPIPS": (["lpips"], lambda d: d[["lpips"]]),
    "DISTS": (["dists"], lambda d: d[["dists"]]),
    "energia por banda (Yin)": (["D_low", "D_mid", "D_high"], lambda d: d[["D_low", "D_mid", "D_high"]]),
    "distância entre features*": (["feat_cos"], lambda d: d[["feat_cos"]]),
}


def _ridge():
    from sklearn.linear_model import RidgeCV
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import StandardScaler

    return make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-3, 3, 13)))


def metricas(run: str, cond_ire: pd.DataFrame) -> list[dict]:
    df, _ = load(run)
    cols = sorted({c for v in DIST.values() for c in v[0] if c in df.columns} - {"dose_rank"})
    ct = df.groupby(["model", "cond_id", "technique", "level"])[["flip"] + cols].mean().reset_index()
    ct["dose_rank"] = ct.groupby("technique")["level"].transform(lambda s: (s + 1) / (s.max() + 1))
    rows = []
    for model, g in ct.groupby("model"):
        g = g.reset_index(drop=True)
        y = g.flip.to_numpy()
        for nome, (need, fx) in DIST.items():
            if any(c not in g or g[c].isna().all() for c in need):
                continue
            ok = g[need].notna().all(1).to_numpy()
            h, yy = g[ok].reset_index(drop=True), y[ok]
            Xr, Xl = h[need].to_numpy(float), np.clip(fx(h).to_numpy(float), 0, None)
            pr, pl = np.full(len(h), np.nan), np.full(len(h), np.nan)
            for t in h.technique.unique():
                te = (h.technique == t).to_numpy()
                pr[te] = _ridge().fit(Xr[~te], yy[~te]).predict(Xr[te])
                pl[te] = ire_prob(Xl[te], fit_ire(Xl[~te], yy[~te]))
            r_r, r_l = _r2(yy, pr), _r2(yy, pl)
            rows.append(dict(run=run, model=model, preditor=nome, r2_ridge=r_r, r2_mesma_ligacao=r_l,
                             r2=np.nanmax([r_r, r_l]), n_cond=len(h)))
        c = cond_ire[(cond_ire.run == run) & (cond_ire.model == model)]
        if len(c):
            rows.append(dict(run=run, model=model, preditor="IRE (este trabalho)", r2=_r2(c.flip.to_numpy(), c.p.to_numpy()),
                             n_cond=len(c)))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", nargs="+", required=True)
    ap.add_argument("--tag", default="local")
    ap.add_argument("--jobs", type=int, default=4)
    a = ap.parse_args()
    tasks = []
    for run in a.runs:
        models = pd.read_parquet(_ds_dir(run) / "predictions.parquet", columns=["model"]).model.unique()
        tasks += [(run, m) for m in sorted(models)]
    with ProcessPoolExecutor(min(a.jobs, len(tasks))) as ex:
        res = list(ex.map(task_model, tasks))
    OUT.mkdir(parents=True, exist_ok=True)
    tabs = {k: pd.DataFrame([r for x in res for r in x[k]]) for k in ("fase_amplitude", "bandas", "perfis", "cond")}
    tabs["metricas"] = pd.DataFrame([r for run in a.runs for r in metricas(run, tabs["cond"])])
    sufixo = f"_{a.tag}" if a.tag else ""          # --tag "" grava sem sufixo (bandas.csv, ...)
    for k in ("fase_amplitude", "bandas", "perfis", "metricas"):
        tabs[k].to_csv(OUT / f"{k}{sufixo}.csv", index=False)
    pd.set_option("display.width", 200)
    for k, col in (("fase_amplitude", "variante"), ("bandas", "variante"), ("metricas", "preditor")):
        print(f"\n== {k} (R² LOTO do flip por condição, média dos modelos)")
        print(tabs[k].groupby([col, "run"]).r2.mean().unstack().round(3).to_string())
    print("\n== perfis (por modelo)")
    print(tabs["perfis"].round(3).to_string(index=False))
    print(f"\nCSVs em {OUT}/*{sufixo}.csv")


if __name__ == "__main__":
    main()
