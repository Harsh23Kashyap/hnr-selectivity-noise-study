"""Primary endpoint and mechanism check from results/protocol-run/rows.json."""
import json
import os
import sys

import numpy as np

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
from prt import integrity  # noqa: E402


def gap(rows, noise, a="HNR", b="SRPT"):
    by = {(r["seed"], r["sel_noise"], r["policy"]): r["avg_slowdown"] for r in rows}
    seeds = sorted({r["seed"] for r in rows})
    return np.array([1 - by[(sd, noise, a)] / by[(sd, 0.0, b)] for sd in seeds])


def boot_ci(x, n=10000, seed=0):
    rng = np.random.default_rng(seed)
    means = rng.choice(x, (n, len(x))).mean(axis=1)
    return float(np.percentile(means, 2.5)), float(np.percentile(means, 97.5))


def ranks(x):
    return np.argsort(np.argsort(x))


def analyze(rows):
    g0, g5 = gap(rows, 0.0), gap(rows, 0.5)
    ratio = g5 / g0
    lo, hi = boot_ci(ratio)
    taus = {r["seed"]: r["hnr_tau"] for r in rows if r["sel_noise"] == 0.5 and r["policy"] == "HNR"}
    t = np.array([taus[k] for k in sorted(taus)])
    rho = float(np.corrcoef(ranks(t), ranks(g5))[0, 1])
    m = float(ratio.mean())
    if hi < 0.5:
        verdict = "supported: less than half of the gain retained"
    elif lo >= 0.75:
        verdict = "refuted: at least three quarters retained"
    elif lo >= 0.5:
        verdict = "refuted: at least half retained"
    else:
        verdict = "inconclusive"
    order_ok = int(sum(1 for a, b in zip(gap(rows, 0.0, "HNR", "HR"), g0) if a > 0 and b > 0))
    return {"n_seeds": len(g0), "gain_sigma0_mean": float(g0.mean()), "gain_sigma05_mean": float(g5.mean()),
            "retained_ratio_mean": m, "retained_ratio_ci95": [lo, hi], "reversed_seeds": int((g5 < 0).sum()),
            "mechanism_spearman_tau_vs_gain": rho, "paper_ordering_seeds": order_ok, "verdict": verdict}


if __name__ == "__main__":
    with open(os.path.join(PKG, "results", "protocol-run", "rows.json")) as f:
        res = analyze(json.load(f)["rows"])
    with integrity.open_new(os.path.join(PKG, "results", "protocol-analysis.json")) as f:
        json.dump(res, f, indent=1)
    print(json.dumps(res, indent=1))
