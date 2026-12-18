"""As conclusões do artigo valem para redes com treino moderno? Arquitetura fixa, só o treino muda.

    python scripts/ijcnn_treino_moderno.py --ref icip_local_imagenette --runs ijcnn_local_treino_cnn --tag local
    python scripts/ijcnn_treino_moderno.py --ref pub_imagenet --runs ijcnn_pub_treino --tag pub

--ref: rodada com as medidas espectrais e os modelos do artigo; --runs: rodadas novas (mesmas imagens e condições).
Saídas em docs/resultados/ijcnn_treino/:

  dano_<tag>       queda de acurácia e flip por família de técnica, com IC de 95% (bootstrap pareado nas imagens), e a
                   diferença pareada para a referência da mesma arquitetura (ResNet-50 V1; ViT-B/16 supervisionado)
  ire_<tag>        R² LOTO do IRE, do LPIPS e do SSIM (melhor entre ridge e a ligação do IRE); partes do risco;
                   R² com os pesos da referência, sem e com um fator de escala medido só no gaussiano
  transfer_<tag>   (--transfer) protocolo de scripts/ire_escala.py: pesos das redes do artigo (ResNet-50 V1 + ViT-B/16),
                   sem a técnica prevista, aplicados às redes com treino moderno; R² fora do gaussiano, sem e com a
                   escala medida só no gaussiano da rede-alvo
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import pandas as pd
import pyarrow.parquet as pq

from icip_analise import DIST, FAMILIAS, MAX_ROWS, R, _ds_dir, _incoh, _ridge, _stack, loto_ire, perfil
from pdi_spectral.thresholds import _r2, fit_ire, ire_prob, ire_score

OUT = Path("docs/resultados/ijcnn_treino")
GRUPOS = {"ResNet-50": ["resnet50", "resnet50_ra", "resnet50_augmix", "resnet50_v2"],
          "ViT-B": ["vit_b_16", "vit_b_16_clip", "vit_b_14_dinov2"]}  # o primeiro é a referência
B = 2000


def carrega(ref: str, runs: list[str]) -> tuple[pd.DataFrame, pd.DataFrame]:
    cols = ["image_id", "model", "cond_id", "technique", "flip", "correct"]
    novos = [pd.read_parquet(_ds_dir(r) / "predictions.parquet", columns=cols) for r in runs]
    ids = sorted(set.intersection(*(set(n.image_id) for n in novos)))
    filt = [("image_id", "in", ids)]
    pref = pd.read_parquet(_ds_dir(ref) / "predictions.parquet", columns=cols, filters=filt)
    vistos = {m for n in novos for m in n.model.unique()}
    pred = pd.concat([pref[~pref.model.isin(vistos)], *novos], ignore_index=True)
    pred = pred[pred.image_id.isin(ids) & pred.model.isin(sum(GRUPOS.values(), []))]
    f = _ds_dir(ref) / "spectral.parquet"
    sc = [c for c in pq.ParquetFile(f).schema.names if c.startswith(("D_f", "Dc_f", "coh_")) or c in ("Dc_dc", "ssim", "lpips")]
    spec = pd.read_parquet(f, columns=["image_id", "cond_id"] + sc, filters=filt)
    bad = R / ref / "analysis" / "excluded_flat_images.csv"
    if bad.exists():
        b = set(pd.read_csv(bad).image_id.astype(str))
        pred, spec = (x[~x.image_id.astype(str).isin(b)] for x in (pred, spec))
    return pred, spec


def dano(pred: pd.DataFrame, rng) -> pd.DataFrame:
    fams = {**FAMILIAS, "todas (14 técnicas)": sorted(set(pred.technique) - {"original"})}
    rows = []
    for grupo, ms in GRUPOS.items():
        ms = [m for m in ms if m in set(pred.model)]
        if not ms:
            continue
        por = {}  # (modelo, família) -> (queda de acurácia por imagem, flip por imagem), média das doses e das técnicas
        for m in ms:
            g = pred[pred.model == m]
            c0 = g[g.cond_id == "original"].set_index("image_id").correct.sort_index().astype(float)
            h = g[g.cond_id != "original"]
            for fam, ts in fams.items():
                k = h[h.technique.isin(ts)]
                if fam.startswith("todas"):  # cada técnica pesa igual
                    k = k.groupby(["image_id", "technique"])[["correct", "flip"]].mean().groupby("image_id").mean()
                else:  # mesma conta do artigo: média sobre as condições da família
                    k = k.groupby("image_id")[["correct", "flip"]].mean()
                k = k.reindex(c0.index)
                assert k.notna().all().all(), (m, fam)
                por[m, fam] = (100 * (c0 - k.correct).to_numpy(), 100 * k.flip.to_numpy())
        n = len(c0)
        W = rng.multinomial(n, np.full(n, 1 / n), size=B) / n  # mesmas reamostras em todos os modelos: pareado
        ic = lambda v: np.quantile(W @ v, [0.025, 0.975])
        for m in ms:
            acc = 100 * pred[(pred.model == m) & (pred.cond_id == "original")].correct.mean()
            for fam in fams:
                d, f = por[m, fam]
                r = dict(grupo=grupo, model=m, familia=fam, n_imagens=n, acc_original=acc, dano_pp=d.mean(),
                         dano_lo=ic(d)[0], dano_hi=ic(d)[1], flip_pct=f.mean(), flip_lo=ic(f)[0], flip_hi=ic(f)[1])
                for nome, j in (("dano", 0), ("flip", 1)):
                    v = por[m, fam][j] - por[ms[0], fam][j]
                    if m != ms[0]:
                        r |= {f"dif_{nome}": v.mean(), f"dif_{nome}_lo": ic(v)[0], f"dif_{nome}_hi": ic(v)[1]}
                rows.append(r)
    return pd.DataFrame(rows)


def _concorrente(ct: pd.DataFrame, nome: str) -> float:
    need, fx = DIST[nome]
    y, Xr, Xl = ct.flip.to_numpy(), ct[need].to_numpy(float), np.clip(fx(ct).to_numpy(float), 0, None)
    pr, pl = np.full(len(ct), np.nan), np.full(len(ct), np.nan)
    for t in ct.technique.unique():
        te = (ct.technique == t).to_numpy()
        pr[te] = _ridge().fit(Xr[~te], y[~te]).predict(Xr[te])
        pl[te] = ire_prob(Xl[te], fit_ire(Xl[~te], y[~te]))
    return max(_r2(y, pr), _r2(y, pl))


_DADOS: dict = {}  # herdado pelos processos filhos (fork)


def _dados_modelo(m: str):
    pred, spec = _DADOS["pred"], _DADOS["spec"]
    g = pred[(pred.model == m) & (pred.cond_id != "original")].merge(spec, on=["image_id", "cond_id"]).reset_index(drop=True)
    lum = sorted(c for c in g if c.startswith("D_f"))
    cor = sorted(c for c in g if c.startswith("Dc_f")) + ["Dc_dc"]
    gr = {"lum": g[lum].to_numpy(float), "cor": g[cor].to_numpy(float),
          "coerencia": _incoh(g, ["coh_low", "coh_mid", "coh_high"])}
    return g, gr, lum


def _ire_modelo(args) -> dict:
    grupo, m, ref = args
    rng = np.random.default_rng(0)
    g, gr, lum = _dados_modelo(m)
    X, _ = _stack(gr)
    r2, sp, _ = loto_ire(g, X, rng)
    ct = g.groupby(["cond_id", "technique"])[["flip"] + [c for c in ("ssim", "lpips") if c in g]].mean().reset_index()
    r = dict(grupo=grupo, model=m, n_imagens=g.image_id.nunique(), r2_ire=r2, spearman_ire=sp,
             **{f"r2_{k.lower()}": _concorrente(ct, k) for k in ("LPIPS", "SSIM") if k.lower() in ct},
             **perfil(g, gr, lum, rng))
    if m != ref:  # pesos da referência; escala s medida só nas condições do gaussiano, avaliação nas demais técnicas
        h, gh, _ = _dados_modelo(ref)
        Xh, _ = _stack(gh)
        i = np.random.default_rng(0).choice(len(h), min(len(h), MAX_ROWS), replace=False)
        s0 = ire_score(X, fit_ire(Xh[i], h.flip.to_numpy(float)[i], 1e-4, None))
        ga, y = (g.technique == "gaussian").to_numpy(), g.flip.to_numpy(float)
        S = np.geomspace(0.02, 20, 400)
        ll = [np.mean(y[ga] * np.log(-np.expm1(-s * s0[ga] - 1e-9)) - (1 - y[ga]) * s * s0[ga]) for s in S]
        s = S[int(np.argmax(ll))]
        for nome, k in (("sem_escala", 1.0), ("com_escala", s)):
            c = g[["cond_id", "flip"]].assign(p=-np.expm1(-k * s0))[~ga].groupby("cond_id").mean()
            r[f"r2_pesos_ref_{nome}"] = _r2(c.flip.to_numpy(), c.p.to_numpy())
        r["escala"] = s
    print(f"[treino] {m}: R² LOTO {r2:.3f}", flush=True)
    return r


def ire(pred: pd.DataFrame, spec: pd.DataFrame, jobs: int) -> pd.DataFrame:
    _DADOS.update(pred=pred, spec=spec)
    tem = set(pred.model)
    tarefas = [(gr, m, pres[0]) for gr, ms in GRUPOS.items() if (pres := [m for m in ms if m in tem]) for m in pres]
    with ProcessPoolExecutor(min(jobs, len(tarefas)), mp_context=get_context("fork")) as ex:
        return pd.DataFrame(list(ex.map(_ire_modelo, tarefas)))


def _transfer_tecnica(t: str) -> list[dict]:
    from ire_escala import fit_scale

    D, fontes = _DADOS["X"], _DADOS["fontes"]
    rng, Xs, ys = np.random.default_rng(0), [], []
    for m in fontes:
        X, g = D[m]
        i = np.flatnonzero((g.technique != t).to_numpy())
        i = rng.choice(i, min(len(i), MAX_ROWS // len(fontes)), replace=False)
        Xs.append(X[i]), ys.append(g.flip.to_numpy(float)[i])
    w = fit_ire(np.vstack(Xs), np.concatenate(ys), 1e-4, None)
    out = []
    for m in [m for m in D if m not in fontes]:
        X, g = D[m]
        te, ga = (g.technique == t).to_numpy(), (g.technique == "gaussian").to_numpy()
        k = fit_scale(ire_score(X[ga], w), g.flip.to_numpy(float)[ga])
        s = ire_score(X[te], w)
        c = g.loc[te, ["cond_id", "flip"]].assign(p_sem=-np.expm1(-s), p_com=-np.expm1(-k * s)).groupby("cond_id").mean()
        out += c.reset_index().assign(model=m, technique=t, k=k).to_dict("records")
    return out


def transfer(pred: pd.DataFrame, spec: pd.DataFrame, jobs: int) -> pd.DataFrame:
    _DADOS.update(pred=pred, spec=spec)
    D = {}
    for m in [m for ms in GRUPOS.values() for m in ms if m in set(pred.model)]:
        g, gr, _ = _dados_modelo(m)
        D[m] = (_stack(gr)[0], g[["cond_id", "technique", "flip"]])
    _DADOS.update(X=D, fontes=[ms[0] for ms in GRUPOS.values()])
    ts = sorted(set(D["resnet50"][1].technique) - {"gaussian"})
    with ProcessPoolExecutor(jobs, mp_context=get_context("fork")) as ex:
        c = pd.DataFrame([r for rs in ex.map(_transfer_tecnica, ts) for r in rs])
    return pd.DataFrame([dict(model=m, r2_sem_escala=_r2(h.flip.to_numpy(), h.p_sem.to_numpy()),
                              r2_com_escala=_r2(h.flip.to_numpy(), h.p_com.to_numpy()), k=h.k.median(),
                              vies_sem_pp=100 * (h.p_sem - h.flip).mean(), vies_com_pp=100 * (h.p_com - h.flip).mean(),
                              spearman=h[["flip", "p_sem"]].corr("spearman").iloc[0, 1]) for m, h in c.groupby("model", sort=False)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True)
    ap.add_argument("--runs", nargs="+", required=True)
    ap.add_argument("--tag", default="local")
    ap.add_argument("--jobs", type=int, default=2)
    ap.add_argument("--transfer", action="store_true", help="só o teste de transferência das redes do artigo")
    a = ap.parse_args()
    pred, spec = carrega(a.ref, a.runs)
    OUT.mkdir(parents=True, exist_ok=True)
    if a.transfer:
        tabs = {"transfer": transfer(pred, spec, a.jobs)}
    else:
        tabs = {"dano": dano(pred, np.random.default_rng(0)), "ire": ire(pred, spec, a.jobs)}
    pd.set_option("display.width", 250, "display.max_columns", 30)
    for k, t in tabs.items():
        t.to_csv(OUT / f"{k}_{a.tag}.csv", index=False)
        print(f"\n== {k}\n{t.round(3).to_string(index=False)}", flush=True)


if __name__ == "__main__":
    main()
