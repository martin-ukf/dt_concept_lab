/* Run with: npm test  (or: node --test). */
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/grain-and-star/engine.js");

test("row counts at each grain", () => {
  assert.equal(E.countRows("order"), 4);
  assert.equal(E.countRows("line"), 9);
  assert.equal(E.countRows("productDay"), 7);
  assert.equal(E.countRows("customer"), 3);
});

test("a table's key is unique at its grain", () => {
  E.GRAINS.forEach(g => {
    const t = E.buildGrain(g), idx = t.key.map(k => t.cols.indexOf(k));
    const keys = t.rows.map(r => idx.map(i => r[i]).join("|"));
    assert.equal(new Set(keys).size, keys.length, g);
  });
});

test("revenue is the same at every grain that has it", () => {
  const col = (g, name) => { const t = E.buildGrain(g), i = t.cols.indexOf(name); return t.rows.reduce((s, r) => s + r[i], 0); };
  assert.equal(col("line", "line_total"), 97);
  assert.equal(col("productDay", "line_total"), 97);
  assert.equal(col("order", "order_total"), 97);
  assert.equal(E.REVENUE, 97);
});

test("going coarser is possible, going finer is not", () => {
  E.QUESTIONS.forEach(q => assert.notEqual(E.answerable(q.id, "line").state, "no", q.id));
  assert.equal(E.answerable("q3", "order").state, "no");
  assert.equal(E.answerable("q3", "productDay").state, "no");
  assert.equal(E.answerable("q1", "productDay").state, "no");
  assert.equal(E.answerable("q1", "order").state, "yes");
  assert.equal(E.answerable("q1", "line").state, "agg");
  assert.equal(E.answerable("q2", "productDay").state, "yes");
  assert.equal(E.answerable("q5", "order").state, "agg");
});

test("the shipping fee is flagged as fan-out only at the line grain", () => {
  assert.equal(E.answerable("q4", "line").fan, true);
  assert.equal(E.answerable("q4", "order").fan, false);
  assert.equal(E.answerable("q1", "line").fan, false);
});

test("fan-out: joining the fee to lines doubles it, distinct loses one, the other fixes are right", () => {
  assert.equal(E.TRUE_FEE, 14);
  assert.equal(E.feeView("naive").total, 28);
  assert.equal(E.feeView("distinct").total, 10);
  assert.equal(E.feeView("separate").total, 14);
  assert.equal(E.feeView("allocate").total, 14);
  assert.deepEqual(E.FEE_METHODS.map(m => E.feeView(m).ok), [false, false, true, true]);
});

test("fan-out marks the repeated fee on the second and later lines of an order", () => {
  const r = E.feeView("naive").rows;
  assert.equal(r.filter(x => x.repeat).length, 9 - 4);
  assert.equal(r.filter(x => !x.repeat).reduce((s, x) => s + x.fee, 0), 14);
});

test("allocation splits each fee by units", () => {
  const a = E.feeView("allocate").rows.filter(r => r.order === 1001).map(r => r.fee);
  assert.deepEqual(a, [2, 1, 1]);
});

test("sorting the columns: the right answers build a clean star", () => {
  const picks = {}; E.COLUMNS.forEach(c => { picks[c.id] = c.bucket; });
  const s = E.starFrom(picks);
  assert.deepEqual(s.wrong, []);
  assert.equal(s.right, 10);
  assert.deepEqual(s.fact.id, ["order_id"]);
  assert.deepEqual(s.fact.add, ["quantity", "line_total"]);
  assert.deepEqual(s.fact.nonadd, ["unit_price"]);
  assert.deepEqual(s.dims.date, ["order_date", "ship_date"]);
  assert.deepEqual(s.dims.customer, ["customer_name", "customer_city"]);
});

test("wrong picks still show up in the star and are listed as wrong", () => {
  const s = E.starFrom({order_id: "ctx", unit_price: "add", customer_city: "add"});
  assert.deepEqual(s.wrong.sort(), ["customer_city", "order_id", "unit_price"]);
  assert.deepEqual(s.dims.none, ["order_id"]);
  assert.deepEqual(s.fact.add.sort(), ["customer_city", "unit_price"]);
  assert.equal(E.checkColumn("quantity", "add"), true);
  assert.equal(E.checkColumn("unit_price", "add"), false);
});

test("keys: before the reuse both key types report correctly", () => {
  assert.equal(E.keysDemo("natural", false).ok, true);
  assert.equal(E.keysDemo("surrogate", false).ok, true);
});

test("keys: after the source reuses P3 only the surrogate key keeps the history right", () => {
  const n = E.keysDemo("natural", true), s = E.keysDemo("surrogate", true);
  assert.equal(n.ok, false);
  assert.deepEqual(n.report.find(r => r.name === "Desk fan"), {name: "Desk fan", shown: 110, truth: 70});
  assert.deepEqual(n.report.find(r => r.name === "Lamp"), {name: "Lamp", shown: 0, truth: 40});
  assert.equal(s.ok, true);
  assert.equal(s.dim.length, 2);
});
