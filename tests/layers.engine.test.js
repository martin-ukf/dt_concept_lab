const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/layers/engine.js");

test("raw keeps everything, including the duplicate", () => {
  assert.equal(E.stage("raw").rows.length, 5);
});
test("staging renames, casts, tidies case and removes the duplicate", () => {
  const s = E.stage("staging");
  assert.deepEqual(s.cols, ["order_id", "customer", "amount", "order_date"]);
  assert.equal(s.rows.length, 4);
  assert.deepEqual(s.rows.map(r => r[1]), ["Anna", "Boris", "Cleo", "Anna"]);
  s.rows.forEach(r => assert.equal(typeof r[2], "number"));
});
test("marts answer a business question on clean data", () => {
  assert.deepEqual(E.stage("marts").rows, [["Anna", 15], ["Boris", 7], ["Cleo", 12]]);
});
test("operations: counts per layer and layers are valid", () => {
  const c = l => E.OPERATIONS.filter(o => o.layer === l).length;
  assert.equal(c("raw"), 2); assert.equal(c("staging"), 3); assert.equal(c("marts"), 3);
  E.OPERATIONS.forEach(o => assert.ok(E.LAYERS.includes(o.layer)));
});
test("changes: kinds and fix layers", () => {
  const k = E.CHANGES.map(c => c.kind);
  assert.equal(k.filter(x => x === "loud").length, 2);
  assert.equal(k.filter(x => x === "silent").length, 2);
  assert.equal(k.filter(x => x === "none").length, 2);
  E.CHANGES.forEach(c => assert.ok(["raw", "staging", "marts", "none"].includes(c.fix)));
  assert.ok(!E.CHANGES.some(c => c.fix === "raw"));
});
test("a renamed column: one edit when layered, one per report reading it otherwise", () => {
  const c = E.CHANGES[0];
  assert.deepEqual(E.hitReports(c).sort(), ["active_customers", "revenue_by_customer", "top_customers"]);
  assert.deepEqual(E.impact("layered", c).edits, ["stg_orders"]);
  assert.equal(E.impact("big", c).edits.length, 3);
});
test("a loud failure in staging stops every report built on it", () => {
  const w = E.impact("layered", E.CHANGES[0]).wrong;
  assert.equal(w.length, 1 + E.REPORTS.length);
});
test("a silent change only gives wrong numbers where the column is used", () => {
  const c = E.CHANGES[2];
  assert.equal(E.hitReports(c).length, 4);
  assert.equal(E.impact("layered", c).wrong.length, 1 + 4);
  assert.equal(E.impact("big", c).edits.length, 4);
});
test("a new unused column breaks nothing and needs no edit", () => {
  ["big", "layered"].forEach(d => assert.deepEqual(E.impact(d, E.CHANGES[1]), {wrong: [], edits: []}));
});
test("a new business definition is edited in one mart in both designs", () => {
  ["big", "layered"].forEach(d => assert.deepEqual(E.impact(d, E.CHANGES[4]), {wrong: [], edits: ["active_customers"]}));
});
test("medallion names map one to one", () => {
  assert.deepEqual(E.LAYERS.map(l => E.MEDALLION[l]), ["bronze", "silver", "gold"]);
});
