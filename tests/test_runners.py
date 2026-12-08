import json
import os
import shutil
import sys

import pytest

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PKG, "scripts"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
from prt import integrity  # noqa: E402
import analyze_protocol as ap  # noqa: E402
import run_protocol as rp  # noqa: E402


def fake_pkg(tmp_path):
    (tmp_path / "results").mkdir()
    (tmp_path / "PROTOCOL.md").write_text("x")
    integrity.seal(str(tmp_path), ["PROTOCOL.md"])
    return tmp_path


def test_refuses_broken_seal(tmp_path):
    pkg = fake_pkg(tmp_path)
    (pkg / "PROTOCOL.md").write_text("changed")
    with pytest.raises(SystemExit, match="seal check failed"):
        rp.run(str(pkg), seeds=(1,), n_arr=5)


def test_refuses_overwrite_and_runs_small(tmp_path):
    pkg = fake_pkg(tmp_path)
    rows = rp.run(str(pkg), seeds=(1, 2), n_arr=20)
    assert len(rows) == 2 * 8
    with pytest.raises(SystemExit, match="refusing to overwrite"):
        rp.run(str(pkg), seeds=(1,), n_arr=5)
    res = ap.analyze(rows)
    assert res["n_seeds"] == 2 and len(res["retained_ratio_ci95"]) == 2


def test_gap_is_paired_against_sigma0_srpt():
    rows = [{"seed": 1, "sel_noise": 0.0, "policy": "SRPT", "avg_slowdown": 100.0},
            {"seed": 1, "sel_noise": 0.5, "policy": "HNR", "avg_slowdown": 80.0}]
    assert ap.gap(rows, 0.5)[0] == pytest.approx(0.2)
