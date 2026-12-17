/* UI for the "dependencies" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.DP_ENGINE;
const READS = [1, 10, 100, 1000], REFRESH = [1, 4, 24];
const S = {mode:"mine", order:E.SHUFFLED.slice(), sel:"stg_customers", cand:null, removed:null,
  mats:{...E.PRESETS.tables}, readsI:1, refI:0};
let preds = {};
const PQ = [{k:"pq1", opts:[2, 4, 5, 7], ans:() => E.downstream("stg_customers").length, ex:"pe1"},
            {k:"pq2", opts:[1, 2, 3, 7], ans:() => E.IDS.filter(i => E.levels()[i] === 0).length, ex:"pe2"}];

function radios(name, vals, keyOf, cur){
  return vals.map(v => "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(t(keyOf(v))) + "<small>" + esc(t(keyOf(v) + "D")) + "</small></span></label>").join("");
}
/* ---------- 1 ---------- */
function renderS1(fl){
  document.getElementById("ordOpts").innerHTML = radios("mode", ["mine", "deps"], v => v === "mine" ? "oMine" : "oDeps", S.mode);
  const order = S.mode === "deps" ? E.topoOrder() : S.order, res = E.runInOrder(order);
  const fails = res.filter(r => !r.ok).length;
  const bar = document.getElementById("fails");
  bar.textContent = t("failsN", {n: fails});
  bar.style.setProperty("--c", fails ? "var(--bad)" : "var(--good)");
  document.getElementById("runs").innerHTML = res.map((r, i) =>
    "<li><span class='nm'>" + (i + 1) + ". " + esc(r.id) + "</span><span class='pill " + (r.ok ? "c-ok" : "c-missing") + "'>" + (r.ok ? "✓ " + esc(t("ranL")) : "✗ " + esc(t("failL", {m: r.missing.join(", ")}))) + "</span>" +
    (S.mode === "mine" ? "<button type='button' data-mv='" + i + "' data-d='-1' aria-label='" + esc(t("up")) + "'" + (i === 0 ? " disabled" : "") + ">↑</button><button type='button' data-mv='" + i + "' data-d='1' aria-label='" + esc(t("down")) + "'" + (i === res.length - 1 ? " disabled" : "") + ">↓</button>" : "") + "</li>").join("");
  document.getElementById("resetO").hidden = S.mode !== "mine";
  document.getElementById("s1note").innerHTML = "<p>" + esc(t(S.mode === "mine" ? "n1_mine" : "n1_deps")) + "</p>";
  if(fl) flash(document.getElementById("runBox"));
}
/* ---------- 2 ---------- */
function renderGraph(){
  const lv = E.levels(), maxL = Math.max(...Object.values(lv));
  const up = E.upstream(S.sel), down = E.downstream(S.sel);
  let h = "";
  for(let l = 0; l <= maxL; l++){
    h += "<div class='gcol'><h4>" + esc(t("stepL", {n: l + 1})) + "</h4>" + E.IDS.filter(i => lv[i] === l).map(i =>
      "<button type='button' class='gn" + (i === S.sel ? " sel" : up.includes(i) ? " up" : down.includes(i) ? " down" : "") + "' data-m='" + i + "'>" + esc(i) + "</button>").join("") + "</div>";
  }
  document.getElementById("graph").innerHTML = h;
  document.getElementById("selinfo").innerHTML = "<p><b>" + esc(t("selT", {m: S.sel})) + "</b></p><p>" + esc(t("upL")) + ": " + esc(up.length ? up.join(", ") : t("noneL")) + "</p><p>" + esc(t("downL")) + ": " + esc(down.length ? down.join(", ") : t("noneL")) + "</p>";
}
function renderPredict(){
  document.getElementById("cases").innerHTML = PQ.map((q, i) => {
    const done = preds[i] !== undefined, got = q.ans(), ok = preds[i] === got;
    const btns = q.opts.map(n => "<button type='button' data-p='" + i + "' data-n='" + n + "'" + (done ? " disabled" : "") + (preds[i] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: got}))) + "</span><p>" + esc(t(q.ex)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t(q.k)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = PQ.filter((q, i) => preds[i] === q.ans()).length;
  document.getElementById("score").textContent = Object.keys(preds).length === PQ.length ? n + " / " + PQ.length : "";
}
/* ---------- 3 ---------- */
function curDeps(){
  let d = E.depsOf();
  const c = E.CANDIDATES.find(x => x.id === S.cand);
  if(c) d = E.withEdge(d, c.model, c.needs);
  return d;
}
function renderCycle(fl){
  document.getElementById("candOpts").innerHTML = E.CANDIDATES.map(c => "<button type='button' data-k='" + c.id + "'" + (S.cand === c.id ? " class='pick'" : "") + ">" + esc(t(c.id)) + "</button>").join("");
  const out = document.getElementById("cycOut");
  if(!S.cand){ out.innerHTML = ""; return; }
  const cand = E.CANDIDATES.find(x => x.id === S.cand);
  const cyc = E.findCycle(curDeps());
  if(!cyc){ out.innerHTML = "<p><span class='pill c-ok'>✓</span> " + esc(t("cycleOk", {o: E.topoOrder(curDeps()).join(" → ")})) + "</p>"; }
  else {
    const edges = E.cycleEdges(cyc);
    const btns = edges.map((e, i) => "<button type='button' data-e='" + i + "'" + (S.removed === i ? " class='" + (e.model === cand.model && e.needs === cand.needs ? "right" : "wrong") + "'" : "") + ">" + esc(t("edgeL", {m: e.model, n: e.needs})) + "</button>").join("");
    let fb = "";
    if(S.removed !== null){
      const e = edges[S.removed], good = e.model === cand.model && e.needs === cand.needs;
      fb = "<p><span class='pill " + (good ? "c-ok" : "c-missing") + "'>" + (good ? "✓" : "✗") + "</span> " + esc(good ? t("fixOk") : t("fixBad", {m: e.model, n: e.needs})) + "</p>";
    }
    out.innerHTML = "<p><span class='pill c-missing'>✗</span> " + esc(t("cycleBad", {p: cyc.join(t("needs"))})) + "</p><p class='errline'>" + esc(t("cycleErr")) + "</p><p><b>" + esc(t("removeL")) + "</b></p><div class='cbtns'>" + btns + "</div>" + fb;
  }
  if(fl) flash(document.getElementById("cycBox"));
}
/* ---------- 4 ---------- */
function renderMats(fl){
  const reads = READS[S.readsI], refr = REFRESH[S.refI];
  document.getElementById("presets").innerHTML = [["views", "pV"], ["tables", "pT"], ["mixed", "pM"]].map(p => "<button type='button' class='btn' data-pre='" + p[0] + "'>" + esc(t(p[1])) + "</button>").join("");
  document.getElementById("mats").innerHTML = E.IDS.map(i => "<div class='matrow'><span>" + esc(i) + "</span><span class='seg'>" +
    ["view", "table"].map(m => "<button type='button' data-id='" + i + "' data-m='" + m + "' class='" + (S.mats[i] === m ? "on" : "") + "' aria-pressed='" + (S.mats[i] === m) + "'>" + esc(t(m === "view" ? "mView" : "mTable")) + "</button>").join("") + "</span></div>").join("");
  document.getElementById("readsLbl").textContent = t("readsL", {n: LAB.fmtN(reads)});
  document.getElementById("refLbl").textContent = t("refL", {n: refr});
  const cost = E.dailyCost(S.mats, reads, refr), stale = E.staleHours("dashboard", S.mats, refr);
  const hh = Math.round(stale * 10) / 10;
  const m = (v, l) => "<div class='metric'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
  document.getElementById("metrics").innerHTML = m(LAB.fmtN(cost), t("costL")) + m(LAB.fmtN(E.readCost("dashboard", S.mats)), t("read1L")) + m(stale ? t("freshStale", {h: hh}) : t("freshLive"), t("freshL"));
  const cv = E.dailyCost(E.PRESETS.views, reads, refr), ct = E.dailyCost(E.PRESETS.tables, reads, refr), cm = E.dailyCost(E.PRESETS.mixed, reads, refr);
  const best = [[cv, "pV"], [ct, "pT"], [cm, "pM"]].sort((a, b) => a[0] - b[0])[0][1];
  document.getElementById("s4note").innerHTML = "<p>" + esc(t("cmp", {v: LAB.fmtN(cv), t: LAB.fmtN(ct)})) + " " + esc(t("best", {p: t(best)})) + "</p><p>" + esc(t("n4")) + "</p>";
  if(fl) flash(document.getElementById("metrics"));
}
/* ---------- events ---------- */
function onMode(e){ const r = e.target.closest("input[type=radio]"); if(r && S.mode !== r.value){ S.mode = r.value; renderS1(true); } }
document.getElementById("s1").addEventListener("change", onMode);
document.getElementById("s1").addEventListener("click", onMode);
document.getElementById("runs").addEventListener("click", e => {
  const b = e.target.closest("button[data-mv]"); if(!b || b.disabled) return;
  const i = +b.dataset.mv, j = i + +b.dataset.d;
  [S.order[i], S.order[j]] = [S.order[j], S.order[i]];
  renderS1();
  const nb = document.querySelector("#runs li:nth-child(" + (j + 1) + ") button[data-d='" + b.dataset.d + "']") || document.querySelector("#runs li:nth-child(" + (j + 1) + ") button:not(:disabled)");
  if(nb) nb.focus();
});
document.getElementById("resetO").onclick = () => { S.order = E.SHUFFLED.slice(); renderS1(); };
document.getElementById("graph").addEventListener("click", e => { const b = e.target.closest("button[data-m]"); if(!b) return; S.sel = b.dataset.m; renderGraph(); });
document.getElementById("cases").addEventListener("click", e => { const b = e.target.closest("button[data-p]"); if(!b) return; preds[b.dataset.p] = +b.dataset.n; renderPredict(); });
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("candOpts").addEventListener("click", e => { const b = e.target.closest("button[data-k]"); if(!b) return; S.cand = b.dataset.k; S.removed = null; renderCycle(true); });
document.getElementById("cycOut").addEventListener("click", e => { const b = e.target.closest("button[data-e]"); if(!b) return; S.removed = +b.dataset.e; renderCycle(); });
document.getElementById("resetC").onclick = () => { S.cand = null; S.removed = null; renderCycle(); };
document.getElementById("presets").addEventListener("click", e => { const b = e.target.closest("button[data-pre]"); if(!b) return; S.mats = {...E.PRESETS[b.dataset.pre]}; renderMats(true); });
document.getElementById("mats").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if(!b) return; S.mats[b.dataset.id] = b.dataset.m; renderMats(true); });
document.getElementById("readsSl").addEventListener("input", e => { S.readsI = +e.target.value; renderMats(); });
document.getElementById("refSl").addEventListener("input", e => { S.refI = +e.target.value; renderMats(); });
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderGraph(); renderPredict(); renderCycle(); renderMats(); quiz.render(); });
})();
