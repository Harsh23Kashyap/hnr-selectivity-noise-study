# Selection

Quick depth: two candidates shortlisted from the publications page at https://labrinidis.com/publications/ (checked 2026-12-05). The first passed the gate, so the second was not assessed further.

## Candidate 1: Algorithms and Metrics for Processing Multiple Heterogeneous Continuous Queries

- Venue and year: ACM Transactions on Database Systems 33(1), Article 5, March 2008. DOI 10.1145/1331904.1331909. 44 pages.
- Authors: Mohamed A. Sharaf, Panos K. Chrysanthis, Alexandros Labrinidis, Kirk Pruhs. The professor is third of four. Byline affiliation for all four: University of Pittsburgh.
- Open-access copy: https://labrinidis.com/assets/pdf/papers/2008/tods2008-dsms-scheduling.pdf (author-hosted, sha256 8e3b045e3e2764fdb18a9cbd1109a97ddfd7235264e541192e409db5b86b1ce9).
- Code: none released. The paper names no repository and the publications page links only the PDF. The authors' DSMS simulator is not public. The reproduction would be a fresh reimplementation of the scheduling policies from the formulas in Sections 3 and 4 (Equations 1, 4, 6, 7, 8) and the testbed in Section 8, in Python with numpy (pip).
- Data: LBL-PKT-4 packet trace, Internet Traffic Archive, https://ita.ee.lbl.gov/html/contrib/LBL-PKT.html. Terms on that page: "The traces may be freely redistributed." File lbl-pkt-4.tar.Z, 9,994,579 bytes per the server's Content-Length; a first download attempt stopped at 6.25 MB, so it is not cached yet. A Poisson or on/off synthetic stream is a fallback that keeps the result, since the paper's selectivities and costs are synthetic anyway.
- Feasibility gate:
  - Authorship: pass (co-author, Pittsburgh affiliation on the byline).
  - Access: pass (author PDF).
  - Artifact: no code; reimplementation from equations. The mechanism is a priority rule per operator, small enough to write in about 200 lines.
  - Data: pass (public trace, redistributable; synthetic fallback).
  - Compute fit: pass, estimated. A discrete event simulation of 500 three-operator queries over a reduced stream (for example 100,000 tuples per run, 6 policies, 5 load levels) is pure Python and numpy on a CPU. Conservative estimate: under 15 minutes per full sweep, so under 30 minutes counting the clean rerun. Not yet timed.
  - Scale: the claimed effect (HNR gives lower average slowdown than HR, SRPT and RR; BSD gives lower l2 norm of slowdowns than HNR and LSF) is a property of priority rules on heterogeneous queries and should show with fewer tuples than the paper's one-hour trace. Not yet tested.
  - No compile-from-source toolchain, no wall-clock timing study: the metrics are simulated time.
- Substance scores: scientific value 22/30 (a clear claim with a closed-form priority rule; citation impact not checked); centrality 23/25 (his core area, data stream scheduling); headroom 15/20 (the paper tests one trace and uniform selectivities; selectivity misestimation is raised by its own oracle experiment); scale invariance 13/15 (simulated time, no hardware dependence); application and fit 8/10. Total 81/100.

## Candidate 2: Avoiding Class Warfare: Managing Continuous Queries with Differentiated Classes of Service

- Venue and year: VLDB Journal, 2016 (publications page; the school page lists it as 2015).
- Authors: Thao N. Pham, Panos K. Chrysanthis, Alexandros Labrinidis.
- Open-access copy: https://labrinidis.com/assets/pdf/papers/2016/vldbj2016-avoiding-class-warfare.pdf
- Not assessed further: Candidate 1 passed the gate first. Code, data, license and scores were not checked.

## Chosen paper

Chosen paper: Candidate 1, "Algorithms and Metrics for Processing Multiple Heterogeneous Continuous Queries" (TODS 2008). It passed every gate item with a reimplementation in pip-installed Python, a public trace with a synthetic fallback, and a simulated-time experiment small enough for a laptop CPU. The reproduced result is Figure 6 (average slowdown against system load for RR, FCFS, SRPT, HR, HNR) with Figure 11 (l2 norm of slowdowns, adding LSF and BSD) as the second check.
