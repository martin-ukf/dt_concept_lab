/* UI for the "elt-and-cleaning" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.EC_ENGINE;
const S = {design:"etl", mon:false};
let preds = {};     /* design -> number */
let choices = {};   /* issue -> action */
const DK = {etl:"dEtl", elt:"dElt"};
const COUNT_OPTIONS = [0, 1, 2, 3];
const VSYM = {ok:"✓", warn:"⚠", bad:"✗"}, VCLS = {ok:"c-ok", warn:"c-warn", bad:"c-missing"};
const A_K = {fix:"a_fix", default:"a_default", drop:"a_drop", quarantine:"a_quarantine"};

function radios(name, values, keyOf, cur){
  return values.map(v => "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(t(keyOf(v))) +
    "<small>" + esc(t(keyOf(v) + "D")) + "</small></span></label>").join("");
}
function tbl(cols, rows){
  return "<div class='tscroll'><table><tr>" + cols.map(c => "<th>" + esc(c) + "</th>").join("") + "</tr>" + rows.map(r => "<tr>" + r.map(v => "<td>" + esc(v) + "</td>").join("") + "</tr>").join("") + "</table></div>";
}

/* ---------- 1 ---------- */
function renderS1(fl){
  document.getElementById("designOpts").innerHTML = radios("design", ["etl", "elt"], v => DK[v], S.design);
  const f = LAB.raw(S.design === "etl" ? "flowEtl" : "flowElt");
  document.getElementById("flow").innerHTML = f.map((x, i) => (i ? "<span class='ar'>→</span>" : "") + "<div class='st'>" + esc(x) + "</div>").join("");
  const st = E.stored(S.design), rev = E.dailyRevenue("A");
  let h = "<div><p class='tl2'>" + esc(t("tDaily")) + "</p>" + tbl([t("cDay"), t("cRev")], E.DAYS.map((d, i) => [d, rev[i]])) + "</div>";
  if(st.raw){
    const rows = []; E.DAYS.forEach(d => E.LOADS[d].forEach(r => rows.push([d, r.id, r.type, r.amount])));
    h = "<div><p class='tl2'>" + esc(t("tRaw")) + " · " + st.raw + "</p>" + tbl([t("cDay"), t("cId"), t("cType"), t("cAmt")], rows) + "</div>" + h;
  }
  document.getElementById("stored").innerHTML = h;
  document.getElementById("s1note").innerHTML = "<p>" + esc(t(S.design === "etl" ? "nEtl" : "nElt")) + "</p>";
  if(fl) flash(document.getElementById("storedBox"));
}

/* ---------- 2 ---------- */
function renderPredict(){
  document.getElementById("cases").innerHTML = ["etl", "elt"].map(d => {
    const R = E.rebuild(d), got = R.rebuilt.length, done = preds[d] !== undefined, ok = done && preds[d] === got;
    const btns = COUNT_OPTIONS.map(n => "<button type='button' data-d='" + d + "' data-n='" + n + "'" + (done ? " disabled" : "") + (preds[d] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    let fb = "";
    if(done){
      const chips = R.values.map(v => "<span class='pill " + (v.rule === "B" ? "c-ok" : "c-missing") + "'>" + esc(t("cDay")) + " " + v.day + " · " + (v.rule === "B" ? "✓" : "✗") + "</span>").join("");
      const rows = R.values.map(v => [v.day, v.value, v.rule === "B" ? t("ruleB") : t("ruleA")]);
      rows.push([t("totalL"), R.total + " (" + t("expectedL") + " " + R.expected + ")", ""]);
      fb = "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: got}))) + "</span><p>" + esc(t("pe_" + d)) + "</p>" +
        "<div class='days'>" + chips + "</div>" + tbl([t("cDay"), t("rebT"), t("rule")], rows) +
        "<p>" + esc(t(R.consistent ? "consistent" : "mixed")) + "</p></div>";
    }
    return "<div class='case'><p class='qline'>" + esc(t(d === "etl" ? "pcEtl" : "pcElt")) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = ["etl", "elt"].filter(d => preds[d] === E.rebuild(d).rebuilt.length).length;
  document.getElementById("score").textContent = Object.keys(preds).length === 2 ? n + " / 2" : "";
}

/* ---------- 3 ---------- */
function renderLab(){
  document.getElementById("rows").innerHTML = E.ROWS.map(r => {
    const data = [r.id, r.customer, "country=" + (r.country === "" ? "''" : r.country), "qty=" + r.qty, "amount=" + r.amount].join(" · ");
    if(!r.issue) return "<div class='crow'><div class='rdata'>" + esc(data) + "</div><div class='chead'><span class='pill c-ok'>✓</span> " + esc(t("clean")) + "</div></div>";
    const ch = choices[r.issue];
    const btns = E.ACTIONS.map(a => "<button type='button' data-i='" + r.issue + "' data-a='" + a + "'" + (ch === a ? " class='pick " + E.outcome(r.issue, a).verdict + "'" : "") + ">" + esc(t(A_K[a])) + "</button>").join("");
    let fb = "";
    if(ch){ const o = E.outcome(r.issue, ch); fb = "<div class='cfb'><span class='pill " + VCLS[o.verdict] + "'>" + VSYM[o.verdict] + " " + esc(t("v_" + o.verdict)) + "</span><span>" + esc(t("x_" + r.issue + "_" + ch)) + "</span></div>"; }
    return "<div class='crow'><div class='rdata'>" + esc(data) + "</div><div class='chead'>" + esc(t("i_" + r.issue)) + "</div><div class='cbtns' role='group'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const s = E.summary(choices);
  const m = (v, l) => "<div class='metric'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
  document.getElementById("sum").innerHTML = m(s.kept, t("rowsKept")) + m(s.quarantined, t("rowsQ")) + m(s.dropped, t("rowsD")) + m(s.revenue, t("revL")) + m(E.REFERENCE, t("refL"));
  document.getElementById("qTbl").innerHTML = s.quarantineRows.length
    ? tbl(["id", "customer", "amount", "reason"], s.quarantineRows.map(q => [q.row.id, q.row.customer, q.row.amount, t("i_" + q.issue)]))
    : "<p class='tlnote'>" + esc(t("qEmpty")) + "</p>";
  document.getElementById("decided").textContent = t("decided", {n: s.decided});
  document.getElementById("mon").checked = S.mon;
  document.getElementById("monOut").innerHTML = S.mon
    ? "<p><span class='pill c-ok'>✓</span> " + esc(t("monVisible", {n: s.visibleRejects})) + "</p><p><span class='pill " + (s.silentLoss ? "c-missing" : "c-ok") + "'>" + (s.silentLoss ? "✗" : "✓") + "</span> " + esc(t("monLost", {n: s.silentLoss})) + "</p><p class='tlnote'>" + esc(t("monNote")) + "</p>" : "";
}

document.getElementById("s1").addEventListener("change", e => {
  const r = e.target.closest("input[type=radio]");
  if(r && S.design !== r.value){ S.design = r.value; renderS1(true); }
});
document.getElementById("s1").addEventListener("click", e => {
  const r = e.target.closest("input[type=radio]");
  if(r && S.design !== r.value){ S.design = r.value; renderS1(true); }
});
document.getElementById("cases").addEventListener("click", e => {
  const b = e.target.closest("button[data-d]");
  if(!b) return;
  preds[b.dataset.d] = +b.dataset.n; renderPredict();
});
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("rows").addEventListener("click", e => {
  const b = e.target.closest("button[data-i]");
  if(!b) return;
  choices[b.dataset.i] = b.dataset.a; renderLab();
});
document.getElementById("resetRows").onclick = () => { choices = {}; renderLab(); };
document.getElementById("mon").addEventListener("change", e => { S.mon = e.target.checked; renderLab(); });
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderLab(); quiz.render(); });
})();
