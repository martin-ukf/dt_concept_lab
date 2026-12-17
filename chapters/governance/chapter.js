/* UI for the "governance" chapter. Logic lives in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, flash} = LAB;
const E = window.GV_ENGINE;
const $ = id => document.getElementById(id);
let preds = {}, picks = {}, deleted = [], rebuild = false, apred;
const metric = (v, l, bad) => "<div class='metric" + (bad ? " bad" : "") + "'><b>" + v + "</b><span>" + esc(l) + "</span></div>";

function renderS1(){
  $("cases").innerHTML = E.COLUMNS.map(c => {
    const done = preds[c.id] !== undefined, ok = preds[c.id] === c.level;
    const btns = E.LEVELS.map(k => "<button type='button' data-c='" + c.id + "' data-l='" + k + "'" + (done ? " disabled" : "") + (preds[c.id] === k ? " class='pick'" : "") + ">" + esc(t("lv_" + k)) + "</button>").join("");
    const fb = done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrong", {c: t("lv_" + c.level)}))) + "</span><p>" + esc(t("e_" + c.id)) + "</p></div>" : "";
    return "<div class='case'><p class='qline'><code>" + esc(t("c_" + c.id)) + "</code></p><div class='choices'>" + btns + "</div>" + fb + "</div>";
  }).join("");
  const n = E.COLUMNS.filter(c => preds[c.id] === c.level).length;
  $("score").textContent = Object.keys(preds).length === E.COLUMNS.length ? n + " / " + E.COLUMNS.length : "";
}
function renderS2(fl){
  const opts = ["none"].concat(E.TREAT);
  $("builder").innerHTML = E.COLUMNS.map(c => "<div class='brow2'><span>" + esc(t("c_" + c.id)) + " <span class='lvl " + c.level + "'>" + esc(t("lv_" + c.level)) + "</span></span><div class='seg'>" +
    opts.map(o => { const cur = picks[c.id] || "none"; return "<button type='button' data-col='" + c.id + "' data-tr='" + o + "' class='" + (cur === o ? "on" : "") + "' aria-pressed='" + (cur === o) + "'>" + esc(t("tr_" + o)) + "</button>"; }).join("") + "</div></div>").join("");
  const r = E.report(picks);
  $("repMet").innerHTML = "<div class='metric'><b><span class='lvl " + r.level + "'>" + esc(t("lv_" + r.level)) + "</span></b><span>" + esc(t("lvlL")) + "</span></div>";
  $("repWho").innerHTML = "<b>" + esc(t("whoL")) + ":</b> " + E.ROLES.map(x => "<span class='pill " + (r.allowed.includes(x.id) ? "c-ok" : "c-missing") + "' style='margin-right:6px'>" + (r.allowed.includes(x.id) ? "✓ " : "✗ ") + esc(t("r_" + x.id)) + "</span>").join("") +
    (r.hashedPersonal.length ? "<br><span class='pill c-warn'>⚠</span> " + esc(t("hashWarn")) : "");
  if(fl) flash($("repBox"));
}
function renderS3(fl){
  $("places").innerHTML = "<p class='tlnote' style='margin:0'>" + esc(t("delH")) + "</p>" + E.PLACES.map(p => "<label class='dline'><input type='checkbox' data-pl='" + p.id + "'" + (deleted.includes(p.id) ? " checked" : "") + "><span>" + esc(t("pl_" + p.id)) + "</span></label>").join("");
  $("reb").checked = rebuild;
  const rem = E.remaining(deleted, rebuild);
  $("rem").innerHTML = rem.length ? rem.map(id => "<li class='fa'>✗ " + esc(t("pl_" + id)) + "</li>").join("") : "<li>✓ " + esc(t("remNone")) + "</li>";
  const ans = E.remaining(["raw"], true).length, opts = [0, 1, 3, 5], done = apred !== undefined, ok = apred === ans;
  $("acase").innerHTML = "<div class='case'><div class='choices'>" + opts.map(n => "<button type='button' data-a='" + n + "'" + (done ? " disabled" : "") + (apred === n ? " class='pick'" : "") + ">" + n + "</button>").join("") + "</div>" +
    (done ? "<div class='fb'><span class='verdict " + (ok ? "good" : "bad") + "'>" + (ok ? "✓ " + esc(t("right")) : "✗ " + esc(t("wrongN", {c: ans}))) + "</span><p>" + esc(t("remE")) + "</p></div><p><button type='button' class='btn' id='resetA'>" + esc(t("retry")) + "</button></p>" : "") + "</div>";
  if(fl) flash($("erBox"));
}
$("cases").addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if(!b || b.disabled) return; preds[b.dataset.c] = b.dataset.l; renderS1(); });
$("resetPred").onclick = () => { preds = {}; renderS1(); };
$("builder").addEventListener("click", e => { const b = e.target.closest("button[data-col]"); if(!b) return; if(b.dataset.tr === "none") delete picks[b.dataset.col]; else picks[b.dataset.col] = b.dataset.tr; renderS2(true); });
$("places").addEventListener("change", e => { const c = e.target.closest("input[data-pl]"); if(!c) return; const id = c.dataset.pl; deleted = c.checked ? deleted.concat(id) : deleted.filter(x => x !== id); renderS3(true); });
$("reb").addEventListener("change", e => { rebuild = e.target.checked; renderS3(true); });
$("acase").addEventListener("click", e => { if(e.target.id === "resetA"){ apred = undefined; renderS3(); return; } const b = e.target.closest("button[data-a]"); if(!b || b.disabled) return; apred = +b.dataset.a; renderS3(); });
const quiz = LAB.makeQuiz($("quiz"), () => LAB.raw("qs"));
LAB.start(() => { renderS1(); renderS2(); renderS3(); quiz.render(); });
})();
