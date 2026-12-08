# validate/

Independent checks written from raw outputs and PROTOCOL.md. Nothing here imports src/ or scripts/.

- `validate_protocol.py` reads results/protocol-run/rows.json, progress.jsonl and results/protocol-analysis.json. It checks the 160 expected (seed, sigma, policy) rows, their order, the match between progress.jsonl and rows.json, metric identities and hnr_tau, then recomputes the primary endpoint (mean retained ratio over seeds 100 to 119, bootstrap interval, verdict) and every reported count. Five planted corruptions (reorder, score change, two membership changes, label flip) must each be rejected. Output: results/protocol-validation.json. Run: `python3 -B validate/validate_protocol.py`.
- `rerun_compare.py` compares a clean rerun directory with results/protocol-run, field by field, exact apart from `seconds`. Output: results/rerun.json. Run: `python3 -B validate/rerun_compare.py results/rerun-1`.

Both refuse to overwrite their output file. Standard library only.
