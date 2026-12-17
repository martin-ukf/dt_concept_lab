/* UI for the "observability" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.OB2_ENGINE;
const $ = id => document.getElementById(id);
const S = {sla:6, hrs:8, mode:"flat", thr:20};
let preds = {}, apred;
const seg = (id, items, cur, attr) => { $(id).innerHTML = items.map(([k, l]) => "<button type='button' data-" + attr + "='" + k + "' class='" + (cur === k ? "on" : "") + "' aria-pressed='" + (cur === k) + "'>" + esc(l) + "</button>").join(""); };
const metric = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";

function renderS1(){
  $("cases").innerHTML = E.INCIDENTS.map(i => {
    const done = preds[i.id] !== undefined, truth = E.caughtByTests(i.id), ok = preds[i.id] === truth;
    const btns = [[true, "yes"], [false, "no"]].map(([v, k]) => "<button type='button' data-id='" + i.id + "' data-v='" + v + "'" + (done ? " disabled" : "") + (preds[i.id] === v ? " class='pick'" : "") + ">" + esc(t(k)) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong"))) + "</span><p>" + esc(t("sawBy")) + " " + E.CHECKS.map(c => "<span class='pill " + (i.detects[c] ? "c-ok" : "") + "' style='margin-right:4px'>" + (i.detects[c] ? "✓ " : "✗ ") + esc(t("chk_" + c)) + "</span>").join("") + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t("inc_" + i.id)) + "</p><p class='tlnote' style='margin:0 0 8px'>" + esc(t("catch")) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.INCIDENTS.filter(i => preds[i.id] === E.caughtByTests(i.id)).length;
  $("score").textContent = Object.keys(preds).length === E.INCIDENTS.length ? n + " / " + E.INCIDENTS.length : "";
}
function renderS2(fl){
  seg("slaOpts", E.SLAS.map(n => [n, t("slaN", {n})]), S.sla, "sla");
  $("hrsLbl").textContent = t("hrsL", {n: S.hrs});
  const st = E.freshness(S.hrs, S.sla);
  $("fSt").innerHTML = "<span class='stbig " + st + "'>" + (st === "ok" ? "✓ " : "✗ ") + esc(t("st_" + st)) + "</span><br>" + esc(t("stMsg_" + st));
  if(fl) flash($("fBox"));
}
function renderS3(fl){
  seg("baseOpts", [["flat", t("b_flat")], ["weekday", t("b_weekday")]], S.mode, "base");
  seg("thrOpts", E.THRESHOLDS.map(n => [n, t("thrN", {n})]), S.thr, "thr");
  const dn = LAB.raw("dn"), a = E.alerts(S.thr, S.mode);
  let rows = "";
  for(let d = E.FIRST; d < E.SERIES.length; d++){
    const v = E.SERIES[d], dev = E.deviation(d, S.mode), base = S.mode === "weekday" ? E.SERIES[d - 7] : Math.round(E.SERIES.slice(d - 7, d).reduce((s, x) => s + x, 0) / 7);
    const al = a.days.includes(d);
    rows += "<tr class='" + (al ? "al " : "") + (d === E.INCIDENT_DAY ? "inc" : "") + "'><td>" + esc(dn[d % 7]) + " " + (d + 1) + "</td><td class='n'>" + v + "</td><td class='n'>" + base + "</td><td class='n'>" + Math.round(dev) + " %</td><td class='n'>" + (al ? "🔔" : "–") + "</td></tr>";
  }
  $("atbl").innerHTML = "<table class='lk'><tr><th>" + esc(t("dayH")) + "</th><th class='n'>" + esc(t("valH")) + "</th><th class='n'>" + esc(t("baseH")) + "</th><th class='n'>" + esc(t("devH")) + "</th><th class='n'>" + esc(t("alertH")) + "</th></tr>" + rows + "</table>";
  $("amet").innerHTML = metric(t(a.caught ? "caughtYes" : "caughtNo"), t("mCaught"), !a.caught) + metric(a.falseAlarms, t("mFalse"), a.falseAlarms > 0);
  $("s3note").innerHTML = "<p>" + esc(t("n3a")) + "</p><p>" + esc(t("n3b")) + "</p><p>" + esc(t("n3c")) + "</p>";
  const ans = E.alerts(20, "flat").falseAlarms, opts = [0, 1, 3, 5], done = apred !== undefined, ok = apred === ans;
  $("acase").innerHTML = "<div class='case'><div class='choices'>" + opts.map(n => "<button type='button' data-a='" + n + "'" + (done ? " disabled" : "") + (apred === n ? " class='pick'" : "") + ">" + n + "</button>").join("") + "</div>" +
    (done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrongN", {c: ans}))) + "</span><p>" + esc(t("pe")) + "</p></div><p><button type='button' class='btn' id='resetA'>" + esc(t("retry")) + "</button></p>" : "") + "</div>";
  if(fl) flash($("aBox"));
}
$("cases").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if(!b || b.disabled) return; preds[b.dataset.id] = b.dataset.v === "true"; renderS1(); });
$("resetPred").onclick = () => { preds = {}; renderS1(); };
$("slaOpts").addEventListener("click", e => { const b = e.target.closest("button[data-sla]"); if(!b) return; S.sla = +b.dataset.sla; renderS2(true); });
$("hrsSl").addEventListener("input", e => { S.hrs = +e.target.value; renderS2(); });
$("baseOpts").addEventListener("click", e => { const b = e.target.closest("button[data-base]"); if(!b) return; S.mode = b.dataset.base; renderS3(true); });
$("thrOpts").addEventListener("click", e => { const b = e.target.closest("button[data-thr]"); if(!b) return; S.thr = +b.dataset.thr; renderS3(true); });
$("acase").addEventListener("click", e => { if(e.target.id === "resetA"){ apred = undefined; renderS3(); return; } const b = e.target.closest("button[data-a]"); if(!b || b.disabled) return; apred = +b.dataset.a; renderS3(); });
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderS2(); renderS3(); quiz.render(); });
})();
