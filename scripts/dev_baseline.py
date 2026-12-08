"""Development-slice baseline. Writes results/dev-baseline.json and refuses to overwrite it."""
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
import sched_sim as s  # noqa: E402
from prt import integrity  # noqa: E402

N_Q, N_ARR, SEEDS, LOADS = 500, 1500, (0, 1), (0.7, 0.97)
NOISE = (0.0, 1.0)

rows = []
with integrity.open_new(os.path.join(PKG, "results", "dev-baseline.json")) as out:
    for load in LOADS:
        for seed in SEEDS:
            for noise in NOISE:
                work = s.make_workload(N_Q, 3, load, seed, sel_noise=noise)
                arr = s.poisson_arrivals(N_ARR, seed)
                pols = s.POLICIES if noise == 0 else ("HNR", "SRPT")
                if noise > 0 and load != 0.7:
                    continue
                for pol in pols:
                    t0 = time.time()
                    m = s.metrics(*s.simulate(work, arr, pol, seed))
                    m.update(load=load, seed=seed, policy=pol, sel_noise=noise, seconds=round(time.time() - t0, 2))
                    rows.append(m)
                    print(json.dumps(m), flush=True)
    json.dump({"n_queries": N_Q, "n_arrivals": N_ARR, "stream": "poisson", "rows": rows}, out, indent=1)
