const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/batch-streaming/engine.js");

test("simplest approach that is fresh enough", () => {
  assert.equal(E.simplestFit(86400), "daily");
  assert.equal(E.simplestFit(3600), "hourly");
  assert.equal(E.simplestFit(900), "micro");
  assert.equal(E.simplestFit(60), "micro");
  assert.equal(E.simplestFit(1), "stream");
});
test("fresher approaches are more complex", () => {
  const a = E.APPROACHES;
  for(let i = 1; i < a.length; i++){ assert.ok(a[i].latency < a[i - 1].latency); assert.ok(a[i].complexity > a[i - 1].complexity); }
});
test("the four cases have four different answers", () => {
  assert.equal(new Set(E.CASES.map(c => E.simplestFit(c.need))).size, 4);
});
test("event time counts do not depend on arrival order", () => {
  assert.deepEqual(E.byEventTime(), [5, 5, 0]);
});
test("processing time counts change with arrival", () => {
  assert.deepEqual(E.byProcessingTime("inorder"), [5, 5, 0]);
  assert.deepEqual(E.byProcessingTime("slight"), [3, 6, 1]);
  assert.deepEqual(E.byProcessingTime("late"), [4, 4, 2]);
  E.SCENARIOS.forEach(s => assert.equal(E.byProcessingTime(s).reduce((x, y) => x + y, 0), 10));
});
test("allowed lateness: more waiting, more complete, later result", () => {
  const r0 = E.windowResults(0), r2 = E.windowResults(2), r4 = E.windowResults(4);
  assert.deepEqual(r0.map(r => r.counted), [4, 3]);
  assert.deepEqual(r2.map(r => r.counted), [4, 4]);
  assert.deepEqual(r4.map(r => r.counted), [5, 5]);
  assert.deepEqual(r0[0].dropped, [3]); assert.deepEqual(r0[1].dropped, [6, 10]);
  assert.equal(r0[0].availableAt, 5); assert.equal(r4[1].availableAt, 14);
});
test("the needed lateness is the delay of the latest event of any window", () => {
  assert.equal(E.neededLateness("late"), 4);
  assert.equal(E.neededLateness("inorder"), 0);
  assert.equal(E.neededLateness("slight"), 1);
});
