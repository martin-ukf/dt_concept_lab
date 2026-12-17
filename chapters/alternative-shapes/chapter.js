/* UI for the "alternative-shapes" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.AS_ENGINE;
const $ = id => document.getElementById(id);
const S = {shape:"star", change:null, move:false};
let preds = {}, ppreds = {};
const SHAPE_LV = {star:"sh_star", snowflake:"sh_snowflake", wide:"sh_wide", vault:"sh_vault", feature:"sh_feature"};
const seg = (id, items, cur, attr) => { $(id).innerHTML = items.map(([k, l]) => "<button type='button' data-" + attr + "='" + k + "' class='" + (cur === k ? "on" : "") + "' aria-pressed='" + (cur === k) + "'>" + esc(l) + "</button>").join(""); };

function renderS1(fl){
  seg("shOpts", E.SHAPES.map(s => [s, t("sh_" + s)]), S.shape, "sh");
  seg("chOpts", E.CHANGES.map(c => [c, t("ch_" + c)]), S.change, "ch");
  $("shDesc").textContent = t("shd_" + S.shape);
  const m = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";
  const ans = E.answers(S.shape);
  $("shMet").innerHTML = m(E.tables(S.shape), t("mT")) + m(ans ? E.joins(S.shape) : "–", t("mJ"), !ans) + m(E.textValues(S.shape), t("mX"));
  const tb = E.build(S.shape);
  $("shTbl").innerHTML = (ans ? "" : "<p><span class='pill c-missing'>✗</span> " + esc(t("cantMsg")) + "</p>") + "<div class='tscroll'>" + Object.keys(tb).map(k => "<p class='tn'>" + esc(k) + " <span class='tc'>(" + esc(t("rowsN", {n: tb[k].rows.length})) + ")</span></p><p class='tc' style='margin:0'>" + tb[k].cols.map(esc).join(" · ") + "</p>").join("") + "</div>";
  let r = t("chNone");
  if(S.change){
    const c = E.change(S.shape, S.change);
    r = c.na ? t("resNa") : (c.inserted ? t("resIns", {n: c.inserted}) : t("resUpd", {n: c.updated}));
  }
  $("chRes").innerHTML = "<span class='pill " + (S.change ? "c-warn" : "") + "'>" + esc(r) + "</span>";
  $("vault").hidden = S.shape !== "vault";
  if(S.shape === "vault") renderVault();
  if(fl) flash($("shBox"));
}
function renderVault(){
  $("vMove").checked = S.move;
  const rows = E.vaultHistory(S.move), cols = LAB.raw("vCols");
  $("vHist").innerHTML = "<table class='vh'><tr>" + cols.map(c => "<th>" + esc(c) + "</th>").join("") + "</tr>" + rows.map((r, i) => "<tr class='" + (i === 1 ? "new" : "") + "'>" + r.map(v => "<td>" + esc(String(v)) + "</td>").join("") + "</tr>").join("") + "</table>";
  $("vNote").textContent = S.move ? t("vN") : "";
}
function renderPredict(){
  $("cases").innerHTML = E.SITUATIONS.map(c => {
    const done = preds[c.id] !== undefined, ok = preds[c.id] === c.answer;
    const btns = E.SHAPES.map(k => "<button type='button' data-c='" + c.id + "' data-a='" + k + "'" + (done ? " disabled" : "") + (preds[c.id] === k ? " class='pick'" : "") + ">" + esc(t("sh_" + k)) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("sh_" + c.answer)}))) + "</span><p>" + esc(t("e_" + c.id)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t("s_" + c.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.SITUATIONS.filter(c => preds[c.id] === c.answer).length;
  $("score").textContent = Object.keys(preds).length === E.SITUATIONS.length ? n + " / " + E.SITUATIONS.length : "";
}
function renderPatterns(){
  $("pats").innerHTML = E.PATTERNS.map(p => {
    const done = ppreds[p.id] !== undefined, ok = ppreds[p.id] === p.level;
    const btns = E.LEVELS.map(k => "<button type='button' data-p='" + p.id + "' data-l='" + k + "'" + (done ? " disabled" : "") + (ppreds[p.id] === k ? " class='pick'" : "") + ">" + esc(t("lv_" + k)) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("lv_" + p.level)}))) + "</span><p>" + esc(t("pe_" + p.level)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t("p_" + p.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.PATTERNS.filter(p => ppreds[p.id] === p.level).length;
  $("pscore").textContent = Object.keys(ppreds).length === E.PATTERNS.length ? n + " / " + E.PATTERNS.length : "";
}
function renderLake(){
  const h = LAB.raw("lakeH"), rows = LAB.raw("lakeRows");
  $("lake").innerHTML = "<table class='lk'><tr>" + h.map(x => "<th>" + esc(x) + "</th>").join("") + "</tr>" + rows.map(r => "<tr>" + r.map(x => "<td>" + esc(x) + "</td>").join("") + "</tr>").join("") + "</table>";
}
$("shOpts").addEventListener("click", e => { const b = e.target.closest("button[data-sh]"); if(!b) return; S.shape = b.dataset.sh; renderS1(true); });
$("chOpts").addEventListener("click", e => { const b = e.target.closest("button[data-ch]"); if(!b) return; S.change = b.dataset.ch; renderS1(true); });
$("vMove").addEventListener("change", e => { S.move = e.target.checked; renderVault(); });
$("cases").addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if(!b || b.disabled) return; preds[b.dataset.c] = b.dataset.a; renderPredict(); });
$("resetPred").onclick = () => { preds = {}; renderPredict(); };
$("pats").addEventListener("click", e => { const b = e.target.closest("button[data-p]"); if(!b || b.disabled) return; ppreds[b.dataset.p] = b.dataset.l; renderPatterns(); });
$("resetP").onclick = () => { ppreds = {}; renderPatterns(); };
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderPatterns(); renderLake(); quiz.render(); });
})();
