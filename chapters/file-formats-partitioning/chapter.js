/* UI for the "file-formats-partitioning" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash, fmtN} = LAB;
const E = window.FP_ENGINE;
const $ = id => document.getElementById(id);
const S = {cols:2, q:"month", fmt:"columnar", g:"month"};
let p1, p2;
const seg = (id, items, cur, attr) => { $(id).innerHTML = items.map(([k, l]) => "<button type='button' data-" + attr + "='" + k + "' class='" + (String(cur) === String(k) ? "on" : "") + "' aria-pressed='" + (String(cur) === String(k)) + "'>" + esc(l) + "</button>").join(""); };
const metric = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
const logw = n => Math.max(2, Math.round(Math.log10(n + 1) / 4 * 100));
const bar = (label, mb, best, sub) => "<div class='crow" + (best ? " best" : "") + "'><span>" + esc(label) + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span><span class='track'><span class='bar' style='width:" + logw(mb) + "%'></span></span><span>" + fmtN(mb) + (best ? " ✓" : "") + "</span></div>";

function renderS1(fl){
  seg("colOpts", E.COLS_OPTIONS.map(n => [n, t("colsN", {n})]), S.cols, "cols");
  const r = E.formatMB("row", S.cols), c = E.formatMB("columnar", S.cols);
  $("fmt").innerHTML = bar(t("f_row"), r, r <= c) + bar(t("f_columnar"), c, c < r);
  const opts = [60, 120, 300, 1200], done = p1 !== undefined, ok = p1 === 60;
  $("p1case").innerHTML = "<div class='case'><div class='choices'>" + opts.map(n => "<button type='button' data-n='" + n + "'" + (done ? " disabled" : "") + (p1 === n ? " class='pick'" : "") + ">" + fmtN(n) + " MB</button>").join("") + "</div>" +
    (done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: "60 MB"}))) + "</span><p>" + esc(t("p1E")) + "</p></div><p><button type='button' class='btn' id='reset1'>" + esc(t("retry")) + "</button></p>" : "") + "</div>";
  if(fl) flash($("fBox"));
}
function renderS2(fl){
  seg("qOpts", Object.keys(E.QUERIES).map(k => [k, t("q_" + k)]), S.q, "q");
  seg("fmtOpts", [["row", t("f_row")], ["columnar", t("f_columnar")]], S.fmt, "fmt");
  const keys = Object.keys(E.PARTS), res = keys.map(k => [k, E.read(S.fmt, k, S.q)]), min = Math.min(...res.map(x => x[1].mb));
  $("parts").innerHTML = res.map(([k, r]) => bar(t("pk_" + k), r.mb, r.mb === min, t("filesN", {n: fmtN(r.files)}) + (r.prunes ? " · " + t("prunedL") : ""))).join("");
  const done = p2 !== undefined, ok = p2 === "month";
  $("p2case").innerHTML = "<div class='case'><div class='choices'>" + keys.map(k => "<button type='button' data-k='" + k + "'" + (done ? " disabled" : "") + (p2 === k ? " class='pick'" : "") + ">" + esc(t("pk_" + k)) + "</button>").join("") + "</div>" +
    (done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("pk_month")}))) + "</span><p>" + esc(t("p2E")) + "</p></div><p><button type='button' class='btn' id='reset2'>" + esc(t("retry")) + "</button></p>" : "") + "</div>";
  if(fl) flash($("pBox"));
}
function renderS3(fl){
  seg("gOpts", E.GRAINS.map(g => [g.id, t("g_" + g.id)]), S.g, "g");
  const r = E.grain(S.g), best = Math.min(...E.GRAINS.map(g => E.grain(g.id).mb));
  $("gMet").innerHTML = metric(fmtN(r.data), t("mData")) + metric(fmtN(r.files), t("mFiles")) + metric(fmtN(r.overhead), t("mOver"), r.overhead > r.data) + metric(fmtN(r.mb) + (r.mb === best ? " ✓" : ""), t("mTot"), r.mb > best * 2);
  if(fl) flash($("gBox"));
}
$("colOpts").addEventListener("click", e => { const b = e.target.closest("button[data-cols]"); if(!b) return; S.cols = +b.dataset.cols; renderS1(true); });
$("p1case").addEventListener("click", e => { if(e.target.id === "reset1"){ p1 = undefined; renderS1(); return; } const b = e.target.closest("button[data-n]"); if(!b || b.disabled) return; p1 = +b.dataset.n; renderS1(); });
$("qOpts").addEventListener("click", e => { const b = e.target.closest("button[data-q]"); if(!b) return; S.q = b.dataset.q; renderS2(true); });
$("fmtOpts").addEventListener("click", e => { const b = e.target.closest("button[data-fmt]"); if(!b) return; S.fmt = b.dataset.fmt; renderS2(true); });
$("p2case").addEventListener("click", e => { if(e.target.id === "reset2"){ p2 = undefined; renderS2(); return; } const b = e.target.closest("button[data-k]"); if(!b || b.disabled) return; p2 = b.dataset.k; renderS2(); });
$("gOpts").addEventListener("click", e => { const b = e.target.closest("button[data-g]"); if(!b) return; S.g = b.dataset.g; renderS3(true); });
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderS2(); renderS3(); quiz.render(); });
})();
