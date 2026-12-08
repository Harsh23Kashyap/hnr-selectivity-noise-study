# Substance

## What an expert learns

On a synthetic Poisson workload at load 0.7, HNR keeps a mean 0.358 (95% interval 0.305 to 0.408, 20 seeds) of its slowdown advantage over SRPT when per-query selectivity estimates carry log-normal error with sigma 0.5, and falls behind SRPT on 20 of 20 seeds at sigma 1.0.

## Strongest objection

The workload is synthetic and the reimplemented baseline gaps (HNR 14% below HR and 40% below SRPT on 2 development seeds) are smaller than the paper's 18% and 51%, so the size of the loss under misestimation may differ on the LBL-PKT-4 trace and in the original simulator. Independent per-query noise is also a simple error model; real estimators drift and their errors correlate across queries.

## Auditor verdict

Accept. Each of the 13 claims in claims.json resolves to its evidence (24 of 24 evidence references exist; every JSON pointer returns the stated value), the primary result passed an independent validator (22 of 22 checks, 5 of 5 corruptions rejected) and a clean rerun (160 of 160 rows). The objection above limits scope, not correctness: the result covers one synthetic load and one error model, and the page and README say so. Not thin: the extension tests a question the paper did not, with a control (SRPT, unchanged on 20 of 20 seeds) and a sealed protocol.
