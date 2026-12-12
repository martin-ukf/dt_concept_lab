/* Run with: npm test  (or: node --test). Node 18 or newer, no dependencies. */
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/next-batch/engine.js");

const inc = (filter, write, look = 3) => E.run({mode: "inc", filter, write, look});
const issues = r => ({
  dup: r.rows.filter(x => x.st === "dup").length,
  stale: r.rows.filter(x => x.st === "stale").length,
  missing: r.missing.map(m => m.id)
});

test("every record in batch 2 gets the expected class", () => {
  const got = Object.fromEntries(E.BATCH.map(r => [r.id, E.classify(r)]));
  assert.deepEqual(got, {103: "changed", 107: "new", 101: "duplicate", 104: "late", 108: "new"});
});

test("source of truth holds each order once, in its latest version", () => {
  assert.equal(E.TRUTH.length, 8);
  assert.equal(E.TRUTH.find(r => r.id === 103).status, "delivered");
});

test("append everything: duplicate and stale rows", () => {
  const r = inc("all", "append");
  assert.deepEqual(issues(r), {dup: 1, stale: 1, missing: []});
  assert.equal(r.count, 10);
});

test("naive incremental (watermark + append): stale row and a lost late record", () => {
  assert.deepEqual(issues(inc("wm", "append")), {dup: 0, stale: 1, missing: [104]});
});

test("watermark + merge: no duplicates, but the late record is still lost", () => {
  assert.deepEqual(issues(inc("wm", "merge")), {dup: 0, stale: 0, missing: [104]});
});

test("lookback + merge is correct from a window of 3 days, not before", () => {
  assert.deepEqual(issues(inc("look", "merge", 3)), {dup: 0, stale: 0, missing: []});
  assert.deepEqual(issues(inc("look", "merge", 2)).missing, [104]);
});

test("merge without any filter is correct but rewrites a duplicate", () => {
  const r = inc("all", "merge");
  assert.deepEqual(issues(r), {dup: 0, stale: 0, missing: []});
  assert.equal(r.written, 5);
});

test("full reload is correct and writes the whole table", () => {
  const r = E.run({mode: "full"});
  assert.deepEqual(issues(r), {dup: 0, stale: 0, missing: []});
  assert.equal(r.written, E.TRUTH.length);
});

test("loading the same batch twice: merge is idempotent, append is not", () => {
  const twice = write => {
    const once = inc("all", write).rows.map(x => x.r);
    return once.length;
  };
  assert.equal(twice("merge"), 8);
  assert.ok(twice("append") > 8);
});
