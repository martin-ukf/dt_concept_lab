/* Simulated engine for the "elt-and-cleaning" chapter: ETL versus ELT when a business rule changes,
   and a cleaning lab with five dirty rows. Browser: window.EC_ENGINE; Node: module.exports. */
(function(root){
/* ---------- 1/2 · ETL versus ELT ---------- */
const LOADS = {
  1: [{id:"a1", type:"sale", amount:10}, {id:"a2", type:"sale", amount:6}, {id:"a3", type:"refund", amount:4}],
  2: [{id:"b1", type:"sale", amount:8},  {id:"b2", type:"refund", amount:2}],
  3: [{id:"c1", type:"sale", amount:12}, {id:"c2", type:"sale", amount:5}, {id:"c3", type:"refund", amount:3}]
};
const DAYS = [1, 2, 3];
/* rule A: refunds are subtracted from revenue. rule B: revenue counts sales only, refunds are reported apart. */
const RULES = ["A", "B"];
function revenue(rows, rule){
  return rows.reduce((s, r) => s + (r.type === "sale" ? r.amount : (rule === "A" ? -r.amount : 0)), 0);
}
function dailyRevenue(rule){ return DAYS.map(d => revenue(LOADS[d], rule)); }
/* what a design keeps in the warehouse */
function stored(design){
  if(design === "etl") return {raw: 0, tables: ["daily_revenue"], rawDays: []};
  if(design === "elt") return {raw: DAYS.reduce((n, d) => n + LOADS[d].length, 0), tables: ["raw_orders", "daily_revenue"], rawDays: DAYS.slice()};
  throw new Error("unknown design " + design);
}
/* the rule changes from A to B. The source only keeps the days in `retained` (default: the latest day). */
function rebuild(design, retained){
  retained = retained || [3];
  const can = design === "elt" ? DAYS.slice() : DAYS.filter(d => retained.includes(d));
  const stale = DAYS.filter(d => !can.includes(d));
  const oldv = dailyRevenue("A"), newv = dailyRevenue("B");
  const values = DAYS.map((d, i) => can.includes(d) ? {day: d, rule: "B", value: newv[i]} : {day: d, rule: "A", value: oldv[i]});
  return {rebuilt: can, stale, values, consistent: stale.length === 0,
    total: values.reduce((s, v) => s + v.value, 0), expected: newv.reduce((s, v) => s + v, 0)};
}

/* ---------- 3 · the cleaning lab ---------- */
const ROWS = [
  {rid:"r1", id:1001, customer:"Anna",  country:"SK", qty:2,  amount:"10.50", issue:null},
  {rid:"r2", id:1002, customer:"Boris", country:"",   qty:1,  amount:"7.00",  issue:"missing"},
  {rid:"r3", id:1003, customer:"Cleo",  country:"sk", qty:1,  amount:"12.00", issue:"case"},
  {rid:"r4", id:1004, customer:"Dan",   country:"SK", qty:-1, amount:"-4.00", issue:"negative"},
  {rid:"r5", id:1001, customer:"Anna",  country:"SK", qty:2,  amount:"10.50", issue:"duplicate"},
  {rid:"r6", id:1005, customer:"Eva",   country:"SK", qty:3,  amount:"9,00",  issue:"format"}
];
const ACTIONS = ["fix", "default", "drop", "quarantine"];
const ISSUES = ["missing", "case", "negative", "duplicate", "format"];
const num = a => parseFloat(String(a).replace(",", "."));
/* verdict: ok (a sound choice), warn (works, but costs something), bad (changes the numbers or invents data) */
const T = {
  missing:   {fix:["bad","kept",0],   default:["ok","kept",1],   drop:["bad","dropped",0],  quarantine:["warn","quarantine",0]},
  case:      {fix:["ok","kept",1],    default:["warn","kept",1], drop:["bad","dropped",0],  quarantine:["warn","quarantine",0]},
  negative:  {fix:["ok","kept",1],    default:["bad","kept",0],  drop:["bad","dropped",0],  quarantine:["ok","quarantine",0]},
  duplicate: {fix:["bad","kept",1],   default:["bad","kept",1],  drop:["ok","dropped",0],   quarantine:["warn","quarantine",0]},
  format:    {fix:["ok","kept",1],    default:["bad","kept",0],  drop:["bad","dropped",0],  quarantine:["warn","quarantine",0]}
};
const rowFor = issue => ROWS.find(r => r.issue === issue);
function outcome(issue, action){
  const [verdict, dest, counts] = T[issue][action];
  const r = rowFor(issue);
  return {verdict, dest, revenue: counts ? num(r.amount) : 0};
}
const CLEAN_REVENUE = num(ROWS[0].amount);
/* choices: {issue: action}. Rows without a choice are not decided yet and are held out of the totals. */
function summary(choices){
  let revenue = CLEAN_REVENUE, kept = 1, quarantined = 0, dropped = 0, decided = 0;
  const quarantineRows = [];
  ISSUES.forEach(i => {
    const a = choices[i];
    if(!a) return;
    decided++;
    const o = outcome(i, a);
    revenue += o.revenue;
    if(o.dest === "kept") kept++;
    else if(o.dest === "quarantine"){ quarantined++; quarantineRows.push({issue: i, row: rowFor(i)}); }
    else dropped++;
  });
  return {revenue: Math.round(revenue * 100) / 100, kept, quarantined, dropped, decided, quarantineRows,
    visibleRejects: quarantined, silentLoss: dropped};
}
/* the revenue when every row is handled with its sound "fix/default/drop" choice (quarantine is not used) */
const REFERENCE = (() => {
  const best = {missing:"default", case:"fix", negative:"fix", duplicate:"drop", format:"fix"};
  return summary(best).revenue;
})();

const api = {LOADS, DAYS, RULES, revenue, dailyRevenue, stored, rebuild, ROWS, ACTIONS, ISSUES, outcome, summary, rowFor, CLEAN_REVENUE, REFERENCE, num};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.EC_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
