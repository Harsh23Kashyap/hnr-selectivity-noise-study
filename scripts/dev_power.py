"""Discriminating-power check on development seeds 0 to 4 (never evaluation seeds)."""
import json
import os
import sys

import numpy as np

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
import sched_sim as s  # noqa: E402
from prt import integrity  # noqa: E402

rows = []
for seed in range(5):
    arr = s.poisson_arrivals(1500, seed)
    srpt = s.metrics(*s.simulate(s.make_workload(500, 3, 0.7, seed), arr, "SRPT", seed))["avg_slowdown"]
    g = {}
    for noise in (0.0, 0.5):
        h = s.metrics(*s.simulate(s.make_workload(500, 3, 0.7, seed, sel_noise=noise), arr, "HNR", seed))["avg_slowdown"]
        g[noise] = 1 - h / srpt
    rows.append({"seed": seed, "gain0": g[0.0], "gain05": g[0.5], "ratio": g[0.5] / g[0.0]})
r = np.array([x["ratio"] for x in rows])
sd = float(r.std(ddof=1))
need = int(np.ceil((1.96 * sd / 0.10) ** 2))
res = {"rows": rows, "ratio_mean": float(r.mean()), "ratio_sd": sd, "halfwidth_target": 0.10, "seeds_needed": need}
with integrity.open_new(os.path.join(PKG, "results", "dev-power.json")) as f:
    json.dump(res, f, indent=1)
print(json.dumps(res, indent=1))
