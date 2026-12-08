"""Single-server simulator of 3-operator continuous queries over one shared stream.

Reimplements the model of Sharaf, Chrysanthis, Labrinidis, Pruhs (TODS 2008),
Sections 2, 3 and 8. Every arriving tuple enters the leaf operator of every query.
Scheduling is non-preemptive per tuple per operator. Within an operator queue
tuples are served in arrival order.
"""
import heapq
import math
import random
from collections import deque

import numpy as np

STATIC_POLICIES = ("HR", "HNR", "SRPT")
POLICIES = STATIC_POLICIES + ("FCFS",)


def make_workload(n_queries, n_ops, load, seed, sel_noise=0.0):
    """Query mix per Table III: one cost class and one selectivity per query."""
    rng = np.random.default_rng(seed)
    cls = rng.integers(0, 5, n_queries)
    sel = rng.uniform(0.1, 1.0, n_queries)
    unit = 2.0 ** cls
    expected = unit * sum(sel ** i for i in range(n_ops))
    k = load / expected.sum()
    est = sel.copy()
    if sel_noise > 0:
        est = np.clip(sel * np.exp(sel_noise * rng.standard_normal(n_queries)), 0.01, 1.0)
    return {"cost": k * unit, "sel": sel, "est_sel": est, "n_ops": n_ops}


def poisson_arrivals(n, seed, mean_gap=1.0):
    rng = np.random.default_rng(seed + 7919)
    return np.cumsum(rng.exponential(mean_gap, n))


def priorities(work, policy):
    """Static priority per operator, larger runs first. Leaf is position 0."""
    cost, est, m = work["cost"], work["est_sel"], work["n_ops"]
    out = []
    for q in range(len(cost)):
        t_k = m * cost[q]
        for j in range(m):
            rem = m - j
            s_glob = est[q] ** rem
            c_glob = cost[q] * sum(est[q] ** i for i in range(rem))
            if policy == "HR":
                out.append(s_glob / c_glob)
            elif policy == "HNR":
                out.append(s_glob / (c_glob * t_k))
            elif policy == "SRPT":
                out.append(1.0 / (cost[q] * rem))
            else:
                raise ValueError(policy)
    return out


def simulate(work, arrivals, policy, seed, accept=None):
    """Return per-output-tuple (query, response, slowdown) arrays.

    accept(query, op, tuple_index) overrides the random filter; used by the worked example.
    """
    cost, sel, m = work["cost"], work["sel"], work["n_ops"]
    nq = len(cost)
    nop = nq * m
    queues = [deque() for _ in range(nop)]
    in_heap = [False] * nop
    heap = []
    static = policy in STATIC_POLICIES
    if static:
        key = [-p for p in priorities(work, policy)]
    elif policy != "FCFS":
        raise ValueError(policy)
    rnd = random.Random(seed)
    out_q, out_r = [], []
    t = 0.0
    i, n = 0, len(arrivals)

    def push(op):
        if not in_heap[op]:
            in_heap[op] = True
            heapq.heappush(heap, (key[op] if static else queues[op][0][0], op))

    while i < n or heap:
        if not heap:
            t = max(t, arrivals[i])
        while i < n and arrivals[i] <= t:
            a = arrivals[i]
            for q in range(nq):
                queues[q * m].append((a, i))
                push(q * m)
            i += 1
        if not heap:
            continue
        _, op = heap[0]
        a, idx = queues[op].popleft()
        if static:
            if not queues[op]:
                heapq.heappop(heap)
                in_heap[op] = False
        else:
            heapq.heappop(heap)
            in_heap[op] = False
            if queues[op]:
                push(op)
        q, j = divmod(op, m)
        t += cost[q]
        keep = accept(q, j, idx) if accept else rnd.random() < sel[q]
        if keep:
            if j == m - 1:
                out_q.append(q)
                out_r.append(t - a)
            else:
                queues[op + 1].append((a, idx))
                push(op + 1)
    out_q = np.array(out_q, dtype=int)
    out_r = np.array(out_r)
    return out_q, out_r, out_r / (m * cost[out_q]) if len(out_q) else out_r


def metrics(out_q, resp, slow):
    return {
        "outputs": int(len(resp)),
        "avg_slowdown": float(slow.mean()),
        "avg_response": float(resp.mean()),
        "max_slowdown": float(slow.max()),
        "l2_slowdown": float(math.sqrt((slow ** 2).sum())),
    }


def kendall_tau(a, b):
    """Rank agreement between two priority vectors (tau-a, O(n^2), n is small)."""
    a, b = np.asarray(a), np.asarray(b)
    da = np.sign(a[:, None] - a[None, :])
    db = np.sign(b[:, None] - b[None, :])
    n = len(a)
    return float((da * db).sum() / (n * (n - 1)))
