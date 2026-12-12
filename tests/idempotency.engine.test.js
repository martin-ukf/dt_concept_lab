/* Run with: npm test  (or: node --test). */
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/idempotency/engine.js");

const run = (write, total, tx, crash, restart) => E.runScenario({write, total, tx, crash, restart});

test("a clean first run gives the expected table and total", () => {
  const r = run("merge", "recompute", "none", "none", "resume");
  assert.equal(r.afterA1.table.length, 7);
  assert.equal(r.mid.ok, true);
  assert.equal(E.EXPECTED_TOTAL, 215);
});

test("the four prediction cases of the chapter", () => {
  assert.equal(run("append", "recompute", "none", "c2", "start").verdict.category, "rows");
  assert.equal(run("merge", "recompute", "none", "c2", "start").verdict.category, "correct");
  assert.equal(run("merge", "add", "none", "c4", "resume").verdict.category, "total");
  assert.equal(run("delins", "recompute", "none", "c3", "resume").verdict.category, "correct");
});

test("append duplicates rows after a crash in B, details of the duplicates", () => {
  const r = run("append", "recompute", "none", "c2", "start");
  assert.deepEqual(r.verdict.dup, [201, 202]);
  assert.equal(r.verdict.rows, 9);
});

test("a crash in step B without a transaction leaves half a batch visible", () => {
  const r = run("delins", "recompute", "none", "c2", "start");
  assert.equal(r.mid.halfLoaded, true);
  assert.equal(r.mid.batchRows, 2);
});

test("a transaction around step B rolls the half batch back", () => {
  const r = run("delins", "recompute", "step", "c2", "start");
  assert.equal(r.mid.halfLoaded, false);
  assert.equal(r.mid.batchRows, 0);
  assert.equal(r.verdict.ok, true);
});

test("merge + recompute is safe at every crash point and either restart", () => {
  for(const tx of E.TXS) for(const restart of E.RESTARTS) for(const crash of E.CRASHES)
    assert.equal(run("merge", "recompute", tx, crash, restart).verdict.ok, true, [tx, restart, crash].join());
});

test("delete+insert + recompute is safe at every crash point and either restart", () => {
  for(const tx of E.TXS) for(const restart of E.RESTARTS) for(const crash of E.CRASHES)
    assert.equal(run("delins", "recompute", tx, crash, restart).verdict.ok, true, [tx, restart, crash].join());
});

test("append is only safe when the crash happens before anything was written", () => {
  const cat = crash => run("append", "recompute", "none", crash, "start").verdict.category;
  assert.equal(cat("c1"), "correct");
  for(const c of ["none", "c2", "c3", "c4"]) assert.equal(cat(c), "rows", c);
});

test("adding to the total breaks any restart that repeats step C", () => {
  assert.equal(run("merge", "add", "none", "c4", "start").verdict.category, "total");
  assert.equal(run("delins", "add", "none", "none", "start").verdict.category, "total");
});

test("a log guard makes even non-idempotent steps safe when the run is started twice", () => {
  const r = run("append", "add", "none", "none", "resume");
  assert.equal(r.verdict.ok, true);
  assert.equal(r.from, E.STEPS.length);
});

test("a log guard alone does not protect against a gap between a step and its log entry", () => {
  assert.equal(run("append", "recompute", "none", "c3", "resume").verdict.category, "rows");
  assert.equal(run("append", "recompute", "stepLog", "c3", "resume").verdict.ok, true);
  assert.equal(run("merge", "add", "none", "c4", "resume").verdict.category, "total");
  assert.equal(run("merge", "add", "stepLog", "c4", "resume").verdict.ok, true);
});

test("matrix has one row per write mode and one column per crash scenario", () => {
  const m = E.matrix({total: "recompute", tx: "none", restart: "start"});
  assert.equal(m.length, 3);
  assert.equal(m[0].cells.length, 5);
  assert.equal(m.find(r => r.write === "merge").cells.every(c => c.category === "correct"), true);
});

test("stepThrough returns the state after n steps of a normal run", () => {
  assert.equal(E.stepThrough(0).state.table.length, 2);
  assert.equal(E.stepThrough(2).state.table.length, 7);
  assert.equal(E.stepThrough(3).state.total, 215);
  assert.equal(E.stepThrough(4).state.log.D, true);
});
