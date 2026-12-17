/* UI for the "workloads" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.WL_ENGINE;

const S = {layout:"row", sel:{kind:"row", index:6}, rowsExp:6, cols:12, op:"scan", write:"insert"};
let preds = {};          /* case index -> number */
let sorted = {};         /* request id -> "transactional" | "analytical" */

const CASES = [
  {k:"pc1", layout:"row",    q:"lookup"}, {k:"pc2", layout:"column", q:"lookup"},
  {k:"pc3", layout:"row",    q:"scan"},   {k:"pc4", layout:"column", q:"scan"}
];
const COUNT_OPTIONS = [1, 2, 3, 6, 12];
const LAYK = {row:"lRow", column:"lColumn"};
const OPK = {lookup:"opLookup", scan:"opScan"};
const WRK = {insert:"wInsert", update:"wUpdate"};

function radios(name, values, keyOf, cur){
  return values.map(v => "<label class='opt'><input type='radio' name='" + name + "' value='" + v + "'" + (cur === v ? " checked" : "") + "><span>" + esc(t(keyOf(v))) +
    (LAB.raw(keyOf(v) + "D") !== undefined ? "<small>" + esc(t(keyOf(v) + "D")) + "</small>" : "") + "</span></label>").join("");
}
function strip(total, on, added){
  let h = "";
  for(let i = 1; i <= total; i++) h += "<i class='" + (on.includes(i) ? "on" : "") + "'>" + i + "</i>";
  for(let i = 0; i < (added || 0); i++) h += "<i class='add on'>+</i>";
  return "<div class='strip'>" + h + "</div>";
}
const rowsN = () => Math.pow(10, S.rowsExp);

/* ---------- 1 · one table, two layouts ---------- */
function selCells(){
  return new Set(E.cellsOf(E.selectionQuery(S.sel)).map(c => c.r + "," + c.c));
}
function renderS1(fl){
  document.getElementById("layOpts").innerHTML = radios("layout", E.LAYOUTS, v => LAYK[v], S.layout);
  const sc = selCells();
  const colSel = S.sel.kind === "column" ? E.COLS.indexOf(S.sel.name) : -1;
  const rowSel = S.sel.kind === "row" ? S.sel.index : -1;
  document.getElementById("tbl").innerHTML = "<tr>" + E.COLS.map((c, i) => "<th class='" + (i === colSel ? "selc" : "") + "'><button type='button' data-col='" + c + "'>" + c + "</button></th>").join("") + "</tr>" +
    E.ROWS.map((r, ri) => "<tr class='" + (ri === rowSel ? "selr" : "") + "'>" + r.map((v, ci) => {
      const inner = ci === 0 ? "<button type='button' data-row='" + ri + "'>" + esc(v) + "</button>" : esc(v);
      return "<td class='" + (ci === colSel ? "selc" : "") + (ci > 3 || ci === 0 ? " num" : "") + "'>" + inner + "</td>";
    }).join("") + "</tr>").join("");
  document.getElementById("blks").innerHTML = E.blocks(S.layout).map(b => {
    const hit = b.cells.some(c => sc.has(c.r + "," + c.c));
    const rows = [...new Set(b.cells.map(c => c.r + 1))], cols = [...new Set(b.cells.map(c => c.c))];
    const desc = S.layout === "row" ? "sale_id " + rows.join(", ") : E.COLS[cols[0]];
    /* cell squares are listed in storage order inside the block */
    const sq = b.cells.map(c => "<i class='" + (sc.has(c.r + "," + c.c) ? "on" : "") + "'></i>").join("");
    return "<div class='blk" + (hit ? " hit" : "") + "'><div class='bh'><span>" + esc(t("blkName", {n: b.id})) + "</span>" +
      (hit ? "<span class='pill c-ok'>✓ " + esc(t("blkHit")) + "</span>" : "") + "</div><div class='bd'>" + esc(desc) + "</div><div class='cells'>" + sq + "</div></div>";
  }).join("");
  const q = E.selectionQuery(S.sel);
  const r = E.touched("row", q).length, c = E.touched("column", q).length;
  document.getElementById("s1note").innerHTML = "<p><b>" + esc(t("selected")) + ": " + esc(S.sel.kind === "row" ? t("selRowLbl", {n: S.sel.index + 1}) : t("selColLbl", {name: S.sel.name})) + ".</b> " + esc(t("sSum", {r, c})) + "</p><p>" + esc(t("n_" + S.sel.kind)) + "</p>";
  if(fl) ["tblBox", "blkBox"].forEach(flash);
}

/* ---------- 2 · predict, then run ---------- */
function renderPredict(){
  document.getElementById("cases").innerHTML = CASES.map((cs, i) => {
    const got = E.touched(cs.layout, E.QUERIES[cs.q]), done = preds[i] !== undefined, ok = done && preds[i] === got.length;
    const btns = COUNT_OPTIONS.map(n => "<button type='button' data-case='" + i + "' data-n='" + n + "'" + (done ? " disabled" : "") + (preds[i] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: got.length}))) + "</span>" +
      "<div class='sline'>" + strip(E.BLOCK_COUNT, got) + "<span>" + got.length + " / " + E.BLOCK_COUNT + "</span></div><p>" + esc(t("pe" + (i + 1))) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t(cs.k)) + "</p><div class='choices' role='group' aria-label='" + esc(t("predQ")) + "'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = CASES.filter((cs, i) => preds[i] === E.touched(cs.layout, E.QUERIES[cs.q]).length).length;
  document.getElementById("score").textContent = Object.keys(preds).length ? t("score", {n, m: CASES.length}) : "";
}

/* ---------- 3 · scale it ---------- */
const bar = (cls, label, v, max) => "<div class='barrow " + cls + "'><span>" + esc(label) + "</span><span><div class='bar' style='width:" + Math.max(0.5, v / max * 100) + "%'></div></span><span class='v'>" + LAB.fmtN(v) + "</span></div>";
function renderScale(fl){
  document.getElementById("rowsLbl").textContent = t("slRows", {n: LAB.fmtN(rowsN())});
  document.getElementById("colsLbl").textContent = t("slCols", {n: S.cols});
  document.getElementById("opOpts").innerHTML = radios("op", ["lookup", "scan"], v => OPK[v], S.op);
  const C = E.costs(rowsN(), S.cols), v = C[S.op], max = Math.max(v.row, v.column);
  const rc = v.row / v.column, cr = v.column / v.row;
  const verdict = rc > 1 ? t("cheaperC", {x: LAB.fmtN(Math.round(rc * 10) / 10)}) : cr > 1 ? t("cheaper", {x: LAB.fmtN(Math.round(cr * 10) / 10)}) : "=";
  document.getElementById("bars").innerHTML = bar("", t("lRow"), v.row, max) + bar("c", t("lColumn"), v.column, max) +
    "<div class='verdict-bar' style='--c:var(--accent)'>" + esc(verdict) + "</div>";
  document.getElementById("s3note").innerHTML = "<p>" + esc(t("rule3")) + "</p>";
  if(fl) flash(document.getElementById("bars"));
}

/* ---------- 4 · writing ---------- */
function renderWrite(fl){
  document.getElementById("wrOpts").innerHTML = radios("write", ["insert", "update"], v => WRK[v], S.write);
  document.getElementById("wrCards").innerHTML = E.LAYOUTS.map(l => {
    const w = E.writeTouched(l, S.write);
    return "<div class='card'><h3>" + esc(t(LAYK[l])) + "</h3>" + strip(E.BLOCK_COUNT, w.existing, w.added) +
      "<div class='sline'>" + esc(w.added ? t("addedL", {n: w.added}) : t("touchedL", {n: w.existing.length})) + "</div></div>";
  }).join("");
  const C = E.costs(rowsN(), S.cols)[S.write];
  document.getElementById("s4note").innerHTML = "<p>" + esc(t("n_" + S.write)) + "</p><p>" + esc(t("wScaled", {n: LAB.fmtN(rowsN()), w: S.cols, r: LAB.fmtN(C.row), c: LAB.fmtN(C.column)})) + "</p>";
  if(fl) flash(document.getElementById("wrCards"));
}

/* ---------- 5 · sort the requests ---------- */
function renderReqs(){
  document.getElementById("reqs").innerHTML = E.REQUESTS.map(r => {
    const ch = sorted[r.id], done = ch !== undefined, ok = ch === r.kind;
    const btn = k => "<button type='button' data-req='" + r.id + "' data-k='" + k + "'" + (done ? (k === r.kind ? " class='right'" : ch === k ? " class='wrong'" : "") : "") + ">" + esc(t(k === "transactional" ? "bTx" : "bAn")) + "</button>";
    const fb = done ? "<div class='cfb'><span class='pill " + (ok ? "c-ok" : "c-missing") + "'>" + (ok ? "✓ " + esc(t("yes")) : "✗ " + esc(t("no"))) + "</span>" +
      "<span class='pill'>" + esc(t(r.rows === "few" ? "rowsFew" : "rowsMany")) + "</span><span class='pill'>" + esc(t(r.cols === "all" ? "colsAll" : "colsFew")) + "</span>" +
      "<span class='pill'>" + esc(t(E.layoutFor(r) === "row" ? "suits" : "suitsC")) + "</span></div>" : "";
    return "<div class='crow'><div class='chead'>" + esc(t(r.id)) + "</div><div class='cbtns' role='group'>" + btn("transactional") + btn("analytical") + "</div>" + fb + "</div>";
  }).join("");
  const n = E.REQUESTS.filter(r => sorted[r.id] === r.kind).length;
  document.getElementById("reqScore").textContent = Object.keys(sorted).length === E.REQUESTS.length ? t("scoreS", {n, m: E.REQUESTS.length}) : "";
}

/* ---------- events ---------- */
function onRadio(e){
  const r = e.target.closest("input[type=radio]");
  if(!r) return;
  if(r.name === "layout" && S.layout !== r.value){ S.layout = r.value; renderS1(true); }
  else if(r.name === "op" && S.op !== r.value){ S.op = r.value; renderScale(true); }
  else if(r.name === "write" && S.write !== r.value){ S.write = r.value; renderWrite(true); }
}
["s1", "s3", "s4"].forEach(id => { const el = document.getElementById(id); el.addEventListener("change", onRadio); el.addEventListener("click", onRadio); });
document.getElementById("tbl").addEventListener("click", e => {
  const b = e.target.closest("button");
  if(!b) return;
  S.sel = b.dataset.col ? {kind: "column", name: b.dataset.col} : {kind: "row", index: +b.dataset.row};
  renderS1(true);
});
document.getElementById("cases").addEventListener("click", e => {
  const b = e.target.closest("button[data-case]");
  if(!b) return;
  preds[b.dataset.case] = +b.dataset.n;
  renderPredict();
});
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("rowsSl").addEventListener("input", e => { S.rowsExp = +e.target.value; renderScale(); renderWrite(); });
document.getElementById("colsSl").addEventListener("input", e => { S.cols = +e.target.value; renderScale(); renderWrite(); });
document.getElementById("reqs").addEventListener("click", e => {
  const b = e.target.closest("button[data-req]");
  if(!b || sorted[b.dataset.req] !== undefined) return;
  sorted[b.dataset.req] = b.dataset.k;
  renderReqs();
});
document.getElementById("resetReq").onclick = () => { sorted = {}; renderReqs(); };

const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));

LAB.start(() => { renderS1(); renderPredict(); renderScale(); renderWrite(); renderReqs(); quiz.render(); });
})();
