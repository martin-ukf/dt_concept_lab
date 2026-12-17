/* Simulated engine for the "layers" chapter: raw -> staging -> marts on a tiny retailer, which operation
   belongs to which layer, and what six kinds of change cost in a one-script and in a layered design. Browser: window.LY_ENGINE. */
(function(root){
const LAYERS = ["raw", "staging", "marts"];
const MEDALLION = {raw: "bronze", staging: "silver", marts: "gold"};
const RAW = [
  {Order_ID:"1001", cust_nm:"anna",  amt:"10.50", dt:"2024-03-01"},
  {Order_ID:"1001", cust_nm:"anna",  amt:"10.50", dt:"2024-03-01"},
  {Order_ID:"1002", cust_nm:"BORIS", amt:"7",     dt:"2024-03-01"},
  {Order_ID:"1003", cust_nm:"Cleo",  amt:"12.00", dt:"2024-03-02"},
  {Order_ID:"1004", cust_nm:"anna",  amt:"4.50",  dt:"2024-03-02"}
];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
/* staging: rename, cast, tidy case, remove duplicates. Business meaning is not added here. */
function staging(raw){
  const seen = new Set(), out = [];
  raw.forEach(r => {
    if(seen.has(r.Order_ID)) return;
    seen.add(r.Order_ID);
    out.push({order_id: +r.Order_ID, customer: cap(r.cust_nm), amount: parseFloat(r.amt), order_date: r.dt});
  });
  return out;
}
/* marts: business questions on clean data */
function marts(stg){
  const by = {};
  stg.forEach(r => { by[r.customer] = Math.round(((by[r.customer] || 0) + r.amount) * 100) / 100; });
  return Object.keys(by).sort().map(c => ({customer: c, revenue: by[c]}));
}
function stage(layer){
  if(layer === "raw") return {cols: ["Order_ID", "cust_nm", "amt", "dt"], rows: RAW.map(r => [r.Order_ID, r.cust_nm, r.amt, r.dt])};
  if(layer === "staging") return {cols: ["order_id", "customer", "amount", "order_date"], rows: staging(RAW).map(r => [r.order_id, r.customer, r.amount, r.order_date])};
  if(layer === "marts") return {cols: ["customer", "revenue"], rows: marts(staging(RAW)).map(r => [r.customer, r.revenue])};
  throw new Error("unknown layer " + layer);
}
const OPERATIONS = [
  {id:"o1", layer:"raw"},     /* keep the file exactly as received */
  {id:"o2", layer:"staging"}, /* rename columns */
  {id:"o3", layer:"staging"}, /* cast text to numbers */
  {id:"o4", layer:"staging"}, /* remove duplicate rows */
  {id:"o5", layer:"marts"},   /* join orders to customers */
  {id:"o6", layer:"marts"},   /* monthly revenue */
  {id:"o7", layer:"raw"},     /* keep a copy of every load */
  {id:"o8", layer:"marts"}    /* define "active customer" */
];
/* ---------- section 3: source and business changes ---------- */
/* Reports read some raw columns. The layered design has one staging model (stg_orders) between raw and the reports;
   the one-script design repeats the cleaning inside every report. */
const REPORTS = [
  {id:"revenue_by_customer", reads:["cust_nm", "amt"]},
  {id:"monthly_revenue",     reads:["dt", "amt"]},
  {id:"active_customers",    reads:["cust_nm", "dt"]},
  {id:"top_customers",       reads:["cust_nm", "amt"]},
  {id:"avg_basket",          reads:["amt", "Order_ID"]}
];
const STAGING_MODEL = "stg_orders";
/* kind: loud (an error), silent (wrong numbers, no error), none (nothing breaks).
   fix: the layer where the right edit goes. cols: raw columns the change touches. */
const CHANGES = [
  {id:"c1", kind:"loud",   fix:"staging", cols:["cust_nm"]},
  {id:"c2", kind:"none",   fix:"none",    cols:[]},
  {id:"c3", kind:"silent", fix:"staging", cols:["amt"]},
  {id:"c4", kind:"silent", fix:"staging", cols:["amt", "Order_ID"]},
  {id:"c5", kind:"none",   fix:"marts",   cols:[], mart:"active_customers"},
  {id:"c6", kind:"loud",   fix:"staging", cols:["dt"]}
];
function hitReports(change){
  return REPORTS.filter(r => r.reads.some(c => change.cols.includes(c))).map(r => r.id);
}
/* wrong: nodes that fail (loud) or give wrong numbers (silent); edits: the nodes you must change.
   In a layered design a loud failure in staging also stops every report built on it. */
function impact(design, change){
  if(design !== "big" && design !== "layered") throw new Error("unknown design " + design);
  const hit = hitReports(change);
  if(change.fix === "marts") return {wrong: [], edits: [change.mart]};
  if(change.fix === "none") return {wrong: [], edits: []};
  if(design === "big") return {wrong: hit, edits: hit};
  const wrong = change.kind === "loud" ? [STAGING_MODEL].concat(REPORTS.map(r => r.id)) : [STAGING_MODEL].concat(hit);
  return {wrong, edits: [STAGING_MODEL]};
}
const api = {LAYERS, MEDALLION, RAW, OPERATIONS, staging, marts, stage, REPORTS, STAGING_MODEL, CHANGES, hitReports, impact};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.LY_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
