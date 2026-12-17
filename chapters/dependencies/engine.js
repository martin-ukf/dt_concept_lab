/* Simulated engine for the "dependencies" chapter: seven models, run order from dependencies, cycles,
   and view versus table costs in made-up units. Browser: window.DP_ENGINE; Node: module.exports. */
(function(root){
/* id, what it needs (deps) and a made-up cost of computing it once */
const MODELS = [
  {id:"stg_orders",          deps:[],                                                         cost:2},
  {id:"stg_customers",       deps:[],                                                         cost:1},
  {id:"orders_enriched",     deps:["stg_orders", "stg_customers"],                            cost:6},
  {id:"revenue_by_customer", deps:["orders_enriched"],                                        cost:4},
  {id:"monthly_revenue",     deps:["stg_orders"],                                             cost:4},
  {id:"active_customers",    deps:["orders_enriched"],                                        cost:3},
  {id:"dashboard",           deps:["revenue_by_customer", "monthly_revenue", "active_customers"], cost:2}
];
const IDS = MODELS.map(m => m.id);
const COST = Object.fromEntries(MODELS.map(m => [m.id, m.cost]));
const depsOf = () => Object.fromEntries(MODELS.map(m => [m.id, m.deps.slice()]));
/* the order the scripts happen to be in the folder */
const SHUFFLED = ["dashboard", "revenue_by_customer", "stg_orders", "active_customers", "orders_enriched", "monthly_revenue", "stg_customers"];

/* ---------- order ---------- */
function topoOrder(deps){
  deps = deps || depsOf();
  const done = new Set(), order = [];
  while(order.length < IDS.length){
    const next = IDS.find(id => !done.has(id) && deps[id].every(d => done.has(d)));
    if(next === undefined) return null;       /* a cycle: no valid order */
    done.add(next); order.push(next);
  }
  return order;
}
/* run scripts one by one; a script fails if something it reads has not been built successfully */
function runInOrder(order, deps){
  deps = deps || depsOf();
  const built = new Set();
  return order.map(id => {
    const missing = deps[id].filter(d => !built.has(d));
    const ok = missing.length === 0;
    if(ok) built.add(id);
    return {id, ok, missing};
  });
}
function levels(deps){
  deps = deps || depsOf();
  const lv = {};
  const order = topoOrder(deps);
  if(!order) return null;
  order.forEach(id => { lv[id] = deps[id].length ? 1 + Math.max(...deps[id].map(d => lv[d])) : 0; });
  return lv;
}
function upstream(id, deps){
  deps = deps || depsOf();
  const out = new Set(), st = deps[id].slice();
  while(st.length){ const d = st.pop(); if(!out.has(d)){ out.add(d); deps[d].forEach(x => st.push(x)); } }
  return IDS.filter(x => out.has(x));
}
function downstream(id, deps){
  deps = deps || depsOf();
  return IDS.filter(x => x !== id && upstream(x, deps).includes(id));
}

/* ---------- cycles ---------- */
/* returns the cycle as a list of ids [a, b, ..., a] where each id needs the next one, or null */
function findCycle(deps){
  const state = {}, stack = [];
  let found = null;
  function visit(id){
    if(found) return;
    if(state[id] === 2) return;
    if(state[id] === 1){ found = stack.slice(stack.indexOf(id)).concat(id); return; }
    state[id] = 1; stack.push(id);
    deps[id].forEach(visit);
    stack.pop(); state[id] = 2;
  }
  IDS.forEach(visit);
  return found;
}
const cycleEdges = cycle => cycle.slice(0, -1).map((m, i) => ({model: m, needs: cycle[i + 1]}));
const withEdge = (deps, model, needs) => { const d = Object.fromEntries(Object.entries(deps).map(([k, v]) => [k, v.slice()])); if(!d[model].includes(needs)) d[model].push(needs); return d; };
const withoutEdge = (deps, model, needs) => { const d = Object.fromEntries(Object.entries(deps).map(([k, v]) => [k, v.slice()])); d[model] = d[model].filter(x => x !== needs); return d; };
/* three dependencies a colleague might add */
const CANDIDATES = [
  {id:"k1", model:"stg_orders",       needs:"revenue_by_customer"},
  {id:"k2", model:"monthly_revenue",  needs:"dashboard"},
  {id:"k3", model:"active_customers", needs:"stg_customers"}
];

/* ---------- view or table ---------- */
/* mats: {id: "view"|"table"}. Reading a table costs 1. Reading a view computes it again, including its inputs. */
function readCost(id, mats, deps){
  deps = deps || depsOf();
  if(mats[id] === "table") return 1;
  return COST[id] + deps[id].reduce((s, d) => s + readCost(d, mats, deps), 0);
}
function buildCost(id, mats, deps){
  deps = deps || depsOf();
  return COST[id] + deps[id].reduce((s, d) => s + readCost(d, mats, deps), 0);
}
/* per day: every refresh rebuilds all tables once; every read of the dashboard reads its result */
function dailyCost(mats, reads, refreshes){
  const builds = IDS.filter(i => mats[i] === "table").reduce((s, i) => s + buildCost(i, mats), 0);
  return refreshes * builds + reads * readCost("dashboard", mats);
}
/* hours a result can be behind the source: 0 when only views are involved */
function staleHours(id, mats, refreshes){
  const chain = [id].concat(upstream(id));
  return chain.some(x => mats[x] === "table") ? 24 / refreshes : 0;
}
const allMats = kind => Object.fromEntries(IDS.map(i => [i, kind]));
const PRESETS = {
  views: allMats("view"),
  tables: allMats("table"),
  mixed: Object.fromEntries(IDS.map(i => [i, i.startsWith("stg_") ? "view" : "table"]))
};

const api = {MODELS, IDS, COST, SHUFFLED, depsOf, topoOrder, runInOrder, levels, upstream, downstream, findCycle, cycleEdges, withEdge, withoutEdge, CANDIDATES, readCost, buildCost, dailyCost, staleHours, PRESETS};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.DP_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
