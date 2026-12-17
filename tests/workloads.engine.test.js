/* Run with: npm test  (or: node --test). */
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/workloads/engine.js");

test("both layouts split the 72 values into 6 full blocks", () => {
  E.LAYOUTS.forEach(l => {
    const bs = E.blocks(l);
    assert.equal(bs.length, 6, l);
    bs.forEach(b => assert.equal(b.cells.length, 12, l + " block " + b.id));
    assert.equal(bs.reduce((s, b) => s + b.cells.length, 0), E.W * E.N);
  });
});

test("row store: two whole rows per block; column store: one whole column per block", () => {
  const rowBlocks = E.blocks("row");
  rowBlocks.forEach(b => assert.equal(new Set(b.cells.map(x => x.r)).size, 2));
  const colBlocks = E.blocks("column");
  colBlocks.forEach(b => assert.equal(new Set(b.cells.map(x => x.c)).size, 1));
});

test("fetching one whole row: 1 block in the row store, 6 in the column store", () => {
  assert.deepEqual(E.touched("row", E.QUERIES.lookup), [4]);
  assert.equal(E.touched("column", E.QUERIES.lookup).length, 6);
});

test("scanning two columns for every row: all 6 blocks in the row store, 2 in the column store", () => {
  assert.equal(E.touched("row", E.QUERIES.scan).length, 6);
  assert.deepEqual(E.touched("column", E.QUERIES.scan), [4, 6]);
});

test("selecting in section 1 mirrors the two queries", () => {
  assert.equal(E.touched("row", E.selectionQuery({kind: "row", index: 0})).length, 1);
  assert.equal(E.touched("column", E.selectionQuery({kind: "row", index: 0})).length, 6);
  assert.equal(E.touched("row", E.selectionQuery({kind: "column", name: "amount"})).length, 6);
  assert.equal(E.touched("column", E.selectionQuery({kind: "column", name: "amount"})).length, 1);
});

test("writes on the small model", () => {
  assert.deepEqual(E.writeTouched("row", "insert"), {existing: [], added: 1});
  assert.deepEqual(E.writeTouched("column", "insert"), {existing: [], added: 6});
  assert.equal(E.writeTouched("row", "update").existing.length, 6);
  assert.equal(E.writeTouched("column", "update").existing.length, 1);
});

test("scaling model: the scan saves more as the table gets wider", () => {
  const a = E.costs(1000000, 6), b = E.costs(1000000, 40);
  assert.equal(a.scan.row, 60000);  assert.equal(a.scan.column, 20000);
  assert.equal(b.scan.row, 400000); assert.equal(b.scan.column, 20000);
  assert.equal(a.scan.row / a.scan.column, 3);
  assert.equal(b.scan.row / b.scan.column, 20);
});

test("scaling model: the point lookup and insert favour the row store by a factor of the width", () => {
  const c = E.costs(1000000, 30);
  assert.equal(c.lookup.row, 1);  assert.equal(c.lookup.column, 30);
  assert.equal(c.insert.row, 1);  assert.equal(c.insert.column, 30);
  assert.equal(c.update.row, 300000); assert.equal(c.update.column, 10000);
});

test("scaling model: a lookup does not depend on the number of rows", () => {
  assert.deepEqual(E.costs(100, 6).lookup, E.costs(10000000, 6).lookup);
});

test("requests: few rows and all columns suit the row store, the rest the column store", () => {
  E.REQUESTS.forEach(r => assert.equal(E.layoutFor(r), r.kind === "transactional" ? "row" : "column", r.id));
  assert.equal(E.REQUESTS.filter(r => r.kind === "transactional").length, 3);
});

test("sample data: revenue per category adds up", () => {
  const sum = cat => E.ROWS.filter(r => r[3] === cat).reduce((s, r) => s + r[5], 0);
  assert.equal(sum("Paper"), 57);
  assert.equal(sum("Home"), 72);
});
