const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/dependencies/engine.js");

test("the dependency order runs without a failure", () => {
  const order = E.topoOrder();
  assert.equal(order.length, 7);
  assert.ok(E.runInOrder(order).every(r => r.ok));
});
test("the shuffled folder order fails four scripts", () => {
  const r = E.runInOrder(E.SHUFFLED);
  assert.deepEqual(r.filter(x => !x.ok).map(x => x.id), ["dashboard", "revenue_by_customer", "active_customers", "orders_enriched"]);
});
test("a failed script also blocks the scripts that read it", () => {
  const r = E.runInOrder(["stg_orders", "orders_enriched", "revenue_by_customer", "stg_customers"]);
  assert.deepEqual(r.map(x => x.ok), [true, false, false, true]);
});
test("levels and parallel steps", () => {
  const lv = E.levels();
  assert.equal(lv.stg_orders, 0); assert.equal(lv.stg_customers, 0);
  assert.equal(lv.orders_enriched, 1); assert.equal(lv.monthly_revenue, 1);
  assert.equal(lv.dashboard, 3);
  assert.equal(E.IDS.filter(i => lv[i] === 0).length, 2);
});
test("upstream and downstream", () => {
  assert.deepEqual(E.downstream("stg_customers"), ["orders_enriched", "revenue_by_customer", "active_customers", "dashboard"]);
  assert.equal(E.downstream("stg_orders").length, 5);
  assert.deepEqual(E.upstream("monthly_revenue"), ["stg_orders"]);
  assert.equal(E.downstream("dashboard").length, 0);
});
test("no cycle in the starting project", () => { assert.equal(E.findCycle(E.depsOf()), null); });
test("candidate dependencies: two make a cycle, one is harmless", () => {
  const cyc = c => E.findCycle(E.withEdge(E.depsOf(), c.model, c.needs));
  assert.ok(cyc(E.CANDIDATES[0])); assert.ok(cyc(E.CANDIDATES[1])); assert.equal(cyc(E.CANDIDATES[2]), null);
});
test("a cycle has no run order and removing any edge of it breaks it", () => {
  const d = E.withEdge(E.depsOf(), "stg_orders", "revenue_by_customer");
  assert.equal(E.topoOrder(d), null);
  const cyc = E.findCycle(d);
  assert.equal(cyc[0], cyc[cyc.length - 1]);
  const edges = E.cycleEdges(cyc);
  assert.equal(edges.length, 3);
  edges.forEach(e => assert.equal(E.findCycle(E.withoutEdge(d, e.model, e.needs)), null));
});
test("read cost of the dashboard: all views, all tables", () => {
  assert.equal(E.readCost("dashboard", E.PRESETS.views), 33);
  assert.equal(E.readCost("dashboard", E.PRESETS.tables), 1);
});
test("daily cost: many reads favour tables, many refreshes favour views", () => {
  const v = E.PRESETS.views, t = E.PRESETS.tables;
  assert.equal(E.dailyCost(v, 100, 1), 3300);
  assert.equal(E.dailyCost(t, 100, 1), 30 + 100);
  assert.equal(E.dailyCost(v, 2, 24), 66);
  assert.equal(E.dailyCost(t, 2, 24), 24 * 30 + 2);
});
test("staleness: views are live, any table upstream makes a result lag", () => {
  assert.equal(E.staleHours("dashboard", E.PRESETS.views, 4), 0);
  assert.equal(E.staleHours("dashboard", E.PRESETS.tables, 4), 6);
  assert.equal(E.staleHours("dashboard", E.PRESETS.mixed, 24), 1);
  assert.equal(E.staleHours("stg_orders", E.PRESETS.mixed, 4), 0);
});
