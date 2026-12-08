# Claims

Every sentence and number intended for the site or the email, with its evidence label and source.

## C1

With per-query log-normal estimate error at sigma 0.5, HNR kept a mean 0.358 of its exact-selectivity reduction in average slowdown over SRPT, across 20 sealed evaluation seeds, with a 95% bootstrap interval of 0.305 to 0.408.

- Label: actual local execution
- Evidence: results/protocol-analysis.json#/retained_ratio_mean, results/protocol-analysis.json#/retained_ratio_ci95, results/protocol-analysis.json#/n_seeds, results/freeze.json
- Display values: 0.5, 0.358, 20, 95%, 0.305, 0.408

## C2

The interval's upper bound is below the 0.5 target set in the sealed protocol, so the hypothesis that HNR keeps less than half of its gain is supported.

- Label: locally frozen
- Evidence: results/protocol-analysis.json#/verdict, PROTOCOL.md
- Display values: 0.5

## C3

HNR's mean gain over SRPT fell from 0.393 at sigma 0 to 0.144 at sigma 0.5.

- Label: actual local execution
- Evidence: results/protocol-analysis.json#/gain_sigma0_mean, results/protocol-analysis.json#/gain_sigma05_mean
- Display values: 0.393, 0, 0.144, 0.5

## C4

At sigma 0, HNR beat both HR and SRPT on 20 of 20 seeds, and at sigma 0.5 it stayed ahead of SRPT on 20 of 20 seeds.

- Label: actual local execution
- Evidence: results/protocol-analysis.json#/paper_ordering_seeds, results/protocol-analysis.json#/reversed_seeds
- Display values: 0, 20, 0.5

## C5

SRPT, the control, does not read selectivity, and its average slowdown was identical at sigma 0 and sigma 0.5 on 20 of 20 seeds.

- Label: actual local execution
- Evidence: results/secondary-summary.json#/srpt_identical_across_sigma_seeds
- Display values: 0, 0.5, 20

## C6

HR, using the same estimates, went from a mean gain over SRPT of 0.293 at sigma 0 to minus 0.386 at sigma 0.5, and was worse than SRPT on 20 of 20 seeds at sigma 0.5.

- Label: actual local execution
- Evidence: results/secondary-summary.json#/hr_gain_sigma0_mean, results/secondary-summary.json#/hr_gain_sigma0.5_mean, results/secondary-summary.json#/hr_worse_than_srpt_sigma0.5_seeds
- Display values: 0.293, 0, 0.386, 0.5, 20

## C7

The mean retained ratio was 0.831 at sigma 0.25 and minus 1.518 at sigma 1.0, where HNR was worse than SRPT on 20 of 20 seeds; these secondary measures were not independently validated.

- Label: actual local execution
- Evidence: results/secondary-summary.json#/retained_ratio_sigma0.25_mean, results/secondary-summary.json#/retained_ratio_sigma1.0_mean, results/secondary-summary.json#/hnr_worse_than_srpt_sigma1.0_seeds
- Display values: 0.831, 0.25, 1.518, 1.0, 20

## C8

The Spearman correlation between priority-order agreement (Kendall tau at sigma 0.5) and the sigma 0.5 gain was 0.349 across 20 seeds.

- Label: actual local execution
- Evidence: results/protocol-analysis.json#/mechanism_spearman_tau_vs_gain
- Display values: 0.5, 0.349, 20

## C9

An independent standard-library validator passed 22 of 22 checks and rejected 5 of 5 deliberate corruptions of the rows.

- Label: separately implemented local validation
- Evidence: results/protocol-validation.json
- Display values: 22, 5

## C10

A clean rerun matched 160 of 160 rows in every field except wall-clock seconds.

- Label: clean rerun
- Evidence: results/rerun.json
- Display values: 160

## C11

The reimplementation matched Example 1 of the paper on 4 of 4 values; on 2 development seeds at load 0.7, HNR came out 14.3% and 13.8% below HR (paper: 18%) and 39.8% and 41.2% below SRPT (paper: 51%).

- Label: actual local execution
- Evidence: BASELINE_FIDELITY.md, results/dev-baseline.json
- Display values: 1, 4, 2, 0.7, 14.3%, 13.8%, 18%, 39.8%, 41.2%, 51%

## C12

The workload is synthetic: Poisson arrivals, 1,500 arrivals, 500 queries of 3 operators, at one load of 0.7; the LBL-PKT-4 trace was not used.

- Label: proposed
- Evidence: PROTOCOL.md
- Display values: 1,500, 500, 3, 0.7, 4

## C13

The paper is Sharaf, Chrysanthis, Labrinidis and Pruhs, ACM TODS 2008.

- Label: proposed
- Evidence: SOURCES.md
- Display values: 2008
