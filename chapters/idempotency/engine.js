/* Simulated engine for the "idempotency" chapter.
   A four-step pipeline (A read file, B write rows, C refresh daily total, D mark done) that can crash
   at chosen points and be restarted. Pure functions on made-up data: no DOM, no database.
   Works in the browser (window.ID_ENGINE) and in Node (module.exports). */
(function(root){
const BID = "b2";
const HISTORY = [
  {id:101, cust:"Anna",  amount:40, batch:"b1"},
  {id:102, cust:"Boris", amount:25, batch:"b1"}
];
const FILE = [
  {id:201, cust:"Cleo",  amount:10},
  {id:202, cust:"Dan",   amount:20},
  {id:203, cust:"Eva",   amount:30},
  {id:204, cust:"Farid", amount:40},
  {id:205, cust:"Gita",  amount:50}
].map(r => ({...r, batch:BID}));
const STEPS = ["A","B","C","D"];
const WRITES = ["append","merge","delins"];
const TOTALS = ["add","recompute"];
const TXS = ["none","step","stepLog"];
const CRASHES = ["none","c1","c2","c3","c4"];   // none = no crash, but the run is started twice
const RESTARTS = ["start","resume"];

const sum = rows => rows.reduce((s, r) => s + r.amount, 0);
const EXPECTED_TOTAL = sum(HISTORY) + sum(FILE);
const clone = x => JSON.parse(JSON.stringify(x));
const freshState = () => ({table: HISTORY.map(r => ({...r})), total: sum(HISTORY), log: {A:false,B:false,C:false,D:false}});

function writeRow(st, row, mode){
  if(mode === "merge"){
    const i = st.table.findIndex(r => r.id === row.id);
    if(i >= 0){ st.table[i] = {...row}; return; }
  }
  st.table.push({...row});
}

/* Run steps from index `from` until the end, `until` steps, or a crash.
   crash: null | "c1" (in A) | "c2" (in B after 2 rows) | "c3" (B done, log not updated) | "c4" (C done, log not updated)
   cfg: {write, total, tx}. Mutates st. Returns one status entry per step. */
function runAttempt(st, from, crash, cfg, until){
  const lim = until === undefined ? STEPS.length : until;
  const out = [];
  let crashed = false;
  for(let i = 0; i < STEPS.length; i++){
    const s = STEPS[i];
    if(crashed || i >= lim){ out.push({step:s, status:"notrun"}); continue; }
    if(i < from){ out.push({step:s, status:"skipped"}); continue; }

    if(s === "A"){
      if(crash === "c1"){ crashed = true; out.push({step:s, status:"crashed"}); continue; }
      st.log.A = true; out.push({step:s, status:"done"}); continue;
    }

    if(s === "B"){
      const atomic = cfg.tx !== "none";
      const pending = [];
      const apply = fn => atomic ? pending.push(fn) : fn();
      if(cfg.write === "delins") apply(() => { st.table = st.table.filter(r => r.batch !== BID); });
      let k = 0, hit = false;
      for(const row of FILE){
        if(crash === "c2" && k === 2){ hit = true; break; }
        apply(() => writeRow(st, row, cfg.write)); k++;
      }
      if(hit){ crashed = true; out.push({step:s, status:"crashed", rows:k, rolledBack:atomic}); continue; }
      if(crash === "c3"){
        const rolledBack = cfg.tx === "stepLog";
        if(!rolledBack) pending.forEach(f => f());
        crashed = true; out.push({step:s, status:"crashed", rows:FILE.length, rolledBack}); continue;
      }
      pending.forEach(f => f());
      st.log.B = true; out.push({step:s, status:"done"}); continue;
    }

    if(s === "C"){
      const effect = () => { st.total = cfg.total === "add" ? st.total + sum(FILE) : sum(st.table); };
      if(crash === "c4"){
        const rolledBack = cfg.tx === "stepLog";
        if(!rolledBack) effect();
        crashed = true; out.push({step:s, status:"crashed", rolledBack}); continue;
      }
      effect(); st.log.C = true; out.push({step:s, status:"done"}); continue;
    }

    st.log.D = true; out.push({step:s, status:"done"});
  }
  return out;
}

/* Compare a final state with what a single correct run would give. */
function judge(st){
  const count = {};
  st.table.forEach(r => { count[r.id] = (count[r.id] || 0) + 1; });
  const ids = HISTORY.concat(FILE).map(r => r.id);
  const dup = ids.filter(id => count[id] > 1);
  const missing = ids.filter(id => !count[id]);
  const rowsOk = !dup.length && !missing.length && st.table.length === ids.length;
  const totalOk = st.total === EXPECTED_TOTAL;
  const batchRows = st.table.filter(r => r.batch === BID).length;
  return {
    dup, missing, rows: st.table.length, expectedRows: ids.length,
    total: st.total, expectedTotal: EXPECTED_TOTAL,
    rowsOk, totalOk, ok: rowsOk && totalOk,
    category: !rowsOk ? "rows" : (!totalOk ? "total" : "correct"),
    batchRows, halfLoaded: batchRows > 0 && batchRows < FILE.length
  };
}

/* Attempt 1 (with the chosen crash, or none), then attempt 2 (restart, or an accidental second run). */
function runScenario(cfg){
  const st = freshState();
  const initial = clone(st);
  const steps1 = runAttempt(st, 0, cfg.crash === "none" ? null : cfg.crash, cfg);
  const afterA1 = clone(st);
  const crashed = steps1.some(x => x.status === "crashed");
  let from = 0;
  if(cfg.restart === "resume"){
    const idx = STEPS.findIndex(s => !st.log[s]);
    from = idx === -1 ? STEPS.length : idx;
  }
  const steps2 = runAttempt(st, from, null, cfg);
  return {
    initial, afterA1, final: clone(st), crashed, from,
    attempts: [steps1, steps2],
    mid: judge(afterA1), verdict: judge(st)
  };
}

/* One row per write mode, one column per crash scenario, other settings taken from cfg. */
function matrix(cfg){
  return WRITES.map(w => ({write: w, cells: CRASHES.map(c => {
    const r = runScenario({...cfg, write: w, crash: c});
    return {crash: c, category: r.verdict.category, halfLoaded: r.mid.halfLoaded};
  })}));
}

/* State after running the first n steps of a normal run (used by the step-through widget). */
function stepThrough(n){
  const st = freshState();
  const steps = runAttempt(st, 0, null, {write:"merge", total:"recompute", tx:"none"}, n);
  return {state: clone(st), steps};
}

const api = {BID, HISTORY, FILE, STEPS, WRITES, TOTALS, TXS, CRASHES, RESTARTS, EXPECTED_TOTAL,
             freshState, runAttempt, runScenario, judge, matrix, stepThrough};
if(typeof module !== "undefined" && module.exports) module.exports = api; else root.ID_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
