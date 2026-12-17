/* Simulated engine for the "lineage" chapter: a column-level dependency graph, tracing a number back,
   impact of a source change, and model-level versus column-level lineage. Browser: window.LG_ENGINE; Node: module.exports. */
(function(root){
/* models in layer order; each lists its columns */
const MODELS = [
  {id:"raw_orders", layer:0, cols:["amount", "customer_id", "created_at", "status"]},
  {id:"raw_customers", layer:0, cols:["id", "country", "email"]},
  {id:"stg_orders", layer:1, cols:["amount", "customer_id", "created_at"]},
  {id:"stg_customers", layer:1, cols:["id", "country", "email"]},
  {id:"fct_orders", layer:2, cols:["amount", "customer_id", "order_date"]},
  {id:"dim_customer", layer:2, cols:["id", "country", "email"]},
  {id:"rev_country", layer:3, cols:["country", "revenue"]},
  {id:"daily_orders", layer:3, cols:["order_date", "n_orders"]},
  {id:"email_list", layer:3, cols:["email"]}
];
/* [from, to]: "to" uses "from" (a value, a join key or a filter) */
const EDGES = [
  ["raw_orders.amount", "stg_orders.amount"], ["raw_orders.customer_id", "stg_orders.customer_id"], ["raw_orders.created_at", "stg_orders.created_at"],
  ["raw_customers.id", "stg_customers.id"], ["raw_customers.country", "stg_customers.country"], ["raw_customers.email", "stg_customers.email"],
  ["stg_orders.amount", "fct_orders.amount"], ["stg_orders.customer_id", "fct_orders.customer_id"], ["stg_orders.created_at", "fct_orders.order_date"],
  ["stg_customers.id", "dim_customer.id"], ["stg_customers.country", "dim_customer.country"], ["stg_customers.email", "dim_customer.email"],
  ["fct_orders.amount", "rev_country.revenue"], ["fct_orders.customer_id", "rev_country.revenue"], ["dim_customer.id", "rev_country.revenue"],
  ["dim_customer.country", "rev_country.country"], ["fct_orders.customer_id", "rev_country.country"], ["dim_customer.id", "rev_country.country"],
  ["fct_orders.order_date", "daily_orders.order_date"], ["fct_orders.order_date", "daily_orders.n_orders"],
  ["dim_customer.email", "email_list.email"]
];
const COLS = MODELS.flatMap(m => m.cols.map(c => m.id + "." + c));
const modelOf = col => col.split(".")[0];
const layerOf = model => MODELS.find(m => m.id === model).layer;
const isRaw = col => layerOf(modelOf(col)) === 0;
const isReport = col => layerOf(modelOf(col)) === 3;
const RAW_COLS = COLS.filter(isRaw), REPORT_COLS = COLS.filter(isReport);
function walk(start, dir){
  const seen = new Set(), stack = [start];
  while(stack.length){
    const c = stack.pop();
    EDGES.forEach(([a, b]) => { const [from, to] = dir === "up" ? [b, a] : [a, b]; if(from === c && !seen.has(to)){ seen.add(to); stack.push(to); } });
  }
  return [...seen].sort((x, y) => COLS.indexOf(x) - COLS.indexOf(y));
}
const upstream = col => walk(col, "up");
const downstream = col => walk(col, "down");
const rawSources = col => upstream(col).filter(isRaw);
/* model-level graph: a model depends on every model one of its columns reads from */
const MODEL_EDGES = [...new Set(EDGES.map(([a, b]) => modelOf(a) + ">" + modelOf(b)).filter(e => e.split(">")[0] !== e.split(">")[1]))].map(e => e.split(">"));
function modelsDownstream(model){
  const seen = new Set(), stack = [model];
  while(stack.length){ const m = stack.pop(); MODEL_EDGES.forEach(([a, b]) => { if(a === m && !seen.has(b)){ seen.add(b); stack.push(b); } }); }
  return [...seen].sort((x, y) => MODELS.findIndex(m => m.id === x) - MODELS.findIndex(m => m.id === y));
}
/* impact of changing a source column */
function impact(col){
  const cols = downstream(col);
  const models = [...new Set(cols.map(modelOf))].sort((x, y) => MODELS.findIndex(m => m.id === x) - MODELS.findIndex(m => m.id === y));
  return {cols, models, reportCols: cols.filter(isReport), reportModels: [...new Set(cols.filter(isReport).map(modelOf))]};
}
function compare(col){
  const colLevel = impact(col).models, modelLevel = modelsDownstream(modelOf(col));
  return {modelLevel, colLevel, falseAlarms: modelLevel.filter(m => !colLevel.includes(m))};
}
const TRACE = [{id:"t1", col:"rev_country.revenue", answer:3, options:[1, 3, 5, 7]}, {id:"t2", col:"daily_orders.n_orders", answer:1, options:[1, 3, 5, 7]}];
const IMPACT = [{id:"i1", col:"raw_customers.email", answer:1, options:[0, 1, 2, 3]}, {id:"i2", col:"raw_orders.status", answer:0, options:[0, 1, 2, 3]}, {id:"i3", col:"raw_orders.customer_id", answer:2, options:[0, 1, 2, 3]}];
const api = {MODELS, EDGES, COLS, RAW_COLS, REPORT_COLS, modelOf, isRaw, isReport, upstream, downstream, rawSources, MODEL_EDGES, modelsDownstream, impact, compare, TRACE, IMPACT};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.LG_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
