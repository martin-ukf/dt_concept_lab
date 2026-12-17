const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/file-formats-partitioning/engine.js");

test("a row format reads everything, a columnar format only what is needed", () => {
  assert.equal(E.formatMB("row", 2), 1200); assert.equal(E.formatMB("row", 10), 1200);
  assert.equal(E.formatMB("columnar", 2), 60); assert.equal(E.formatMB("columnar", 1), 30); assert.equal(E.formatMB("columnar", 10), 300);
});
test("columnar is never worse than row", () => { E.COLS_OPTIONS.forEach(c => assert.ok(E.formatMB("columnar", c) <= E.formatMB("row", c))); });
test("partitioning by the filter column prunes", () => {
  assert.deepEqual(E.read("columnar", "month", "month"), {mb: 5.5, files: 1, prunes: true});
  assert.deepEqual(E.read("row", "month", "month"), {mb: 100.5, files: 1, prunes: true});
});
test("partitioning by another column does not prune", () => {
  assert.equal(E.read("columnar", "region", "month").prunes, false); assert.equal(E.read("columnar", "region", "month").mb, 62);
  assert.equal(E.read("columnar", "none", "month").mb, 60.5);
});
test("too many partitions cost more than none", () => {
  assert.equal(E.read("columnar", "customer", "month").mb, 5060); assert.ok(E.read("columnar", "customer", "month").mb > E.read("columnar", "none", "month").mb);
});
test("a query without a filter cannot prune", () => {
  ["none", "month", "region"].forEach(p => assert.equal(E.read("columnar", p, "all").prunes, false));
});
test("the best option for a month filter is columnar by month", () => {
  const all = [];
  ["row", "columnar"].forEach(f => Object.keys(E.PARTS).forEach(p => all.push([f + "/" + p, E.read(f, p, "month").mb])));
  all.sort((a, b) => a[1] - b[1]); assert.equal(all[0][0], "columnar/month");
});
test("the best option for a region filter is columnar by region", () => {
  const all = [];
  ["row", "columnar"].forEach(f => Object.keys(E.PARTS).forEach(p => all.push([f + "/" + p, E.read(f, p, "region").mb])));
  all.sort((a, b) => a[1] - b[1]); assert.equal(all[0][0], "columnar/region");
});
test("finer partitions help only up to a point", () => {
  const mb = E.GRAINS.map(g => E.grain(g.id).mb);
  assert.deepEqual(mb, [60.5, 5.5, 20, 370]);
  assert.equal(mb.indexOf(Math.min(...mb)), 1);
  assert.ok(E.grain("hour").overhead > E.grain("hour").data);
});
