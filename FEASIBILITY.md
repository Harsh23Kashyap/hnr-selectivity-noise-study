# Feasibility

- Hardware: Apple silicon laptop, CPU only. Python 3.13.14 in a uv environment (uv 0.11.31), numpy 2.3.5, pytest 8.4.2. Lockfile: environment/uv.lock; project file environment/pyproject.toml.
- Install command used: `cd environment && uv lock && uv sync`.
- Code: fresh reimplementation, src/sched_sim.py (no code was released by the authors). Tests: tests/test_sched_sim.py, tests/test_runners.py, 9 of 9 pass.
- Inputs: the paper PDF in the shared cache, papers/labrinidis-tods2008-dsms-scheduling.pdf, sha256 8e3b045e3e2764fdb18a9cbd1109a97ddfd7235264e541192e409db5b86b1ce9. The stream is synthetic Poisson, generated from the seed, so there is no data file to pin.
- LBL-PKT-4 trace: not downloaded (an earlier attempt stopped at 6.25 of 9.99 MB). Unrun command: `cd <workspace>/cache && mkdir -p datasets && curl -L -m 600 https://ita.ee.lbl.gov/traces/lbl-pkt-4.tar.Z -o datasets/lbl-pkt-4.tar.Z && shasum -a 256 datasets/lbl-pkt-4.tar.Z`.
- Preflight: one simulation of 500 queries over 1,500 arrivals takes about 0.95 s; the 20-run development baseline took 18.8 s. The sealed run is 20 seeds x 8 simulations, estimated at under 4 minutes.
- Disk: package under 5 MB plus the virtual environment.
