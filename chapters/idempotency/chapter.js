/* UI for the "idempotency" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.ID_ENGINE;

/* ---------- state ---------- */
let step = 0;                    /* step-through widget */
let preds = {};                  /* predictions: case index -> category */
const C = {write:"append", total:"add", tx:"none", crash:"c2", restart:"start"};

const CASES = [
  {write:"append", total:"recompute", tx:"none", crash:"c2", restart:"start"},
  {write:"merge",  total:"recompute", tx:"none", crash:"c2", restart:"start"},
  {write:"merge",  total:"add",       tx:"none", crash:"c4", restart:"resume"},
  {write:"delins", total:"recompute", tx:"none", crash:"c3", restart:"resume"}
];
const PRESETS = {
  pNaive:  {write:"append", total:"add",       tx:"none",    restart:"start"},
  pIdem:   {write:"merge",  total:"recompute", tx:"none",    restart:"start"},
  pTx:     {write:"delins", total:"recompute", tx:"step",    restart:"start"},
  pResume: {write:"merge",  total:"recompute", tx:"stepLog", restart:"resume"}
};
const K = {   /* setting value -> string key */
  write:   {append:"wAppend", merge:"wMerge", delins:"wDelins"},
  total:   {add:"tAdd", recompute:"tRecompute"},
  crash:   {none:"cNone", c1:"c1", c2:"c2", c3:"c3", c4:"c4"},
  restart: {start:"rStart", resume:"rResume"},
  tx:      {none:"txNone", step:"txStep", stepLog:"txStepLog"}
};
const CFG_LABEL = {write:"cfgWrite", total:"cfgTotal", crash:"cfgCrash", restart:"cfgRestart"};
const OUTCOME = {correct:"oCorrect", rows:"oRows", total:"oTotal"};
const STEP_KEYS = ["stepA","stepB","stepC","stepD"], TOUCH_KEYS = ["touchA","touchB","touchC","touchD"];

/* ---------- small renderers ---------- */
function rowsTable(st, withTag){
  const seen = {};
  const body = st.table.map(r => {
    seen[r.id] = (seen[r.id] || 0) + 1;
    const dup = seen[r.id] > 1;
    return "<tr class='" + (dup ? "dupr" : "") + "'><td class='num'>" + r.id + "</td><td>" + esc(r.cust) + "</td><td class='num'>" + r.amount + "</td><td>" + esc(r.batch) + "</td>" +
      (withTag ? "<td>" + (dup ? "<span class='pill c-missing'>" + esc(t("dupTag")) + "</span>" : "") + "</td>" : "") + "</tr>";
  }).join("");
  return "<table><tr><th class='num'>order_id</th><th>customer</th><th class='num'>amount</th><th>batch</th>" + (withTag ? "<th></th>" : "") + "</tr>" + body + "</table>";
}
function logLine(log){
  return E.STEPS.map(s => "<span>" + s + " " + (log[s] ? "✓" : "–") + "</span>").join("");
}

/* ---------- 1 · step-through ---------- */
function renderStepper(){
  const r = E.stepThrough(step);
  document.getElementById("track").innerHTML = E.STEPS.map((s, i) => {
    const cls = i < step ? "done" : i === step ? "next" : "wait";
    const lab = i < step ? t("stDone") : i === step ? t("stNext") : t("stPending");
    return "<div class='tnode " + cls + "'><b>" + esc(t(STEP_KEYS[i])) + "</b><small>" + esc(t(TOUCH_KEYS[i])) + "</small><br><span class='st st-" + (i < step ? "done" : i === step ? "next" : "notrun") + "'>" + esc(lab) + "</span></div>";
  }).join("");
  const st = r.state;
  document.getElementById("sboxes").innerHTML =
    "<div class='sbox'><h3>" + esc(t("tblT")) + " · " + esc(t("rowsN", {n: st.table.length})) + "</h3><div class='tscroll'>" + rowsTable(st, false) + "</div></div>" +
    "<div class='sbox'><h3>" + esc(t("totT")) + "</h3><div class='bigtotal'>" + st.total + "</div></div>" +
    "<div class='sbox'><h3>" + esc(t("logT")) + "</h3><div class='logline'>" + logLine(st.log) + "</div></div>";
  document.getElementById("stBack").disabled = step === 0;
  document.getElementById("stNext").disabled = step === E.STEPS.length;
}

/* ---------- 2 · predictions ---------- */
function chipsFor(cfg, keys){
  return keys.map(k => "<span class='pill'>" + esc(t(CFG_LABEL[k])) + ": " + esc(t(K[k][cfg[k]])) + "</span>").join("");
}
function renderPredict(){
  const box = document.getElementById("cases");
  box.innerHTML = "";
  let right = 0, done = 0;
  CASES.forEach((cfg, i) => {
    const R = E.runScenario(cfg), truth = R.verdict.category, pick = preds[i];
    if(pick){ done++; if(pick === truth) right++; }
    const opts = Object.keys(OUTCOME).map(o => "<button type='button' data-case='" + i + "' data-o='" + o + "'" + (pick ? " disabled" : "") + (pick === o ? " class='pick'" : "") + ">" + esc(t(OUTCOME[o])) + "</button>").join("");
    let fb = "";
    if(pick){
      const V = R.verdict, good = pick === truth;
      fb = "<div class='fb'><span class='verdict " + (good ? "good" : "bad") + "'>" + esc(good ? t("right") : t("wrong", {c: t(OUTCOME[truth])})) + "</span> " +
        esc(t("resLine", {rows: V.rows, e: V.expectedRows, t: V.total, x: V.expectedTotal})) + "<p>" + esc(t("pe" + (i + 1))) + "</p></div>";
    }
    const d = document.createElement("div");
    d.className = "case";
    d.innerHTML = "<div class='chips'>" + chipsFor(cfg, ["write", "total", "crash", "restart"]) + "</div><p class='qline'>" + esc(t("predQ")) + "</p><div class='choices'>" + opts + "</div>" + fb;
    box.appendChild(d);
  });
  document.getElementById("score").textContent = t("score", {n: right, m: done});
}

/* ---------- 3 · lab ---------- */
function group(name, vals, cur){
  return vals.map(v => {
    const key = K[name][v], desc = LAB.raw(key + "D");
    return "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(t(key)) +
      (desc !== undefined ? "<small>" + esc(t(key + "D")) + "</small>" : "") + "</span></label>";
  }).join("");
}
function renderOptions(){
  document.getElementById("optWrite").innerHTML = group("write", E.WRITES, C.write);
  document.getElementById("optTotal").innerHTML = group("total", E.TOTALS, C.total);
  document.getElementById("optCrash").innerHTML = group("crash", E.CRASHES, C.crash);
  document.getElementById("optRestart").innerHTML = group("restart", E.RESTARTS, C.restart);
  document.getElementById("optTx").innerHTML = group("tx", E.TXS, C.tx);
}
function presetMatches(k){ const P = PRESETS[k]; return ["write", "total", "tx", "restart"].every(f => P[f] === C[f]); }

function stepChip(x, i){
  let detail = "";
  if(x.status === "crashed"){
    if(x.step === "B" && x.rows < E.FILE.length) detail = x.rolledBack ? t("dRolled") : t("dRows", {n: x.rows});
    else if(x.step !== "A") detail = x.rolledBack ? t("dRolled") : t("dKept");
  }
  const lab = {done: "sDone", crashed: "sCrashed", skipped: "sSkipped", notrun: "sNotrun"}[x.status];
  return "<span class='st st-" + x.status + "'>" + x.step + " · " + esc(t(lab)) + (detail ? "<small>" + esc(detail) + "</small>" : "") + "</span>";
}

function renderLab(fl){
  /* keep radios and shortcut buttons in sync with state */
  ["write", "total", "crash", "restart", "tx"].forEach(n => {
    const el = document.querySelector("input[name=" + n + "][value=" + C[n] + "]");
    if(el) el.checked = true;
  });
  const keys = Object.keys(PRESETS);
  document.getElementById("presetBtns").innerHTML = keys.map(k => "<button type='button' class='btn' data-p='" + k + "' aria-pressed='" + presetMatches(k) + "'>" + esc(t(k)) + "</button>").join("");
  const cp = document.getElementById("customPill");
  cp.hidden = keys.some(presetMatches); cp.textContent = t("custom");
  document.getElementById("sumChips").innerHTML = ["write", "total", "crash", "restart"].map(k => "<span class='chip'>" + esc(t(K[k][C[k]])) + "</span>").join("") +
    "<span class='chip'>" + esc(t(K.tx[C.tx])) + "</span>";

  const R = E.runScenario(C), V = R.verdict;
  const crashed = R.crashed;
  document.getElementById("attempts").innerHTML =
    "<div class='att'><b>" + esc(t("att1")) + "</b><div class='steps'>" + R.attempts[0].map(stepChip).join("") + "</div></div>" +
    "<div class='att'><b>" + esc(t(crashed ? "att2c" : "att2t")) + "</b><div class='steps'>" + R.attempts[1].map(stepChip).join("") + "</div></div>";

  const totLine = (st, bad) => "<p class='tl2" + (bad ? " bad" : "") + "'>" + esc(t("totLine", {t: st.total, x: E.EXPECTED_TOTAL})) + "</p>";
  document.getElementById("tblBoxes").innerHTML =
    "<div class='card tblbox'><h3>" + esc(t("tblA1")) + "</h3><div class='tscroll'>" + rowsTable(R.afterA1, true) + "</div>" + totLine(R.afterA1, R.afterA1.total !== E.EXPECTED_TOTAL) + "</div>" +
    "<div class='card tblbox'><h3>" + esc(t("tblFin")) + "</h3><div class='tscroll'>" + rowsTable(R.final, true) + "</div>" + totLine(R.final, !V.totalOk) + "</div>";

  const vc = V.ok ? "c-ok" : "c-missing";
  document.getElementById("verdict").innerHTML = "<div class='verdict-bar " + vc + "' style='margin-top:12px'><span class='pill " + vc + "'>" + (V.ok ? "✓" : "✗") + "</span>" + esc(V.ok ? t("vGood") : t("vBad")) + "</div>";

  const notes = [];
  if(R.mid.halfLoaded) notes.push(t("nHalf", {n: R.mid.batchRows}));
  if(V.dup.length) notes.push(t("nDup", {ids: V.dup.map(n => "#" + n).join(", ")}));
  if(V.rowsOk && !V.totalOk) notes.push(t("nTotal", {t: V.total, x: V.expectedTotal}));
  if(C.crash === "c3" || C.crash === "c4"){
    if(C.tx === "stepLog") notes.push(t("nRolled"));
    else if(C.restart === "resume") notes.push(t("nGap"));
  }
  if(V.ok){
    notes.push(t("nOk"));
    if(C.crash === "none" && C.restart === "resume") notes.push(t("nGuard"));
  }
  document.getElementById("notes").innerHTML = notes.map(n => "<p>" + esc(n) + "</p>").join("");

  /* grid: write mode x crash scenario, other settings as chosen */
  const M = E.matrix(C);
  const head = "<tr><th></th>" + E.CRASHES.map(c => "<th>" + esc(t({none: "gN", c1: "g1", c2: "g2", c3: "g3", c4: "g4"}[c])) + "</th>").join("") + "</tr>";
  document.getElementById("grid").innerHTML = head + M.map(row =>
    "<tr><td>" + esc(t(K.write[row.write])) + "</td>" + row.cells.map(c => {
      const cls = {correct: "g-ok", rows: "g-rows", total: "g-total"}[c.category];
      const lab = {correct: "gOk", rows: "gRows", total: "gTotal"}[c.category];
      const sel = row.write === C.write && c.crash === C.crash;
      return "<td><button type='button' class='gc " + cls + (sel ? " sel" : "") + "' data-w='" + row.write + "' data-c='" + c.crash + "'>" + (c.category === "correct" ? "✓ " : "✗ ") + esc(t(lab)) + (c.halfLoaded ? " ½" : "") + "</button></td>";
    }).join("") + "</tr>").join("");

  if(fl) ["attempts", "tblBoxes", "verdict", "grid"].forEach(flash);
}

/* ---------- events ---------- */
document.getElementById("stNext").onclick = () => { step = Math.min(E.STEPS.length, step + 1); renderStepper(); };
document.getElementById("stBack").onclick = () => { step = Math.max(0, step - 1); renderStepper(); };
document.getElementById("stReset").onclick = () => { step = 0; renderStepper(); };

document.getElementById("cases").addEventListener("click", e => {
  const b = e.target.closest("button[data-case]");
  if(!b) return;
  preds[b.dataset.case] = b.dataset.o;
  renderPredict();
});
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };

function pick(r){
  if(!r || !(r.name in C) || C[r.name] === r.value) return;
  C[r.name] = r.value;
  document.getElementById("presetMsg").hidden = true;
  renderLab(true);
}
/* "change" is the normal event; "click" is a safety net for environments that do not fire it */
document.getElementById("s3").addEventListener("change", e => pick(e.target.closest("input[type=radio]")));
document.getElementById("s3").addEventListener("click", e => pick(e.target.closest("input[type=radio]")));
document.getElementById("presetBtns").addEventListener("click", e => {
  const b = e.target.closest("button[data-p]");
  if(!b) return;
  const before = {...C};
  Object.assign(C, PRESETS[b.dataset.p]);
  const changed = Object.keys(C).filter(k => C[k] !== before[k]);
  if(C.tx !== "none") document.querySelector("details.more").open = true;   /* the transaction choice lives in the panel */
  renderLab(true);
  const msg = document.getElementById("presetMsg");
  msg.textContent = t("presetMsg", {name: t(b.dataset.p)});
  msg.hidden = false;
  changed.forEach(k => {
    const inp = document.querySelector("input[name=" + k + "][value=" + C[k] + "]");
    const lab = inp && inp.closest("label");
    if(lab){ lab.classList.remove("flash"); void lab.offsetWidth; lab.classList.add("flash"); }
  });
});
document.getElementById("grid").addEventListener("click", e => {
  const b = e.target.closest("button[data-w]");
  if(!b) return;
  C.write = b.dataset.w; C.crash = b.dataset.c;
  renderLab(true);
});

const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));

LAB.start(() => { renderStepper(); renderPredict(); renderOptions(); renderLab(); quiz.render(); });
})();
