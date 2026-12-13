/* UI for the "history-scd" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.HS_ENGINE;

/* ---------- state ---------- */
const S = {store:"type2", join:"id"};
let preds = {};        /* prediction case index -> number */
let choices = {};      /* attribute id -> "overwrite" | "history" */

const K = {
  store: {type1:"stType1", type2:"stType2"},
  join:  {id:"jId", current:"jCur", range:"jRange", sk:"jSk"}
};
const OPTS = {store: E.STORES, join: E.JOINS};
const BOX = {store: "storeOpts", join: "joinOpts"};
const CASES = [
  {k:"pc1", store:"type1", view:"today", city:"Nitra"},
  {k:"pc2", store:"type2", view:"sale",  city:"Nitra"},
  {k:"pc3", store:"type2", view:"today", city:"Žilina"},
  {k:"pc4", store:"type2", view:"sale",  city:"Žilina"}
];
const COUNT_OPTIONS = [0, 25, 50, 52, 102];
const OUTCOME = {ok:{cls:"c-ok", sym:"✓"}, lost:{cls:"c-missing", sym:"✗"}, wasteful:{cls:"c-warn", sym:"⚠"}, noisy:{cls:"c-missing", sym:"✗"}};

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
const cell = (v, cls) => "<td class='" + (cls || "") + "'>" + (v === null ? "<span class='null'>null</span>" : esc(v)) + "</td>";

/* ---------- 1 · Anna moves ---------- */
const span = Date.parse(E.END) - Date.parse(E.START);
const pos = d => Math.max(0, Math.min(100, (Date.parse(d) - Date.parse(E.START)) / span * 100));

function renderTimeline(){
  const loc = LAB.lang === "sk" ? "sk-SK" : "en-US";
  const ticks = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(m => {
    const d = new Date(Date.UTC(2024, m, 1));
    return "<span class='tick' style='left:" + pos(d.toISOString().slice(0, 10)) + "%'>" + esc(d.toLocaleDateString(loc, {month: "short", timeZone: "UTC"})) + "</span>";
  }).join("");
  const mv = pos(E.MOVE);
  const bars = S.store === "type2"
    ? "<div class='bar old' style='left:0;width:" + mv + "%'>Nitra</div><div class='bar new' style='left:" + mv + "%;width:" + (100 - mv) + "%'>Žilina</div>"
    : "<div class='bar new' style='left:0;width:100%'>" + esc(t("tlOver")) + "</div>";
  const dots = E.SALES.filter(s => s.cust === "C1").map(s => "<div class='dot' style='left:" + pos(s.date) + "%'><b>" + s.amount + "</b></div>").join("");
  document.getElementById("timeline").innerHTML =
    "<div class='axis'>" + ticks + "</div>" +
    "<p class='tlcap'>" + esc(t("tlCity")) + "</p><div class='track'>" + bars + "<div class='mv' style='left:" + mv + "%'><span>" + esc(t("tlMove")) + "</span></div></div>" +
    "<p class='tlcap'>" + esc(t("tlSales")) + "</p><div class='track dots'>" + dots + "<div class='mv' style='left:" + mv + "%'></div></div>";
}
function reportCard(store, view){
  const R = E.cityReport(store, view), title = view === "sale" ? "repSale" : "repToday";
  let body;
  if(!R.answerable) body = "<p class='lost'><span class='pill c-missing'>✗</span> " + esc(t("repLost")) + "</p>";
  else body = "<table><tr><th>" + esc(t("colCity")) + "</th><th class='num'>" + esc(t("colRev")) + "</th></tr>" +
    E.CITIES.map(c => "<tr><td>" + c + "</td><td class='num'>" + R.byCity[c] + "</td></tr>").join("") + "</table>";
  return "<div class='card'><h3>" + esc(t(title)) + "</h3>" + body + "</div>";
}
function renderStore(fl){
  syncRadios("store");
  renderTimeline();
  const D = E.dimension(S.store);
  document.getElementById("dimTbl").innerHTML = "<tr>" + D.cols.map(c => "<th>" + c + "</th>").join("") + "</tr>" + D.rows.map(r => {
    const hl = r.cust === "C1" ? "hl" : "";
    return "<tr class='" + hl + "'>" + cell(r.sk, "num") + cell(r.cust) + cell(r.name) + cell(r.city) +
      (S.store === "type2" ? cell(r.from) + cell(r.to) + cell(r.current ? "true" : "false") : "") + "</tr>";
  }).join("");
  document.getElementById("reports").innerHTML = reportCard(S.store, "sale") + reportCard(S.store, "today");
  document.getElementById("s1note").innerHTML = "<p>" + esc(t("s1n_" + S.store)) + "</p>";
  if(fl) ["tlBox", "dimBox", "reports"].forEach(flash);
}

/* ---------- 2 · predictions ---------- */
function renderPredict(){
  const box = document.getElementById("cases");
  box.innerHTML = "";
  let right = 0, done = 0;
  CASES.forEach((c, i) => {
    const truth = E.cityReport(c.store, c.view).byCity[c.city], pick = preds[i];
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

/* ---------- 3 · break it: the history join ---------- */
function renderJoin(fl){
  syncRadios("join");
  const V = E.joinView(S.join);
  document.getElementById("joinTbl").innerHTML = "<p class='tl2'>" + esc(t("jRows", {n: V.joined.length, m: E.SALES.length})) + "</p><table><tr>" +
    ["jcSale", "jcDate", "jcCust", "jcCity", "jcAmount"].map(k => "<th>" + esc(t(k)) + "</th>").join("") + "<th></th></tr>" +
    V.joined.map(r => "<tr class='" + (r.twice ? "dupr" : "") + "'><td class='num'>" + r.sale + "</td><td>" + r.date + "</td><td>" + esc(r.cust) + "</td><td>" + esc(r.city) + "</td><td class='num'>" + r.amount + "</td><td>" +
      (r.twice ? "<span class='pill c-missing'>" + esc(t("jTag")) + "</span>" : "") + "</td></tr>").join("") + "</table>";
  document.getElementById("cmpTbl").innerHTML = "<table><tr><th>" + esc(t("cmpCity")) + "</th><th class='num'>" + esc(t("cmpThis")) + "</th><th class='num'>" + esc(t("cmpOk")) + "</th></tr>" +
    E.CITIES.map(c => {
      const bad = V.byCity[c] !== V.correct[c];
      return "<tr class='" + (bad ? "dupr" : "") + "'><td>" + c + "</td><td class='num'>" + V.byCity[c] + "</td><td class='num'>" + V.correct[c] + "</td></tr>";
    }).join("") + "<tr><td><b>Σ</b></td><td class='num " + (V.total !== V.truth ? "badn" : "") + "'><b>" + V.total + "</b></td><td class='num'><b>" + V.truth + "</b></td></tr></table>";
  const vc = V.ok ? "c-ok" : "c-missing";
  document.getElementById("joinVerdict").innerHTML = "<div class='verdict-bar " + vc + "' style='margin-top:12px'><span class='pill " + vc + "'>" + (V.ok ? "✓" : "✗") + "</span>" + esc(V.ok ? t("jOk") : t("jBad")) + "</div>";
  document.getElementById("joinNote").innerHTML = "<p>" + esc(t("jn_" + S.join, {n: V.joined.length, t: V.total, x: V.truth})) + "</p>";
  if(fl) ["joinBox", "cmpBox", "joinVerdict"].forEach(flash);
}

/* ---------- 4 · which attributes deserve history ---------- */
function renderAttrs(){
  document.getElementById("attrs").innerHTML = E.ATTRS.map(a => {
    const c = choices[a.id], o = c ? E.attrOutcome(a.id, c) : null;
    const btns = E.CHOICES.map(ch => "<button type='button' data-attr='" + a.id + "' data-c='" + ch + "' aria-pressed='" + (c === ch) + "'" +
      (c === ch ? " class='" + (OUTCOME[o].cls === "c-ok" ? "right" : OUTCOME[o].cls === "c-warn" ? "warn" : "wrong") + "'" : "") + ">" + esc(t(ch === "overwrite" ? "chOver" : "chHist")) + "</button>").join("");
    const fb = c ? "<p class='cfb'><span class='pill " + OUTCOME[o].cls + "'>" + OUTCOME[o].sym + " " + esc(t("o_" + o)) + "</span> " + esc(t("f_" + a.id + "_" + c)) + "</p>" : "";
    return "<div class='crow'><div class='chead'><span>" + esc(t("a_" + a.id)) + "</span></div><div class='cbtns'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const R = E.evaluate(choices);
  const st = {ok: ["c-ok", "✓", "qOk"], no: ["c-missing", "✗", "qNo"], pending: ["", "–", "qPending"]};
  document.getElementById("attrSum").innerHTML = "<h3>" + esc(t("sumT")) + "</h3><p class='annarows'>" + esc(t("annaRows", {n: R.annaRows})) + "</p><ul class='qlist'>" +
    E.QUESTIONS4.map(q => {
      const s = st[R.questions[q.id]];
      return "<li class='qrow'><span class='pill " + s[0] + "'>" + s[1] + " " + esc(t(s[2])) + "</span><span>" + esc(t("bq" + q.id.slice(1))) + "</span></li>";
    }).join("") + "</ul>";
}

/* ---------- events ---------- */
const REDRAW = {store: renderStore, join: renderJoin};
function onRadio(e){
  const r = e.target.closest("input[type=radio]");
  if(!r || !(r.name in S) || S[r.name] === r.value) return;
  S[r.name] = r.value;
  REDRAW[r.name](true);
}
/* "change" is the normal event; "click" is a safety net for environments that do not fire it */
["s1", "s3"].forEach(id => {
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
document.getElementById("attrs").addEventListener("click", e => {
  const b = e.target.closest("button[data-attr]");
  if(!b) return;
  choices[b.dataset.attr] = b.dataset.c;
  renderAttrs();
  const again = document.querySelector("button[data-attr='" + b.dataset.attr + "'][data-c='" + b.dataset.c + "']");
  if(again) again.focus();
});

document.getElementById("resetAttrs").onclick = () => { choices = {}; renderAttrs(); };

const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));

LAB.start(() => {
  Object.keys(OPTS).forEach(n => { document.getElementById(BOX[n]).innerHTML = radioGroup(n); });
  renderStore(); renderPredict(); renderJoin(); renderAttrs(); quiz.render();
});
})();
