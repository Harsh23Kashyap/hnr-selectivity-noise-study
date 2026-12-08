"""Independent validator for the sealed protocol run.

Reads only raw outputs (results/protocol-run/rows.json and progress.jsonl), the
reported analysis (results/protocol-analysis.json) and the rules in PROTOCOL.md.
Imports nothing from src/ or scripts/.

Usage: python3 validate/validate_protocol.py [--out results/protocol-validation.json]
"""
import copy
import hashlib
import json
import math
import os
import random
import sys

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROWS = "results/protocol-run/rows.json"
PROGRESS = "results/protocol-run/progress.jsonl"
ANALYSIS = "results/protocol-analysis.json"

# PROTOCOL.md: Evaluation cohort, Methods, Primary endpoint
SEEDS = list(range(100, 120))
NOISE = (0.0, 0.25, 0.5, 1.0)
POLICIES = {0.0: ("HNR", "HR", "SRPT"), 0.25: ("HNR",), 0.5: ("HNR", "HR", "SRPT"), 1.0: ("HNR",)}
N_Q, N_ARR, LOAD = 500, 1500, 0.7
BOOT_N = 10000
CI_TOL = 0.01  # bootstrap generator differs from the producer's; bounds must agree within this
EXACT_TOL = 1e-12


def sha256(rel):
    with open(os.path.join(PKG, rel), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def load():
    with open(os.path.join(PKG, ROWS)) as f:
        rows_doc = json.load(f)
    with open(os.path.join(PKG, PROGRESS)) as f:
        progress = [json.loads(line) for line in f if line.strip()]
    with open(os.path.join(PKG, ANALYSIS)) as f:
        analysis = json.load(f)
    return rows_doc, progress, analysis


def expected_keys():
    return [(seed, noise, pol) for seed in SEEDS for noise in NOISE for pol in POLICIES[noise]]


def ranks(xs):
    order = sorted(range(len(xs)), key=lambda i: xs[i])
    r = [0.0] * len(xs)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:
            j += 1
        for k in range(i, j + 1):
            r[order[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def pearson(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    den = math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b))
    return num / den


def recompute(rows):
    by = {(r["seed"], r["sel_noise"], r["policy"]): r for r in rows}
    per_seed = []
    for seed in SEEDS:
        sd = lambda noise, pol: by[(seed, noise, pol)]["avg_slowdown"]
        g0 = 1 - sd(0.0, "HNR") / sd(0.0, "SRPT")
        g05 = 1 - sd(0.5, "HNR") / sd(0.5, "SRPT")
        per_seed.append({
            "seed": seed, "gain0": g0, "gain05": g05, "R": g05 / g0,
            "paper_order": sd(0.0, "HNR") < sd(0.0, "HR") and sd(0.0, "HNR") < sd(0.0, "SRPT"),
            "tau05": by[(seed, 0.5, "HNR")]["hnr_tau"],
        })
    Rs = [p["R"] for p in per_seed]
    mean_R = sum(Rs) / len(Rs)
    rng = random.Random(0)
    boots = sorted(sum(rng.choice(Rs) for _ in Rs) / len(Rs) for _ in range(BOOT_N))
    lo = boots[int(0.025 * BOOT_N)]
    hi = boots[int(0.975 * BOOT_N) - 1]
    if hi < 0.5:
        verdict = "supported"
    elif lo >= 0.5:
        verdict = "refuted"
    else:
        verdict = "inconclusive"
    return {
        "n_seeds": len(per_seed),
        "gain_sigma0_mean": sum(p["gain0"] for p in per_seed) / len(per_seed),
        "gain_sigma05_mean": sum(p["gain05"] for p in per_seed) / len(per_seed),
        "retained_ratio_mean": mean_R,
        "retained_ratio_ci95": [lo, hi],
        "reversed_seeds": sum(p["gain05"] < 0 for p in per_seed),
        "paper_ordering_seeds": sum(p["paper_order"] for p in per_seed),
        "mechanism_spearman_tau_vs_gain": pearson(ranks([p["tau05"] for p in per_seed]), ranks([p["gain05"] for p in per_seed])),
        "verdict": verdict,
    }


def strip(r):
    return {k: v for k, v in r.items() if k != "seconds"}


def check(rows_doc, progress, analysis):
    """Return a list of {name, ok, detail}. Every check works on in-memory data, so corruptions are tested on meaning, not bytes."""
    out = []
    add = lambda name, ok, detail="": out.append({"name": name, "ok": bool(ok), "detail": detail})
    rows = rows_doc["rows"]
    add("header matches protocol", (rows_doc["n_queries"], rows_doc["n_arrivals"], rows_doc["load"]) == (N_Q, N_ARR, LOAD),
        f"{rows_doc['n_queries']} queries, {rows_doc['n_arrivals']} arrivals, load {rows_doc['load']}")
    exp = expected_keys()
    keys = [(r["seed"], r["sel_noise"], r["policy"]) for r in rows]
    add("row count", len(rows) == len(exp) == 160, f"{len(rows)} of {len(exp)} expected rows")
    add("membership: every (seed, sigma, policy) exactly once", sorted(keys) == sorted(exp) and len(set(keys)) == len(keys),
        f"{len(set(keys))} distinct keys; seeds {sorted(set(k[0] for k in keys))[:1]}..{sorted(set(k[0] for k in keys))[-1:]}")
    add("order: rows in runner order (seed, sigma, policy)", keys == exp)
    add("progress.jsonl equals rows.json row for row", len(progress) == len(rows) and all(a == b for a, b in zip(progress, rows)),
        f"{len(progress)} progress lines vs {len(rows)} rows")
    if sorted(keys) != sorted(exp):
        add("recompute primary endpoint", False, "membership broken; endpoint not computable")
        return out, None
    finite = all(all(isinstance(r[k], (int, float)) and math.isfinite(r[k]) for k in ("avg_slowdown", "avg_response", "max_slowdown", "l2_slowdown", "hnr_tau")) for r in rows)
    add("all metrics finite", finite)
    add("identity: avg_slowdown >= 1 (response cannot beat ideal processing time)", all(r["avg_slowdown"] >= 1 for r in rows),
        f"min {min(r['avg_slowdown'] for r in rows):.4g}")
    add("identity: max_slowdown >= avg_slowdown", all(r["max_slowdown"] >= r["avg_slowdown"] for r in rows))
    add("identity: l2_slowdown >= max_slowdown (sqrt of sum of squares bounds the max)", all(r["l2_slowdown"] >= r["max_slowdown"] for r in rows))
    add("identity: outputs positive integers", all(isinstance(r["outputs"], int) and r["outputs"] > 0 for r in rows))
    taus = {}
    for r in rows:
        taus.setdefault((r["seed"], r["sel_noise"]), set()).add(r["hnr_tau"])
    add("hnr_tau identical across policies within (seed, sigma)", all(len(v) == 1 for v in taus.values()))
    add("hnr_tau = 1 at sigma 0 and within [-1, 1]", all(abs(r["hnr_tau"] - 1.0) < EXACT_TOL for r in rows if r["sel_noise"] == 0.0)
        and all(-1 <= r["hnr_tau"] <= 1 for r in rows))
    rec = recompute(rows)
    for k in ("n_seeds", "reversed_seeds", "paper_ordering_seeds"):
        add(f"count {k}", rec[k] == analysis[k], f"recomputed {rec[k]}, reported {analysis[k]}")
    for k in ("gain_sigma0_mean", "gain_sigma05_mean", "retained_ratio_mean", "mechanism_spearman_tau_vs_gain"):
        add(f"value {k}", abs(rec[k] - analysis[k]) <= EXACT_TOL, f"recomputed {rec[k]:.12g}, reported {analysis[k]:.12g}")
    ci_ok = all(abs(a - b) <= CI_TOL for a, b in zip(rec["retained_ratio_ci95"], analysis["retained_ratio_ci95"]))
    add("bootstrap CI within 0.01 of reported", ci_ok,
        f"recomputed [{rec['retained_ratio_ci95'][0]:.4f}, {rec['retained_ratio_ci95'][1]:.4f}], reported [{analysis['retained_ratio_ci95'][0]:.4f}, {analysis['retained_ratio_ci95'][1]:.4f}]")
    add("verdict", analysis["verdict"].startswith(rec["verdict"]), f"recomputed {rec['verdict']}, reported '{analysis['verdict']}'")
    add("sanity requirement (>= 18 of 20 seeds keep the paper ordering)", rec["paper_ordering_seeds"] >= 18, f"{rec['paper_ordering_seeds']} of 20")
    return out, rec


def corruptions(rows_doc, progress, analysis):
    tests = []

    def run(name, mutate):
        d, p, a = copy.deepcopy(rows_doc), copy.deepcopy(progress), copy.deepcopy(analysis)
        mutate(d, p, a)
        res, _ = check(d, p, a)
        failed = [c["name"] for c in res if not c["ok"]]
        tests.append({"name": name, "rejected": bool(failed), "failed_checks": failed})

    def reorder(d, p, a):
        d["rows"][0], d["rows"][1] = d["rows"][1], d["rows"][0]
        p[0], p[1] = p[1], p[0]

    def score_change(d, p, a):
        for x in (d["rows"], p):
            for r in x:
                if (r["seed"], r["sel_noise"], r["policy"]) == (107, 0.5, "HNR"):
                    r["avg_slowdown"] *= 0.9

    def membership(d, p, a):
        for x in (d["rows"], p):
            for r in x:
                if r["seed"] == 119:
                    r["seed"] = 3

    def label_flip(d, p, a):
        for x in (d["rows"], p):
            for r in x:
                if r["seed"] == 112 and r["sel_noise"] == 0.5 and r["policy"] in ("HNR", "SRPT"):
                    r["policy"] = "SRPT" if r["policy"] == "HNR" else "HNR"

    def drop_row(d, p, a):
        del d["rows"][-1]
        del p[-1]

    run("reorder: swap two rows in both files", reorder)
    run("score change: HNR sigma 0.5 slowdown x0.9 on seed 107 in both files", score_change)
    run("membership change: seed 119 relabelled as dev seed 3 in both files", membership)
    run("label flip: HNR and SRPT swapped at sigma 0.5 on seed 112 in both files", label_flip)
    run("membership change: last row dropped from both files", drop_row)
    return tests


def main():
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "results/protocol-validation.json"
    rows_doc, progress, analysis = load()
    checks, rec = check(rows_doc, progress, analysis)
    corr = corruptions(rows_doc, progress, analysis)
    passed = all(c["ok"] for c in checks) and all(t["rejected"] for t in corr)
    record = {
        "validator": "validate/validate_protocol.py",
        "inputs": {p: sha256(p) for p in (ROWS, PROGRESS, ANALYSIS, "PROTOCOL.md")},
        "passed": passed,
        "checks": checks,
        "corruption_tests": corr,
        "recomputed": {"primary_endpoint": rec["retained_ratio_mean"] if rec else None, **(rec or {})},
        "notes": "Slowdown is the paper's response time over ideal processing time; rows.json holds per-run averages, so the endpoint is recomputed from avg_slowdown, not from per-tuple times. Bootstrap uses Python random seeded 0, not the producer's generator, so its bounds are compared within 0.01.",
    }
    path = os.path.join(PKG, out)
    if os.path.exists(path):
        raise SystemExit(f"refusing to overwrite {out}")
    with open(path, "x") as f:
        json.dump(record, f, indent=1)
    print(json.dumps({"passed": passed, "failed": [c["name"] for c in checks if not c["ok"]],
                      "corruptions_rejected": f"{sum(t['rejected'] for t in corr)} of {len(corr)}"}, indent=1))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
