/* Simulated engine for the "serving-performance" chapter: blocks read by three strategies, paying at query
   time versus in advance, refresh policies, and reverse ETL. Browser: window.SP_ENGINE; Node: module.exports. */
(function(root){
/* ---------- 1. blocks read ---------- */
const ROWS_PER_BLOCK = 100, COLS = 10;
const SIZES = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8];
const QUERIES = {
  customer: {cols: 10, matches: n => 10},
  month:    {cols: 2,  matches: n => Math.ceil(n * 0.03)},
  all:      {cols: 2,  matches: n => n}
};
function indexHeight(n){ let h = 1, cap = 100; while(cap < n){ cap *= 100; h++; } return h; }
function cost(n, q){
  const Q = QUERIES[q], scan = Math.ceil(n / ROWS_PER_BLOCK);
  const index = indexHeight(n) + Q.matches(n);
  let column = Math.ceil(n * Q.cols / (ROWS_PER_BLOCK * COLS));
  if(Q.cols === COLS) column = scan * 2; /* putting whole rows back together costs extra */
  const o = {scan, index, column};
  const min = Math.min(o.scan, o.index, o.column);
  return {scan, index, column, best: ["scan", "index", "column"].filter(k => o[k] === min)};
}
const PREDICT = [
  {id:"p1", n:1e3, q:"customer"},
  {id:"p2", n:1e6, q:"customer"},
  {id:"p3", n:1e6, q:"month"}
];
/* ---------- 2. pay in advance ---------- */
const RAW_BLOCKS = 100000, RESULT_BLOCKS = 40;
const perDay = (questions, refreshes, stored) => stored ? refreshes * RAW_BLOCKS + questions * RESULT_BLOCKS : questions * RAW_BLOCKS;
function breakEven(refreshes){ return Math.floor(refreshes * RAW_BLOCKS / (RAW_BLOCKS - RESULT_BLOCKS)) + 1; }
/* ---------- 3. refresh policy ---------- */
const REFRESH_OPTIONS = [1, 2, 4, 6, 12, 24];
const NEEDS = [24, 12, 6, 2, 1]; /* the answer may be at most this many hours old */
const INCR_BLOCKS = 300;
function policy(refreshes, incremental){
  return {cost: refreshes * (incremental ? INCR_BLOCKS : RAW_BLOCKS), maxStale: 24 / refreshes, avgStale: 12 / refreshes};
}
function cheapest(maxStale){ return REFRESH_OPTIONS.find(r => 24 / r <= maxStale); }
/* ---------- 4. reverse ETL ---------- */
const WAREHOUSE = [{id:1, seg:"gold"}, {id:2, seg:"silver"}, {id:3, seg:"gold"}];
function sync(crm, wh, mode){
  if(mode === "insert") return crm.concat(wh.map(r => Object.assign({}, r)));
  const out = crm.map(r => Object.assign({}, r));
  wh.forEach(r => { const i = out.findIndex(x => x.id === r.id); if(i >= 0) out[i] = Object.assign({}, r); else out.push(Object.assign({}, r)); });
  return out;
}
function conflicts(crm){ const seen = {}; crm.forEach(r => (seen[r.id] = seen[r.id] || new Set()).add(r.seg)); return Object.keys(seen).filter(k => seen[k].size > 1).length; }
function duplicates(crm){ const c = {}; crm.forEach(r => c[r.id] = (c[r.id] || 0) + 1); return Object.keys(c).filter(k => c[k] > 1).length; }
const api = {ROWS_PER_BLOCK, COLS, SIZES, QUERIES, indexHeight, cost, PREDICT, RAW_BLOCKS, RESULT_BLOCKS, perDay, breakEven, REFRESH_OPTIONS, NEEDS, INCR_BLOCKS, policy, cheapest, WAREHOUSE, sync, conflicts, duplicates};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.SP_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
