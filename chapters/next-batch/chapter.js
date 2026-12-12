/* UI for the "next-batch" chapter. Data and logic live in engine.js; text lives in strings.*.js. */
(function(){
const {t, esc, fmtN, money, flash} = LAB;
const {WM, WH, BATCH, FIELDS, TRUTH, CLS, classify, run, B3} = window.NB_ENGINE;
const SYM = {new:"+", changed:"~", duplicate:"=", late:"‹"};

/* ---------- state ---------- */
const S = {mode:"inc", filter:"wm", look:3, write:"merge"};
let answers = {};
let policy = "ignore";
let histExp = 6;
const clsName = c => t("c" + c[0].toUpperCase() + c.slice(1));

/* ---------- renderers ---------- */
function tableHTML(rows, extra){
  const head = "<tr><th class='num'>order_id</th><th>customer</th><th>status</th><th class='num'>amount</th><th class='num'>updated_at</th>" + (extra ? extra.head : "") + "</tr>";
  return head + rows.map(r => "<tr><td class='num'>"+r.id+"</td><td>"+esc(r.cust)+"</td><td>"+esc(r.status)+"</td><td class='num'>"+money(r.amount)+"</td><td class='num'>d"+r.upd+"</td>" + (extra ? extra.cells(r) : "") + "</tr>").join("");
}

function renderS1(){
  document.getElementById("whTable").innerHTML = tableHTML(WH);
  document.getElementById("b2Table").innerHTML = tableHTML(BATCH);
  document.getElementById("wmLine").innerHTML = t("wmLine",{wm:WM});
}

function renderS2(){
  const tree = document.getElementById("dtree");
  const pill = c => "<span class='pill c-"+c+"'>"+SYM[c]+" "+esc(clsName(c))+"</span>";
  tree.innerHTML =
   "<div class='dq'><span class='qq'>1. "+t("q1")+"</span></div>" +
   "<div class='dq'><span class='arrow'>"+t("no")+" →</span><span class='qq'>2. "+t("q3")+"</span><span class='arrow'>"+t("yes")+" →</span>"+pill("late")+"<span class='arrow'>"+t("no")+" →</span>"+pill("new")+"</div>" +
   "<div class='dq'><span class='arrow'>"+t("yes")+" →</span><span class='qq'>2. "+t("q2")+"</span><span class='arrow'>"+t("yes")+" →</span>"+pill("duplicate")+"<span class='arrow'>"+t("no")+" →</span>"+pill("changed")+"</div>";
  document.getElementById("legend").innerHTML = CLS.map(c => "<div><span class='pill c-"+c+"'>"+SYM[c]+" "+esc(clsName(c))+"</span><br>"+esc(t("d"+c[0].toUpperCase()+c.slice(1)))+"</div>").join("");
  const box = document.getElementById("recs");
  box.innerHTML = "";
  BATCH.forEach(r => {
    const truth = classify(r);
    const picked = answers[r.id];
    const div = document.createElement("div");
    div.className = "rec";
    let fb = "";
    if(picked){
      const good = picked === truth;
      let path;
      if(truth === "new") path = t("pNew",{d:r.upd,wm:WM});
      else if(truth === "late") path = t("pLate",{d:r.upd,wm:WM});
      else if(truth === "duplicate") path = t("pDuplicate");
      else { const w = WH.find(x => x.id === r.id); path = t("pChanged",{f:FIELDS.filter(f => w[f] !== r[f]).join(", ")}); }
      fb = "<div class='fb'><span class='verdict "+(good?"good":"bad")+"'>"+(good?t("right"):t("wrong",{c:clsName(truth)}))+"</span><span class='path'>"+esc(path)+"</span></div>";
    }
    div.innerHTML = "<div class='row'><b>order_id "+r.id+"</b><br>"+esc(r.cust)+" · "+esc(r.status)+" · "+money(r.amount)+" · d"+r.upd+"</div><div><div class='choices'>" +
      CLS.map(c => "<button type='button' class='c-"+c+(picked===c?" pick":"")+"' data-r='"+r.id+"' data-c='"+c+"'"+(picked?" disabled":"")+">"+SYM[c]+" "+esc(clsName(c))+"</button>").join("") + "</div>"+fb+"</div>";
    box.appendChild(div);
  });
  const done = Object.keys(answers).length;
  const right = BATCH.filter(r => answers[r.id] === classify(r)).length;
  document.getElementById("score").textContent = t("score",{n:right,m:done});
  document.getElementById("afterCls").hidden = done < BATCH.length;
  document.getElementById("afterCls").textContent = t("afterCls");
}

function presetMatches(k){
  if(k === "pFull") return S.mode === "full";
  const P = PRESETS[k];
  return S.mode === "inc" && S.filter === P.filter && S.write === P.write && (P.filter !== "look" || S.look === P.look);
}
function renderS3(fl){
  document.getElementById("m-"+S.mode).checked = true;
  document.getElementById("f-"+S.filter).checked = true;
  document.getElementById("w-"+S.write).checked = true;
  document.getElementById("look").value = S.look;
  document.getElementById("lookV").textContent = t("lookV",{n:S.look});
  const inc = S.mode === "inc";
  document.getElementById("incCtl").classList.toggle("dim", !inc);
  document.querySelectorAll("#incCtl input").forEach(i => i.disabled = !inc);
  const nu = document.getElementById("notUsed");
  nu.hidden = inc; nu.textContent = t("notUsed");
  document.getElementById("fAllD").textContent = t("fAllD");
  document.getElementById("fWmD").textContent = t("fWmD",{wm:WM});
  document.getElementById("fLookD").textContent = t("fLookD");
  document.getElementById("wAppendD").textContent = t("wAppendD");
  document.getElementById("wMergeD").textContent = t("wMergeD");

  const keys = ["pAppend","pNaive","pMerge","pLook","pFull"];
  document.getElementById("presetBtns").innerHTML = keys.map(k => "<button type='button' class='btn' data-p='"+k+"' aria-pressed='"+presetMatches(k)+"'>"+esc(t(k))+"</button>").join("");
  const cp = document.getElementById("customPill");
  cp.hidden = keys.some(presetMatches); cp.textContent = t("custom");

  /* timeline */
  const cutoff = S.filter === "all" ? -Infinity : WM - (S.filter === "wm" ? 0 : S.look);
  document.getElementById("tlLegend").innerHTML = CLS.map(c => "<span class='pill c-"+c+"'>"+SYM[c]+" "+esc(clsName(c))+"</span>").join("") + "<span>"+esc(t("tlLeg"))+"</span>";
  const tl = document.getElementById("tl");
  let html = "";
  for(let d = 1; d <= 7; d++){
    const classes = ["day"];
    if(d > WM) classes.push("afterwm");
    if(inc && S.filter === "look" && d > WM - S.look && d <= WM) classes.push("look");
    if(d === WM) classes.push("wmedge");
    const chips = BATCH.filter(r => r.upd === d).map(r => {
      const c = classify(r);
      const on = !inc || r.upd > cutoff;
      return "<span class='chip c-"+c+(on?"":" drop")+"' title='"+esc(clsName(c))+"'>"+r.id+" "+SYM[c]+"</span>";
    }).join("");
    html += "<div class='"+classes.join(" ")+"'><span class='dl'>d"+d+(d===WM?" · "+esc(t("wmLab")):"")+"</span>"+chips+"</div>";
  }
  tl.innerHTML = html;
  document.getElementById("tlNote").textContent = !inc ? t("tlFull") : (S.filter === "all" ? t("tlAll") : t("tlCut",{c:cutoff}));

  /* run */
  const R = run(S);
  const cut = S.filter === "all" ? null : WM - (S.filter === "wm" ? 0 : S.look);
  const whichTxt = S.filter === "all" ? t("whichAll") : S.filter === "wm" ? t("whichWm",{wm:WM}) : t("whichLook",{c:cut,wm:WM,n:S.look});
  const howTxt = S.write === "append" ? t("howAppend") : t("howMerge");
  document.getElementById("sumText").textContent = inc ? t("sumInc",{which:whichTxt,how:howTxt}) : t("sumFull");
  const nd = (title, det, act) => "<div class='node"+(act?" act":"")+"'>"+esc(title)+"<small>"+esc(det)+"</small></div>";
  const ar = "<span class='ar'>→</span>";
  document.getElementById("flow").innerHTML = inc
    ? nd(t("flowFile"), t("flowRecs",{n:BATCH.length}), false) + ar +
      nd(t("flowFilter"), S.filter === "all" ? t("flowAll") : "updated_at > d"+cut, true) + ar +
      nd(t("flowPass"), t("flowOf",{n:R.picked.length,m:BATCH.length}), false) + ar +
      nd(t("flowWrite"), S.write === "append" ? t("flowAppend") : t("flowMerge"), true) + ar +
      nd(t("flowTable"), t("flowRows",{n:R.count}), false)
    : nd(t("flowSrc"), t("flowRows",{n:TRUTH.length}), false) + ar + nd(t("flowReplace"), t("flowReplaceD"), true) + ar + nd(t("flowTable"), t("flowRows",{n:R.count}), false);
  document.getElementById("stRead").textContent = R.read;
  document.getElementById("stWrite").textContent = R.written;
  document.getElementById("stRows").textContent = R.count;
  document.getElementById("stExp").textContent = t("exp",{n:TRUTH.length});
  const dupN = R.rows.filter(x => x.st === "dup").length;
  const staleN = R.rows.filter(x => x.st === "stale").length;
  const problems = dupN + staleN + R.missing.length;
  const vc = problems ? "c-missing" : "c-ok";
  document.getElementById("verdict").innerHTML = "<div class='verdict-bar "+vc+"'><span class='pill "+vc+"'>"+(problems?"✗":"✓")+"</span>"+esc(problems ? t("vBad",{n:problems}) : t("vGood"))+"</div>";

  const stLabel = {ok:t("stOk"),dup:t("stDup"),stale:t("stStale")};
  const all = R.rows.map(x => ({id:x.r.id, kind:"row", x})).concat(R.missing.map(m => ({id:m.id, kind:"miss", m})));
  all.sort((a,b) => a.id - b.id);
  const head = "<tr><th class='num'>order_id</th><th>customer</th><th>status</th><th class='num'>amount</th><th class='num'>updated_at</th><th></th></tr>";
  document.getElementById("resTable").innerHTML = head + all.map(e => {
    if(e.kind === "miss"){
      const r = e.m;
      return "<tr class='ghost'><td class='num'>"+r.id+"</td><td>"+esc(r.cust)+"</td><td>"+esc(r.status)+"</td><td class='num'>"+money(r.amount)+"</td><td class='num'>d"+r.upd+"</td><td><span class='pill c-missing'>"+esc(t("stMissing"))+"</span></td></tr>";
    }
    const r = e.x.r, st = e.x.st;
    return "<tr class='"+(st==="stale"?"bad":st==="dup"?"dupr":"")+"'><td class='num'>"+r.id+"</td><td>"+esc(r.cust)+"</td><td>"+esc(r.status)+"</td><td class='num'>"+money(r.amount)+"</td><td class='num'>d"+r.upd+"</td><td><span class='pill c-"+st+"'>"+esc(stLabel[st])+"</span></td></tr>";
  }).join("");

  /* notes */
  const ids = a => a.map(n => "#"+n).join(", ");
  const notes = [];
  if(R.missing.length) notes.push(t("nLate",{ids:ids(R.missing.map(m => m.id))}));
  if(dupN) notes.push(t("nDup",{ids:ids([...new Set(R.rows.filter(x => x.st==="dup").map(x => x.r.id))])}));
  if(staleN) notes.push(t("nStale",{ids:ids([...new Set(R.rows.filter(x => x.st==="stale").map(x => x.r.id))])}));
  if(!problems){
    notes.push(S.mode === "full" ? t("nOkFull") : t("nOkInc"));
    const waste = R.picked.filter(r => classify(r) === "duplicate").length;
    if(waste) notes.push(t("nWaste",{n:waste}));
  }
  document.getElementById("notes").innerHTML = notes.map(n => "<p>"+esc(n)+"</p>").join("");

  if(fl){ ["flow","tl","verdict","resCard"].forEach(flash); }

  /* scale */
  const n = Math.round(Math.pow(10, histExp));
  document.getElementById("histL").textContent = t("histL",{n:fmtN(n)});
  document.getElementById("barFull").style.width = "100%";
  document.getElementById("barInc").style.width = Math.max(0.6, 5000 / n * 100) + "%";
  document.getElementById("ratio").textContent = t("ratio",{x:fmtN(Math.max(1, Math.round(n / 5000)))});
}

function renderS4(){
  const pol = [["ignore","pIgnore"],["fail","pFail"],["evolve","pEvolve"]];
  document.getElementById("policies").innerHTML = pol.map(p => "<label class='opt'><input type='radio' name='policy' value='"+p[0]+"'"+(policy===p[0]?" checked":"")+"><span>"+esc(t(p[1]))+"</span></label>").join("");
  const cv = v => v === null ? "<span class='null'>NULL</span>" : esc(v);
  document.getElementById("b3Table").innerHTML = tableHTML(B3,{head:"<th>coupon</th>",cells:r=>"<td>"+cv(r.coupon)+"</td>"});
  const ok = policy !== "fail";
  const st = document.getElementById("runStatus");
  st.className = "pill " + (ok ? "c-ok" : "c-missing");
  st.textContent = ok ? t("ok") : t("failed");
  let rows = TRUTH.map(r => ({...r, coupon:null}));
  if(ok) rows = rows.concat(B3);
  const ex = policy === "evolve" ? {head:"<th>coupon</th>",cells:r=>"<td>"+cv(r.coupon)+"</td>"} : null;
  document.getElementById("tgtTable").innerHTML = tableHTML(rows, ex);
  document.getElementById("driftOut").textContent = t(policy === "ignore" ? "dIgnore" : policy === "fail" ? "dFail" : "dEvolve");
}

/* ---------- events ---------- */
document.getElementById("recs").addEventListener("click", e => {
  const b = e.target.closest("button[data-r]");
  if(!b) return;
  answers[b.dataset.r] = b.dataset.c;
  renderS2();
});
document.getElementById("resetCls").onclick = () => { answers = {}; renderS2(); };
document.querySelectorAll("input[name=mode]").forEach(i => i.onchange = () => { S.mode = i.value; renderS3(true); });
document.querySelectorAll("input[name=filter]").forEach(i => i.onchange = () => { S.filter = i.value; renderS3(true); });
document.querySelectorAll("input[name=write]").forEach(i => i.onchange = () => { S.write = i.value; renderS3(true); });
document.getElementById("look").oninput = e => { S.look = +e.target.value; if(S.filter !== "look") S.filter = "look"; renderS3(true); };
document.getElementById("hist").oninput = e => { histExp = +e.target.value; renderS3(); };
const PRESETS = {
  pAppend:{mode:"inc",filter:"all",look:3,write:"append"},
  pNaive:{mode:"inc",filter:"wm",look:3,write:"append"},
  pMerge:{mode:"inc",filter:"wm",look:3,write:"merge"},
  pLook:{mode:"inc",filter:"look",look:3,write:"merge"},
  pFull:{mode:"full"}
};
document.getElementById("presetBtns").addEventListener("click", e => {
  const b = e.target.closest("button[data-p]");
  if(!b) return;
  Object.assign(S, PRESETS[b.dataset.p]);
  renderS3(true);
});
document.getElementById("policies").addEventListener("change", e => { policy = e.target.value; renderS4(); });

/* ---------- self-check (shared widget) ---------- */
const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));

LAB.start(() => { renderS1(); renderS2(); renderS3(); renderS4(); quiz.render(); });
})();
