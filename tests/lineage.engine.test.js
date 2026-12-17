const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/lineage/engine.js");

test("columns and edges refer to each other", () => {
  assert.equal(E.COLS.length, 4 + 3 + 3 + 3 + 3 + 3 + 2 + 2 + 1);
  E.EDGES.forEach(([a, b]) => { assert.ok(E.COLS.includes(a), a); assert.ok(E.COLS.includes(b), b); assert.ok(E.MODELS.find(m => m.id === E.modelOf(a)).layer < E.MODELS.find(m => m.id === E.modelOf(b)).layer); });
});
test("upstream of revenue", () => {
  assert.deepEqual(E.rawSources("rev_country.revenue"), ["raw_orders.amount", "raw_orders.customer_id", "raw_customers.id"]);
  assert.equal(E.upstream("rev_country.revenue").length, 9);
});
test("upstream of the country and the count", () => {
  assert.equal(E.rawSources("rev_country.country").length, 3);
  assert.deepEqual(E.rawSources("daily_orders.n_orders"), ["raw_orders.created_at"]);
  assert.deepEqual(E.rawSources("email_list.email"), ["raw_customers.email"]);
});
test("a source never depends on anything", () => { E.RAW_COLS.forEach(c => assert.deepEqual(E.upstream(c), [])); });
test("downstream and upstream agree", () => {
  E.COLS.forEach(a => E.downstream(a).forEach(b => assert.ok(E.upstream(b).includes(a))));
});
test("impact of an email change", () => {
  const i = E.impact("raw_customers.email");
  assert.deepEqual(i.reportCols, ["email_list.email"]); assert.deepEqual(i.models, ["stg_customers", "dim_customer", "email_list"]);
});
test("an unused column breaks nothing", () => {
  const i = E.impact("raw_orders.status"); assert.deepEqual(i.cols, []); assert.deepEqual(i.reportCols, []);
});
test("customer_id breaks two report columns in one report", () => {
  const i = E.impact("raw_orders.customer_id"); assert.equal(i.reportCols.length, 2); assert.deepEqual(i.reportModels, ["rev_country"]);
});
test("model-level lineage over-reports", () => {
  const c = E.compare("raw_customers.email");
  assert.deepEqual(c.modelLevel, ["stg_customers", "dim_customer", "rev_country", "email_list"]);
  assert.deepEqual(c.falseAlarms, ["rev_country"]);
  const s = E.compare("raw_orders.status"); assert.equal(s.modelLevel.length, 4); assert.equal(s.colLevel.length, 0); assert.equal(s.falseAlarms.length, 4);
});
test("model-level never misses a model that column-level flags", () => {
  E.RAW_COLS.forEach(c => { const x = E.compare(c); x.colLevel.forEach(m => assert.ok(x.modelLevel.includes(m))); });
});
test("the predictions match the engine", () => {
  E.TRACE.forEach(t => assert.equal(E.rawSources(t.col).length, t.answer));
  E.IMPACT.forEach(t => assert.equal(E.impact(t.col).reportCols.length, t.answer));
});
