"""Sealed evaluation run. Checks the seal, refuses to overwrite, logs progress per seed."""
import json
import os
import sys
import time

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
import sched_sim as s  # noqa: E402
from prt import integrity  # noqa: E402

N_Q, N_ARR, LOAD = 500, 1500, 0.7
SEEDS = tuple(range(100, 120))
NOISE = (0.0, 0.25, 0.5, 1.0)


def run(pkg=PKG, out_dir="results/protocol-run", seeds=SEEDS, n_arr=N_ARR):
    problems = integrity.check_seal(pkg)
    if problems:
        raise SystemExit("seal check failed: " + "; ".join(problems))
    out = os.path.join(pkg, out_dir)
    if os.path.exists(out):
        raise SystemExit(f"refusing to overwrite {out}")
    os.makedirs(out)
    progress = os.path.join(out, "progress.jsonl")
    rows = []
    for seed in seeds:
        arr = s.poisson_arrivals(n_arr, seed)
        for noise in NOISE:
            work = s.make_workload(N_Q, 3, LOAD, seed, sel_noise=noise)
            true_p = s.priorities({**work, "est_sel": work["sel"]}, "HNR")
            tau = s.kendall_tau(true_p, s.priorities(work, "HNR"))
            pols = ("HNR", "HR", "SRPT") if noise in (0.0, 0.5) else ("HNR",)
            for pol in pols:
                t0 = time.time()
                m = s.metrics(*s.simulate(work, arr, pol, seed))
                m.update(seed=seed, sel_noise=noise, policy=pol, hnr_tau=tau, seconds=round(time.time() - t0, 2))
                rows.append(m)
                integrity.append_progress(progress, m)
    with integrity.open_new(os.path.join(out, "rows.json")) as f:
        json.dump({"n_queries": N_Q, "n_arrivals": n_arr, "load": LOAD, "rows": rows}, f, indent=1)
    return rows


if __name__ == "__main__":
    run()
