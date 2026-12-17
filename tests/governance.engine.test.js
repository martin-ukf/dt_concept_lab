const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/governance/engine.js");

test("every level is used", () => { E.LEVELS.forEach(l => assert.ok(E.COLUMNS.some(c => c.level === l))); });
test("a report with only public columns can go to a partner", () => {
  const r = E.report({product_category: "keep"}); assert.equal(r.level, "public"); assert.deepEqual(r.allowed, ["partner", "marketing", "analyst"]);
});
test("one internal column excludes the partner", () => {
  const r = E.report({product_category: "keep", order_total: "keep"}); assert.equal(r.level, "internal"); assert.deepEqual(r.allowed, ["marketing", "analyst"]);
});
test("one personal column makes the whole report personal", () => {
  const r = E.report({order_total: "keep", email: "keep"}); assert.equal(r.level, "personal"); assert.deepEqual(r.allowed, ["analyst"]);
});
test("hashing does not make personal data anonymous", () => {
  const r = E.report({email: "hash", order_total: "keep"}); assert.equal(r.level, "personal"); assert.deepEqual(r.hashedPersonal, ["email"]); assert.deepEqual(r.allowed, ["analyst"]);
});
test("dropping a personal column lowers the level", () => {
  const r = E.report({email: "drop", order_total: "keep"}); assert.equal(r.level, "internal"); assert.deepEqual(r.allowed, ["marketing", "analyst"]);
});
test("an empty report is public", () => { assert.equal(E.report({}).level, "public"); });
test("erasure: raw deleted and rebuild run leaves the copies that are not rebuilt", () => {
  assert.deepEqual(E.remaining(["raw"], true), ["features", "backup", "export"]);
});
test("erasure: without the rebuild the derived tables still hold the data", () => {
  assert.deepEqual(E.remaining(["raw"], false), ["staging", "marts", "features", "backup", "export"]);
});
test("erasure: nothing deleted leaves everything", () => { assert.equal(E.remaining([], true).length, 6); });
test("erasure: deleting everything by hand leaves nothing", () => { assert.equal(E.remaining(E.PLACES.map(p => p.id), false).length, 0); });
test("a rebuild does not help if the raw data is not deleted", () => { assert.equal(E.remaining(["features"], true).length, 5); });
