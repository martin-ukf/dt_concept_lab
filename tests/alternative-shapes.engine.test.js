const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/alternative-shapes/engine.js");

test("table counts", () => {
  assert.deepEqual(E.SHAPES.map(s => E.tables(s)), [3, 6, 1, 6, 1]);
});
test("every shape holds all six sales lines or a summary of them", () => {
  assert.equal(E.build("star").fact_sales.rows.length, 6);
  assert.equal(E.build("wide").sales_wide.rows.length, 6);
  assert.equal(E.build("vault").link_sale.rows.length, 6);
  assert.equal(E.build("feature").customer_features.rows.length, 3);
});
test("feature totals are right", () => {
  const f = E.build("feature").customer_features.rows;
  assert.deepEqual(f, [[1, 2, 25, 15], [2, 2, 20, 12], [3, 2, 29, 20]]);
});
test("joins and which shapes can answer the question", () => {
  assert.deepEqual(E.SHAPES.map(s => E.joins(s)), [2, 5, 0, 5, null]);
  assert.deepEqual(E.SHAPES.map(s => E.answers(s)), [true, true, true, true, false]);
});
test("snowflake keeps repeated text once", () => {
  assert.ok(E.textValues("snowflake") < E.textValues("wide"));
  assert.equal(E.textValues("wide"), 6 * 5);
});
test("renaming a category", () => {
  assert.deepEqual(E.change("star", "rename"), {updated: 2, inserted: 0});
  assert.deepEqual(E.change("snowflake", "rename"), {updated: 1, inserted: 0});
  assert.deepEqual(E.change("wide", "rename"), {updated: 4, inserted: 0});
  assert.deepEqual(E.change("vault", "rename"), {updated: 0, inserted: 2});
  assert.equal(E.change("feature", "rename").na, true);
});
test("moving a customer", () => {
  assert.deepEqual(E.change("star", "move"), {updated: 1, inserted: 0});
  assert.deepEqual(E.change("snowflake", "move"), {updated: 1, inserted: 0});
  assert.deepEqual(E.change("wide", "move"), {updated: 2, inserted: 0});
  assert.deepEqual(E.change("vault", "move"), {updated: 0, inserted: 1});
});
test("vault keeps history", () => {
  assert.equal(E.vaultHistory(false).length, 1);
  assert.equal(E.vaultHistory(true).length, 2);
  assert.equal(E.vaultHistory(true)[0][3], "Paris");
});
test("situations use five different shapes", () => {
  assert.equal(new Set(E.SITUATIONS.map(s => s.answer)).size, 5);
  E.SITUATIONS.forEach(s => assert.ok(E.SHAPES.includes(s.answer)));
});
test("patterns sit on three levels", () => {
  assert.equal(new Set(E.PATTERNS.map(p => p.level)).size, 3);
  assert.equal(E.PATTERNS.filter(p => p.level === "org").length, 1);
});
