/* Simulated engine for the "observability" chapter: which check notices which incident, freshness against an
   agreement, and alert thresholds on a series with a weekly pattern. Browser: window.OB2_ENGINE; Node: module.exports. */
(function(root){
/* ---------- 1. tests versus monitors ---------- */
const CHECKS = ["tests", "freshness", "volume", "schema", "distribution"];
/* tests = the usual data tests written in advance: not null and unique on the key */
const INCIDENTS = [
  {id:"late",   detects:{tests:false, freshness:true,  volume:true,  schema:false, distribution:false}},
  {id:"drop",   detects:{tests:false, freshness:false, volume:true,  schema:false, distribution:false}},
  {id:"dupes",  detects:{tests:true,  freshness:false, volume:true,  schema:false, distribution:false}},
  {id:"newcol", detects:{tests:false, freshness:false, volume:false, schema:true,  distribution:false}},
  {id:"nulls",  detects:{tests:false, freshness:false, volume:false, schema:false, distribution:true}}
];
const caughtBy = id => CHECKS.filter(c => INCIDENTS.find(i => i.id === id).detects[c]);
const caughtByTests = id => INCIDENTS.find(i => i.id === id).detects.tests;
/* ---------- 2. freshness ---------- */
const SLAS = [1, 6, 24];
function freshness(hoursSince, sla){ return hoursSince <= sla ? "ok" : hoursSince <= 2 * sla ? "late" : "stale"; }
/* ---------- 3. thresholds ---------- */
const SERIES = [1000, 1020, 990, 1010, 980, 600, 620, 1005, 995, 1015, 480, 1010, 610, 590];
const INCIDENT_DAY = 10, FIRST = 7;
const THRESHOLDS = [5, 10, 20, 30, 40, 50];
const deviation = (day, mode) => {
  const v = SERIES[day];
  const base = mode === "weekday" ? SERIES[day - 7] : SERIES.slice(day - 7, day).reduce((s, x) => s + x, 0) / 7;
  return Math.abs(v - base) / base * 100;
};
function alerts(threshold, mode){
  const days = [];
  for(let d = FIRST; d < SERIES.length; d++) if(deviation(d, mode) > threshold) days.push(d);
  return {days, caught: days.includes(INCIDENT_DAY), falseAlarms: days.filter(d => d !== INCIDENT_DAY).length};
}
const api = {CHECKS, INCIDENTS, caughtBy, caughtByTests, SLAS, freshness, SERIES, INCIDENT_DAY, FIRST, THRESHOLDS, deviation, alerts};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.OB2_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
