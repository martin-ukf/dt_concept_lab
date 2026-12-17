/* Simulated engine for the "incremental-cdc" chapter: four ways to load only what changed, run against
   a source that is changed in three awkward ways over three days. Browser: window.IC_ENGINE; Node: module.exports. */
(function(root){
const METHODS = ["full", "ts", "id", "cdc"];
const DAYS = [1, 2, 3];
/* opts: late (a row commits after the day-2 run but is stamped day 2), silent (a bulk fix changes a row without
   touching updated_at), del (a row is hard-deleted), lookback (days re-read by the timestamp method) */
const DEFAULT_OPTS = {late: true, silent: true, del: true, lookback: 0};
function eventsByDay(o){
  const ev = {1: [], 2: [], 3: []};
  ev[1].push({type:"insert", id:1, amount:10, ts:1}, {type:"insert", id:2, amount:7, ts:1}, {type:"insert", id:3, amount:12, ts:1});
  ev[2].push({type:"update", id:2, amount:9, ts:2}, {type:"insert", id:4, amount:5, ts:2});
  if(o.del) ev[2].push({type:"delete", id:3});
  const lateRow = {type:"insert", id:5, amount:8, ts:2};
  (o.late ? ev[3] : ev[2]).push(lateRow);
  ev[3].push({type:"update", id:1, amount:11, ts: o.silent ? null : 3});   /* ts null = updated_at is left as it was */
  return ev;
}
function apply(state, e){
  if(e.type === "delete"){ delete state[e.id]; return; }
  const old = state[e.id];
  state[e.id] = {id: e.id, amount: e.amount, ts: e.ts === null ? old.ts : e.ts};
}
const rowsOf = st => Object.values(st).sort((a, b) => a.id - b.id);

function simulate(method, opts){
  const o = {...DEFAULT_OPTS, ...(opts || {})};
  const ev = eventsByDay(o);
  const source = {}, target = {};
  let wm = 0, maxId = 0, totalRead = 0;
  const days = [];
  DAYS.forEach(d => {
    ev[d].forEach(e => apply(source, e));
    const src = rowsOf(source);
    let readIds = [], events = [];
    if(method === "full"){
      Object.keys(target).forEach(k => delete target[k]);
      src.forEach(r => { target[r.id] = {...r}; });
      readIds = src.map(r => r.id);
    } else if(method === "ts"){
      const cut = wm - o.lookback;
      const pick = src.filter(r => r.ts > cut);
      pick.forEach(r => { target[r.id] = {...r}; });
      readIds = pick.map(r => r.id);
      if(pick.length) wm = Math.max(wm, ...pick.map(r => r.ts));
    } else if(method === "id"){
      const pick = src.filter(r => r.id > maxId);
      pick.forEach(r => { target[r.id] = {...r}; });
      readIds = pick.map(r => r.id);
      if(pick.length) maxId = Math.max(maxId, ...pick.map(r => r.id));
    } else if(method === "cdc"){
      events = ev[d];
      events.forEach(e => apply(target, e));
      readIds = [];
    } else throw new Error("unknown method " + method);
    const readCount = method === "cdc" ? events.length : readIds.length;
    totalRead += readCount;
    const tgt = rowsOf(target);
    const missing = src.filter(r => !target[r.id]).map(r => r.id);
    const stale = src.filter(r => target[r.id] && target[r.id].amount !== r.amount).map(r => r.id);
    const ghost = tgt.filter(r => !source[r.id]).map(r => r.id);
    days.push({day: d, source: src, target: tgt, readIds, readCount, events, missing, stale, ghost, wrong: missing.length + stale.length + ghost.length});
  });
  return {method, opts: o, days, totalRead, wrongAfter3: days[2].wrong};
}
/* ---------- choosing a method ---------- */
const SCENARIOS = [
  {id:"s1", method:"id"},
  {id:"s2", method:"full"},
  {id:"s3", method:"ts"},
  {id:"s4", method:"cdc"}
];
const api = {METHODS, DAYS, DEFAULT_OPTS, eventsByDay, simulate, SCENARIOS};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.IC_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
