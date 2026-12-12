/* Simulated engine for the "next-batch" chapter.
   Pure functions on made-up sample data: no DOM, no database. Works in the browser
   (window.NB_ENGINE) and in Node (module.exports), so tests/next-batch.engine.test.js can import it. */
(function(root){
const WM = 5;
const WH = [
 {id:101,cust:"Anna",status:"paid",amount:40,upd:1},
 {id:102,cust:"Boris",status:"shipped",amount:25,upd:3},
 {id:103,cust:"Cleo",status:"shipped",amount:60,upd:4},
 {id:105,cust:"Dan",status:"paid",amount:15,upd:5},
 {id:106,cust:"Eva",status:"paid",amount:80,upd:5}
];
const BATCH = [
 {id:103,cust:"Cleo",status:"delivered",amount:60,upd:6},
 {id:107,cust:"Farid",status:"paid",amount:30,upd:6},
 {id:101,cust:"Anna",status:"paid",amount:40,upd:1},
 {id:104,cust:"Gita",status:"paid",amount:55,upd:3},
 {id:108,cust:"Hana",status:"paid",amount:20,upd:7}
];
const FIELDS = ["cust","status","amount","upd"];
const eq = (a,b) => FIELDS.every(f => a[f] === b[f]);
function classify(r){
  const w = WH.find(x => x.id === r.id);
  if(!w) return r.upd <= WM ? "late" : "new";
  return eq(w,r) ? "duplicate" : "changed";
}
const TRUTH = (() => {
  const m = new Map();
  WH.concat(BATCH).forEach(r => { const o = m.get(r.id); if(!o || r.upd >= o.upd) m.set(r.id, r); });
  return [...m.values()].sort((a,b) => a.id - b.id);
})();
const CLS = ["new","changed","duplicate","late"];

function run(s){
  let res, read, written, picked = [];
  if(s.mode === "full"){
    res = TRUTH.map(r => ({...r})); read = TRUTH.length; written = TRUTH.length;
  } else {
    const cutoff = s.filter === "all" ? -Infinity : WM - (s.filter === "wm" ? 0 : s.look);
    picked = BATCH.filter(r => r.upd > cutoff);
    res = WH.map(r => ({...r}));
    picked.forEach(r => {
      if(s.write === "merge"){
        const i = res.findIndex(x => x.id === r.id);
        if(i >= 0){ res[i] = {...r}; return; }
      }
      res.push({...r});
    });
    read = BATCH.length; written = picked.length;
  }
  res = res.map((r,i) => ({r,i})).sort((a,b) => a.r.id - b.r.id || a.i - b.i).map(x => x.r);
  const seen = new Set();
  const rows = res.map(r => {
    const t = TRUTH.find(x => x.id === r.id);
    let st;
    if(!t || !eq(r,t)) st = "stale";
    else if(seen.has(r.id)) st = "dup";
    else { st = "ok"; seen.add(r.id); }
    return {r,st};
  });
  const have = new Set(res.map(r => r.id));
  const missing = TRUTH.filter(t => !have.has(t.id));
  return {rows, missing, read, written, picked, count: res.length};
}

/* Batch 3 for the schema-drift demo: the source added a "coupon" column. */
const B3 = [
 {id:109,cust:"Ivo",status:"paid",amount:45,upd:8,coupon:"SPRING10"},
 {id:110,cust:"Jana",status:"paid",amount:70,upd:8,coupon:null},
 {id:111,cust:"Karol",status:"paid",amount:12,upd:9,coupon:"SPRING10"}
];

const api = {WM, WH, BATCH, FIELDS, eq, classify, TRUTH, CLS, run, B3};
if(typeof module !== "undefined" && module.exports) module.exports = api; else root.NB_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
