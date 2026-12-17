/* UI for the "serving-performance" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash, fmtN} = LAB;
const E = window.SP_ENGINE;
const S = {size:3, q:"month", qd:3, rd:1, need:6, freq:4, inc:false, mode:"insert"};
let preds = {}, crm = [], wh = E.WAREHOUSE.map(r => Object.assign({}, r)), runs = 0;
const ST = ["scan", "index", "column"];
const logw = n => Math.max(2, Math.round(Math.log10(n + 1) / 8 * 100));

function renderS1(fl){
  document.getElementById("sizeLbl").textContent = t("sizeL", {n: fmtN(E.SIZES[S.size])});
  document.getElementById("qOpts").innerHTML = Object.keys(E.QUERIES).map(q => "<button type='button' data-q='" + q + "' class='" + (S.q === q ? "on" : "") + "' aria-pressed='" + (S.q === q) + "'>" + esc(t("q_" + q)) + "</button>").join("");
  const c = E.cost(E.SIZES[S.size], S.q);
  document.getElementById("costs").innerHTML = ST.map(k => "<div class='crow" + (c.best.includes(k) ? " best" : "") + "'><span>" + esc(t("st_" + k)) + "</span><span class='track'><span class='bar' style='width:" + logw(c[k]) + "%'></span></span><span>" + fmtN(c[k]) + (c.best.includes(k) ? " ✓" : "") + "</span></div>").join("") +
    "<p class='tlnote'>" + esc(t("blocksL")) + " (" + esc(t("bestL")) + " ✓)</p>";
  const best = c.best[0];
  document.getElementById("s1note").innerHTML = "<p>" + esc(t(best === "index" ? "n1a" : (S.q === "customer" ? "n1c" : "n1b"))) + "</p>";
  if(fl) flash(document.getElementById("costBox"));
}
function renderPredict(){
  document.getElementById("cases").innerHTML = E.PREDICT.map(p => {
    const c = E.cost(p.n, p.q), best = c.best[0], done = preds[p.id] !== undefined, ok = preds[p.id] === best;
    const btns = ST.map(k => "<button type='button' data-c='" + p.id + "' data-a='" + k + "'" + (done ? " disabled" : "") + (preds[p.id] === k ? " class='pick'" : "") + ">" + esc(t("st_" + k)) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("st_" + best)}))) + "</span><p>" + esc(t("pe_" + p.id)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t("pc_" + p.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.PREDICT.filter(p => preds[p.id] === E.cost(p.n, p.q).best[0]).length;
  document.getElementById("score").textContent = Object.keys(preds).length === E.PREDICT.length ? n + " / " + E.PREDICT.length : "";
}
function renderS2(fl){
  document.getElementById("qdLbl").textContent = t("qdL", {n: S.qd});
  document.getElementById("rdLbl").textContent = t("rdL", {n: S.rd});
  const v = E.perDay(S.qd, S.rd, false), s = E.perDay(S.qd, S.rd, true), max = Math.max(v, s);
  const row = (k, n, best) => "<div class='crow" + (best ? " best" : "") + "'><span>" + esc(t(k)) + "</span><span class='track'><span class='bar' style='width:" + Math.max(2, Math.round(n / max * 100)) + "%'></span></span><span>" + fmtN(n) + (best ? " ✓" : "") + "</span></div>";
  document.getElementById("pay").innerHTML = row("m_view", v, v <= s) + row("m_stored", s, s < v) + "<p class='tlnote'>" + esc(t("dailyL")) + "</p><p>" + esc(t("beL", {n: E.breakEven(S.rd)})) + "</p>";
  document.getElementById("s2note").innerHTML = "<p>" + esc(t("n2a")) + "</p><p>" + esc(t("n2b")) + "</p><p>" + esc(t(s < v ? "n2d" : "n2c")) + "</p>";
  if(fl) flash(document.getElementById("payBox"));
}
function renderS3(fl){
  document.getElementById("needOpts").innerHTML = E.NEEDS.map(n => "<button type='button' data-n='" + n + "' class='" + (S.need === n ? "on" : "") + "' aria-pressed='" + (S.need === n) + "'>" + esc(t("needN", {n})) + "</button>").join("");
  document.getElementById("freqOpts").innerHTML = E.REFRESH_OPTIONS.map(n => "<button type='button' data-f='" + n + "' class='" + (S.freq === n ? "on" : "") + "' aria-pressed='" + (S.freq === n) + "'>" + n + "</button>").join("");
  document.getElementById("inc").checked = S.inc;
  const p = E.policy(S.freq, S.inc), ok = p.maxStale <= S.need;
  const m = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
  document.getElementById("pol").innerHTML = m(fmtN(p.cost), t("costL")) + m(t("hourN", {n: +p.maxStale.toFixed(1)}), t("maxL"), !ok) + m(t("hourN", {n: +p.avgStale.toFixed(1)}), t("avgL"));
  document.getElementById("polV").innerHTML = "<span class='pill " + (ok ? "c-ok" : "c-missing") + "'>" + (ok ? "✓ " + esc(t("okL")) : "✗ " + esc(t("badL"))) + "</span> " + esc(t("cheapN", {n: E.cheapest(S.need)}));
  document.getElementById("s3note").innerHTML = "<p>" + esc(t("n3a")) + "</p>";
  if(fl) flash(document.getElementById("polBox"));
}
const tbl = rows => "<table><tr><th>" + esc(t("idH")) + "</th><th>" + esc(t("segH")) + "</th></tr>" + rows.map(r => "<tr class='" + (rows.filter(x => x.id === r.id).length > 1 ? "bad" : "") + "'><td>" + r.id + "</td><td>" + r.seg + "</td></tr>").join("") + "</table>";
function renderS4(fl){
  document.getElementById("wOpts").innerHTML = ["insert", "upsert"].map(m => "<button type='button' data-w='" + m + "' class='" + (S.mode === m ? "on" : "") + "' aria-pressed='" + (S.mode === m) + "'>" + esc(t("w_" + m)) + "</button>").join("");
  document.getElementById("wh").innerHTML = tbl(wh);
  document.getElementById("crm").innerHTML = tbl(crm);
  document.getElementById("runs").textContent = t("runsN", {n: runs});
  document.getElementById("chgB").disabled = wh[1].seg === "gold";
  const d = E.duplicates(crm), c = E.conflicts(crm);
  let h = "";
  if(runs){ if(d) h += "<p><span class='pill c-missing'>✗</span> " + esc(t("dupMsg", {n: d})) + "</p>"; if(c) h += "<p><span class='pill c-missing'>✗</span> " + esc(t("conflictMsg", {n: c})) + "</p>"; if(!d && !c) h += "<p><span class='pill c-ok'>✓</span> " + esc(t("cleanMsg")) + "</p>"; }
  document.getElementById("s4note").innerHTML = h + "<p>" + esc(t("n4")) + "</p>";
  if(fl) flash(document.getElementById("rvBox"));
}
const $ = id => document.getElementById(id);
$("sizeSl").addEventListener("input", e => { S.size = +e.target.value; renderS1(); });
$("qOpts").addEventListener("click", e => { const b = e.target.closest("button[data-q]"); if(!b) return; S.q = b.dataset.q; renderS1(true); });
$("cases").addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if(!b || b.disabled) return; preds[b.dataset.c] = b.dataset.a; renderPredict(); });
$("resetPred").onclick = () => { preds = {}; renderPredict(); };
$("qdSl").addEventListener("input", e => { S.qd = +e.target.value; renderS2(); });
$("rdSl").addEventListener("input", e => { S.rd = +e.target.value; renderS2(); });
$("needOpts").addEventListener("click", e => { const b = e.target.closest("button[data-n]"); if(!b) return; S.need = +b.dataset.n; renderS3(true); });
$("freqOpts").addEventListener("click", e => { const b = e.target.closest("button[data-f]"); if(!b) return; S.freq = +b.dataset.f; renderS3(true); });
$("inc").addEventListener("change", e => { S.inc = e.target.checked; renderS3(true); });
$("wOpts").addEventListener("click", e => { const b = e.target.closest("button[data-w]"); if(!b) return; S.mode = b.dataset.w; crm = []; runs = 0; renderS4(true); });
$("runB").onclick = () => { crm = E.sync(crm, wh, S.mode); runs++; renderS4(true); };
$("chgB").onclick = () => { wh = wh.map(r => r.id === 2 ? {id: 2, seg: "gold"} : r); renderS4(true); };
$("rstB").onclick = () => { crm = []; runs = 0; wh = E.WAREHOUSE.map(r => Object.assign({}, r)); renderS4(true); };
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderS2(); renderS3(); renderS4(); quiz.render(); });
})();
