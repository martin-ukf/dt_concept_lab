/* Simulated engine for the "semantic-layer" chapter: one word with several definitions, a metric defined once,
   and ratio metrics. Browser: window.SL_ENGINE; Node: module.exports. */
(function(root){
const ORDERS = [
  {id:1, m:"Jan", st:"completed", amt:120, reg:"EU"}, {id:2, m:"Jan", st:"completed", amt:80, reg:"EU"}, {id:3, m:"Jan", st:"cancelled", amt:50, reg:"EU"},
  {id:4, m:"Feb", st:"completed", amt:200, reg:"US"}, {id:5, m:"Feb", st:"refunded", amt:90, reg:"EU"}, {id:6, m:"Feb", st:"completed", amt:60, reg:"EU"},
  {id:7, m:"Mar", st:"cancelled", amt:40, reg:"US"}, {id:8, m:"Mar", st:"completed", amt:150, reg:"US"}, {id:9, m:"Mar", st:"refunded", amt:70, reg:"US"}, {id:10, m:"Mar", st:"completed", amt:30, reg:"EU"}
];
const MONTHS = ["Jan", "Feb", "Mar"], REGIONS = ["EU", "US"];
/* a metric definition: completed orders always count; the two flags decide the rest */
const DEFS = {gross: {c: true, r: true}, booked: {c: false, r: true}, net: {c: false, r: false}};
const counts = (o, d) => o.st === "completed" || (o.st === "cancelled" && d.c) || (o.st === "refunded" && d.r);
function revenue(d, by){
  const rows = ORDERS.filter(o => counts(o, d));
  if(!by) return rows.reduce((s, o) => s + o.amt, 0);
  const keys = by === "m" ? MONTHS : REGIONS, out = {};
  keys.forEach(k => out[k] = rows.filter(o => o[by] === k).reduce((s, o) => s + o.amt, 0));
  return out;
}
const total = obj => Object.keys(obj).reduce((s, k) => s + obj[k], 0);
/* three reports from one definition; with drift the region report keeps its own old copy (gross) */
function reports(d, drift){
  const byMonth = revenue(d, "m"), byRegion = revenue(drift ? DEFS.gross : d, "reg");
  return {byMonth, byRegion, total: revenue(d), monthTotal: total(byMonth), regionTotal: total(byRegion), consistent: total(byMonth) === revenue(d) && total(byRegion) === revenue(d)};
}
const PREDICT = [
  {id:"p1", from:"gross", to:"net", answer:250, options:[90, 160, 250, 330]},
  {id:"p2", from:"gross", to:"booked", answer:90, options:[40, 50, 90, 130]}
];
/* ratio metric: average order value = revenue of completed orders / number of completed orders */
function aov(by){
  const done = ORDERS.filter(o => o.st === "completed");
  const part = k => { const r = by ? done.filter(o => o[by] === k) : done; return {sum: r.reduce((s, o) => s + o.amt, 0), n: r.length}; };
  return part;
}
const round1 = x => Math.round(x * 10) / 10;
function ratios(){
  const part = aov("reg"), parts = REGIONS.map(r => part(r)), all = aov(null)();
  const perRegion = parts.map(p => round1(p.sum / p.n));
  return {perRegion, averageOfAverages: round1(perRegion.reduce((s, x) => s + x, 0) / perRegion.length), sumOverCount: round1(all.sum / all.n), totalSum: all.sum, totalN: all.n};
}
const api = {ORDERS, MONTHS, REGIONS, DEFS, revenue, total, reports, PREDICT, ratios};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.SL_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
