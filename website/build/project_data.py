"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import json
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


SIGMAS = (0.0, 0.25, 0.5, 1.0)


def seed_records(run):
    """One record per seed: average slowdown per policy and sigma, HNR gain over SRPT and the retained ratio."""
    by_seed = {}
    for r in run["rows"]:
        rec = by_seed.setdefault(r["seed"], {"seed": r["seed"], "slowdown": {}, "tau": {}})
        rec["slowdown"].setdefault(r["policy"], {})[str(r["sel_noise"])] = r["avg_slowdown"]
        rec["tau"][str(r["sel_noise"])] = r["hnr_tau"]
    out = []
    for seed in sorted(by_seed):
        rec = by_seed[seed]
        srpt = rec["slowdown"]["SRPT"]["0.0"]
        rec["gain"] = {str(s): 1 - rec["slowdown"]["HNR"][str(s)] / srpt for s in SIGMAS}
        rec["retained"] = {str(s): rec["gain"][str(s)] / rec["gain"]["0.0"] for s in SIGMAS if s}
        out.append(rec)
    return out


def main():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(os.path.join(PKG, rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    data = {"schema": 1, "package_version": "1.0.0", "claims": [{k: c[k] for k in ("id", "text", "display_values")} for c in claims]}
    data["seeds"] = seed_records(json.load(open(os.path.join(PKG, "results", "protocol-run", "rows.json"))))
    data["setting"] = {"load": 0.7, "n_queries": 500, "n_arrivals": 1500, "metric": "average slowdown"}
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG))


if __name__ == "__main__":
    main()
