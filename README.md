# Stream scheduling under noisy selectivity estimates

[Study website](https://harsh23kashyap.github.io/hnr-selectivity-noise-study/)

An independent study of Sharaf, Chrysanthis, Labrinidis and Pruhs, "Algorithms and Metrics for Processing Multiple Heterogeneous Continuous Queries", ACM TODS 2008. HNR, one of the paper's policies, orders operator queues by query selectivity and cost. This study asks how much of HNR's lead over SRPT survives when the selectivity estimates are wrong.

## Finding

With per-query log-normal estimate error at sigma 0.5, HNR kept a mean 0.358 of its exact-selectivity reduction in average slowdown over SRPT, across 20 of 20 sealed evaluation seeds (seeds 100 to 119). The 95% bootstrap interval is 0.305 to 0.408, below the 0.5 target set before the run, so the sealed hypothesis is supported. HNR's mean gain over SRPT fell from 0.393 at sigma 0 to 0.144 at sigma 0.5.

Control: SRPT on the same seeds and arrivals. It does not read selectivity, and its average slowdown was identical at sigma 0 and sigma 0.5 on 20 of 20 seeds. HR, which reads the same estimates, went from a mean gain over SRPT of 0.293 to minus 0.386 and was worse than SRPT on 20 of 20 seeds at sigma 0.5.

Main limit: the stream is synthetic (Poisson arrivals, one load of 0.7), not the LBL-PKT-4 trace the paper uses, and the reimplemented baseline margins are smaller than the paper's.

## What was reproduced, extended and built

- Reproduced: HNR, HR, SRPT and FCFS in Python and numpy (`src/sched_sim.py`). Example 1 of the paper matched on 4 of 4 values. On 2 development seeds at load 0.7, HNR came out 14.3% and 13.8% below HR (paper: 18%) and 39.8% and 41.2% below SRPT (paper: 51%).
- Extended and measured: multiplicative log-normal noise on each query's selectivity estimate at sigma 0, 0.25, 0.5 and 1.0, run under a protocol sealed in `results/freeze.json` before the evaluation seeds were touched. Full results are in `FINDINGS.md`; every public sentence and its source is in `CLAIMS.md`.
- The site (`website/`) shows the run-queue order under exact and noisy estimates, a per-seed strip of HNR and SRPT slowdowns, a seed and sigma chooser, and a JSON export of the chosen comparison that `website/tools/check_export.py` verifies.

## Run it

From this folder, with the toolkit at `../../toolkit`:

```
cd environment && uv sync --frozen && cd ..
environment/.venv/bin/python -B -m pytest -q -p no:cacheprovider tests
python3 -B validate/validate_protocol.py --out "$(mktemp -d)/validation.json"
```

The sealed run takes about 3 minutes of CPU. A second rerun goes to a new folder and is compared with `results/protocol-run`, exact apart from wall-clock seconds:

```
environment/.venv/bin/python -B -c "import sys; sys.path.insert(0, 'scripts'); import run_protocol; run_protocol.run(out_dir='results/rerun-2')"
python3 -B validate/rerun_compare.py results/rerun-2
```

`rerun_compare.py` refuses to overwrite `results/rerun.json`, so move the first one aside before a second comparison.

Site:

```
cd website
npm ci
npm run build
npm run check
npm run preview
```

`npm run preview` serves on 127.0.0.1 only. Set `SITE_BASE` to the path a host serves the site under before building.

## Evidence labels

- Baseline and extension numbers: actual local execution.
- The protocol and its target: locally frozen.
- `validate/validate_protocol.py` (standard library only, no producer imports): separately implemented local validation, 22 of 22 checks passed, 5 of 5 planted corruptions rejected.
- `results/rerun-1`: clean rerun, 160 of 160 rows identical apart from seconds.
- The site: locally QA checked, 40 of 40 checks on the last run.
- The secondary measures (sigma 0.25 and 1.0, HR gains) were computed after validation and were not checked by the independent validator.
- Hosting: awaiting deployment.

## Limits

- Synthetic stream: 1,500 Poisson arrivals, 500 queries of 3 operators, load 0.7.
- One error model: independent per-query log-normal noise, clipped to 0.01 to 1.0. Correlated errors and estimates learned online were not tested.
- RR, LSF, BSD, BRT and Chain are not implemented.
- Rows store per-run aggregates, so per-tuple slowdowns could not be validated.

## Licenses and credits

Our code is MIT (`LICENSE`). Data, the paper and the trace are covered in `DATA_AND_LICENSES.md`; design and build credits in `THIRD_PARTY_NOTICES.md`.

Built by Harsh Kashyap.

An independent study of "Algorithms and Metrics for Processing Multiple Heterogeneous Continuous Queries" (ACM TODS 2008); not affiliated with or endorsed by its authors.

## Running the scripts from this repository

The scripts import one helper module, prt.integrity (file hashes and run receipts), which is included in vendor/prt/. Run them from the repository root with PYTHONPATH=vendor, for example `PYTHONPATH=vendor python3 -B scripts/<script>.py`. Where a command above sets PYTHONPATH=../../toolkit, use PYTHONPATH=vendor instead.
