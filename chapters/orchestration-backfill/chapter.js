/* UI for the "orchestration-backfill" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.OB_ENGINE;
const S = {job:"load", day:3, dop:false, from:2, to:5, dop2:false, idem:true};
let preds = {}, lpreds = {};
const SYM = {success:"✓", failed:"✗", skipped:"–"};
const JK = {load:"jobLoad", transform:"jobTransform", report:"jobReport"};
const PQ = [{k:"pq1", dop:false, ex:"pe1", opts:[1, 3, 5, 11]}, {k:"pq2", dop:true, ex:"pe2", opts:[1, 3, 5, 11]}];
const FAIL3 = {job:"load", day:3};

function calTable(st, rr){
  rr = rr || new Set();
  return "<table class='cal'><tr><th></th>" + E.DAYS.map(d => "<th>" + esc(t("dayH", {n: d})) + "</th>").join("") + "</tr>" +
    E.JOBS.map(j => "<tr><td>" + esc(t(JK[j])) + "</td>" + E.DAYS.map(d => {
      const k = E.key(j, d), s = st[k];
      return "<td><span class='cell " + s + (rr.has(k) ? " rr" : "") + "' title='" + esc(t(s === "success" ? "okL" : s === "failed" ? "failedL" : "skippedL")) + "'>" + SYM[s] + "</span></td>";
    }).join("") + "</tr>").join("") + "</table>";
}
const metric = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";

/* ---------- 1 ---------- */
function renderS1(fl){
  document.getElementById("failOpts").innerHTML = ["none", "load", "transform", "report"].map(j => "<button type='button' data-job='" + j + "' class='" + (S.job === j ? "on" : "") + "' aria-pressed='" + (S.job === j) + "'>" + esc(t("f_" + j)) + "</button>").join("");
  document.getElementById("dayLbl").textContent = t("dayN", {n: S.day});
  document.getElementById("daySl").disabled = S.job === "none";
  document.getElementById("dop").checked = S.dop;
  const st = E.schedule(S.job === "none" ? null : {job: S.job, day: S.day}, S.dop);
  document.getElementById("cal").innerHTML = calTable(st);
  const f = E.count(st, "failed"), sk = E.count(st, "skipped");
  document.getElementById("calChips").innerHTML = metric(E.count(st, "success"), t("cOk")) + metric(f, t("cFailed"), f > 0) + metric(sk, t("cSkipped"), sk > 0);
  document.getElementById("s1note").innerHTML = "<p>" + esc(t(S.job === "none" ? "n1c" : (S.dop ? "n1b" : "n1a"))) + "</p>";
  if(fl) flash(document.getElementById("calBox"));
}
/* ---------- 2 ---------- */
function renderPredict(){
  document.getElementById("cases").innerHTML = PQ.map((q, i) => {
    const r = E.retry(FAIL3, q.dop), done = preds[i] !== undefined, ok = preds[i] === r.runs;
    const btns = q.opts.map(n => "<button type='button' data-p='" + i + "' data-n='" + n + "'" + (done ? " disabled" : "") + (preds[i] === n ? " class='pick'" : "") + ">" + n + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: r.runs}))) + "</span><p>" + esc(t(q.ex)) + "</p><div class='tscroll'>" + calTable(r.after, new Set(r.reran)) + "</div><p>" + esc(t("rerunL")) + ": " + r.runs + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t(q.k)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = PQ.filter((q, i) => preds[i] === E.retry(FAIL3, q.dop).runs).length;
  document.getElementById("score").textContent = Object.keys(preds).length === PQ.length ? n + " / " + PQ.length : "";
}
/* ---------- 3 ---------- */
function renderS3(fl){
  document.getElementById("fromLbl").textContent = t("fromL", {n: S.from});
  document.getElementById("toLbl").textContent = t("toL", {n: S.to});
  document.getElementById("dop2").checked = S.dop2; document.getElementById("idem").checked = S.idem;
  const r = E.backfill(S.from, S.to, S.dop2, S.idem);
  document.getElementById("bf").innerHTML = "<table class='cal'><tr><th></th>" + E.DAYS.map(d => "<th>" + esc(t("dayH", {n: d})) + "</th>").join("") + "</tr><tr><td></td>" +
    r.days.map(d => "<td><span class='dst " + d.state + (d.reran ? " rr" : "") + "'>" + esc((d.state === "fixed" || d.state === "ok" || d.state === "wasted" ? "" : "✗ ") + t("st_" + d.state)) + "</span></td>").join("") + "</tr></table>";
  const fixed = r.days.filter(d => d.state === "fixed").length;
  document.getElementById("bfChips").innerHTML = metric(r.runs, t("runsL")) + metric(fixed, t("fixedL")) + metric(r.stale.length, t("staleL"), r.stale.length > 0) + metric(r.doubled.length, t("dupL"), r.doubled.length > 0);
  let notes = "";
  if(r.fixedAll) notes += "<p><span class='pill c-ok'>✓</span> " + esc(t("resOk")) + "</p>";
  if(r.stale.length) notes += "<p><span class='pill c-missing'>✗</span> " + esc(t("resStale", {d: r.stale.join(", ")})) + "</p>";
  if(r.doubled.length) notes += "<p><span class='pill c-missing'>✗</span> " + esc(t("resDoubled", {d: r.doubled.join(", ")})) + "</p>";
  if(r.days.some(d => d.state === "wasted")) notes += "<p><span class='pill c-warn'>⚠</span> " + esc(t("resWasted")) + "</p>";
  document.getElementById("s3note").innerHTML = notes + "<p>" + esc(t("n3")) + "</p>";
  if(fl) flash(document.getElementById("bfBox"));
}
/* ---------- 4 ---------- */
function renderLogic(){
  const dayOpts = {l1:[3, 4, 5, 6], l2:[3, 4, 6, 7], l3:[2, 3, 8, 9]};
  document.getElementById("logic").innerHTML = E.LOGICAL.map(q => {
    const done = lpreds[q.id] !== undefined, ok = lpreds[q.id] === q.answer;
    const btns = dayOpts[q.id].map(n => "<button type='button' data-l='" + q.id + "' data-n='" + n + "'" + (done ? " disabled" : "") + (lpreds[q.id] === n ? " class='pick'" : "") + ">" + esc(t("dayOpt", {n})) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("dayOpt", {n: q.answer})}))) + "</span><p>" + esc(t("le" + q.id.slice(1))) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t(q.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.LOGICAL.filter(q => lpreds[q.id] === q.answer).length;
  document.getElementById("lscore").textContent = Object.keys(lpreds).length === E.LOGICAL.length ? n + " / " + E.LOGICAL.length : "";
}
document.getElementById("failOpts").addEventListener("click", e => { const b = e.target.closest("button[data-job]"); if(!b) return; S.job = b.dataset.job; renderS1(true); });
document.getElementById("daySl").addEventListener("input", e => { S.day = +e.target.value; renderS1(); });
document.getElementById("dop").addEventListener("change", e => { S.dop = e.target.checked; renderS1(true); });
document.getElementById("cases").addEventListener("click", e => { const b = e.target.closest("button[data-p]"); if(!b || b.disabled) return; preds[b.dataset.p] = +b.dataset.n; renderPredict(); });
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("fromSl").addEventListener("input", e => { S.from = +e.target.value; renderS3(); });
document.getElementById("toSl").addEventListener("input", e => { S.to = +e.target.value; renderS3(); });
document.getElementById("dop2").addEventListener("change", e => { S.dop2 = e.target.checked; renderS3(true); });
document.getElementById("idem").addEventListener("change", e => { S.idem = e.target.checked; renderS3(true); });
document.getElementById("logic").addEventListener("click", e => { const b = e.target.closest("button[data-l]"); if(!b || b.disabled) return; lpreds[b.dataset.l] = +b.dataset.n; renderLogic(); });
document.getElementById("resetL").onclick = () => { lpreds = {}; renderLogic(); };
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderS3(); renderLogic(); quiz.render(); });
})();
