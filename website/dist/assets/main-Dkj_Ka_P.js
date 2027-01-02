(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function t(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=t(i);fetch(i.href,o)}})();async function M(){const a=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!a.ok)throw new Error(`HTTP ${a.status}`);const e=await a.json();if(e.schema!==1||!Array.isArray(e.claims))throw new Error("unexpected data shape");return e}function H(a,e,t,n){const i={schema:1,package_version:t.package_version,data_sha256:t.data_sha256,claim_ids:n,exported_at:new Date().toISOString(),...e},o=new Blob([JSON.stringify(i,null,1)],{type:"application/json"}),l=document.createElement("a");l.href=URL.createObjectURL(o),l.download=a,l.click(),URL.revokeObjectURL(l.href)}const C=window.matchMedia("(prefers-reduced-motion: reduce)");class N{constructor(e,t,n,i){this.steps=e,this.intervalMs=t,this.onStep=n,this.onState=i,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(C.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(e){this.step=Math.max(0,Math.min(e,this.steps-1)),this.onStep(this.step)}stop(e){window.clearInterval(this.timer),this.timer=void 0,this.onState(e)}}function A(a,e){try{const t=localStorage.getItem(a);if(!t)return e;const n=JSON.parse(t);return typeof n=="object"&&n!==null?{...e,...n}:e}catch{return e}}function O(a,e){try{localStorage.setItem(a,JSON.stringify(e))}catch{}}const P="hnr-selectivity-prefs",T=["0.25","0.5","1.0"],E=[["HNR","Highest Normalized Rate"],["HR","Highest Rate"],["SRPT","Shortest Remaining Processing Time, the control"]],m=document.querySelector("#status"),R=document.querySelector("#error"),x=document.querySelector("#app"),b=(a,e=3)=>(a<0?"minus ":"")+Math.abs(a).toFixed(e),j=a=>a.replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]);function I(a,e){const t=a.claims.find(n=>n.id===e);if(!t)throw new Error(`claim ${e} missing`);return`<p class="claim" data-claim="${e}">${j(t.text)} <span class="cid">${e}</span></p>`}function _(a,e){const t=o=>I(a,o),n=e.map(o=>`<option value="${o.seed}">${o.seed}</option>`).join(""),i=T.map(o=>`<option value="${o}">${o}</option>`).join("");return`
<div class="first">
  <section class="lead" aria-labelledby="question">
    <h1 id="question">Does HNR keep its lead over SRPT when selectivity estimates are wrong?</h1>
          <p><a href="#inspector" class="opening-jump">Compare a saved seed</a></p>
    <p class="lede">HNR ranks operator queues by how many tuples they emit per unit of work, divided by the query's ideal processing time. The paper assumed the scheduler knows every selectivity exactly. We gave it estimates with log-normal error and measured how much of its reduction in average slowdown over SRPT was left.</p>
    <h2 class="small">Finding at sigma 0.5, load 0.7</h2>
    ${t("C1")}
    <h2 class="small">Control at sigma 0 and sigma 0.5</h2>
    ${t("C5")}
  </section>
  <section class="inspector" id="inspector" tabindex="-1" aria-labelledby="inspector-title">
    <h2 id="inspector-title">Inspect one seed at load 0.7</h2>
    <p class="muted">A saved evaluation seed from the sealed run. Pick a seed and a noise level; the rows compare each policy's average slowdown with exact estimates against the noisy ones.</p>
    <div class="controls">
      <label>Seed <select id="seed">${n}</select></label>
      <label>Noisy estimate sigma <select id="sigma">${i}</select></label>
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
    ${t("C11")}
  </section>
  <section aria-labelledby="ext-title">
    <h2 id="ext-title">Our extension: log-normal selectivity error at load 0.7</h2>
    <p>Each query's estimate is its true selectivity times exp(sigma z), clipped, with one draw per query reused across noise levels. HNR and HR schedule with the estimates; outputs and slowdown use the true values.</p>
    <h3>Primary test at sigma 0.5 against exact estimates</h3>
    ${t("C2")}
    ${t("C3")}
    <h3>Policy ordering at sigma 0 and sigma 0.5</h3>
    ${t("C4")}
    <h3>HR with the same estimates at sigma 0 and sigma 0.5</h3>
    ${t("C6")}
    <h3>Mechanism at sigma 0.5</h3>
    ${t("C8")}
    <h3>Secondary measures at sigma 0.25 and sigma 1.0</h3>
    ${t("C7")}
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
    ${t("C12")}
    <p>The result covers this synthetic setting and one shape of error. It does not cover the recorded packet trace, the paper's other policies (BSD, LSF, RR), errors correlated across queries, or estimates learned while the stream runs.</p>
  </details>
  <details>
    <summary>Evidence</summary>
    ${t("C9")}
    ${t("C10")}
    <p>Inspector values are projected from the validated per-run rows; a build check compares every projected field back to them. Data hash: <code id="hash"></code>.</p>
  </details>
  <details>
    <summary>Sources and licenses</summary>
    ${t("C13")}
    <p>Paper: <a href="https://labrinidis.com/assets/pdf/papers/2008/tods2008-dsms-scheduling.pdf">author-hosted PDF</a>, DOI <a href="https://doi.org/10.1145/1331904.1331909">10.1145/1331904.1331909</a>. The paper is read only and not redistributed. The simulator and this site are new code. Design review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</p>
  </details>
</section>`}function D(a,e,t){const n=document.querySelector("#chart"),i=22,o=56,l=24,u=28,y=720,g=u+a.length*i+16,v=a.flatMap(r=>[r.gain["0.0"],r.gain[e]]),f=Math.min(0,Math.floor(Math.min(...v)*10)/10),w=Math.ceil(Math.max(...v)*10)/10,s=r=>o+(r-f)/(w-f)*(y-o-l),c=[],h=w-f>1?.5:.1;for(let r=f;r<=w+1e-9;r+=h)c.push(Math.round(r*10)/10);let d="";for(const r of c)d+=`<line class="grid" x1="${s(r)}" x2="${s(r)}" y1="${u-6}" y2="${g-12}"/>`,d+=`<text class="tick" x="${s(r)}" y="${u-12}" text-anchor="middle">${r===0?"0":r.toFixed(1)}</text>`;a.forEach((r,$)=>{const p=u+$*i+i/2,q=r.gain["0.0"],k=r.gain[e];r.seed===t&&(d+=`<rect class="sel" x="0" y="${p-i/2}" width="${y}" height="${i}"/>`),d+=`<text class="tick" x="${o-10}" y="${p+4}" text-anchor="end">${r.seed}</text>`,d+=`<line class="link" x1="${s(q)}" x2="${s(k)}" y1="${p}" y2="${p}"/>`,d+=`<circle class="exact" cx="${s(q)}" cy="${p}" r="5"/><circle class="noisy" cx="${s(k)}" cy="${p}" r="5"/>`}),n.setAttribute("viewBox",`0 0 ${y} ${g}`),n.innerHTML=d,document.querySelector("#chart-sigma").textContent=e}function B(a){const e=a.seeds;if(!Array.isArray(e)||e.length===0)throw new Error("no seeds");x.innerHTML=_(a,e),document.querySelector("#hash").textContent=a.data_sha256;const t=document.querySelector("#seed"),n=document.querySelector("#sigma"),i=A(P,{seed:e[0].seed,sigma:"0.5"}),o=e.some(s=>s.seed===Number(i.seed));t.value=String(o?i.seed:e[0].seed),n.value=T.includes(String(i.sigma))?String(i.sigma):"0.5";const l=()=>e.find(s=>s.seed===Number(t.value))??e[0],u=()=>{const s=l(),c=n.value;document.querySelector("#noisy-head").textContent=`Noisy estimates, sigma ${c}`,document.querySelector("#queue-body").innerHTML=E.map(([h,d])=>{const r=s.slowdown[h]["0.0"],$=s.slowdown[h][c],p=$===void 0?'<span class="muted">not run at this sigma</span>':b($,1);return`<tr class="ticket ticket-${h.toLowerCase()}"><th scope="row"><span class="pname">${h}</span> <span class="muted">${d}</span></th><td class="num">${b(r,1)}</td><td class="num">${p}</td></tr>`}).join(""),document.querySelector("#result").textContent=`Seed ${s.seed}: HNR gain over SRPT ${b(s.gain["0.0"])} with exact estimates and ${b(s.gain[c])} at sigma ${c}, so it kept ${b(s.retained[c])} of its gain. Priority-order agreement (Kendall tau) at sigma ${c}: ${b(s.tau[c])}.`,D(e,c,s.seed),O(P,{seed:s.seed,sigma:c})};t.addEventListener("change",u),n.addEventListener("change",u),u(),document.querySelector("#export").addEventListener("click",()=>{const s=l(),c=n.value,h={};for(const[d]of E)h[d]={"0.0":s.slowdown[d]["0.0"]},s.slowdown[d][c]!==void 0&&(h[d][c]=s.slowdown[d][c]);H(`hnr-selectivity-seed-${s.seed}-sigma-${c}.json`,{kind:"seed comparison",seed:s.seed,sigma:c,slowdown:h,gain_exact:s.gain["0.0"],gain_noisy:s.gain[c],retained:s.retained[c]},a,["C1","C3","C5","C9"])});const y=document.querySelector("#play"),g=document.querySelector("#playstate"),v=new N(e.length,900,s=>{t.value=String(e[s].seed),u()},s=>{g.textContent=s,y.textContent=s==="playing"?"Pause":"Step through the 20 seeds"}),f=()=>{y.hidden=C.matches,g.hidden=C.matches};f(),C.addEventListener("change",f);let w=!1;y.addEventListener("click",()=>{if(g.textContent==="playing"){v.pause();return}(!w||g.textContent==="done")&&(w=!0,v.jump(0)),v.play()})}const S=document.querySelector("#retry");async function L(a=!1){a&&S.setAttribute("aria-disabled","true"),m.hidden=!1,m.setAttribute("aria-busy","true"),m.textContent="Loading saved results",a||(R.hidden=!0);try{const e=await M();B(e),x.hidden=!1,x.setAttribute("data-ready",""),m.setAttribute("aria-busy","false"),m.textContent="Saved results loaded",m.hidden=!0;const t=document.activeElement===S;if(R.hidden=!0,t){const n=document.querySelector("h1");n.tabIndex=-1,n.focus()}}catch{x.hidden=!0,x.innerHTML="",m.setAttribute("aria-busy","false"),m.textContent="",R.hidden=!1}finally{S.removeAttribute("aria-disabled")}}S.addEventListener("click",()=>{S.getAttribute("aria-disabled")!=="true"&&L(!0)});L();
