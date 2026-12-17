/* UI for the "incremental-cdc" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.IC_ENGINE;
const S = {method:"ts", day:3, beh:{late:true, silent:true, del:true}, lb:false};
let preds = {}, scen = {};
const MK = m => "m_" + m;
const PQ = [
  {k:"pq1", m:"ts", opts:{}, ex:"pe1"},
  {k:"pq2", m:"ts", opts:{lookback:1}, ex:"pe2"},
  {k:"pq3", m:"cdc", opts:{}, ex:"pe3"}
];
const OPTS = [0, 1, 2, 3];

function radios(name, vals, keyOf, cur){
  return vals.map(v => "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(t(keyOf(v))) + "<small>" + esc(t(keyOf(v) + "D")) + "</small></span></label>").join("");
}
function tbl(cols, rows, cls){
  return "<div class='tscroll'><table><tr>" + cols.map(c => "<th>" + esc(c) + "</th>").join("") + "</tr>" + rows.map((r, i) => "<tr class='" + (cls[i] || "") + "'>" + r.map(v => "<td>" + v + "</td>").join("") + "</tr>").join("") + "</table></div>";
}
/* ---------- 1 ---------- */
function renderS1(fl){
  document.getElementById("methodOpts").innerHTML = radios("method", E.METHODS, MK, S.method);
  document.getElementById("dayOpts").innerHTML = E.DAYS.map(d => "<button type='button' data-day='" + d + "' class='" + (S.day === d ? "on" : "") + "' aria-pressed='" + (S.day === d) + "'>" + esc(t("day", {n: d})) + "</button>").join("");
  document.getElementById("happened").textContent = t("what1") + " " + t("h" + (S.day === 1 ? "1d" : S.day));
  const r = E.simulate(S.method), d = r.days[S.day - 1];
  const readSet = new Set(d.readIds);
  const srcRows = d.source.map(x => {
    const tags = [];
    if(S.method !== "cdc" && readSet.has(x.id)) tags.push(t("tag_read"));
    if(d.missing.includes(x.id)) tags.push("✗ " + t("tag_missing"));
    if(d.stale.includes(x.id)) tags.push("✗ " + t("tag_stale"));
    return [x.id, x.amount, x.ts, "<span class='tag2" + (d.missing.includes(x.id) || d.stale.includes(x.id) ? " badt" : "") + "'>" + esc(tags.join(" · ")) + "</span>"];
  });
  const srcCls = d.source.map(x => d.missing.includes(x.id) || d.stale.includes(x.id) ? "bad" : (readSet.has(x.id) && S.method !== "cdc" ? "read" : ""));
  const tgtRows = d.target.map(x => [x.id, x.amount, "<span class='tag2 badt'>" + esc(d.ghost.includes(x.id) ? "✗ " + t("tag_ghost") : "") + "</span>"]);
  const tgtCls = d.target.map(x => d.ghost.includes(x.id) ? "bad" : "");
  const ev = S.method === "cdc" ? "<p class='ev'>" + esc(t("evT")) + " " + esc(d.events.map(e => t("ev_" + e.type, {id: e.id})).join(", ")) + "</p>" : "";
  document.getElementById("tables").innerHTML =
    "<div class='card'><h3>" + esc(t("srcT")) + "</h3>" + tbl([t("cId"), t("cAmt"), t("cTs"), ""], srcRows, srcCls) + "</div>" +
    "<div class='card'><h3>" + esc(t("tgtT")) + "</h3>" + ev + tbl([t("cId"), t("cAmt"), ""], tgtRows, tgtCls) + "</div>";
  const m = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
  document.getElementById("chips").innerHTML = m(d.readCount, t("readL")) + m(d.wrong, t("wrongL"), d.wrong > 0) +
    m(d.missing.length, t("missL"), d.missing.length > 0) + m(d.stale.length, t("staleL"), d.stale.length > 0) + m(d.ghost.length, t("ghostL"), d.ghost.length > 0);
  document.getElementById("s1note").innerHTML = "<p>" + esc(d.wrong ? t("n_" + S.method) : t("allOk") + " " + t("n_" + S.method)) + "</p>";
  if(fl) flash(document.getElementById("tables"));
}
/* ---------- 2 ---------- */
function renderPredict(){
  document.getElementById("cases").innerHTML = PQ.map((q, i) => {
    const got = E.simulate(q.m, q.opts).wrongAfter3, done = preds[i] !== undefined, ok = preds[i] === got;
    const btns = OPTS.map(n => "<button type='button' data-p='" + i + "' data-n='" + n + "'" + (done ? " disabled" : "") + (preds[i] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: got}))) + "</span><p>" + esc(t(q.ex)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t(q.k)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = PQ.filter((q, i) => preds[i] === E.simulate(q.m, q.opts).wrongAfter3).length;
  document.getElementById("score").textContent = Object.keys(preds).length === PQ.length ? n + " / " + PQ.length : "";
}
/* ---------- 3 ---------- */
function renderS3(fl){
  document.getElementById("behOpts").innerHTML = ["late", "silent", "del"].map(k => "<label class='opt'><input type='checkbox' data-b='" + k + "'" + (S.beh[k] ? " checked" : "") + "><span>" + esc(t("b_" + k)) + "</span></label>").join("");
  document.getElementById("lb").checked = S.lb;
  const rows = E.METHODS.map(m => {
    const r = E.simulate(m, {...S.beh, lookback: m === "ts" && S.lb ? 1 : 0}), d = r.days[2];
    const parts = [];
    if(d.missing.length) parts.push(d.missing.length + " " + t("missL"));
    if(d.stale.length) parts.push(d.stale.length + " " + t("staleL"));
    if(d.ghost.length) parts.push(d.ghost.length + " " + t("ghostL"));
    return [esc(t(MK(m))), r.totalRead, "<span class='pill " + (r.wrongAfter3 ? "c-missing" : "c-ok") + "'>" + (r.wrongAfter3 ? "✗ " + r.wrongAfter3 : "✓ 0") + "</span> " + esc(parts.join(", "))];
  });
  document.getElementById("resTbl").innerHTML = "<tr><th>" + esc(t("resMethod")) + "</th><th>" + esc(t("resRead")) + "</th><th>" + esc(t("resWrong")) + "</th></tr>" + rows.map(r => "<tr>" + r.map(v => "<td>" + v + "</td>").join("") + "</tr>").join("");
  if(fl) flash(document.getElementById("resBox"));
}
/* ---------- 4 ---------- */
function renderScen(){
  document.getElementById("scen").innerHTML = E.SCENARIOS.map(s => {
    const ch = scen[s.id], done = ch !== undefined, ok = ch === s.method;
    const btns = E.METHODS.map(m => "<button type='button' data-s='" + s.id + "' data-m='" + m + "'" + (done ? " disabled" : "") + (done ? (m === s.method ? " class='right'" : ch === m ? " class='wrong'" : "") : "") + ">" + esc(t(MK(m))) + "</button>").join("");
    const fb = done ? "<div class='cfb'><span class='pill " + (ok ? "c-ok" : "c-missing") + "'>" + (ok ? "✓ " + esc(t("yes")) : "✗ " + esc(t("no"))) + "</span><span>" + esc(t("x_" + s.id)) + "</span></div>" : "";
    return "<div class='crow'><div class='chead'>" + esc(t(s.id)) + "</div><div class='cbtns' role='group'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.SCENARIOS.filter(s => scen[s.id] === s.method).length;
  document.getElementById("scenScore").textContent = Object.keys(scen).length === E.SCENARIOS.length ? t("scoreS", {n, m: E.SCENARIOS.length}) : "";
}
function onMethod(e){ const r = e.target.closest("input[type=radio]"); if(r && S.method !== r.value){ S.method = r.value; renderS1(true); } }
document.getElementById("s1").addEventListener("change", onMethod);
document.getElementById("s1").addEventListener("click", onMethod);
document.getElementById("dayOpts").addEventListener("click", e => { const b = e.target.closest("button[data-day]"); if(!b) return; S.day = +b.dataset.day; renderS1(true); });
document.getElementById("cases").addEventListener("click", e => { const b = e.target.closest("button[data-p]"); if(!b || b.disabled) return; preds[b.dataset.p] = +b.dataset.n; renderPredict(); });
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("behOpts").addEventListener("change", e => { const c = e.target.closest("input[data-b]"); if(!c) return; S.beh[c.dataset.b] = c.checked; renderS3(true); });
document.getElementById("lb").addEventListener("change", e => { S.lb = e.target.checked; renderS3(true); });
document.getElementById("scen").addEventListener("click", e => { const b = e.target.closest("button[data-s]"); if(!b || b.disabled) return; scen[b.dataset.s] = b.dataset.m; renderScen(); });
document.getElementById("resetScen").onclick = () => { scen = {}; renderScen(); };
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderS3(); renderScen(); quiz.render(); });
})();
