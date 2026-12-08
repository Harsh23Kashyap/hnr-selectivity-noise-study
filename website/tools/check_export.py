"""Check an exported seed comparison against the site's data.json: hash, claim ids and every value. Exit 1 on any problem."""
import hashlib
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def load_data():
    for rel in ("../dist/data.json", "../public/data.json", "../data.json"):
        path = os.path.join(HERE, rel)
        if os.path.exists(path):
            return json.load(open(path))
    sys.exit("data.json not found beside the site")


def main(path):
    exp = json.load(open(path))
    data = load_data()
    problems = []
    body = {k: v for k, v in data.items() if k != "data_sha256"}
    if hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest() != data["data_sha256"]:
        problems.append("data.json does not match its own hash")
    if exp.get("data_sha256") != data["data_sha256"]:
        problems.append("export was made from different data")
    if exp.get("package_version") != data["package_version"]:
        problems.append("package version differs")
    known = {c["id"] for c in data["claims"]}
    if not exp.get("claim_ids") or not set(exp["claim_ids"]) <= known:
        problems.append("claim ids missing or unknown")
    rec = next((s for s in data["seeds"] if s["seed"] == exp.get("seed")), None)
    sigma = exp.get("sigma")
    if rec is None or sigma not in rec["retained"]:
        problems.append("unknown seed or sigma")
    else:
        for policy, values in exp.get("slowdown", {}).items():
            for key, v in values.items():
                if rec["slowdown"].get(policy, {}).get(key) != v:
                    problems.append(f"slowdown {policy} at sigma {key} differs")
        srpt = rec["slowdown"]["SRPT"]["0.0"]
        for field, key in (("gain_exact", "0.0"), ("gain_noisy", sigma)):
            recomputed = 1 - rec["slowdown"]["HNR"][key] / srpt
            if not math.isclose(exp.get(field, math.nan), recomputed, rel_tol=0, abs_tol=1e-12):
                problems.append(f"{field} does not recompute")
        if not math.isclose(exp.get("retained", math.nan), exp["gain_noisy"] / exp["gain_exact"], abs_tol=1e-12):
            problems.append("retained does not recompute")
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
