/* UI for the "batch-streaming" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.BS_ENGINE;
const S = {need:3600, sc:"slight", lat:0};
let preds = {};
const NEEDKEY = {86400:"need_86400", 3600:"need_3600", 900:"need_900", 60:"need_60", 1:"need_1"};
const DKEY = {86400:"d86400", 3600:"d3600", 60:"d60", 1:"d1"};
const NEEDS = [86400, 3600, 900, 60, 1];
const bars = (n, max, cls) => "<span class='bar " + (cls || "") + "' style='width:" + Math.max(2, Math.round(n / max * 100)) + "px'></span>";

function renderS1(fl){
  document.getElementById("needOpts").innerHTML = NEEDS.map(n => "<button type='button' data-n='" + n + "' class='" + (S.need === n ? "on" : "") + "' aria-pressed='" + (S.need === n) + "'>" + esc(t(NEEDKEY[n])) + "</button>").join("");
  const best = E.simplestFit(S.need);
  document.getElementById("ap").innerHTML = "<table class='ap'><tr><th></th><th>" + esc(t("delayL")) + "</th><th>" + esc(t("cxL")) + "</th><th></th></tr>" +
    E.APPROACHES.map(a => {
      const f = E.fits(a, S.need), cls = a.id === best ? "best" : f ? "ok" : "slow";
      return "<tr class='" + cls + "'><td>" + esc(t("a_" + a.id)) + "</td><td>" + esc(t(DKEY[a.latency])) + "</td><td>" + bars(a.complexity, 5, "cx") + " " + a.complexity + "/5</td><td>" +
        (a.id === best ? "✓ " + esc(t("simplest")) : f ? "✓ " + esc(t("fresh")) : "✗ " + esc(t("tooSlow"))) + "</td></tr>";
    }).join("") + "</table>";
  if(fl) flash(document.getElementById("apBox"));
}
function renderPredict(){
  document.getElementById("cases").innerHTML = E.CASES.map(c => {
    const best = E.simplestFit(c.need), done = preds[c.id] !== undefined, ok = preds[c.id] === best;
    const btns = E.APPROACHES.map(a => "<button type='button' data-c='" + c.id + "' data-a='" + a.id + "'" + (done ? " disabled" : "") + (preds[c.id] === a.id ? " class='pick'" : "") + ">" + esc(t("a_" + a.id)) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("a_" + best)}))) + "</span><p>" + esc(t("ce_" + c.id)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'>" + esc(t("c_" + c.id)) + "</p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.CASES.filter(c => preds[c.id] === E.simplestFit(c.need)).length;
  document.getElementById("score").textContent = Object.keys(preds).length === E.CASES.length ? n + " / " + E.CASES.length : "";
}
function winBars(label, counts, truth){
  return "<div class='win'><b>" + esc(label) + "</b><div class='bars'>" + E.WINDOWS.map((w, i) =>
    "<div class='brow'><span>" + esc(t("winH", {a: w[0], b: w[1]})) + "</span><span>" + bars(counts[i], 6) + "</span><span>" + counts[i] + (counts[i] !== truth[i] ? " ✗" : " ✓") + "</span></div>").join("") + "</div></div>";
}
function renderS3(fl){
  document.getElementById("scOpts").innerHTML = E.SCENARIOS.map(s => "<button type='button' data-s='" + s + "' class='" + (S.sc === s ? "on" : "") + "' aria-pressed='" + (S.sc === s) + "'>" + esc(t("sc_" + s)) + "</button>").join("");
  const arr = E.arrivals(S.sc);
  document.getElementById("ev").innerHTML = "<table class='ap late'><tr><th>" + esc(t("evH")) + "</th><th>" + esc(t("evT")) + "</th><th>" + esc(t("prT")) + "</th><th>" + esc(t("dlT")) + "</th></tr>" +
    E.EVENT_MIN.map((m, i) => "<tr><td>" + (i + 1) + "</td><td>" + m + "</td><td>" + arr[i] + "</td><td class='" + (arr[i] - m > 0 ? "dl" : "") + "'>" + (arr[i] - m > 0 ? "+" + (arr[i] - m) : "0") + "</td></tr>").join("") + "</table>";
  const truth = E.byEventTime(), proc = E.byProcessingTime(S.sc);
  document.getElementById("wins").innerHTML = winBars(t("byEvent"), truth, truth) + winBars(t("byProc"), proc, truth);
  const same = proc.every((x, i) => x === truth[i]);
  document.getElementById("s3note").innerHTML = "<p>" + esc(t(S.sc === "inorder" ? "n3a" : "n3b")) + "</p><p>" + esc(t("n3c")) + "</p>";
  if(fl) flash(document.getElementById("clBox"));
}
function renderS4(fl){
  document.getElementById("latLbl").textContent = t("latL", {n: S.lat});
  const res = E.windowResults(S.lat, "late");
  document.getElementById("lt").innerHTML = res.map(r => "<div class='win'><b>" + esc(t("winRes", {a: r.window[0], b: r.window[1]})) + "</b> · " +
    "<span class='pill " + (r.complete ? "c-ok" : "c-missing") + "'>" + (r.complete ? "✓ " + esc(t("completeL")) : "✗ " + esc(t("partialL"))) + "</span><br>" +
    "<span class='brow' style='display:inline-grid;grid-template-columns:auto auto'>" + "<span>" + bars(r.counted, 6) + "</span><span>" + esc(t("countedL")) + " " + r.counted + " " + esc(t("ofL")) + " " + r.truth + "</span></span><br>" +
    "<span style='font:500 12px var(--mono);color:var(--muted)'>" + esc(t("availL")) + " " + r.availableAt + (r.dropped.length ? " · " + esc(t("dropL")) + " " + r.dropped.map(d => esc(t("dropN", {d}))).join(", ") : "") + "</span></div>").join("");
  const need = E.neededLateness("late"), all = res.every(r => r.complete);
  document.getElementById("s4note").innerHTML = "<p>" + esc(t("n4a")) + "</p>" + (all ? "<p>" + esc(t("n4b", {m: Math.max(...res.map(r => r.availableAt))})) + "</p>" : "<p>" + esc(t("n4c")) + "</p>");
  if(fl) flash(document.getElementById("ltBox"));
}
document.getElementById("needOpts").addEventListener("click", e => { const b = e.target.closest("button[data-n]"); if(!b) return; S.need = +b.dataset.n; renderS1(true); });
document.getElementById("cases").addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if(!b || b.disabled) return; preds[b.dataset.c] = b.dataset.a; renderPredict(); });
document.getElementById("resetPred").onclick = () => { preds = {}; renderPredict(); };
document.getElementById("scOpts").addEventListener("click", e => { const b = e.target.closest("button[data-s]"); if(!b) return; S.sc = b.dataset.s; renderS3(true); });
document.getElementById("latSl").addEventListener("input", e => { S.lat = +e.target.value; renderS4(); });
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderPredict(); renderS3(); renderS4(); quiz.render(); });
})();
