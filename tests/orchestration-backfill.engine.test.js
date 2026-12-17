const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/orchestration-backfill/engine.js");
const F = {job: "load", day: 3};

test("no failure: all 21 runs succeed", () => {
  const s = E.schedule(null, false);
  assert.equal(E.count(s, "success"), 21);
});
test("a failed load skips only its own day when days are independent", () => {
  const s = E.schedule(F, false);
  assert.equal(E.count(s, "failed"), 1); assert.equal(E.count(s, "skipped"), 2); assert.equal(E.count(s, "success"), 18);
  assert.equal(s.transform4, "success");
});
test("with depends-on-past the failure cascades to every later day", () => {
  const s = E.schedule(F, true);
  assert.equal(E.count(s, "failed"), 1); assert.equal(E.count(s, "skipped"), 10); assert.equal(s.transform4, "skipped"); assert.equal(s.report7, "skipped");
  assert.equal(s.load4, "success");
});
test("retry: 3 runs when independent, 11 with depends-on-past", () => {
  assert.equal(E.retry(F, false).runs, 3);
  assert.equal(E.retry(F, true).runs, 11);
  assert.equal(E.count(E.retry(F, true).after, "success"), 21);
});
test("wrong days: the range, plus later days when each day depends on the previous", () => {
  assert.deepEqual(E.wrongDays(false), [2, 3, 4, 5]);
  assert.deepEqual(E.wrongDays(true), [2, 3, 4, 5, 6, 7]);
});
test("backfill of 2-5 repairs everything when days are independent, not with depends-on-past", () => {
  assert.equal(E.backfill(2, 5, false, true).fixedAll, true);
  const r = E.backfill(2, 5, true, true);
  assert.equal(r.fixedAll, false); assert.deepEqual(r.stale, [6, 7]);
  assert.equal(E.backfill(2, 7, true, true).fixedAll, true);
});
test("a backfill that is too small leaves stale days; too big is wasted but harmless", () => {
  assert.deepEqual(E.backfill(2, 4, false, true).stale, [5]);
  const big = E.backfill(1, 7, false, true);
  assert.equal(big.fixedAll, true); assert.equal(big.days[0].state, "wasted");
});
test("not idempotent: the rerun days are doubled and nothing is fixed", () => {
  const r = E.backfill(2, 5, false, false);
  assert.equal(r.fixedAll, false); assert.deepEqual(r.doubled, [2, 3, 4, 5]);
});
test("runs in a backfill: two per day", () => { assert.equal(E.backfill(2, 5, false, true).runs, 8); });
test("logical dates: a run covers the interval that just ended", () => {
  assert.equal(E.LOGICAL[0].answer, E.LOGICAL[0].runDay - 1);
  assert.equal(E.LOGICAL.length, 3);
});
