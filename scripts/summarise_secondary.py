import json
from statistics import mean

rows = json.load(open("results/protocol-run/rows.json"))["rows"]
by = {(r["seed"], r["policy"], r["sel_noise"]): r["avg_slowdown"] for r in rows}
seeds = sorted({r["seed"] for r in rows})
gain = lambda s, p, sig: 1 - by[(s, p, sig)] / by[(s, "SRPT", sig if (s, "SRPT", sig) in by else 0.0)]
out = {"n_seeds": len(seeds)}
for sig in (0.25, 1.0):
    out[f"retained_ratio_sigma{sig}_mean"] = mean(gain(s, "HNR", sig) / gain(s, "HNR", 0.0) for s in seeds)
out["hr_gain_sigma0.5_mean"] = mean(gain(s, "HR", 0.5) for s in seeds)
out["hr_gain_sigma0_mean"] = mean(gain(s, "HR", 0.0) for s in seeds)
out["hnr_below_hr_sigma0.5_seeds"] = sum(by[(s, "HNR", 0.5)] < by[(s, "HR", 0.5)] for s in seeds)
out["hnr_worse_than_srpt_sigma1.0_seeds"] = sum(by[(s, "HNR", 1.0)] > by[(s, "SRPT", 0.0)] for s in seeds)
out["hr_worse_than_srpt_sigma0.5_seeds"] = sum(by[(s, "HR", 0.5)] > by[(s, "SRPT", 0.5)] for s in seeds)
out["srpt_identical_across_sigma_seeds"] = sum(by[(s, "SRPT", 0.0)] == by[(s, "SRPT", 0.5)] for s in seeds)
out["note"] = "SRPT ignores selectivity, so sigma 0.25 and 1.0 compare against SRPT at sigma 0 (SRPT runs only at sigma 0 and 0.5)"
json.dump(out, open("results/secondary-summary.json", "w"), indent=1)
print(json.dumps(out, indent=1))
