# Ideas

## Candidates

1. Selectivity misestimation: give HNR and HR multiplicatively noisy selectivity estimates and measure how much of their average-slowdown gain over SRPT survives. Chosen.
2. Online selectivity learning: estimate each operator's pass rate from the tuples it has already processed and feed that into HNR; measure how fast it recovers the sigma 0 gain.
3. Bursty arrivals: replace Poisson with an on/off source matched to LBL-PKT-4 and test whether the HNR versus HR gap changes with burst length.
4. Query depth: vary the operators per query from 1 to 5 and test whether the HNR gain over SRPT grows with depth, since S_x is a product over remaining operators.

## Novelty check

Not searched (quick depth). Closest paper met in the reading: the chosen paper itself, whose Figure 19 compares the policies against an oracle that knows which tuples pass, which measures the gain from perfect knowledge but not the loss from wrong estimates.

## Chosen hypothesis

Mechanism: HNR ranks operators by S_x / (C_x T_k), with S_x the product of estimated selectivities over the remaining operators. A multiplicative error with log standard deviation sigma on each query's selectivity enters S_x cubed for leaf operators, so the ranking of operator queues departs from the true-selectivity ranking, while SRPT's ranking does not change.

Hypothesis: at load 0.7 with sigma 0.5, HNR keeps less than half of its sigma 0 reduction in average slowdown relative to SRPT.

Outcomes that can be told apart, on the paired per-seed retained ratio R = gain(sigma 0.5) / gain(sigma 0), 95% bootstrap interval:
- supported: interval entirely below 0.5;
- refuted: interval entirely at or above 0.5 (strongly refuted at or above 0.75);
- inconclusive: interval contains 0.5.
Mechanism check: across seeds, the Spearman correlation between the Kendall tau of estimated versus true HNR priorities and the sigma 0.5 gain should be positive; a negative or near-zero correlation means the loss does not run through misranking.
