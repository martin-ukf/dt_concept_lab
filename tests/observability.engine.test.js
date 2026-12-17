const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/observability/engine.js");

test("each incident is caught by at least one check", () => { E.INCIDENTS.forEach(i => assert.ok(E.caughtBy(i.id).length >= 1)); });
test("only duplicate keys are caught by the usual tests", () => {
  assert.deepEqual(E.INCIDENTS.filter(i => E.caughtByTests(i.id)).map(i => i.id), ["dupes"]);
});
test("the volume monitor sees late and duplicated data, the schema monitor sees a new column", () => {
  assert.deepEqual(E.caughtBy("late"), ["freshness", "volume"]);
  assert.deepEqual(E.caughtBy("newcol"), ["schema"]);
});
test("freshness status", () => {
  assert.equal(E.freshness(5, 6), "ok"); assert.equal(E.freshness(6, 6), "ok"); assert.equal(E.freshness(7, 6), "late"); assert.equal(E.freshness(12, 6), "late"); assert.equal(E.freshness(13, 6), "stale");
});
test("the series has a weekly pattern and one drop", () => {
  assert.equal(E.SERIES.length, 14);
  assert.ok(E.SERIES[5] < 700 && E.SERIES[6] < 700 && E.SERIES[12] < 700 && E.SERIES[13] < 700);
  assert.equal(E.SERIES[E.INCIDENT_DAY], 480);
});
test("a flat baseline gives false alarms at 20 percent", () => {
  const a = E.alerts(20, "flat"); assert.deepEqual(a.days, [10, 11, 12, 13]); assert.equal(a.caught, true); assert.equal(a.falseAlarms, 3);
});
test("a flat baseline needs 30 percent to be quiet, and 50 misses the drop", () => {
  const q = E.alerts(30, "flat"); assert.equal(q.falseAlarms, 0); assert.equal(q.caught, true);
  const m = E.alerts(50, "flat"); assert.equal(m.caught, false);
});
test("a same-weekday baseline is quiet at 5 percent and still catches the drop", () => {
  const a = E.alerts(5, "weekday"); assert.deepEqual(a.days, [10]); assert.equal(a.falseAlarms, 0);
  assert.equal(E.alerts(50, "weekday").caught, true);
});
test("tighter thresholds never alert less", () => {
  ["flat", "weekday"].forEach(m => { let prev = Infinity; E.THRESHOLDS.forEach(t => { const n = E.alerts(t, m).days.length; assert.ok(n <= prev); prev = n; }); });
});
