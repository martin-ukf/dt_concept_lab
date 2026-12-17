/* Simulated engine for the "data-quality" chapter: four tests as queries that return the bad rows,
   injected problems, incidents, and what a failing test does under three severities.
   Browser: window.DQ_ENGINE; Node: module.exports. */
(function(root){
const CUSTOMERS = ["C1", "C2", "C3"];
const STATUSES = ["placed", "shipped", "cancelled"];
const BASE = [
  {rid:"o1", id:1, customer:"C1", status:"placed",    amount:10},
  {rid:"o2", id:2, customer:"C2", status:"shipped",   amount:7},
  {rid:"o3", id:3, customer:"C3", status:"shipped",   amount:12},
  {rid:"o4", id:4, customer:"C1", status:"placed",    amount:5},
  {rid:"o5", id:5, customer:"C2", status:"cancelled", amount:8},
  {rid:"o6", id:6, customer:"C3", status:"placed",    amount:9},
  {rid:"o7", id:7, customer:"C1", status:"shipped",   amount:6},
  {rid:"o8", id:8, customer:"C2", status:"shipped",   amount:4}
];
const TRUE_REVENUE = BASE.reduce((s, r) => s + r.amount, 0);     /* 61 */
const TESTS = ["unique", "not_null", "relationships", "accepted_values"];
const QUERY = {
  unique: "select * from (select *, row_number() over (partition by id order by rid) as n from orders) t where n > 1",
  not_null: "select * from orders where customer is null",
  relationships: "select o.* from orders o left join customers c on o.customer = c.id where o.customer is not null and c.id is null",
  accepted_values: "select * from orders where status not in ('placed', 'shipped', 'cancelled')"
};
/* each injection changes the data in one way. Only the first four can be found by a test. */
const INJECTIONS = [
  {id:"p1", test:"unique"},
  {id:"p2", test:"not_null"},
  {id:"p3", test:"relationships"},
  {id:"p4", test:"accepted_values"},
  {id:"p5", test:null}
];
function dataset(injected){
  const rows = BASE.map(r => ({...r}));
  const at = rid => rows.find(r => r.rid === rid);
  injected = injected || [];
  if(injected.includes("p1")) rows.push({rid:"o9", id:3, customer:"C3", status:"shipped", amount:12});
  if(injected.includes("p2")) at("o4").customer = null;
  if(injected.includes("p3")) at("o6").customer = "C9";
  if(injected.includes("p4")) at("o7").status = "shiped";
  if(injected.includes("p5")) at("o8").amount = -4;
  return rows;
}
const checks = {
  unique: rows => { const seen = new Set(); return rows.filter(r => { const dup = seen.has(r.id); seen.add(r.id); return dup; }); },
  not_null: rows => rows.filter(r => r.customer === null),
  relationships: rows => rows.filter(r => r.customer !== null && !CUSTOMERS.includes(r.customer)),
  accepted_values: rows => rows.filter(r => !STATUSES.includes(r.status))
};
/* a test passes when its query returns no rows */
function runTests(rows){
  return TESTS.map(id => { const v = checks[id](rows); return {id, query: QUERY[id], violating: v, pass: v.length === 0}; });
}
/* ---------- incidents: which test would catch it? ---------- */
const INCIDENTS = [
  {id:"i1", test:"unique"},
  {id:"i2", test:"not_null"},
  {id:"i3", test:"relationships"},
  {id:"i4", test:"accepted_values"},
  {id:"i5", test:"new"},      /* amounts silently switch from euros to cents */
  {id:"i6", test:"new"}       /* yesterday's data never arrived */
];
/* ---------- severity ---------- */
const SEVERITIES = ["error", "warn", "quarantine"];
const SCENARIO = ["p1", "p2", "p3", "p4"];
const REPORTS_BLOCKED = 3;
/* policies: {test: "error"|"warn"|"quarantine"} */
function policyRun(policies){
  const rows = dataset(SCENARIO), res = runTests(rows);
  const failing = res.filter(r => !r.pass);
  if(failing.some(r => policies[r.id] === "error")){
    return {blocked: true, reportsSkipped: REPORTS_BLOCKED, revenue: null, revenueError: null, quarantined: [], flagged: 0, failing: failing.length};
  }
  const out = new Set(), q = [];
  failing.forEach(r => { if(policies[r.id] === "quarantine") r.violating.forEach(v => { out.add(v.rid); q.push({test: r.id, row: v}); }); });
  const inReport = rows.filter(r => !out.has(r.rid));
  const revenue = inReport.reduce((s, r) => s + r.amount, 0);
  const flaggedSet = new Set(); failing.forEach(r => r.violating.forEach(v => { if(!out.has(v.rid)) flaggedSet.add(v.rid); }));
  return {blocked: false, reportsSkipped: 0, revenue, revenueError: revenue - TRUE_REVENUE, quarantined: q, flagged: flaggedSet.size, failing: failing.length};
}
const allPolicy = s => Object.fromEntries(TESTS.map(t => [t, s]));

const api = {CUSTOMERS, STATUSES, BASE, TRUE_REVENUE, TESTS, QUERY, INJECTIONS, dataset, runTests, INCIDENTS, SEVERITIES, SCENARIO, policyRun, allPolicy};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.DQ_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
