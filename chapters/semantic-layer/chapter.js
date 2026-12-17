/* UI for the "semantic-layer" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash, fmtN} = LAB;
const E = window.SL_ENGINE;
const $ = id => document.getElementById(id);
const S = {c:false, r:false, drift:false, comb:"avg"};
let preds = {}, apred;
const REPS = ["gross", "booked", "net"];
const metric = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
const seg = (id, items, cur, attr) => { $(id).innerHTML = items.map(([k, l]) => "<button type='button' data-" + attr + "='" + k + "' class='" + (cur === k ? "on" : "") + "' aria-pressed='" + (cur === k) + "'>" + esc(l) + "</button>").join(""); };

function renderS1(){
  const h = LAB.raw("tH"), yn = v => esc(t(v ? "yes" : "no"));
  $("defs").innerHTML = "<table class='lk'><tr>" + h.map((x, i) => "<th" + (i === 4 ? " class='n'" : "") + ">" + esc(x) + "</th>").join("") + "</tr>" +
    REPS.map(k => { const d = E.DEFS[k]; return "<tr><td>" + esc(t("r_" + k)) + "</td><td>" + yn(true) + "</td><td>" + yn(d.c) + "</td><td>" + yn(d.r) + "</td><td class='n'><b>" + fmtN(E.revenue(d)) + "</b></td></tr>"; }).join("") + "</table>";
  $("cases").innerHTML = E.PREDICT.map(p => {
    const done = preds[p.id] !== undefined, ok = preds[p.id] === p.answer;
    const btns = p.options.map(n => "<button type='button' data-id='" + p.id + "' data-n='" + n + "'" + (done ? " disabled" : "") + (preds[p.id] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: p.answer}))) + "</span><p>" + esc(t("pe_" + p.id)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t("p_" + p.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.PREDICT.filter(p => preds[p.id] === p.answer).length;
  $("score").textContent = Object.keys(preds).length === E.PREDICT.length ? n + " / " + E.PREDICT.length : "";
}
const rtable = (obj, total) => "<table class='lk' style='min-width:0'>" + Object.keys(obj).map(k => "<tr><td>" + esc(k) + "</td><td class='n'>" + fmtN(obj[k]) + "</td></tr>").join("") + "<tr><td><b>" + esc(t("totalL")) + "</b></td><td class='n'><b>" + fmtN(total) + "</b></td></tr></table>";
function renderS2(fl){
  $("dc").checked = S.c; $("dr").checked = S.r; $("drift").checked = S.drift;
  const d = {c: S.c, r: S.r}, r = E.reports(d, S.drift);
  $("repM").innerHTML = rtable(r.byMonth, r.monthTotal);
  $("repR").innerHTML = rtable(r.byRegion, r.regionTotal);
  $("repMsg").innerHTML = r.consistent ? "<span class='pill c-ok'>✓</span> " + esc(t("okMsg", {n: fmtN(r.monthTotal)})) : "<span class='pill c-missing'>✗</span> " + esc(t("badMsg", {a: fmtN(r.monthTotal), b: fmtN(r.regionTotal)}));
  if(fl) flash($("repBox"));
}
function renderS3(fl){
  const x = E.ratios(), part = [["EU", 0], ["US", 1]];
  const sums = {EU: {sum: 290, n: 4}, US: {sum: 350, n: 2}};
  $("aov").innerHTML = part.map(([r, i]) => "<li>" + esc(t("aovRow", {r, sum: sums[r].sum, n: sums[r].n, v: x.perRegion[i]})) + "</li>").join("");
  seg("combOpts", [["avg", t("c_avg")], ["ratio", t("c_ratio")]], S.comb, "comb");
  const v = S.comb === "avg" ? x.averageOfAverages : x.sumOverCount, good = S.comb === "ratio";
  $("comb").innerHTML = metric(v, t("resL"), !good);
  const opts = [72.5, 106.7, 123.8, 175], done = apred !== undefined, ok = apred === 106.7;
  $("acase").innerHTML = "<div class='case'><div class='choices'>" + opts.map(n => "<button type='button' data-a='" + n + "'" + (done ? " disabled" : "") + (apred === n ? " class='pick'" : "") + ">" + n + "</button>").join("") + "</div>" +
    (done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: 106.7}))) + "</span><p>" + esc(t("ae_a")) + "</p></div><p><button type='button' class='btn' id='resetA'>" + esc(t("retry")) + "</button></p>" : "") + "</div>";
  if(fl) flash($("combBox"));
}
$("cases").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if(!b || b.disabled) return; preds[b.dataset.id] = +b.dataset.n; renderS1(); });
$("resetPred").onclick = () => { preds = {}; renderS1(); };
$("dc").addEventListener("change", e => { S.c = e.target.checked; renderS2(true); });
$("dr").addEventListener("change", e => { S.r = e.target.checked; renderS2(true); });
$("drift").addEventListener("change", e => { S.drift = e.target.checked; renderS2(true); });
$("combOpts").addEventListener("click", e => { const b = e.target.closest("button[data-comb]"); if(!b) return; S.comb = b.dataset.comb; renderS3(true); });
$("acase").addEventListener("click", e => { if(e.target.id === "resetA"){ apred = undefined; renderS3(); return; } const b = e.target.closest("button[data-a]"); if(!b || b.disabled) return; apred = +b.dataset.a; renderS3(); });
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderS2(); renderS3(); quiz.render(); });
})();
