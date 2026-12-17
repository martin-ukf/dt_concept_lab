const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/incremental-cdc/engine.js");
const run = (m, o) => E.simulate(m, o);

test("full reload and CDC are exact on every day", () => {
  ["full", "cdc"].forEach(m => run(m).days.forEach(d => assert.equal(d.wrong, 0, m + " day " + d.day)));
});
test("timestamp watermark: ghost row after the delete, and after day 3 a missing late row and a stale silent update", () => {
  const r = run("ts");
  assert.deepEqual(r.days[1].ghost, [3]); assert.equal(r.days[1].wrong, 1);
  const d3 = r.days[2];
  assert.deepEqual(d3.missing, [5]); assert.deepEqual(d3.stale, [1]); assert.deepEqual(d3.ghost, [3]);
  assert.equal(r.wrongAfter3, 3);
});
test("id watermark: sees new rows, misses updates and deletes", () => {
  const r = run("id"), d3 = r.days[2];
  assert.deepEqual(d3.missing, []); assert.deepEqual(d3.stale, [1, 2]); assert.deepEqual(d3.ghost, [3]);
  assert.equal(r.wrongAfter3, 3);
});
test("a one-day lookback catches the late row but not the silent update or the delete", () => {
  const r = run("ts", {lookback: 1}), d3 = r.days[2];
  assert.deepEqual(d3.missing, []); assert.deepEqual(d3.stale, [1]); assert.deepEqual(d3.ghost, [3]);
  assert.equal(r.wrongAfter3, 2);
});
test("without the awkward behaviours the timestamp watermark is exact", () => {
  assert.equal(run("ts", {late: false, silent: false, del: false}).wrongAfter3, 0);
});
test("a silent update alone breaks only the timestamp watermark and the id watermark", () => {
  const off = {late: false, silent: true, del: false};
  const w = Object.fromEntries(E.METHODS.map(m => [m, run(m, off).wrongAfter3]));
  assert.equal(w.full, 0); assert.equal(w.cdc, 0); assert.ok(w.ts > 0); assert.ok(w.id > 0);
});
test("rows read: full reloads everything, the others read less", () => {
  assert.equal(run("full").totalRead, 3 + 3 + 4);
  assert.equal(run("ts").totalRead, 3 + 2 + 0);
  assert.equal(run("id").totalRead, 3 + 1 + 1);
  assert.equal(run("cdc").totalRead, 3 + 3 + 2);
});
test("scenarios cover four different methods", () => {
  assert.equal(new Set(E.SCENARIOS.map(s => s.method)).size, 4);
});
