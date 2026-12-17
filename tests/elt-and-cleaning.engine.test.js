const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/elt-and-cleaning/engine.js");

test("daily revenue under both rules", () => {
  assert.deepEqual(E.dailyRevenue("A"), [12, 6, 14]);
  assert.deepEqual(E.dailyRevenue("B"), [16, 8, 17]);
});
test("ETL keeps only the result, ELT also keeps the raw rows", () => {
  assert.equal(E.stored("etl").raw, 0);
  assert.equal(E.stored("elt").raw, 8);
  assert.deepEqual(E.stored("elt").tables, ["raw_orders", "daily_revenue"]);
});
test("rule change: ELT rebuilds every day, ETL only the days the source still has", () => {
  const elt = E.rebuild("elt"), etl = E.rebuild("etl");
  assert.deepEqual(elt.rebuilt, [1, 2, 3]); assert.equal(elt.consistent, true); assert.equal(elt.total, elt.expected);
  assert.deepEqual(etl.rebuilt, [3]); assert.deepEqual(etl.stale, [1, 2]); assert.equal(etl.consistent, false);
  assert.equal(etl.total, 12 + 6 + 17); assert.equal(etl.expected, 41);
});
test("a source that still has everything lets ETL rebuild too", () => {
  assert.equal(E.rebuild("etl", [1, 2, 3]).consistent, true);
});
test("cleaning: five issues, every issue has a sound choice", () => {
  assert.equal(E.ISSUES.length, 5);
  E.ISSUES.forEach(i => assert.ok(E.ACTIONS.some(a => E.outcome(i, a).verdict === "ok"), i));
});
test("dropping a row removes its revenue without a trace", () => {
  const s = E.summary({missing: "drop"});
  assert.equal(s.silentLoss, 1); assert.equal(s.visibleRejects, 0); assert.equal(s.revenue, 10.5);
});
test("quarantine keeps the row visible", () => {
  const s = E.summary({negative: "quarantine"});
  assert.equal(s.quarantined, 1); assert.equal(s.quarantineRows[0].row.id, 1004); assert.equal(s.silentLoss, 0);
});
test("the sound choices give the reference revenue", () => {
  assert.equal(E.REFERENCE, 34.5);
  const all = {missing: "default", case: "fix", negative: "fix", duplicate: "drop", format: "fix"};
  const s = E.summary(all);
  assert.equal(s.revenue, 34.5); assert.equal(s.kept, 5); assert.equal(s.dropped, 1);
});
test("keeping a duplicate double counts it", () => {
  assert.equal(E.summary({duplicate: "fix"}).revenue, 21);
});
test("a decimal comma is read as a number", () => { assert.equal(E.num("9,00"), 9); });
