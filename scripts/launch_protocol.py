"""Runs run_protocol.py once under a gzip receipt."""
import os
import sys

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
from prt import integrity  # noqa: E402

py = os.path.join(PKG, "environment", ".venv", "bin", "python")
r = integrity.run_with_receipt(
    [py, os.path.join(PKG, "scripts", "run_protocol.py")],
    os.path.join(PKG, "results", "receipts", "protocol-run.json.gz"), cwd=PKG, timeout=3600,
    inputs=[os.path.join(PKG, p) for p in ("PROTOCOL.md", "src/sched_sim.py", "scripts/run_protocol.py", "environment/uv.lock")])
print(r["returncode"], r["seconds"], r["stderr"][-2000:])
sys.exit(0 if r["returncode"] == 0 else 1)
