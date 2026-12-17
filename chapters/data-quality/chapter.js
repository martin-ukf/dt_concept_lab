/* UI for the "data-quality" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.DQ_ENGINE;
const S = {test:"unique", clean:false, policy:E.allPolicy("warn")};
let preds = {}, incs = {};
const POL_KEYS = ["error", "warn", "quarantine"];
const val = v => v === null ? "<span class='null'>" + esc(t("nullL")) + "</span>" : esc(v);
const ALL = E.INJECTIONS.filter(i => i.test).map(i => i.id);
function tbl(cols, rows, cls){
  return "<table><tr>" + cols.map(c => "<th>" + esc(c) + "</th>").join("") + "</tr>" + rows.map((r, i) => "<tr class='" + ((cls && cls[i]) || "") + "'>" + r.map(v => "<td>" + val(v) + "</td>").join("") + "</tr>").join("") + "</table>";
}
const rowCells = r => [r.id, r.customer, r.status, r.amount];

/* ---------- 1 ---------- */
function renderS1(fl){
  document.getElementById("testOpts").innerHTML = E.TESTS.map(k => "<label class='opt'><input type='radio' name='test' value='" + k + "'" + (S.test === k ? " checked" : "") + "><span>" + esc(t("t_" + k)) + "<small>" + esc(t("t_" + k + "D")) + "</small></span></label>").join("");
  document.getElementById("clean").checked = S.clean;
  const rows = E.dataset(S.clean ? [] : ALL), res = E.runTests(rows).find(r => r.id === S.test);
  const bad = new Set(res.violating.map(r => r.rid));
  document.getElementById("dataTbl").innerHTML = tbl([t("cId"), t("cCust"), t("cStatus"), t("cAmt")], rows.map(rowCells), rows.map(r => bad.has(r.rid) ? "bad" : ""));
  document.getElementById("query").textContent = res.query;
  const v = document.getElementById("verdict");
  v.textContent = (res.pass ? "✓ " + t("pass") : "✗ " + t("fail", {n: res.violating.length}));
  v.style.setProperty("--c", res.pass ? "var(--good)" : "var(--bad)");
  document.getElementById("resTbl").innerHTML = res.pass ? "" : tbl([t("cId"), t("cCust"), t("cStatus"), t("cAmt")], res.violating.map(rowCells));
  if(fl) ["dataBox", "resBox"].forEach(flash);
}
/* ---------- 2 ---------- */
function renderPredict(){
  document.getElementById("cases").innerHTML = E.INJECTIONS.map(inj => {
    const done = preds[inj.id] !== undefined, want = inj.test || "none", ok = preds[inj.id] === want;
    const btns = E.TESTS.concat(["none"]).map(k => "<button type='button' data-p='" + inj.id + "' data-k='" + k + "'" + (done ? " disabled" : "") + (preds[inj.id] === k ? " class='pick'" : "") + ">" + esc(k === "none" ? t("none") : t("t_" + k)) + "</button>").join("");
    let fb = "";
    if(done){
      const res = E.runTests(E.dataset([inj.id])).filter(r => !r.pass);
      const rows = res.length ? res.map(r => "<p>" + esc(t("t_" + r.id)) + ": " + esc(r.violating.map(v => "id " + v.id).join(", ")) + "</p>").join("") : "<p>" + esc(t("noRows")) + "</p>";
      fb = "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: want === "none" ? t("none") : t("t_" + want)}))) + "</span><p>" + esc(t("ex_" + inj.id)) + "</p>" + rows + "</div>";
    }
    return "<div class='case'><p class='qline'>" + esc(t(inj.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.INJECTIONS.filter(i => preds[i.id] === (i.test || "none")).length;
  document.getElementById("score").textContent = Object.keys(preds).length === E.INJECTIONS.length ? t("score", {n, m: E.INJECTIONS.length}) : "";
}
/* ---------- 3 ---------- */
function renderInc(){
  document.getElementById("incs").innerHTML = E.INCIDENTS.map(inc => {
    const ch = incs[inc.id], done = ch !== undefined, ok = ch === inc.test;
    const btns = E.TESTS.concat(["new"]).map(k => "<button type='button' data-i='" + inc.id + "' data-k='" + k + "'" + (done ? " disabled" : "") + (done ? (k === inc.test ? " class='right'" : ch === k ? " class='wrong'" : "") : "") + ">" + esc(k === "new" ? t("newT") : t("t_" + k)) + "</button>").join("");
    const fb = done ? "<div class='cfb'><span class='pill " + (ok ? "c-ok" : "c-missing") + "'>" + (ok ? "✓ " + esc(t("yes")) : "✗ " + esc(t("no"))) + "</span><span>" + esc(inc.test === "new" ? t("xi_" + inc.id) : t("xi_" + inc.test)) + "</span></div>" : "";
    return "<div class='crow'><div class='chead'>" + esc(t(inc.id)) + "</div><div class='cbtns' role='group'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.INCIDENTS.filter(i => incs[i.id] === i.test).length;
  document.getElementById("incScore").textContent = Object.keys(incs).length === E.INCIDENTS.length ? t("scoreI", {n, m: E.INCIDENTS.length}) : "";
}
/* ---------- 4 ---------- */
function renderPolicy(fl){
  document.getElementById("s4i").textContent = t("s4i", {r: E.TRUE_REVENUE});
  document.getElementById("presets").innerHTML = [["error", "pAll"], ["warn", "pW"], ["quarantine", "pQ"]].map(p => "<button type='button' class='btn' data-pre='" + p[0] + "'>" + esc(t(p[1])) + "</button>").join("");
  document.getElementById("sevs").innerHTML = E.TESTS.map(k => "<div class='sevrow'><span>" + esc(t("t_" + k)) + "</span><span class='seg'>" +
    POL_KEYS.map(s => "<button type='button' data-t='" + k + "' data-s='" + s + "' class='" + (S.policy[k] === s ? "on" : "") + "' aria-pressed='" + (S.policy[k] === s) + "'>" + esc(t("sv_" + s)) + "</button>").join("") + "</span></div>").join("");
  const r = E.policyRun(S.policy);
  const m = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
  document.getElementById("metrics").innerHTML =
    m(r.blocked ? "✗" : "✓", r.blocked ? t("stBlocked", {n: r.reportsSkipped}) : t("stRan"), r.blocked) +
    m(r.blocked ? t("revNone") : r.revenue, t("revT")) +
    (r.blocked ? "" : m((r.revenueError > 0 ? "+" : "") + r.revenueError, t("revErr", {e: ""}).replace(/:\s*$/, ""), r.revenueError !== 0) + m(r.flagged, t("flagT"), r.flagged > 0)) +
    m(r.quarantined.length, t("qT"));
  document.getElementById("qTitle").textContent = t("qT");
  document.getElementById("qTbl").innerHTML = r.quarantined.length ? tbl([t("testCol"), t("cId"), t("cCust"), t("cStatus"), t("cAmt")], r.quarantined.map(q => [t("t_" + q.test)].concat(rowCells(q.row)))) : "<p class='tlnote'>—</p>";
  document.getElementById("s4note").innerHTML = "<p>" + esc(t(r.blocked ? "nBlocked" : (r.quarantined.length ? "nQ" : "nWarn"))) + "</p>";
  if(fl) flash(document.getElementById("metrics"));
}
function onTest(e){ const r = e.target.closest("input[type=radio]"); if(r && S.test !== r.value){ S.test = r.value; renderS1(true); } }
document.getElementById("s1").addEventListener("change", onTest);
document.getElementById("s1").addEventListener("click", onTest);
document.getElementById("clean").addEventListener("change", e => { S.clean = e.target.checked; renderS1(true); });
document.getElementById("cases").addEventListener("click", e => { const b = e.target.closest("button[data-p]"); if(!b || b.disabled) return; preds[b.dataset.p] = b.dataset.k; renderPredict(); });
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("incs").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if(!b || b.disabled) return; incs[b.dataset.i] = b.dataset.k; renderInc(); });
document.getElementById("resetInc").onclick = () => { incs = {}; renderInc(); };
document.getElementById("presets").addEventListener("click", e => { const b = e.target.closest("button[data-pre]"); if(!b) return; S.policy = E.allPolicy(b.dataset.pre); renderPolicy(true); });
document.getElementById("sevs").addEventListener("click", e => { const b = e.target.closest("button[data-t]"); if(!b) return; S.policy[b.dataset.t] = b.dataset.s; renderPolicy(true); });
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderInc(); renderPolicy(); quiz.render(); });
})();
