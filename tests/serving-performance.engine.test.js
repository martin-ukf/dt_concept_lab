const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/serving-performance/engine.js");

test("index height", () => {
  assert.equal(E.indexHeight(1e3), 2); assert.equal(E.indexHeight(1e6), 3); assert.equal(E.indexHeight(1e8), 4); assert.equal(E.indexHeight(50), 1);
});
test("one customer", () => {
  assert.deepEqual(E.cost(1e3, "customer"), {scan: 10, index: 12, column: 20, best: ["scan"]});
  assert.deepEqual(E.cost(1e6, "customer").best, ["index"]);
  assert.equal(E.cost(1e6, "customer").index, 13);
});
test("one month and everything", () => {
  const m = E.cost(1e6, "month");
  assert.equal(m.scan, 10000); assert.equal(m.column, 2000); assert.equal(m.index, 30003); assert.deepEqual(m.best, ["column"]);
  const a = E.cost(1e6, "all"); assert.deepEqual(a.best, ["column"]); assert.ok(a.index > a.scan * 50);
});
test("the three predictions have three different answers", () => {
  const ans = E.PREDICT.map(p => E.cost(p.n, p.q).best);
  ans.forEach(a => assert.equal(a.length, 1));
  assert.equal(new Set(ans.map(a => a[0])).size, 3);
});
test("cost grows with size for each strategy", () => {
  E.SIZES.slice(1).forEach((n, i) => { const a = E.cost(E.SIZES[i], "month"), b = E.cost(n, "month"); assert.ok(b.scan > a.scan && b.column > a.column); });
});
test("pay in advance", () => {
  assert.equal(E.perDay(10, 1, false), 1000000);
  assert.equal(E.perDay(10, 1, true), 100400);
  assert.equal(E.breakEven(1), 2); assert.equal(E.breakEven(4), 5); assert.equal(E.breakEven(24), 25);
  for(const r of [1, 4, 24]){ const q = E.breakEven(r); assert.ok(E.perDay(q, r, true) < E.perDay(q, r, false)); assert.ok(E.perDay(q - 1, r, true) >= E.perDay(q - 1, r, false)); }
});
test("refresh policies", () => {
  assert.deepEqual(E.policy(4, false), {cost: 400000, maxStale: 6, avgStale: 3});
  assert.equal(E.policy(24, true).cost, 7200);
  assert.equal(E.cheapest(24), 1); assert.equal(E.cheapest(6), 4); assert.equal(E.cheapest(2), 12); assert.equal(E.cheapest(1), 24);
  E.NEEDS.forEach(n => assert.ok(E.policy(E.cheapest(n), false).maxStale <= n));
});
test("incremental refresh is much cheaper", () => { assert.ok(E.policy(24, true).cost < E.policy(1, false).cost); });
test("reverse ETL: insert duplicates, upsert does not", () => {
  let a = [], b = [];
  for(let i = 0; i < 3; i++){ a = E.sync(a, E.WAREHOUSE, "insert"); b = E.sync(b, E.WAREHOUSE, "upsert"); }
  assert.equal(a.length, 9); assert.equal(b.length, 3); assert.equal(E.duplicates(a), 3); assert.equal(E.duplicates(b), 0);
});
test("reverse ETL: a changed segment", () => {
  const wh2 = E.WAREHOUSE.map(r => r.id === 2 ? {id: 2, seg: "gold"} : r);
  let a = E.sync(E.sync([], E.WAREHOUSE, "insert"), wh2, "insert"), b = E.sync(E.sync([], E.WAREHOUSE, "upsert"), wh2, "upsert");
  assert.equal(E.conflicts(a), 1); assert.equal(E.conflicts(b), 0);
  assert.equal(b.find(r => r.id === 2).seg, "gold");
  assert.equal(E.WAREHOUSE[1].seg, "silver");
});
