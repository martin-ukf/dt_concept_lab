/* UI for the "grain-and-star" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.GS_ENGINE;

/* ---------- state ---------- */
const S = {grain:"line", fee:"naive", key:"natural"};
let preds = {};          /* row-count predictions: case index -> number */
let picks = {};          /* column id -> bucket */
let dtype = null;        /* selected dimension type */
let reused = false;      /* the source reuses code P3 */

const K = {
  grain: {order:"gOrder", line:"gLine", productDay:"gProductDay"},
  fee:   {naive:"fNaive", distinct:"fDistinct", separate:"fSep", allocate:"fAlloc"},
  key:   {natural:"kNatural", surrogate:"kSurrogate"}
};
const OPTS = {grain: E.GRAINS, fee: E.FEE_METHODS, key: E.KEY_MODES};
const BUCKET_KEY = {add:"bkAdd", nonadd:"bkNonadd", ctx:"bkCtx", id:"bkId"};
const CASES = [{kind:"order", k:"pc1"}, {kind:"line", k:"pc2"}, {kind:"productDay", k:"pc3"}, {kind:"customer", k:"pc4"}];
const COUNT_OPTIONS = [3, 4, 7, 8, 9];
const num = v => typeof v === "number";

/* ---------- shared pieces ---------- */
function radioGroup(name){
  return OPTS[name].map(v => {
    const key = K[name][v], desc = LAB.raw(key + "D");
    return "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (S[name] === v ? " checked" : "") + "><span>" + esc(t(key)) +
      (desc !== undefined ? "<small>" + esc(t(key + "D")) + "</small>" : "") + "</span></label>";
  }).join("");
}
function syncRadios(name){
  const el = document.querySelector("input[name=" + name + "][value=" + S[name] + "]");
  if(el) el.checked = true;
}
function simpleTable(cols, rows, keyCols, numeric){
  const ki = (keyCols || []).map(k => cols.indexOf(k));
  return "<tr>" + cols.map((c, i) => "<th class='" + (ki.includes(i) ? "keycol " : "") + (numeric[i] ? "num" : "") + "'>" + esc(c) + "</th>").join("") + "</tr>" +
    rows.map(r => "<tr>" + r.map((v, i) => "<td class='" + (ki.includes(i) ? "keycol " : "") + (numeric[i] ? "num" : "") + "'>" + esc(v) + "</td>").join("") + "</tr>").join("");
}

/* ---------- 1 · pick the grain ---------- */
function renderGrain(fl){
  syncRadios("grain");
  const T = E.buildGrain(S.grain);
  document.getElementById("stmt").innerHTML = esc(t("stmt", {n: T.rows.length, what: t("gWhat_" + S.grain), key: T.key.join(" + ")}));
  document.getElementById("grainTbl").innerHTML = simpleTable(T.cols, T.rows, T.key, T.rows[0].map(num));
  document.getElementById("qlist").innerHTML = E.QUESTIONS.map(q => {
    const a = E.answerable(q.id, S.grain);
    const cls = {yes: "c-ok", agg: "c-warn", no: "c-missing"}[a.state];
    const sym = {yes: "✓", agg: "⚠", no: "✗"}[a.state];
    const lab = {yes: "qYes", agg: "qAgg", no: "qNo"}[a.state];
    return "<li class='qrow'><span class='pill " + cls + "'>" + sym + " " + esc(t(lab)) + "</span><span>" + esc(t(q.id)) +
      (a.fan ? "<small>" + esc(t("qFan")) + "</small>" : "") + "</span></li>";
  }).join("");
  if(fl) ["tblBox", "qBox"].forEach(flash);
}

/* ---------- 2 · predict the row count ---------- */
function renderPredict(){
  const box = document.getElementById("cases");
  box.innerHTML = "";
  let right = 0, done = 0;
  CASES.forEach((c, i) => {
    const truth = E.countRows(c.kind), pick = preds[i];
    if(pick !== undefined){ done++; if(pick === truth) right++; }
    const opts = COUNT_OPTIONS.map(n => "<button type='button' data-case='" + i + "' data-n='" + n + "'" + (pick !== undefined ? " disabled" : "") + (pick === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    let fb = "";
    if(pick !== undefined){
      const good = pick === truth;
      fb = "<div class='fb'><span class='verdict " + (good ? "good" : "bad") + "'>" + esc(good ? t("right") : t("wrong", {c: truth})) + "</span><p>" + esc(t("pe" + (i + 1))) + "</p></div>";
    }
    const d = document.createElement("div");
    d.className = "case";
    d.innerHTML = "<p class='qline'>" + esc(t(c.k)) + "</p><div class='choices' role='group' aria-label='" + esc(t("predQ")) + "'>" + opts + "</div>" + fb;
    box.appendChild(d);
  });
  document.getElementById("score").textContent = t("score", {n: right, m: done});
}

/* ---------- 3 · break it: fan-out ---------- */
function renderFee(fl){
  syncRadios("fee");
  const V = E.feeView(S.fee);
  document.getElementById("feeLeftT").textContent = "orders · " + t("gOrder");
  document.getElementById("feeLeft").innerHTML = "<table>" + simpleTable(["order_id", "customer", "shipping_fee"], E.ORDERS.map(o => [o.id, o.cust, o.fee]), [], [true, false, true]) + "</table>" +
    "<p class='tl2'>SUM = " + E.TRUE_FEE + "</p>";
  const body = V.rows.map(r => "<tr class='" + (r.repeat ? "dupr" : "") + "'><td class='num'>" + r.order + "</td><td>" + esc(r.product ? E.PRODUCTS[r.product].name : "–") + "</td><td class='num'>" + r.fee + "</td><td>" +
    (r.repeat ? "<span class='pill c-missing'>" + esc(t("fTag")) + "</span>" : "") + "</td></tr>").join("");
  document.getElementById("feeRight").innerHTML = "<table><tr><th class='num'>" + esc(t("fOrder")) + "</th><th>" + esc(t("fProduct")) + "</th><th class='num'>" + esc(t("fFee")) + "</th><th></th></tr>" + body + "</table>" +
    "<p class='tl2" + (V.ok ? "" : " bad") + "'>" + esc(t("fTot", {t: V.total, x: V.truth})) + "</p>";
  const vc = V.ok ? "c-ok" : "c-missing";
  document.getElementById("feeVerdict").innerHTML = "<div class='verdict-bar " + vc + "' style='margin-top:12px'><span class='pill " + vc + "'>" + (V.ok ? "✓" : "✗") + "</span>" + esc(V.ok ? t("fOk") : t("fBad")) + "</div>";
  document.getElementById("feeNote").innerHTML = "<p>" + esc(t("fn_" + S.fee, {t: V.total, x: V.truth})) + "</p><p>" + esc(t("revNote", {r: V.revenue})) + "</p>";
  if(fl) ["feeBox", "feeVerdict"].forEach(flash);
}

/* ---------- 4 · facts and dimensions ---------- */
function renderClassify(){
  const box = document.getElementById("classify");
  box.innerHTML = E.COLUMNS.map(c => {
    const p = picks[c.id];
    const btns = E.BUCKETS.map(b => "<button type='button' data-col='" + c.id + "' data-b='" + b + "' aria-pressed='" + (p === b) + "'" +
      (p === b ? " class='" + (b === c.bucket ? "right" : "wrong") + "'" : "") + ">" + esc(t(BUCKET_KEY[b])) + "</button>").join("");
    let fb = "";
    if(p){
      const good = p === c.bucket;
      fb = "<p class='cfb " + (good ? "good" : "bad") + "'><b>" + (good ? "✓ " : "✗ " + esc(t(BUCKET_KEY[c.bucket])) + ". ") + "</b>" + esc(t("c_" + c.id)) + "</p>";
    }
    return "<div class='crow'><div class='chead'><code>" + c.id + "</code><span class='sample'>" + esc(c.sample) + "</span></div><div class='cbtns'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  renderStar();
}
function renderStar(){
  const S2 = E.starFrom(picks);
  const chips = ids => ids.length ? ids.map(id => "<span class='chip2" + (S2.wrong.includes(id) ? " bad" : "") + (dtype === "degenerate" && id === "order_id" ? " hl" : "") + "'>" + (S2.wrong.includes(id) ? "✗ " : "") + esc(id) + "</span>").join("") : "<span class='none'>–</span>";
  const dim = (id, titleKey, extra) => {
    const hl = (dtype === "regular" && id !== "date") || (dtype === "date" && id === "date");
    return "<div class='sd" + (hl ? " hl" : "") + "'><h4>" + esc(t(titleKey)) + "</h4><div class='chips'>" + chips(S2.dims[id]) + "</div><p class='sk'>" + (extra || esc(t("keyLabel")) + " <code>" + id + "_key</code>") + "</p></div>";
  };
  let h = "<div class='star'><div class='sdims'>" + dim("customer", "dimCustomer") + dim("product", "dimProduct") +
    dim("date", "dimDate", esc(t("dateTwice"))) + "</div>";
  if(S2.dims.none.length) h += "<div class='sd bad-card'><h4>" + esc(t("dimNone")) + "</h4><div class='chips'>" + chips(S2.dims.none) + "</div></div>";
  h += "<div class='sfact'><h4>" + esc(t("factT")) + "</h4>" +
    "<div class='frow'><span class='fl'>" + esc(t("fKeys")) + "</span><div class='chips'>" + E.KEYS.map(k => "<span class='chip2 key'>" + k + "</span>").join("") + "</div></div>" +
    "<div class='frow" + (dtype === "degenerate" ? " hl" : "") + "'><span class='fl'>" + esc(t("fId")) + "</span><div class='chips'>" + chips(S2.fact.id) + "</div></div>" +
    "<div class='frow'><span class='fl'>" + esc(t("fAdd")) + "</span><div class='chips'>" + chips(S2.fact.add) + "</div></div>" +
    "<div class='frow'><span class='fl'>" + esc(t("fNon")) + "</span><div class='chips'>" + chips(S2.fact.nonadd) + "</div></div></div></div>";
  if(!S2.done) h += "<p class='tlnote'>" + esc(t("nothing")) + "</p>";
  document.getElementById("star").innerHTML = h;
  document.getElementById("scoreC").textContent = t("scoreC", {n: S2.right, m: S2.total});
}
function renderDt(){
  const types = [["regular", "dtRegular", "dtRegularX"], ["date", "dtDate", "dtDateX"], ["degenerate", "dtDeg", "dtDegX"]];
  document.getElementById("dtBtns").innerHTML = types.map(x => "<button type='button' class='btn' data-dt='" + x[0] + "' aria-pressed='" + (dtype === x[0]) + "'>" + esc(t(x[1])) + "</button>").join("");
  const cur = types.find(x => x[0] === dtype);
  document.getElementById("dtText").innerHTML = cur ? "<p>" + esc(t(cur[2])) + "</p>" : "";
  renderStar();
}

/* ---------- 5 · keys that survive ---------- */
function renderKeys(fl){
  syncRadios("key");
  const btn = document.getElementById("reuseBtn");
  btn.textContent = t("kReuse"); btn.setAttribute("aria-pressed", reused);
  const D = E.keysDemo(S.key, reused);
  const natural = S.key === "natural";
  const dimCols = natural ? ["kCol_key", "kCol_name"] : ["kCol_key", "kCol_code", "kCol_name"];
  const dimRows = D.dim.map(d => natural ? [d.key, d.name] : [d.key, d.code, d.name]);
  const head = ks => "<tr>" + ks.map(k => "<th>" + esc(t(k)) + "</th>").join("") + "</tr>";
  const rows = rs => rs.map(r => "<tr>" + r.map(v => "<td>" + esc(v) + "</td>").join("") + "</tr>").join("");
  document.getElementById("keyBoxes").innerHTML =
    "<div class='card'><h3>" + esc(t("kDimT")) + "</h3><div class='tscroll'><table>" + head(dimCols) + rows(dimRows) + "</table></div></div>" +
    "<div class='card'><h3>" + esc(t("kFactT")) + "</h3><div class='tscroll'><table>" + head(["kCol_date", "kCol_key", "kCol_rev"]) + rows(D.facts.map(f => [f.date, f.key, f.revenue])) + "</table></div></div>" +
    "<div class='card' id='repBox'><h3>" + esc(t("kRepT")) + "</h3><div class='tscroll'><table>" + head(["kCol_name", "kCol_shown", "kCol_truth"]) +
    D.report.map(r => "<tr class='" + (r.shown !== r.truth ? "dupr" : "") + "'><td>" + esc(r.name) + "</td><td class='num'>" + r.shown + "</td><td class='num'>" + r.truth + "</td></tr>").join("") + "</table></div></div>";
  const vc = D.ok ? "c-ok" : "c-missing";
  document.getElementById("keyVerdict").innerHTML = "<div class='verdict-bar " + vc + "' style='margin-top:12px'><span class='pill " + vc + "'>" + (D.ok ? "✓" : "✗") + "</span>" + esc(D.ok ? t("kOk") : t("kBad")) + "</div>";
  document.getElementById("keyNote").innerHTML = "<p>" + esc(reused ? t("kn_" + S.key) : t("kn0")) + "</p>";
  if(fl) ["repBox", "keyVerdict"].forEach(flash);
}

/* ---------- events ---------- */
const REDRAW = {grain: renderGrain, fee: renderFee, key: renderKeys};
function onRadio(e){
  const r = e.target.closest("input[type=radio]");
  if(!r || !(r.name in S) || S[r.name] === r.value) return;
  S[r.name] = r.value;
  REDRAW[r.name](true);
}
/* "change" is the normal event; "click" is a safety net for environments that do not fire it */
["s1", "s3", "s5"].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener("change", onRadio);
  el.addEventListener("click", onRadio);
});
document.getElementById("cases").addEventListener("click", e => {
  const b = e.target.closest("button[data-case]");
  if(!b) return;
  preds[b.dataset.case] = +b.dataset.n;
  renderPredict();
});
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("classify").addEventListener("click", e => {
  const b = e.target.closest("button[data-col]");
  if(!b) return;
  picks[b.dataset.col] = b.dataset.b;
  renderClassify();
  const again = document.querySelector("button[data-col='" + b.dataset.col + "'][data-b='" + b.dataset.b + "']");
  if(again) again.focus();
});
document.getElementById("dtBtns").addEventListener("click", e => {
  const b = e.target.closest("button[data-dt]");
  if(!b) return;
  dtype = dtype === b.dataset.dt ? null : b.dataset.dt;
  renderDt();
  const again = document.querySelector("button[data-dt='" + b.dataset.dt + "']");
  if(again) again.focus();
});
document.getElementById("reuseBtn").onclick = () => { reused = !reused; renderKeys(true); };

const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));

LAB.start(() => {
  Object.keys(OPTS).forEach(n => {
    const box = document.getElementById({grain: "grainOpts", fee: "feeOpts", key: "keyOpts"}[n]);
    box.innerHTML = radioGroup(n);
  });
  renderGrain(); renderPredict(); renderFee(); renderClassify(); renderDt(); renderKeys(); quiz.render();
});
})();
