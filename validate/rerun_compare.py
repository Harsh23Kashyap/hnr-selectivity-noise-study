"""Compare a clean rerun directory with the sealed run, per PROTOCOL.md "Rerun tolerance":
every row of rows.json must match exactly apart from the seconds field.

Usage: python3 validate/rerun_compare.py results/rerun-1
Writes results/rerun.json (refuses to overwrite).
"""
import json
import os
import sys

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = "results/protocol-run"
EXCLUDED = ["rows[*].seconds"]


def load(d):
    with open(os.path.join(PKG, d, "rows.json")) as f:
        rows = json.load(f)
    with open(os.path.join(PKG, d, "progress.jsonl")) as f:
        prog = [json.loads(line) for line in f if line.strip()]
    return rows, prog


def main():
    new_dir = sys.argv[1]
    a, pa = load(ORIG)
    b, pb = load(new_dir)
    diffs = []
    for k in ("n_queries", "n_arrivals", "load"):
        if a[k] != b[k]:
            diffs.append(f"{k}: {a[k]} vs {b[k]}")
    if len(a["rows"]) != len(b["rows"]):
        diffs.append(f"row count {len(a['rows'])} vs {len(b['rows'])}")
    fields = sorted(set().union(*(r.keys() for r in a["rows"])) - {"seconds"})
    for i, (x, y) in enumerate(zip(a["rows"], b["rows"])):
        for f in fields:
            if x.get(f) != y.get(f):
                diffs.append(f"rows[{i}].{f}: {x.get(f)!r} vs {y.get(f)!r}")
    strip = lambda rs: [{k: v for k, v in r.items() if k != "seconds"} for r in rs]
    if strip(pb) != strip(b["rows"]):
        diffs.append("rerun progress.jsonl disagrees with its rows.json")
    rec = {
        "label": "clean rerun",
        "environment": "same locked environment (environment/.venv from environment/uv.lock, no rebuild); python -B, PYTHONDONTWRITEBYTECODE=1, PYTHONNOUSERSITE=1, PYTHONPYCACHEPREFIX set to an empty directory so no existing bytecode was read, PYTHONPATH unset",
        "commands": [
            "cd ../../toolkit && python3 -m prt heavy -- /usr/bin/env -u PYTHONPATH PYTHONDONTWRITEBYTECODE=1 PYTHONNOUSERSITE=1 PYTHONPYCACHEPREFIX=/tmp/s235-empty-pycache <pkg>/environment/.venv/bin/python -B -c \"import sys; sys.path.insert(0, '<pkg>/scripts'); import run_protocol; run_protocol.run(out_dir='" + new_dir + "')\"",
            "python3 -B validate/rerun_compare.py " + new_dir,
        ],
        "methods_rerun": "HNR, HR, SRPT at sigma 0 and 0.5; HNR at sigma 0.25 and 1.0; seeds 100 to 119 (160 runs, including the SRPT control)",
        "compared": [f"rows[*].{f}" for f in fields] + ["n_queries", "n_arrivals", "load", "row count", "rerun progress.jsonl vs rows.json"],
        "excluded_fields": EXCLUDED,
        "tolerances": {"all compared fields": "exact (PROTOCOL.md Rerun tolerance)"},
        "rows_compared": min(len(a["rows"]), len(b["rows"])),
        "matched": not diffs,
        "differences": diffs[:50],
        "n_differences": len(diffs),
    }
    out = os.path.join(PKG, "results", "rerun.json")
    with open(out, "x") as f:
        json.dump(rec, f, indent=1)
    print(json.dumps({"matched": rec["matched"], "rows_compared": rec["rows_compared"], "n_differences": len(diffs)}))
    return 0 if not diffs else 1


if __name__ == "__main__":
    sys.exit(main())
