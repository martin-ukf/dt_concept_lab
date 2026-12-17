const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/semantic-layer/engine.js");

test("three definitions of revenue", () => {
  assert.equal(E.revenue(E.DEFS.gross), 890); assert.equal(E.revenue(E.DEFS.booked), 800); assert.equal(E.revenue(E.DEFS.net), 640);
});
test("grouped sums add up to the total", () => {
  Object.values(E.DEFS).forEach(d => { assert.equal(E.total(E.revenue(d, "m")), E.revenue(d)); assert.equal(E.total(E.revenue(d, "reg")), E.revenue(d)); });
});
test("net revenue by month and region", () => {
  assert.deepEqual(E.revenue(E.DEFS.net, "m"), {Jan: 200, Feb: 260, Mar: 180});
  assert.deepEqual(E.revenue(E.DEFS.net, "reg"), {EU: 290, US: 350});
});
test("reports from one definition agree", () => { assert.equal(E.reports(E.DEFS.net, false).consistent, true); });
test("a drifted report disagrees", () => {
  const r = E.reports(E.DEFS.net, true); assert.equal(r.consistent, false); assert.equal(r.regionTotal, 890); assert.equal(r.monthTotal, 640);
});
test("predictions", () => {
  E.PREDICT.forEach(p => { assert.equal(E.revenue(E.DEFS[p.from]) - E.revenue(E.DEFS[p.to]), p.answer); assert.ok(p.options.includes(p.answer)); });
});
test("a ratio cannot be averaged", () => {
  const r = E.ratios();
  assert.deepEqual(r.perRegion, [72.5, 175]); assert.equal(r.sumOverCount, 106.7); assert.equal(r.averageOfAverages, 123.8);
  assert.equal(r.totalSum, 640); assert.equal(r.totalN, 6);
});
