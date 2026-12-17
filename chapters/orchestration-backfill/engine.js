/* Simulated engine for the "orchestration-backfill" chapter: a week of daily runs as a dependency graph over time,
   failures and retries, a backfill of a date range, and the logical date of a run.
   Browser: window.OB_ENGINE; Node: module.exports. */
(function(root){
const JOBS = ["load", "transform", "report"];
const DAYS = [1, 2, 3, 4, 5, 6, 7];
const key = (job, day) => job + day;
/* dop = "depends on past": the transform of a day needs the transform of the previous day (a running total) */
function depsOf(job, day, dop){
  if(job === "load") return [];
  if(job === "transform") return [key("load", day)].concat(dop && day > 1 ? [key("transform", day - 1)] : []);
  if(job === "report") return [key("transform", day)];
  throw new Error("unknown job " + job);
}
/* run the week in schedule order. fail: {job, day} or null. Status: success | failed | skipped */
function schedule(fail, dop){
  const st = {};
  DAYS.forEach(d => JOBS.forEach(j => {
    const k = key(j, d);
    if(fail && fail.job === j && fail.day === d){ st[k] = "failed"; return; }
    st[k] = depsOf(j, d, dop).every(x => st[x] === "success") ? "success" : "skipped";
  }));
  return st;
}
const count = (st, what) => Object.values(st).filter(v => v === what).length;
/* retrying the failed job: it now succeeds, and every job that was skipped or failed gets its turn */
function retry(fail, dop){
  const before = schedule(fail, dop), after = schedule(null, dop);
  const reran = Object.keys(before).filter(k => before[k] !== "success");
  return {before, after, reran, runs: reran.length};
}
/* ---------- backfill ---------- */
const WRONG = {from: 2, to: 5};      /* the rule was wrong for these days */
function wrongDays(dop){
  const w = [];
  DAYS.forEach(d => { if((d >= WRONG.from && d <= WRONG.to) || (dop && d > WRONG.to)) w.push(d); });
  return w;
}
/* rerun transform and report for days a..b (raw data is kept, so no new load).
   idem: a rerun replaces the day's rows (true) or appends to them (false) */
function backfill(a, b, dop, idem){
  if(a > b) [a, b] = [b, a];
  const wrong = new Set(wrongDays(dop));
  const days = DAYS.map(d => {
    const w = wrong.has(d), re = d >= a && d <= b;
    let state;
    if(w && re) state = idem ? "fixed" : "doubled";
    else if(w) state = "stale";
    else if(re) state = idem ? "wasted" : "doubled";
    else state = "ok";
    return {day: d, wrong: w, reran: re, state};
  });
  return {a, b, days, runs: (b - a + 1) * 2, fixedAll: days.every(x => ["fixed", "ok", "wasted"].includes(x.state)),
    stale: days.filter(x => x.state === "stale").map(x => x.day), doubled: days.filter(x => x.state === "doubled").map(x => x.day)};
}
/* ---------- logical date ---------- */
/* a daily run at 02:00 on day R processes the interval that just ended: day R-1. A retry or a backfill keeps its own logical date. */
const LOGICAL = [
  {id:"l1", runDay:5, answer:4},
  {id:"l2", runDay:7, answer:3},
  {id:"l3", runDay:9, answer:2}
];
const api = {JOBS, DAYS, key, depsOf, schedule, count, retry, WRONG, wrongDays, backfill, LOGICAL};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.OB_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
