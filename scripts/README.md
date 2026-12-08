# scripts/

- `dev_baseline.py`: Example 1 check and the development baseline (seeds 0 and 1) written to `results/dev-baseline.json`.
- `dev_power.py`: discriminating-power check on development seeds 0 to 4, `results/dev-power.json`.
- `run_protocol.py`: the sealed evaluation (seeds 100 to 119; HNR, HR and SRPT at sigma 0 and 0.5, HNR alone at sigma 0.25 and 1.0; 160 rows). Refuses to overwrite its output folder.
- `launch_protocol.py`: runs `run_protocol.py` and writes the receipt in `results/receipts/`.
- `analyze_protocol.py`: primary endpoint and verdict, `results/protocol-analysis.json`.
- `summarise_secondary.py`: secondary measures, `results/secondary-summary.json` (not independently validated).

The runners import `prt.integrity` from `../../toolkit`.
