"""A hormese do aguçamento no Imagenette vem de "empurrar" a predição para dentro das 10 classes?

O Imagenette tem 10 classes, mas a acurácia é medida sobre as 1000 do ImageNet. Um ganho no aguçamento leve pode
vir só de menos predições caírem FORA do subconjunto de 10 classes (confundidor), e não de a rede discriminar melhor.

Três testes, por modelo, nas doses leves de laplaciano e unsharp:
  1. Δacc em 1000 classes (o que o artigo reporta) × Δacc restrito às 10 classes (`correct_sub`);
  2. variação da fração de predições fora das 10 classes;
  3. as mesmas doses no ImageNet-val, só nas imagens das 10 classes do Imagenette (1000 classes, 500 imagens),
     para separar "classes fáceis" de "base diferente".

Saída: docs/resultados/pub/hormese_confundidor.csv (+ resumo no stdout).
"""
from pathlib import Path

import numpy as np
import pandas as pd
import pyarrow.dataset as ds

R = Path("results")
OUT = Path("docs/resultados/pub/hormese_confundidor.csv")
TECHS = {"laplacian": [0.05, 0.1, 0.2, 0.3], "unsharp": [0.1, 0.2, 0.3, 0.5, 0.75]}
COLS = ["image_id", "model", "cond_id", "technique", "dose", "label", "pred", "correct", "correct_sub", "pred_orig"]


def load(path, cols, techs):
    d = ds.dataset(path)
    have = [c for c in cols if c in d.schema.names]
    filt = ds.field("technique").isin(list(techs) + ["original"]) if "technique" in d.schema.names else None
    return d.to_table(columns=have, filter=filt).to_pandas()


def summarize(df, classes, tag, seed):
    rows = []
    orig = df[df.cond_id == "original"].set_index(["model", "image_id"])
    for (model, tech, dose), g in df[df.cond_id != "original"].groupby(["model", "technique", "dose"]):
        if dose not in TECHS.get(tech, []):
            continue
        o = orig.loc[model].loc[g.image_id.values]
        r = dict(base=tag, seed=seed, model=model, technique=tech, dose=dose, n=len(g),
                 d_acc1000=100 * (g.correct.mean() - o.correct.mean()),
                 out_orig=100 * (~o.pred.isin(classes)).mean(),
                 out_proc=100 * (~g.pred.isin(classes)).mean())
        if "correct_sub" in g and g.correct_sub.notna().all():
            r["d_acc10"] = 100 * (g.correct_sub.mean() - o.correct_sub.mean())
        # ganho em 1000 classes que vem SÓ de sair de "fora das 10" para a classe certa
        moved_in = (~o.pred.isin(classes).values) & g.correct.values.astype(bool)
        moved_out = o.correct.values.astype(bool) & (~g.pred.isin(classes).values)
        r["d_acc_via_subset"] = 100 * (moved_in.mean() - moved_out.mean())
        rows.append(r)
    return rows


def main():
    rows, classes = [], None
    for s in range(3):
        p = R / f"pub_imagenette_s{s}" / "main" / "imagenette" / "predictions.parquet"
        df = load(p, COLS, TECHS)
        classes = np.sort(df.label.unique())
        rows += summarize(df, classes, "imagenette", s)
    # ImageNet-val restrito às imagens das 10 classes do Imagenette
    p = R / "pub_imagenet" / "main" / "imagenet_val" / "predictions.parquet"
    if not p.exists():
        p = next((R / "pub_imagenet" / "main").rglob("predictions.parquet"))
    d = ds.dataset(p)
    filt = ds.field("technique").isin(list(TECHS) + ["original"]) & ds.field("label").isin(classes.tolist())
    inet = d.to_table(columns=[c for c in COLS if c in d.schema.names], filter=filt).to_pandas()
    rows += summarize(inet, classes, "imagenet_val_10classes", 0)
    res = pd.DataFrame(rows)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    res.to_csv(OUT, index=False)

    agg = (res.groupby(["base", "model", "technique", "dose"]).mean(numeric_only=True).reset_index())
    best = agg.loc[agg.groupby(["base", "model", "technique"]).d_acc1000.idxmax()]
    pd.set_option("display.width", 220)
    print(best[["base", "model", "technique", "dose", "d_acc1000", "d_acc10", "d_acc_via_subset", "out_orig", "out_proc"]]
          .round(2).to_string(index=False))


if __name__ == "__main__":
    main()
