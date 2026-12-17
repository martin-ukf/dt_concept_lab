/* UI for the "lineage" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.LG_ENGINE;
const $ = id => document.getElementById(id);
const S = {rep:"rev_country.revenue", src:"raw_customers.email", src3:"raw_orders.status"};
let tp = {}, ip = {};
const REPS = [["rev_country.revenue", "rc_rev"], ["rev_country.country", "rc_country"], ["daily_orders.n_orders", "rc_n"], ["email_list.email", "rc_email"]];
const seg = (id, items, cur, attr) => { $(id).innerHTML = items.map(([k, l]) => "<button type='button' data-" + attr + "='" + k + "' class='" + (cur === k ? "on" : "") + "' aria-pressed='" + (cur === k) + "'>" + esc(l) + "</button>").join(""); };
const srcItems = () => E.RAW_COLS.map(c => [c, c]);
const metric = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";

function map(mode, sel, hit){
  const hs = new Set(hit);
  return "<div class='lmap " + mode + "'>" + [0, 1, 2, 3].map(l => "<div class='lcol'><b>" + esc(t("lay" + l)) + "</b>" +
    E.MODELS.filter(m => m.layer === l).map(m => "<div class='lm'><i>" + esc(m.id) + "</i>" + m.cols.map(c => { const id = m.id + "." + c; return "<span class='lc" + (id === sel ? " sel" : hs.has(id) ? " hit" : "") + "'>" + esc(c) + "</span>"; }).join("") + "</div>").join("") + "</div>").join("") + "</div>";
}
function renderS1(fl){
  seg("repOpts", REPS.map(([c, k]) => [c, t(k)]), S.rep, "rep");
  const up = E.upstream(S.rep);
  $("map1").innerHTML = map("up", S.rep, up);
  $("m1Met").innerHTML = metric(E.rawSources(S.rep).length, t("srcN")) + metric(up.length, t("allN"));
  if(fl) flash($("m1Box"));
}
function cases(el, list, store, prefix, ansKey, fmt){
  $(el).innerHTML = list.map(c => {
    const done = store[c.id] !== undefined, ok = store[c.id] === c.answer;
    const btns = c.options.map(n => "<button type='button' data-id='" + c.id + "' data-n='" + n + "'" + (done ? " disabled" : "") + (store[c.id] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: c.answer}))) + "</span><p>" + esc(t(ansKey + c.id.slice(1))) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t(prefix + c.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
}
function renderS2(fl){
  seg("srcOpts", srcItems(), S.src, "src");
  const i = E.impact(S.src);
  $("map2").innerHTML = map("down", S.src, i.cols);
  $("m2Met").innerHTML = metric(i.cols.length, t("affN")) + metric(i.reportCols.length, t("repN"), i.reportCols.length > 0) + metric(i.models.length, t("modN"));
  $("m2Msg").textContent = i.cols.length ? "" : t("nothing");
  if(fl) flash($("m2Box"));
}
function renderS3(fl){
  seg("srcOpts3", srcItems(), S.src3, "src3");
  const c = E.compare(S.src3), li = (list, fa) => "<ul class='lst'>" + (list.length ? list.map(m => "<li class='" + (fa && fa.includes(m) ? "fa" : "") + "'>" + esc(m) + (fa && fa.includes(m) ? " ✗" : "") + "</li>").join("") : "<li>–</li>") + "</ul>";
  $("ml").innerHTML = li(c.modelLevel, c.falseAlarms);
  $("cl").innerHTML = li(c.colLevel);
  $("m3Msg").innerHTML = c.falseAlarms.length ? "<span class='pill c-missing'>✗</span> " + esc(t("fa", {n: c.falseAlarms.length})) : "<span class='pill c-ok'>✓</span> " + esc(t("noFalse"));
  const h = LAB.raw("tblH");
  $("sum").innerHTML = "<table class='lk'><tr><th>" + esc(h[0]) + "</th><th class='n'>" + esc(h[1]) + "</th><th class='n'>" + esc(h[2]) + "</th><th class='n'>" + esc(h[3]) + "</th></tr>" +
    E.RAW_COLS.map(col => { const x = E.compare(col); return "<tr><td>" + esc(col) + "</td><td class='n'>" + x.modelLevel.length + "</td><td class='n'>" + x.colLevel.length + "</td><td class='n'>" + x.falseAlarms.length + "</td></tr>"; }).join("") + "</table>";
  if(fl) flash($("m3Box"));
}
function renderPredict(){
  cases("tcases", E.TRACE, tp, "t_", "te_");
  const n = E.TRACE.filter(c => tp[c.id] === c.answer).length;
  $("tscore").textContent = Object.keys(tp).length === E.TRACE.length ? n + " / " + E.TRACE.length : "";
  cases("icases", E.IMPACT, ip, "i_", "ie_");
  const m = E.IMPACT.filter(c => ip[c.id] === c.answer).length;
  $("iscore").textContent = Object.keys(ip).length === E.IMPACT.length ? m + " / " + E.IMPACT.length : "";
}
$("repOpts").addEventListener("click", e => { const b = e.target.closest("button[data-rep]"); if(!b) return; S.rep = b.dataset.rep; renderS1(true); });
$("srcOpts").addEventListener("click", e => { const b = e.target.closest("button[data-src]"); if(!b) return; S.src = b.dataset.src; renderS2(true); });
$("srcOpts3").addEventListener("click", e => { const b = e.target.closest("button[data-src3]"); if(!b) return; S.src3 = b.dataset.src3; renderS3(true); });
$("tcases").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if(!b || b.disabled) return; tp[b.dataset.id] = +b.dataset.n; renderPredict(); });
$("icases").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if(!b || b.disabled) return; ip[b.dataset.id] = +b.dataset.n; renderPredict(); });
$("resetT").onclick = () => { tp = {}; renderPredict(); };
$("resetI").onclick = () => { ip = {}; renderPredict(); };
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderS2(); renderS3(); renderPredict(); quiz.render(); });
})();
