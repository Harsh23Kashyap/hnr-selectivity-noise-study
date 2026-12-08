# Gap

## Demonstrated

The paper (TODS 2008, Sections 3, 4, 8, 9) shows that HNR, a per-operator priority S_x / (C_x T_k), gives lower average slowdown than HR, SRPT and Aurora's RR on 500 three-operator queries driven by the LBL-PKT-4 arrivals: 18% lower than HR and 51% lower than SRPT at load 0.7 (Figure 6). BSD and LSF give the best l2 norm and maximum of slowdowns. Assumptions: each query's selectivity is known exactly, drawn uniform in [0.1, 1.0] and shared by its three operators; costs come from five classes K x 2^i.

## Reproducible here

- Example 1 (Table II): reproduced exactly by a fresh reimplementation (4 of 4 numbers, unit tests in tests/test_sched_sim.py).
- Figure 6 ordering for HNR, HR, SRPT and FCFS at loads 0.7 and 0.97, on a synthetic Poisson stream: reproduced on 2 development seeds (BASELINE_FIDELITY.md).
- Not reproduced here: RR, LSF, BSD, BRT and Chain (not implemented), the LBL-PKT-4 stream (download incomplete), multi-stream window joins.

## Weakness

Every priority in the paper uses the expected selectivity, and the testbed gives the scheduler the true value. The paper's own oracle experiment (Figure 19) shows gains of up to 80% from knowing which tuples pass, and Section 9 says the gains "depend on the accuracy in computing the rate". The paper does not measure what happens when the estimate is wrong. HNR raises the estimate to the power of the number of remaining operators (S_x for a leaf is s cubed here), so a multiplicative error grows with query depth, while SRPT ignores selectivity entirely.

## Prior work

Within the paper: Figure 19 bounds the upside of perfect knowledge, not the downside of wrong estimates. Selectivity misestimation is a long-standing theme in query optimization, but whether it removes the HNR advantage in this scheduling setting was not searched at quick depth. Closest work met in the reading: the paper's own Figure 19 oracle comparison.

## Outcomes

- Useful: a clear retained fraction of HNR's gain over SRPT at a stated error level, with a confidence interval that excludes the decision boundary of one half.
- Tie or inconclusive: the 95% interval of the retained fraction contains 0.5.
- Failure of the design: the sigma 0 baseline no longer shows HNR < HR < SRPT on the evaluation seeds, which would void the comparison.
