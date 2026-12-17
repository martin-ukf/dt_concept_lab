/* Simulated engine for the "batch-streaming" chapter: latency needs versus complexity, event time versus
   processing time, and windows with allowed lateness. Browser: window.BS_ENGINE; Node: module.exports. */
(function(root){
/* ---------- how fresh must it be? ---------- */
/* latency: seconds until a new fact is visible. complexity: made-up 1 (simple) to 5 (hard to run). */
const APPROACHES = [
  {id:"daily",  latency:86400, complexity:1},
  {id:"hourly", latency:3600,  complexity:2},
  {id:"micro",  latency:60,    complexity:3},
  {id:"stream", latency:1,     complexity:5}
];
const NEEDS = [86400, 3600, 60, 1];
const fits = (a, need) => a.latency <= need;
/* the simplest approach that is fresh enough */
function simplestFit(need){
  return APPROACHES.filter(a => fits(a, need)).sort((x, y) => x.complexity - y.complexity)[0].id;
}
const CASES = [
  {id:"n1", need:86400},
  {id:"n2", need:900},
  {id:"n3", need:1},
  {id:"n4", need:3600}
];
/* ---------- event time versus processing time ---------- */
/* ten purchases happened at minutes 0..9. delays say how many minutes each took to arrive. */
const EVENT_MIN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const DELAYS = {
  inorder: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  slight:  [0, 1, 0, 2, 1, 0, 3, 0, 1, 2],
  late:    [0, 0, 7, 1, 0, 6, 0, 2, 0, 5]
};
const SCENARIOS = ["inorder", "slight", "late"];
const WINDOWS = [[0, 5], [5, 10], [10, 15]];
const arrivals = sc => EVENT_MIN.map((m, i) => m + DELAYS[sc][i]);
const inWin = (x, w) => x >= w[0] && x < w[1];
function byEventTime(){ return WINDOWS.map(w => EVENT_MIN.filter(m => inWin(m, w)).length); }
function byProcessingTime(sc){ const a = arrivals(sc); return WINDOWS.map(w => a.filter(x => inWin(x, w)).length); }
/* ---------- windows with allowed lateness ---------- */
/* a window by event time closes lateness minutes after its end; later events are dropped (or, with reemit, corrected later) */
const W2 = WINDOWS.slice(0, 2);
function windowResults(lateness, sc){
  sc = sc || "late";
  const a = arrivals(sc);
  return W2.map(w => {
    const ids = EVENT_MIN.map((m, i) => i).filter(i => inWin(EVENT_MIN[i], w));
    const counted = ids.filter(i => a[i] <= w[1] + lateness);
    const dropped = ids.filter(i => a[i] > w[1] + lateness);
    return {window: w, truth: ids.length, counted: counted.length, dropped: dropped.map(i => i + 1), availableAt: w[1] + lateness,
      complete: dropped.length === 0, lastArrival: Math.max(...ids.map(i => a[i]))};
  });
}
/* smallest lateness that makes every window complete */
function neededLateness(sc){
  sc = sc || "late";
  for(let l = 0; l <= 20; l++) if(windowResults(l, sc).every(r => r.complete)) return l;
  return null;
}
const api = {APPROACHES, NEEDS, fits, simplestFit, CASES, EVENT_MIN, DELAYS, SCENARIOS, WINDOWS, arrivals, byEventTime, byProcessingTime, windowResults, neededLateness};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.BS_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
