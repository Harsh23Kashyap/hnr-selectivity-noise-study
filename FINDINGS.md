# Findings

Paper: Sharaf, Chrysanthis, Labrinidis and Pruhs, "Algorithms and Metrics for Processing Multiple Heterogeneous Continuous Queries", ACM TODS 2008. The question here: HNR orders operator queues by selectivity, so how much of its lead over SRPT survives when the selectivity estimates are wrong?

## Primary result

With per-query log-normal estimate error at sigma 0.5, HNR kept a mean 0.358 of its exact-selectivity reduction in average slowdown over SRPT, across 20 of 20 sealed evaluation seeds (seeds 100 to 119). The 95% percentile bootstrap interval runs from 0.305 to 0.408, so its upper bound falls below the 0.5 target the protocol set in advance. Verdict: supported. Label: actual local execution, locally frozen protocol.

In absolute terms, HNR's mean gain over SRPT fell from 0.393 at sigma 0 to 0.144 at sigma 0.5 (gain = 1 minus HNR average slowdown divided by SRPT average slowdown).

## Control

SRPT runs on the same seed, workload and arrivals. It does not read selectivity, and its average slowdown was identical at sigma 0 and sigma 0.5 on 20 of 20 seeds. At sigma 0, HNR beat both HR and SRPT on 20 of 20 seeds, which matches the paper's ordering (the protocol required 18 of 20). At sigma 0.5, HNR stayed ahead of SRPT on 20 of 20 seeds.

HR, which uses the same estimates, did worse than HNR: its mean gain over SRPT went from 0.293 at sigma 0 to minus 0.386 at sigma 0.5, and HR was worse than SRPT on 20 of 20 seeds at sigma 0.5.

## Secondary measures

These were computed from the sealed rows by scripts/summarise_secondary.py, after validation. The independent validator did not check them.

- Mean retained ratio at sigma 0.25: 0.831 over 20 seeds.
- Mean retained ratio at sigma 1.0: minus 1.518 over 20 seeds. HNR was worse than SRPT on 20 of 20 seeds.

## Mechanism check

Per seed, we took the Kendall tau between HNR priorities computed from estimated and from true selectivities at sigma 0.5. Its Spearman correlation with the sigma 0.5 gain was 0.349 across 20 seeds. The sign is positive, as expected: seeds whose priority order stayed closer to the true one kept more of the gain. With 20 seeds this correlation is weak evidence.

## Checks on the result

- Separately implemented local validation, using only the standard library and no producer code, passed 22 of 22 checks and recomputed the mean ratio to within 1e-12. It rejected 5 of 5 deliberate corruptions of the rows.
- Clean rerun: 160 of 160 rows matched in every field except wall-clock seconds.
- Baseline before the extension: the reimplementation matched Example 1 of the paper on 4 of 4 values. On 2 development seeds at load 0.7, HNR came out 14.3% and 13.8% below HR (the paper reports 18%) and 39.8% and 41.2% below SRPT (the paper reports 51%). The gaps run the same way as the paper's but are smaller.

## What failed

Nothing in the sealed run failed, and no amendment was needed. The baseline reproduced the paper's ordering, but the margins were 4 to 11 points smaller than the reported ones.

## Limits

- The stream is synthetic: Poisson arrivals, 1,500 arrivals, 500 queries of 3 operators, one load (0.7). It is not the LBL-PKT-4 trace the paper uses.
- There is one shape of error: independent per-query multiplicative log-normal noise, clipped to between 0.01 and 1.0. Correlated errors and estimates learned online were not tested.
- Only HNR, HR, SRPT and FCFS are implemented. RR, LSF, BSD, BRT and Chain are not.
- The validator could not check per-tuple slowdowns, because the rows store per-run aggregates only.
- The baseline margins are smaller than the paper's, so the absolute gains here may not carry over to the paper's setup.

## Unrun

- LBL-PKT-4 trace download and a trace-driven rerun: `cd <workspace>/cache && mkdir -p datasets && curl -L -m 600 https://ita.ee.lbl.gov/traces/lbl-pkt-4.tar.Z -o datasets/lbl-pkt-4.tar.Z && shasum -a 256 datasets/lbl-pkt-4.tar.Z`
- RR, LSF, BSD, BRT and Chain policies (not implemented).
- Novelty search on selectivity misestimation in stream scheduling (skipped at quick depth).
- Independent validation of the secondary measures.
