# Exposure ledger

What was seen before the seal. Evaluation seeds 100 to 119 were not run before the seal.

| Date | What ran | Seeds | Settings | Seen |
|---|---|---|---|---|
| 2026-12-05 | Unit tests, Example 1 | none (deterministic) | Table II | all 4 numbers |
| 2026-12-05 | Timing probe | 0 | 100 and 500 queries, 300 arrivals, HNR, load 0.7 | run time and one average slowdown |
| 2026-12-05 | scripts/dev_baseline.py | 0, 1 | loads 0.7 and 0.97; HR, HNR, SRPT, FCFS; sigma 0; HNR at sigma 1.0, load 0.7 | all metrics |
| 2026-12-05 | scripts/dev_power.py | 0 to 4 | load 0.7; SRPT; HNR at sigma 0 and 0.5 | retained ratio per seed: 0.483, 0.381, 0.338, 0.413, 0.184 (mean 0.360, sd 0.112) |

The development result at sigma 0.5 already points toward the hypothesis. The evaluation seeds are disjoint, and the decision rule in PROTOCOL.md was written from the precision target, not tuned to these values.
