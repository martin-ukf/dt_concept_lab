/* UI for the "layers" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.LY_ENGINE;
const S = {layer:"raw", medal:false, design:"layered"};
let sorted = {};
let ans = {}, focus = "c1";
const DK = {big:"dBig", layered:"dLayered"};
const name = l => t(S.medal ? "M_" + l : "L_" + l);

function radios(name_, values, labelOf, descOf, cur){
  return values.map(v => "<label class='opt'><input type='radio' name='" + name_ + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(labelOf(v)) +
    (descOf ? "<small>" + esc(descOf(v)) + "</small>" : "") + "</span></label>").join("");
}
function renderS1(fl){
  document.getElementById("layerOpts").innerHTML = radios("layer", E.LAYERS, name, null, S.layer);
  document.getElementById("medal").checked = S.medal;
  document.getElementById("flow").innerHTML = E.LAYERS.map((l, i) => (i ? "<span class='ar'>→</span>" : "") + "<div class='st" + (l === S.layer ? " on" : "") + "'>" + esc(name(l)) + "</div>").join("");
  const d = E.stage(S.layer);
  document.getElementById("dataTitle").textContent = name(S.layer) + " · " + t("rowsOf", {n: d.rows.length});
  document.getElementById("dataTbl").innerHTML = "<tr>" + d.cols.map(c => "<th>" + c + "</th>").join("") + "</tr>" + d.rows.map(r => "<tr>" + r.map(v => "<td>" + esc(v) + "</td>").join("") + "</tr>").join("");
  document.getElementById("infoBox").innerHTML = "<div class='info'><dl><dt>" + esc(t("jobL")) + "</dt><dd>" + esc(t("job_" + S.layer)) + "</dd><dt>" + esc(t("readerL")) + "</dt><dd>" + esc(t("reader_" + S.layer)) + "</dd><dt>" + esc(t("ruleL")) + "</dt><dd>" + esc(t("rule_" + S.layer)) + "</dd></dl></div>";
  document.getElementById("s1note").innerHTML = S.medal ? "<p>" + esc(t("med_" + S.layer)) + "</p>" : "";
  if(fl) ["dataBox", "infoBox"].forEach(flash);
}
function renderOps(){
  document.getElementById("ops").innerHTML = E.OPERATIONS.map(o => {
    const ch = sorted[o.id], done = ch !== undefined, ok = ch === o.layer;
    const btns = E.LAYERS.map(l => "<button type='button' data-op='" + o.id + "' data-l='" + l + "'" + (done ? (l === o.layer ? " class='right'" : ch === l ? " class='wrong'" : "") : "") + ">" + esc(t("L_" + l)) + "</button>").join("");
    const fb = done ? "<div class='cfb'><span class='pill " + (ok ? "c-ok" : "c-missing") + "'>" + (ok ? "✓ " + esc(t("yes")) : "✗ " + esc(t("no"))) + "</span><span>" + esc(t("why_" + o.layer)) + "</span></div>" : "";
    return "<div class='crow'><div class='chead'>" + esc(t(o.id)) + "</div><div class='cbtns' role='group'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.OPERATIONS.filter(o => sorted[o.id] === o.layer).length;
  document.getElementById("opScore").textContent = Object.keys(sorted).length === E.OPERATIONS.length ? t("scoreS", {n, m: E.OPERATIONS.length}) : "";
}
const FIX = ["raw", "staging", "marts", "none"], KINDS = ["loud", "silent", "none"];
const FIXK = {raw:"f_raw", staging:"f_staging", marts:"f_marts", none:"f_none"};
function answered(c){ const a = ans[c.id]; return a && a.kind !== undefined && a.fix !== undefined; }
function graphHtml(c){
  const imp = c && answered(c) ? E.impact(S.design, c) : {wrong: [], edits: []};
  const node = (id, label) => {
    const w = imp.wrong.includes(id), f = imp.edits.includes(id);
    const sym = (w ? (c.kind === "silent" ? "⚠ " : "✗ ") : "") + (f ? "✎ " : "");
    return "<div class='gn" + (w ? (c.kind === "silent" ? " silent" : " bad") : "") + (f ? " fix" : "") + "'>" + esc(sym + (label || id)) + "</div>";
  };
  const reports = "<div class='gcol'>" + E.REPORTS.map(r => node(r.id)).join("") + "</div>";
  const raw = "<div class='gcol'><div class='gn base'>" + esc(t("gRaw")) + "</div></div>";
  const arrow = "<div class='ar'>→</div>";
  return S.design === "layered"
    ? "<div class='graph'>" + raw + arrow + "<div class='gcol'>" + node(E.STAGING_MODEL) + "</div>" + arrow + reports + "</div>"
    : "<div class='graph'>" + raw + arrow + reports + "</div><p class='tlnote'>" + esc(t("gClean")) + "</p>";
}
function renderS3(fl){
  document.getElementById("designOpts").innerHTML = radios("design", ["big", "layered"], v => t(DK[v]), v => t(DK[v] + "D"), S.design);
  const c = E.CHANGES.find(x => x.id === focus) || E.CHANGES[0];
  document.getElementById("graph").innerHTML = graphHtml(c);
  if(answered(c)){
    const imp = E.impact(S.design, c);
    document.getElementById("gnote").textContent = t("editsN", {n: imp.edits.length}) + " · " + t("wrongN", {n: imp.wrong.length}) + "  (" + t(c.id) + ")";
  } else document.getElementById("gnote").textContent = t("pickBoth");
  document.getElementById("changes").innerHTML = E.CHANGES.map(ch => {
    const a = ans[ch.id] || {}, done = answered(ch);
    const grp = (key, vals, keyOf, right) => vals.map(v => "<button type='button' data-c='" + ch.id + "' data-g='" + key + "' data-v='" + v + "'" +
      (done ? (v === right ? " class='right'" : a[key] === v ? " class='wrong'" : "") : (a[key] === v ? " class='pick'" : "")) + (done ? " disabled" : "") + ">" + esc(t(keyOf(v))) + "</button>").join("");
    const okK = done && a.kind === ch.kind, okF = done && a.fix === ch.fix;
    const fb = done ? "<div class='cfb'><span class='pill " + (okK && okF ? "c-ok" : "c-missing") + "'>" + (okK && okF ? "✓ " + esc(t("ok")) : "✗ " + esc(t("nok"))) + "</span><span>" + esc(t("ex" + ch.id.slice(1))) + "</span></div>" : "";
    return "<div class='crow" + (ch.id === focus ? " focus" : "") + "'><div class='chead'><button type='button' class='linkbtn' data-focus='" + ch.id + "'>" + esc(t(ch.id)) + "</button></div>" +
      "<div class='qgrp'>" + esc(t("kindL")) + "</div><div class='cbtns'>" + grp("kind", KINDS, k => "k_" + k, ch.kind) + "</div>" +
      "<div class='qgrp'>" + esc(t("fixL")) + "</div><div class='cbtns'>" + grp("fix", FIX, f => FIXK[f], ch.fix) + "</div>" + fb + "</div>";
  }).join("");
  const n = E.CHANGES.filter(ch => answered(ch) && ans[ch.id].kind === ch.kind && ans[ch.id].fix === ch.fix).length;
  document.getElementById("chScore").textContent = E.CHANGES.every(answered) ? t("scoreC", {n, m: E.CHANGES.length}) : "";
  if(fl) flash(document.getElementById("graphBox"));
}
function onRadio(e){
  const r = e.target.closest("input[type=radio]");
  if(!r) return;
  if(r.name === "layer" && S.layer !== r.value){ S.layer = r.value; renderS1(true); }
  else if(r.name === "design" && S.design !== r.value){ S.design = r.value; renderS3(true); }
}
["s1", "s3"].forEach(id => { const el = document.getElementById(id); el.addEventListener("change", onRadio); el.addEventListener("click", onRadio); });
document.getElementById("medal").addEventListener("change", e => { S.medal = e.target.checked; renderS1(true); });
document.getElementById("changes").addEventListener("click", e => {
  const f = e.target.closest("button[data-focus]");
  if(f){ focus = f.dataset.focus; renderS3(); return; }
  const b = e.target.closest("button[data-c]");
  if(!b || b.disabled) return;
  (ans[b.dataset.c] = ans[b.dataset.c] || {})[b.dataset.g] = b.dataset.v;
  focus = b.dataset.c;
  renderS3(answered(E.CHANGES.find(x => x.id === b.dataset.c)));
});
document.getElementById("resetCh").onclick = () => { ans = {}; focus = "c1"; renderS3(); };
document.getElementById("ops").addEventListener("click", e => {
  const b = e.target.closest("button[data-op]");
  if(!b || sorted[b.dataset.op] !== undefined) return;
  sorted[b.dataset.op] = b.dataset.l; renderOps();
});
document.getElementById("resetOps").onclick = () => { sorted = {}; renderOps(); };
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderOps(); renderS3(); quiz.render(); });
})();
