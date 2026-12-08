# src/

`sched_sim.py`: single-server simulator of 3-operator continuous queries over one shared stream, with the HNR, HR, SRPT and FCFS operator-scheduling policies reimplemented from the TODS 2008 paper. Policies that use selectivity read an estimate that can carry multiplicative log-normal error; SRPT and FCFS do not read selectivity. Sealed in `results/freeze.json`.
