import os
import sys

import numpy as np
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
import sched_sim as s  # noqa: E402


def example1():
    work = {"cost": np.array([5.0, 2.0]), "sel": np.array([1.0, 0.33]),
            "est_sel": np.array([1.0, 0.33]), "n_ops": 1}
    accept = lambda q, j, idx: q == 0 or idx == 1  # Table II: Q2 keeps the middle tuple
    return work, np.zeros(3), accept


@pytest.mark.parametrize("policy,resp,slow", [("HR", 12.25, 3.875), ("HNR", 13.0, 2.9)])
def test_example1_table2(policy, resp, slow):
    work, arr, accept = example1()
    m = s.metrics(*s.simulate(work, arr, policy, 0, accept=accept))
    assert m["outputs"] == 4
    assert m["avg_response"] == pytest.approx(resp)
    assert m["avg_slowdown"] == pytest.approx(slow)


def test_unit_selectivity_hr_equals_srpt():
    work = s.make_workload(20, 3, 0.7, 1)
    work["sel"][:] = 1.0
    work["est_sel"][:] = 1.0
    arr = s.poisson_arrivals(200, 1)
    a = s.metrics(*s.simulate(work, arr, "HR", 3))
    b = s.metrics(*s.simulate(work, arr, "SRPT", 3))
    assert a["avg_slowdown"] == pytest.approx(b["avg_slowdown"])


def test_load_scaling():
    work = s.make_workload(50, 3, 0.5, 2)
    exp = (work["cost"] * (1 + work["sel"] + work["sel"] ** 2)).sum()
    assert exp == pytest.approx(0.5)


def test_fcfs_is_global_oldest_first():
    work = {"cost": np.array([1.0, 1.0]), "sel": np.array([1.0, 1.0]),
            "est_sel": np.array([1.0, 1.0]), "n_ops": 1}
    q, r, _ = s.simulate(work, np.array([0.0, 0.5]), "FCFS", 0)
    assert list(r) == pytest.approx([1.0, 2.0, 2.5, 3.5])


def test_noise_changes_estimates_only():
    a = s.make_workload(30, 3, 0.7, 5)
    b = s.make_workload(30, 3, 0.7, 5, sel_noise=1.0)
    assert np.allclose(a["sel"], b["sel"]) and np.allclose(a["cost"], b["cost"])
    assert not np.allclose(a["est_sel"], b["est_sel"])
