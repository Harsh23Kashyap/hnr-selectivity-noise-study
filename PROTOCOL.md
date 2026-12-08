# Protocol: selectivity misestimation and the HNR advantage

## Status at registration

UNRUN; locally frozen on 2026-12-05 by `python3 -m prt seal`. Nothing on the evaluation seeds has been run.

## Question

When the scheduler's selectivity estimates carry multiplicative error, how much of HNR's reduction in average slowdown over SRPT (Sharaf, Chrysanthis, Labrinidis, Pruhs, TODS 2008, Figure 6) survives?

## Hypothesis

At load 0.7 with per-query log-normal estimate error sigma 0.5, HNR keeps less than half of its sigma 0 reduction in average slowdown relative to SRPT, because the error enters S_x as a power of the remaining operator count and misranks operator queues; SRPT does not use selectivity.

## Data

Synthetic, generated from the seed by src/sched_sim.py: 500 queries of 3 operators; selectivity uniform in [0.1, 1.0] per query; cost class i uniform in 0 to 4 with cost K x 2^i; K set so expected work per arrival equals the load; Poisson arrivals with mean gap 1, 1,500 arrivals, each feeding every query. Estimated selectivity: clip(s x exp(sigma z), 0.01, 1.0), z standard normal, one per query, the same z for every sigma within a seed. The LBL-PKT-4 trace is not used (see Unrun).

## Evaluation cohort

Seeds 100 to 119 (20 seeds), fixed now. Development seeds 0 to 4 were used before the seal (results/exposure-ledger.md) and are excluded. Size: development sd of the retained ratio was 0.112 over 5 seeds; a 95% half-width of 0.05 needs (1.96 x 0.112 / 0.05)^2 = 19.3, rounded to 20 seeds.

## Methods

scripts/run_protocol.py runs, per seed: HNR, HR and SRPT at sigma 0 and 0.5; HNR alone at sigma 0.25 and 1.0. Load 0.7. Non-preemptive single server, FIFO within each operator queue, operator priorities per Equations 1 and 4 of the paper. Launch: `cd <workspace>/toolkit && python3 -m prt heavy -- python3 ./scripts/launch_protocol.py`, then `environment/.venv/bin/python scripts/analyze_protocol.py`. The runner checks the seal and refuses to overwrite results/protocol-run.

Mechanism check: per seed, the Kendall tau between HNR priorities from estimated and from true selectivities at sigma 0.5; Spearman correlation of that tau with the sigma 0.5 gain across the 20 seeds. Expected positive.

## Control

SRPT on the same seed, workload and arrivals, which is unaffected by selectivity error; HNR at sigma 0 (exact selectivities, as in the paper) is the reference gain. HR at sigma 0.5 is the equally informed rate-based alternative.

## Primary endpoint

Per seed, gain(sigma) = 1 minus HNR average slowdown at sigma divided by SRPT average slowdown. Retained ratio R = gain(0.5) / gain(0). Endpoint: mean R over 20 seeds with a 95% percentile bootstrap interval (10,000 resamples, seed 0). Numerical target for "supported": upper bound below 0.5.

## Analysis plan

- Independent unit: the seed (one query mix, one arrival sequence, one noise draw). Outputs within a seed are clustered and never treated as independent.
- Paired design: every comparison uses the same seed's workload and arrivals.
- Minimum detectable effect: with sd 0.112 and n 20, the interval half-width is about 0.05, so a mean R at least 0.05 away from 0.5 is resolved.
- Discordant-pair floor: not applicable to a continuous paired ratio; reported instead is the count of seeds with gain(0.5) below 0 (HNR worse than SRPT).
- Equivalence margin: a tie is R within 0.5 plus or minus 0.05 with the interval inside that band.
- Decision: interval entirely below 0.5 means supported; at or above 0.5 means refuted (at or above 0.75 strongly refuted); an interval containing 0.5 means inconclusive.
- Sanity requirement: HNR < HR and HNR < SRPT at sigma 0 on at least 18 of 20 seeds, else the run reproduces the paper too poorly to interpret and is reported as failed.

## Secondary measures

Retained ratio at sigma 0.25 and 1.0; HR's gain over SRPT at sigma 0.5; average response time, maximum and l2 norm of slowdowns for each run; number of output tuples.

## Costs

About 160 simulations at about 1 s each, under 4 minutes of one CPU core. No downloads, no GPU.

## Rerun tolerance

The simulator is deterministic given the seed. A clean rerun must match every row of results/protocol-run/rows.json exactly apart from the seconds field; any other difference is a failure to investigate.

## Failure handling

A crash or a broken seal leaves the partial results/protocol-run directory and its progress.jsonl in place; a fix goes in AMENDMENT-1.md and runs into a new directory. If the sanity requirement fails, the primary endpoint is reported but labelled uninterpretable.

## Validation scope

The result covers this synthetic setting: Poisson arrivals, 1,500 arrivals, 500 queries, one load, one shape of error. It does not cover the LBL-PKT-4 stream, BSD or LSF, correlated errors across queries, or estimates learned online.

## Unrun

- The extension itself (this protocol): to run after the seal with the launch command above.
- LBL-PKT-4 trace download and a trace-driven rerun: `cd <workspace>/cache && mkdir -p datasets && curl -L -m 600 https://ita.ee.lbl.gov/traces/lbl-pkt-4.tar.Z -o datasets/lbl-pkt-4.tar.Z && shasum -a 256 datasets/lbl-pkt-4.tar.Z`.
- RR, LSF, BSD, BRT and Chain policies (not implemented).
- Novelty search on selectivity misestimation in stream scheduling (quick depth).
