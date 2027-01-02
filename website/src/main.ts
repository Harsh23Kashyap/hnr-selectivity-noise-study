import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { downloadJson } from "./export";
import { Playback, reducedMotion } from "./playback";
import { readPrefs, writePrefs } from "./prefs";

interface SeedRecord {
  seed: number;
  slowdown: Record<string, Record<string, number>>;
  tau: Record<string, number>;
  gain: Record<string, number>;
  retained: Record<string, number>;
}

const PREFS_KEY = "hnr-selectivity-prefs";
const SIGMAS = ["0.25", "0.5", "1.0"];
const POLICIES: [string, string][] = [
  ["HNR", "Highest Normalized Rate"],
  ["HR", "Highest Rate"],
  ["SRPT", "Shortest Remaining Processing Time, the control"],
];

const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;

const fmt = (v: number, d = 3) => (v < 0 ? "minus " : "") + Math.abs(v).toFixed(d);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function claimHtml(data: StudyData, id: string): string {
  const c = data.claims.find((x) => x.id === id);
  if (!c) throw new Error(`claim ${id} missing`);
  return `<p class="claim" data-claim="${id}">${esc(c.text)} <span class="cid">${id}</span></p>`;
}

function shell(data: StudyData, seeds: SeedRecord[]): string {
  const C = (id: string) => claimHtml(data, id);
  const options = seeds.map((s) => `<option value="${s.seed}">${s.seed}</option>`).join("");
  const sigmaOptions = SIGMAS.map((s) => `<option value="${s}">${s}</option>`).join("");
  return `
<div class="first">
  <section class="lead" aria-labelledby="question">
    <h1 id="question">Does HNR keep its lead over SRPT when selectivity estimates are wrong?</h1>
          <p><a href="#inspector" class="opening-jump">Compare a saved seed</a></p>
    <p class="lede">HNR ranks operator queues by how many tuples they emit per unit of work, divided by the query's ideal processing time. The paper assumed the scheduler knows every selectivity exactly. We gave it estimates with log-normal error and measured how much of its reduction in average slowdown over SRPT was left.</p>
    <h2 class="small">Finding at sigma 0.5, load 0.7</h2>
    ${C("C1")}
    <h2 class="small">Control at sigma 0 and sigma 0.5</h2>
    ${C("C5")}
  </section>
  <section class="inspector" id="inspector" tabindex="-1" aria-labelledby="inspector-title">
    <h2 id="inspector-title">Inspect one seed at load 0.7</h2>
    <p class="muted">A saved evaluation seed from the sealed run. Pick a seed and a noise level; the rows compare each policy's average slowdown with exact estimates against the noisy ones.</p>
    <div class="controls">
      <label>Seed <select id="seed">${options}</select></label>
      <label>Noisy estimate sigma <select id="sigma">${sigmaOptions}</select></label>
    </div>
    <div class="scroll-region" role="region" aria-label="Average slowdown by policy" tabindex="0">
      <table class="queue">
        <caption class="sr">Average slowdown by policy for the selected seed</caption>
        <thead><tr><th scope="col">Policy</th><th scope="col">Exact estimates</th><th scope="col" id="noisy-head">Noisy estimates</th></tr></thead>
        <tbody id="queue-body"></tbody>
      </table>
    </div>
    <p id="result" class="result" aria-live="polite"></p>
    <div class="actions">
      <button id="export" type="button" class="primary">Export this comparison</button>
      <button id="play" type="button">Step through the 20 seeds</button>
      <span id="playstate" class="muted" aria-live="polite">stopped</span>
    </div>
    <p class="muted small-text">The export is a JSON file with the data hash and claim ids; <code>tools/check_export.py</code> in the source checks it against the published data.</p>
  </section>
</div>

<section aria-labelledby="chart-title" class="band">
  <h2 id="chart-title">HNR gain over SRPT per seed, exact estimates and sigma <span id="chart-sigma">0.5</span>, load 0.7</h2>
  <figure>
    <div class="scroll-region" role="region" aria-label="Gain per seed chart" tabindex="0"><svg id="chart" role="img" aria-labelledby="chart-desc"></svg></div>
    <figcaption id="chart-desc">Each row is one of the 20 evaluation seeds. Gain is 1 minus HNR's average slowdown divided by SRPT's. The filled dot is the gain with exact selectivities; the open dot is the gain with noisy estimates. The highlighted row is the seed in the inspector.</figcaption>
  </figure>
</section>

<div class="halves">
  <section aria-labelledby="paper-title">
    <h2 id="paper-title">The paper: scheduling with exact selectivities</h2>
    <p>A data stream system runs many continuous queries over one incoming stream. Each query is a chain of operators, and each operator has a cost per tuple and a selectivity, the share of tuples it passes on. The scheduler decides which operator queue runs next.</p>
    <p>The paper derives priorities for named metrics. HR ranks a queue by expected output per unit of expected cost and targets average response time. HNR divides that by the query's ideal processing time and targets average slowdown, which is response time divided by that ideal time. SRPT ranks by ideal processing time alone and never reads selectivity. The paper's experiments use exact selectivities and a recorded packet trace.</p>
    <h3>Our reproduction with exact selectivities</h3>
    ${C("C11")}
  </section>
  <section aria-labelledby="ext-title">
    <h2 id="ext-title">Our extension: log-normal selectivity error at load 0.7</h2>
    <p>Each query's estimate is its true selectivity times exp(sigma z), clipped, with one draw per query reused across noise levels. HNR and HR schedule with the estimates; outputs and slowdown use the true values.</p>
    <h3>Primary test at sigma 0.5 against exact estimates</h3>
    ${C("C2")}
    ${C("C3")}
    <h3>Policy ordering at sigma 0 and sigma 0.5</h3>
    ${C("C4")}
    <h3>HR with the same estimates at sigma 0 and sigma 0.5</h3>
    ${C("C6")}
    <h3>Mechanism at sigma 0.5</h3>
    ${C("C8")}
    <h3>Secondary measures at sigma 0.25 and sigma 1.0</h3>
    ${C("C7")}
  </section>
</div>

<section aria-labelledby="more-title" class="disclosures">
  <h2 id="more-title">Methods, evidence and sources</h2>
  <details>
    <summary>What was replicated, extended and built</summary>
    <p>Replicated: HNR, HR and SRPT on a synthetic version of the paper's workload, checked against Example 1 and the paper's ordering. Extended and measured: the same policies with noisy selectivity estimates, under a protocol sealed before the run. Built: the seed inspector above, which reads the validated per-seed results and exports one comparison with its provenance.</p>
  </details>
  <details>
    <summary>Methods and limits</summary>
    ${C("C12")}
    <p>The result covers this synthetic setting and one shape of error. It does not cover the recorded packet trace, the paper's other policies (BSD, LSF, RR), errors correlated across queries, or estimates learned while the stream runs.</p>
  </details>
  <details>
    <summary>Evidence</summary>
    ${C("C9")}
    ${C("C10")}
    <p>Inspector values are projected from the validated per-run rows; a build check compares every projected field back to them. Data hash: <code id="hash"></code>.</p>
  </details>
  <details>
    <summary>Sources and licenses</summary>
    ${C("C13")}
    <p>Paper: <a href="https://labrinidis.com/assets/pdf/papers/2008/tods2008-dsms-scheduling.pdf">author-hosted PDF</a>, DOI <a href="https://doi.org/10.1145/1331904.1331909">10.1145/1331904.1331909</a>. The paper is read only and not redistributed. The simulator and this site are new code. Design review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</p>
  </details>
</section>`;
}

function drawChart(seeds: SeedRecord[], sigma: string, selected: number): void {
  const svg = document.querySelector<SVGSVGElement>("#chart")!;
  const rowH = 22, left = 56, right = 24, top = 28, width = 720;
  const height = top + seeds.length * rowH + 16;
  const vals = seeds.flatMap((s) => [s.gain["0.0"], s.gain[sigma]]);
  const lo = Math.min(0, Math.floor(Math.min(...vals) * 10) / 10);
  const hi = Math.ceil(Math.max(...vals) * 10) / 10;
  const x = (v: number) => left + ((v - lo) / (hi - lo)) * (width - left - right);
  const ticks: number[] = [];
  const step = hi - lo > 1 ? 0.5 : 0.1;
  for (let t = lo; t <= hi + 1e-9; t += step) ticks.push(Math.round(t * 10) / 10);
  let out = "";
  for (const t of ticks) {
    out += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${top - 6}" y2="${height - 12}"/>`;
    out += `<text class="tick" x="${x(t)}" y="${top - 12}" text-anchor="middle">${t === 0 ? "0" : t.toFixed(1)}</text>`;
  }
  seeds.forEach((s, i) => {
    const y = top + i * rowH + rowH / 2;
    const a = s.gain["0.0"], b = s.gain[sigma];
    if (s.seed === selected) out += `<rect class="sel" x="0" y="${y - rowH / 2}" width="${width}" height="${rowH}"/>`;
    out += `<text class="tick" x="${left - 10}" y="${y + 4}" text-anchor="end">${s.seed}</text>`;
    out += `<line class="link" x1="${x(a)}" x2="${x(b)}" y1="${y}" y2="${y}"/>`;
    out += `<circle class="exact" cx="${x(a)}" cy="${y}" r="5"/><circle class="noisy" cx="${x(b)}" cy="${y}" r="5"/>`;
  });
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = out;
  document.querySelector("#chart-sigma")!.textContent = sigma;
}

function render(data: StudyData): void {
  const seeds = data.seeds as SeedRecord[];
  if (!Array.isArray(seeds) || seeds.length === 0) throw new Error("no seeds");
  app.innerHTML = shell(data, seeds);
  document.querySelector("#hash")!.textContent = data.data_sha256;

  const seedSel = document.querySelector<HTMLSelectElement>("#seed")!;
  const sigmaSel = document.querySelector<HTMLSelectElement>("#sigma")!;
  const prefs = readPrefs(PREFS_KEY, { seed: seeds[0].seed, sigma: "0.5" });
  const validSeed = seeds.some((s) => s.seed === Number(prefs.seed));
  seedSel.value = String(validSeed ? prefs.seed : seeds[0].seed);
  sigmaSel.value = SIGMAS.includes(String(prefs.sigma)) ? String(prefs.sigma) : "0.5";

  const current = () => seeds.find((s) => s.seed === Number(seedSel.value)) ?? seeds[0];

  const update = () => {
    const s = current();
    const sig = sigmaSel.value;
    document.querySelector("#noisy-head")!.textContent = `Noisy estimates, sigma ${sig}`;
    document.querySelector("#queue-body")!.innerHTML = POLICIES.map(([p, name]) => {
      const exact = s.slowdown[p]["0.0"];
      const noisy = s.slowdown[p][sig];
      const noisyCell = noisy === undefined ? `<span class="muted">not run at this sigma</span>` : fmt(noisy, 1);
      return `<tr class="ticket ticket-${p.toLowerCase()}"><th scope="row"><span class="pname">${p}</span> <span class="muted">${name}</span></th><td class="num">${fmt(exact, 1)}</td><td class="num">${noisyCell}</td></tr>`;
    }).join("");
    document.querySelector("#result")!.textContent =
      `Seed ${s.seed}: HNR gain over SRPT ${fmt(s.gain["0.0"])} with exact estimates and ${fmt(s.gain[sig])} at sigma ${sig}, so it kept ${fmt(s.retained[sig])} of its gain. Priority-order agreement (Kendall tau) at sigma ${sig}: ${fmt(s.tau[sig])}.`;
    drawChart(seeds, sig, s.seed);
    writePrefs(PREFS_KEY, { seed: s.seed, sigma: sig });
  };
  seedSel.addEventListener("change", update);
  sigmaSel.addEventListener("change", update);
  update();

  document.querySelector("#export")!.addEventListener("click", () => {
    const s = current();
    const sig = sigmaSel.value;
    const slowdown: Record<string, Record<string, number>> = {};
    for (const [p] of POLICIES) {
      slowdown[p] = { "0.0": s.slowdown[p]["0.0"] };
      if (s.slowdown[p][sig] !== undefined) slowdown[p][sig] = s.slowdown[p][sig];
    }
    downloadJson(`hnr-selectivity-seed-${s.seed}-sigma-${sig}.json`, {
      kind: "seed comparison",
      seed: s.seed,
      sigma: sig,
      slowdown,
      gain_exact: s.gain["0.0"],
      gain_noisy: s.gain[sig],
      retained: s.retained[sig],
    }, data, ["C1", "C3", "C5", "C9"]);
  });

  const playBtn = document.querySelector<HTMLButtonElement>("#play")!;
  const playState = document.querySelector<HTMLElement>("#playstate")!;
  const playback = new Playback(seeds.length, 900, (i) => { seedSel.value = String(seeds[i].seed); update(); }, (st) => {
    playState.textContent = st;
    playBtn.textContent = st === "playing" ? "Pause" : "Step through the 20 seeds";
  });
  const syncMotion = () => { playBtn.hidden = reducedMotion.matches; playState.hidden = reducedMotion.matches; };
  syncMotion();
  reducedMotion.addEventListener("change", syncMotion);
  let started = false;
  playBtn.addEventListener("click", () => {
    if (playState.textContent === "playing") { playback.pause(); return; }
    if (!started || playState.textContent === "done") { started = true; playback.jump(0); }
    playback.play();
  });
}

const retry = document.querySelector<HTMLButtonElement>("#retry")!;

async function start(retrying = false): Promise<void> {
  if (retrying) retry.setAttribute("aria-disabled", "true");
  status.hidden = false;
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  if (!retrying) errorBox.hidden = true;
  try {
    const data = await loadData();
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
    status.hidden = true;
    // A keyboard retry should resume at the study, unless the reader moved focus.
    const focusResults = document.activeElement === retry;
    errorBox.hidden = true;
    if (focusResults) {
      const heading = document.querySelector<HTMLElement>("h1")!;
      heading.tabIndex = -1;
      heading.focus();
    }
  } catch {
    app.hidden = true;
    app.innerHTML = "";
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  } finally {
    retry.removeAttribute("aria-disabled");
  }
}

retry.addEventListener("click", () => {
  if (retry.getAttribute("aria-disabled") !== "true") void start(true);
});
void start();
