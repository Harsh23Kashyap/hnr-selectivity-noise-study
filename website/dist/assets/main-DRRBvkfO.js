(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function s(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(a){if(a.ep)return;a.ep=!0;const o=s(a);fetch(a.href,o)}})();async function L(){const i=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!i.ok)throw new Error(`HTTP ${i.status}`);const e=await i.json();if(e.schema!==1||!Array.isArray(e.claims))throw new Error("unexpected data shape");return e}function M(i,e,s,n){const a={schema:1,package_version:s.package_version,data_sha256:s.data_sha256,claim_ids:n,exported_at:new Date().toISOString(),...e},o=new Blob([JSON.stringify(a,null,1)],{type:"application/json"}),l=document.createElement("a");l.href=URL.createObjectURL(o),l.download=i,l.click(),URL.revokeObjectURL(l.href)}const $=window.matchMedia("(prefers-reduced-motion: reduce)");class H{constructor(e,s,n,a){this.steps=e,this.intervalMs=s,this.onStep=n,this.onState=a,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if($.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(e){this.step=Math.max(0,Math.min(e,this.steps-1)),this.onStep(this.step)}stop(e){window.clearInterval(this.timer),this.timer=void 0,this.onState(e)}}function N(i,e){try{const s=localStorage.getItem(i);if(!s)return e;const n=JSON.parse(s);return typeof n=="object"&&n!==null?{...e,...n}:e}catch{return e}}function O(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}const q="hnr-selectivity-prefs",T=["0.25","0.5","1.0"],k=[["HNR","Highest Normalized Rate"],["HR","Highest Rate"],["SRPT","Shortest Remaining Processing Time, the control"]],m=document.querySelector("#status"),P=document.querySelector("#error"),x=document.querySelector("#app"),b=(i,e=3)=>(i<0?"minus ":"")+Math.abs(i).toFixed(e),j=i=>i.replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]);function A(i,e){const s=i.claims.find(n=>n.id===e);if(!s)throw new Error(`claim ${e} missing`);return`<p class="claim" data-claim="${e}">${j(s.text)} <span class="cid">${e}</span></p>`}function I(i,e){const s=o=>A(i,o),n=e.map(o=>`<option value="${o.seed}">${o.seed}</option>`).join(""),a=T.map(o=>`<option value="${o}">${o}</option>`).join("");return`
<div class="first">
  <section class="lead" aria-labelledby="question">
    <h1 id="question">Does HNR keep its lead over SRPT when selectivity estimates are wrong?</h1>
    <p class="lede">HNR ranks operator queues by how many tuples they emit per unit of work, divided by the query's ideal processing time. The paper assumed the scheduler knows every selectivity exactly. We gave it estimates with log-normal error and measured how much of its reduction in average slowdown over SRPT was left.</p>
    <h2 class="small">Finding at sigma 0.5, load 0.7</h2>
    ${s("C1")}
    <h2 class="small">Control at sigma 0 and sigma 0.5</h2>
    ${s("C5")}
  </section>
  <section class="inspector" id="inspector" aria-labelledby="inspector-title">
    <h2 id="inspector-title">Inspect one seed at load 0.7</h2>
    <p class="muted">A saved evaluation seed from the sealed run. Pick a seed and a noise level; the rows compare each policy's average slowdown with exact estimates against the noisy ones.</p>
    <div class="controls">
      <label>Seed <select id="seed">${n}</select></label>
      <label>Noisy estimate sigma <select id="sigma">${a}</select></label>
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
    ${s("C11")}
  </section>
  <section aria-labelledby="ext-title">
    <h2 id="ext-title">Our extension: log-normal selectivity error at load 0.7</h2>
    <p>Each query's estimate is its true selectivity times exp(sigma z), clipped, with one draw per query reused across noise levels. HNR and HR schedule with the estimates; outputs and slowdown use the true values.</p>
    <h3>Primary test at sigma 0.5 against exact estimates</h3>
    ${s("C2")}
    ${s("C3")}
    <h3>Policy ordering at sigma 0 and sigma 0.5</h3>
    ${s("C4")}
    <h3>HR with the same estimates at sigma 0 and sigma 0.5</h3>
    ${s("C6")}
    <h3>Mechanism at sigma 0.5</h3>
    ${s("C8")}
    <h3>Secondary measures at sigma 0.25 and sigma 1.0</h3>
    ${s("C7")}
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
    ${s("C12")}
    <p>The result covers this synthetic setting and one shape of error. It does not cover the recorded packet trace, the paper's other policies (BSD, LSF, RR), errors correlated across queries, or estimates learned while the stream runs.</p>
  </details>
  <details>
    <summary>Evidence</summary>
    ${s("C9")}
    ${s("C10")}
    <p>Inspector values are projected from the validated per-run rows; a build check compares every projected field back to them. Data hash: <code id="hash"></code>.</p>
  </details>
  <details>
    <summary>Sources and licenses</summary>
    ${s("C13")}
    <p>Paper: <a href="https://labrinidis.com/assets/pdf/papers/2008/tods2008-dsms-scheduling.pdf">author-hosted PDF</a>, DOI <a href="https://doi.org/10.1145/1331904.1331909">10.1145/1331904.1331909</a>. The paper is read only and not redistributed. The simulator and this site are new code. Design review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</p>
  </details>
</section>`}function _(i,e,s){const n=document.querySelector("#chart"),a=22,o=56,l=24,u=28,y=720,g=u+i.length*a+16,f=i.flatMap(r=>[r.gain["0.0"],r.gain[e]]),v=Math.min(0,Math.floor(Math.min(...f)*10)/10),w=Math.ceil(Math.max(...f)*10)/10,t=r=>o+(r-v)/(w-v)*(y-o-l),c=[],h=w-v>1?.5:.1;for(let r=v;r<=w+1e-9;r+=h)c.push(Math.round(r*10)/10);let d="";for(const r of c)d+=`<line class="grid" x1="${t(r)}" x2="${t(r)}" y1="${u-6}" y2="${g-12}"/>`,d+=`<text class="tick" x="${t(r)}" y="${u-12}" text-anchor="middle">${r===0?"0":r.toFixed(1)}</text>`;i.forEach((r,S)=>{const p=u+S*a+a/2,C=r.gain["0.0"],R=r.gain[e];r.seed===s&&(d+=`<rect class="sel" x="0" y="${p-a/2}" width="${y}" height="${a}"/>`),d+=`<text class="tick" x="${o-10}" y="${p+4}" text-anchor="end">${r.seed}</text>`,d+=`<line class="link" x1="${t(C)}" x2="${t(R)}" y1="${p}" y2="${p}"/>`,d+=`<circle class="exact" cx="${t(C)}" cy="${p}" r="5"/><circle class="noisy" cx="${t(R)}" cy="${p}" r="5"/>`}),n.setAttribute("viewBox",`0 0 ${y} ${g}`),n.innerHTML=d,document.querySelector("#chart-sigma").textContent=e}function D(i){const e=i.seeds;if(!Array.isArray(e)||e.length===0)throw new Error("no seeds");x.innerHTML=I(i,e),document.querySelector("#hash").textContent=i.data_sha256;const s=document.querySelector("#seed"),n=document.querySelector("#sigma"),a=N(q,{seed:e[0].seed,sigma:"0.5"}),o=e.some(t=>t.seed===Number(a.seed));s.value=String(o?a.seed:e[0].seed),n.value=T.includes(String(a.sigma))?String(a.sigma):"0.5";const l=()=>e.find(t=>t.seed===Number(s.value))??e[0],u=()=>{const t=l(),c=n.value;document.querySelector("#noisy-head").textContent=`Noisy estimates, sigma ${c}`,document.querySelector("#queue-body").innerHTML=k.map(([h,d])=>{const r=t.slowdown[h]["0.0"],S=t.slowdown[h][c],p=S===void 0?'<span class="muted">not run at this sigma</span>':b(S,1);return`<tr class="ticket ticket-${h.toLowerCase()}"><th scope="row"><span class="pname">${h}</span> <span class="muted">${d}</span></th><td class="num">${b(r,1)}</td><td class="num">${p}</td></tr>`}).join(""),document.querySelector("#result").textContent=`Seed ${t.seed}: HNR gain over SRPT ${b(t.gain["0.0"])} with exact estimates and ${b(t.gain[c])} at sigma ${c}, so it kept ${b(t.retained[c])} of its gain. Priority-order agreement (Kendall tau) at sigma ${c}: ${b(t.tau[c])}.`,_(e,c,t.seed),O(q,{seed:t.seed,sigma:c})};s.addEventListener("change",u),n.addEventListener("change",u),u(),document.querySelector("#export").addEventListener("click",()=>{const t=l(),c=n.value,h={};for(const[d]of k)h[d]={"0.0":t.slowdown[d]["0.0"]},t.slowdown[d][c]!==void 0&&(h[d][c]=t.slowdown[d][c]);M(`hnr-selectivity-seed-${t.seed}-sigma-${c}.json`,{kind:"seed comparison",seed:t.seed,sigma:c,slowdown:h,gain_exact:t.gain["0.0"],gain_noisy:t.gain[c],retained:t.retained[c]},i,["C1","C3","C5","C9"])});const y=document.querySelector("#play"),g=document.querySelector("#playstate"),f=new H(e.length,900,t=>{s.value=String(e[t].seed),u()},t=>{g.textContent=t,y.textContent=t==="playing"?"Pause":"Step through the 20 seeds"}),v=()=>{y.hidden=$.matches,g.hidden=$.matches};v(),$.addEventListener("change",v);let w=!1;y.addEventListener("click",()=>{if(g.textContent==="playing"){f.pause();return}(!w||g.textContent==="done")&&(w=!0,f.jump(0)),f.play()})}async function E(){m.hidden=!1,m.setAttribute("aria-busy","true"),m.textContent="Loading saved results",P.hidden=!0;try{const i=await L();D(i),x.hidden=!1,x.setAttribute("data-ready",""),m.setAttribute("aria-busy","false"),m.textContent="Saved results loaded",m.hidden=!0}catch{x.hidden=!0,x.innerHTML="",m.setAttribute("aria-busy","false"),m.textContent="",P.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{E()});E();
