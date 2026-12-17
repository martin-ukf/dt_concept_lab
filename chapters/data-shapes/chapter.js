/* UI for the "data-shapes" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.DS_ENGINE;
const S = {shape:"csv", extra:false, join:"inner", schema:"write"};
let pick = null;
const SHK = {csv:"shCsv", json:"shJson", jsonl:"shJsonl", wide:"shWide"};
const JK = {inner:"jInner", left:"jLeft"}, MK = {write:"mWrite", read:"mRead"};
const OPTS = [1, 3, 4, 6];
const GOAL = E.summary(E.flatten(E.ORDERS.slice(0, 3), "inner")).rows;

function radios(name, values, keyOf, cur){
  return values.map(v => "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(t(keyOf(v))) +
    "<small>" + esc(t(keyOf(v) + "D")) + "</small></span></label>").join("");
}
const val = v => v === null ? "<span class='null'>null</span>" : esc(v);

function renderS1(fl){
  document.getElementById("shapeOpts").innerHTML = radios("shape", E.SHAPES, v => SHK[v], S.shape);
  document.getElementById("extra").checked = S.extra;
  const s = E.shapes(E.ORDERS[0], S.extra);
  let out;
  if(S.shape === "csv") out = "<div class='fname'>" + esc(t("fOrders")) + "</div><pre>" + esc(s.csv.orders) + "</pre><div class='fname'>" + esc(t("fLines")) + "</div><pre>" + esc(s.csv.lines) + "</pre>";
  else if(S.shape === "json") out = "<pre>" + esc(s.json) + "</pre>";
  else if(S.shape === "jsonl") out = "<pre>" + esc(s.jsonl) + "</pre>";
  else out = "<div class='fname'>" + esc(t("fWide")) + "</div><div class='tscroll'><table><tr>" + s.wide.cols.map(c => "<th>" + c + "</th>").join("") + "</tr><tr>" + s.wide.row.map(v => "<td>" + val(v) + "</td>").join("") + "</tr></table></div>";
  let note = "";
  if(S.shape === "wide"){
    note = s.wide.lost.length
      ? "<span class='pill c-missing'>✗</span> " + esc(t("fitsLost", {s: E.SLOTS, p: s.wide.lost.map(l => l.product).join(", ")}))
      : "<span class='pill c-ok'>✓</span> " + esc(t("fits", {n: s.lineCount}));
  } else note = "<span class='pill c-ok'>✓</span> " + esc(t("fits", {n: s.lineCount}));
  document.getElementById("shapeOut").innerHTML = out + "<div class='shapenote'>" + note + "</div>";
  document.getElementById("s1note").innerHTML = "<p>" + esc(t("n_" + S.shape)) + "</p>";
  if(fl) flash(document.getElementById("shapeBox"));
}

function renderS2(){
  document.getElementById("nest").innerHTML = E.ORDERS.slice(0, 3).map(o => "<div class='nestord'>" + o.id + " · " + o.customer + "<small>" + esc(t("lineW", {n: o.lines.length})) + ": " + o.lines.map(l => l.product + " ×" + l.qty).join(", ") + "</small></div>").join("");
  document.getElementById("choices").innerHTML = OPTS.map(n => "<button type='button' data-n='" + n + "'" + (pick !== null ? " disabled" : "") + (pick === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
  const flatBox = document.getElementById("flat"), fb = document.getElementById("pfb");
  if(pick === null){ flatBox.innerHTML = "<p class='tlnote'>?</p>"; fb.innerHTML = ""; return; }
  const rows = E.flatten(E.ORDERS.slice(0, 3), "inner"), ok = pick === GOAL;
  flatBox.innerHTML = "<div class='tscroll'><table><tr><th>order_id</th><th>product</th><th>qty</th><th>line_total</th></tr>" + rows.map(r => "<tr><td>" + r.order_id + "</td><td>" + esc(r.product) + "</td><td>" + r.qty + "</td><td>" + r.line_total + "</td></tr>").join("") + "</table></div><p class='tlnote'>" + esc(t("grain")) + "</p>";
  fb.innerHTML = "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: GOAL}))) + "</span><p>" + esc(t("pex")) + "</p></div>";
}

function renderS3(fl){
  document.getElementById("joinOpts").innerHTML = radios("join", ["inner", "left"], v => JK[v], S.join);
  const rows = E.flatten(E.ORDERS, S.join), m = E.summary(rows), lost = m.orders < E.ORDERS.length;
  document.getElementById("metrics").innerHTML = [["mRows", m.rows, false], ["mOrders", m.orders + " / " + E.ORDERS.length, lost], ["mRev", m.revenue, false]].map(x => "<div class='metric" + (x[2] ? " warn" : "") + "'><b>" + x[1] + "</b><span>" + esc(t(x[0])) + (x[2] ? " ✗" : "") + "</span></div>").join("");
  document.getElementById("flat2").innerHTML = "<tr><th>order_id</th><th>customer</th><th>product</th><th>qty</th><th>line_total</th></tr>" + rows.map(r => "<tr class='" + (r.product === null ? "nolines" : "") + "'><td>" + r.order_id + "</td><td>" + r.customer + "</td><td>" + val(r.product) + "</td><td>" + val(r.qty) + "</td><td>" + val(r.line_total) + "</td></tr>").join("");
  document.getElementById("s3note").innerHTML = "<p>" + esc(t(lost ? "lostO" : "keptO")) + "</p><p>" + esc(t("n3")) + "</p>";
  if(fl) flash(document.getElementById("joinBox"));
}

function renderS4(fl){
  document.getElementById("schemaOpts").innerHTML = radios("schema", ["write", "read"], v => MK[v], S.schema);
  document.getElementById("recs").textContent = E.RECORDS.map(r => JSON.stringify(r)).join("\n");
  const r = E.simulate(S.schema);
  let load = "<p class='line'><span class='pill c-ok'>✓</span> " + esc(t("loadedN", {n: r.loaded})) + "</p>";
  r.rejected.forEach(x => load += "<p class='line'><span class='pill c-missing'>✗</span> " + esc(t("rejectedN", {id: x.id})) + "</p>");
  if(r.dropped.length) load += "<p class='line'><span class='pill c-warn'>⚠</span> " + esc(t("droppedN", {f: r.dropped.join(", ")})) + "</p>";
  document.getElementById("loadOut").innerHTML = load;
  document.getElementById("qOut").innerHTML = r.query.ok
    ? "<p class='line'><span class='pill c-ok'>✓</span> " + esc(t("qOk", {v: r.query.value})) + "</p>"
    : "<p class='line'><span class='pill c-missing'>✗</span> " + esc(t("qFail", {id: r.query.error})) + "</p>";
  document.getElementById("s4note").innerHTML = "<p>" + esc(t(S.schema === "write" ? "w1" : "w2")) + "</p><p>" + esc(t("w3")) + "</p>";
  if(fl) flash(document.getElementById("schemaBox"));
}

function onRadio(e){
  const r = e.target.closest("input[type=radio]");
  if(!r) return;
  if(r.name === "shape" && S.shape !== r.value){ S.shape = r.value; renderS1(true); }
  else if(r.name === "join" && S.join !== r.value){ S.join = r.value; renderS3(true); }
  else if(r.name === "schema" && S.schema !== r.value){ S.schema = r.value; renderS4(true); }
}
["s1", "s3", "s4"].forEach(id => { const el = document.getElementById(id); el.addEventListener("change", onRadio); el.addEventListener("click", onRadio); });
document.getElementById("extra").addEventListener("change", e => { S.extra = e.target.checked; renderS1(true); });
document.getElementById("choices").addEventListener("click", e => { const b = e.target.closest("button[data-n]"); if(!b) return; pick = +b.dataset.n; renderS2(); });
document.getElementById("resetPred").onclick = () => { pick = null; renderS2(); };
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderS2(); renderS3(); renderS4(); quiz.render(); });
})();
