const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/data-quality/engine.js");
const fired = inj => E.runTests(E.dataset(inj)).filter(r => !r.pass).map(r => r.id);

test("clean data: every test passes and the revenue is 61", () => {
  assert.deepEqual(fired([]), []);
  assert.equal(E.TRUE_REVENUE, 61);
});
test("each injection fires exactly its test", () => {
  E.INJECTIONS.filter(i => i.test).forEach(i => assert.deepEqual(fired([i.id]), [i.test], i.id));
});
test("a negative amount fires no test", () => { assert.deepEqual(fired(["p5"]), []); });
test("an empty customer fires not_null but not relationships", () => {
  assert.deepEqual(fired(["p2"]), ["not_null"]);
});
test("a test returns the violating rows", () => {
  const r = E.runTests(E.dataset(["p3"])).find(x => x.id === "relationships");
  assert.deepEqual(r.violating.map(x => x.rid), ["o6"]);
  assert.equal(r.pass, false);
  const u = E.runTests(E.dataset(["p1"])).find(x => x.id === "unique");
  assert.deepEqual(u.violating.map(x => x.rid), ["o9"]);
});
test("incidents: four are covered by a basic test, two need a new one", () => {
  assert.equal(E.INCIDENTS.filter(i => i.test === "new").length, 2);
  E.INCIDENTS.filter(i => i.test !== "new").forEach(i => assert.ok(E.TESTS.includes(i.test)));
});
test("policy: any error stops the pipeline", () => {
  const p = E.allPolicy("warn"); p.unique = "error";
  const r = E.policyRun(p);
  assert.equal(r.blocked, true); assert.equal(r.reportsSkipped, 3); assert.equal(r.revenue, null);
});
test("policy: all warnings let every bad row through, and revenue is wrong", () => {
  const r = E.policyRun(E.allPolicy("warn"));
  assert.equal(r.blocked, false); assert.equal(r.revenue, 73); assert.equal(r.revenueError, 12); assert.equal(r.flagged, 4);
});
test("policy: quarantining the duplicate fixes the revenue", () => {
  const p = E.allPolicy("warn"); p.unique = "quarantine";
  const r = E.policyRun(p);
  assert.equal(r.revenue, 61); assert.equal(r.revenueError, 0); assert.equal(r.quarantined.length, 1); assert.equal(r.flagged, 3);
});
test("policy: quarantining everything removes the bad rows but loses real sales", () => {
  const r = E.policyRun(E.allPolicy("quarantine"));
  assert.equal(r.flagged, 0); assert.equal(r.quarantined.length, 4);
  assert.equal(r.revenue, 61 - 5 - 9 - 6); assert.equal(r.revenueError, -20);
});
