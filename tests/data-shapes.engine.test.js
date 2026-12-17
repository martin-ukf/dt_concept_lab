const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/data-shapes/engine.js");

test("one order, four shapes: all keep three lines when they fit", () => {
  const s = E.shapes(E.ORDERS[0], false);
  assert.equal(s.lineCount, 3);
  assert.equal(s.csv.lines.split("\n").length, 4);
  assert.equal(JSON.parse(s.json).lines.length, 3);
  assert.equal(s.jsonl.includes("\n"), false);
  assert.equal(s.wide.lost.length, 0);
  assert.equal(s.wide.cols.length, s.wide.row.length);
});

test("a fourth line is lost in the wide table but kept everywhere else", () => {
  const s = E.shapes(E.ORDERS[0], true);
  assert.equal(s.lineCount, 4);
  assert.equal(s.csv.lines.split("\n").length, 5);
  assert.equal(JSON.parse(s.json).lines.length, 4);
  assert.equal(s.wide.lost.length, 1);
  assert.equal(s.wide.lost[0].product, "Tape");
});

test("flatten: one row per order line", () => {
  const rows = E.flatten(E.ORDERS.slice(0, 3), "inner");
  assert.equal(rows.length, 6);
  assert.deepEqual(E.summary(rows), {rows: 6, orders: 3, revenue: 34});
});

test("an order with an empty list vanishes with an inner explode and survives a left one", () => {
  const inner = E.summary(E.flatten(E.ORDERS, "inner")), left = E.summary(E.flatten(E.ORDERS, "left"));
  assert.deepEqual(inner, {rows: 6, orders: 3, revenue: 34});
  assert.deepEqual(left, {rows: 7, orders: 4, revenue: 34});
});

test("schema on write: bad record rejected at load, extra field dropped, query works", () => {
  const r = E.simulate("write");
  assert.equal(r.loaded, 4);
  assert.deepEqual(r.rejected, [{id: 1007, reason: "qty"}]);
  assert.deepEqual(r.dropped, ["gift"]);
  assert.deepEqual(r.query, {ok: true, value: 7, when: "load"});
});

test("schema on read: everything loads, the query fails on the bad record", () => {
  const r = E.simulate("read");
  assert.equal(r.loaded, 5);
  assert.equal(r.rejected.length, 0);
  assert.equal(r.query.ok, false);
  assert.equal(r.query.error, 1007);
  assert.equal(r.query.when, "query");
});
