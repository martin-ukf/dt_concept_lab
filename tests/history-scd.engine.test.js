/* Run with: npm test  (or: node --test). */
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../chapters/history-scd/engine.js");

test("the sample sales add up to 130", () => {
  assert.equal(E.TOTAL, 130);
});

test("Type 2: one current row per customer, periods touch without gaps or overlaps", () => {
  const rows = E.dimension("type2").rows;
  E.CUSTOMERS.forEach(c => {
    const mine = rows.filter(r => r.cust === c.id).sort((a, b) => a.from < b.from ? -1 : 1);
    assert.equal(mine.filter(r => r.current).length, 1, c.id);
    assert.equal(mine[mine.length - 1].to, null);
    for(let i = 1; i < mine.length; i++) assert.equal(mine[i - 1].to, mine[i].from);
  });
});

test("Type 1 keeps one row per customer and has already lost the old city", () => {
  const rows = E.dimension("type1").rows;
  assert.equal(rows.length, 3);
  assert.equal(rows.find(r => r.cust === "C1").city, "Žilina");
  assert.equal(E.cityReport("type1", "sale").answerable, false);
});

test("revenue by city today: Type 1 and Type 2 agree", () => {
  const a = E.cityReport("type1", "today").byCity, b = E.cityReport("type2", "today").byCity;
  assert.deepEqual(a, {"Nitra": 0, "Žilina": 102, "Košice": 28});
  assert.deepEqual(b, a);
});

test("revenue by city at the time of the sale needs Type 2", () => {
  assert.deepEqual(E.cityReport("type2", "sale").byCity, {"Nitra": 52, "Žilina": 50, "Košice": 28});
  assert.deepEqual(E.CORRECT, {"Nitra": 52, "Žilina": 50, "Košice": 28});
});

test("the fact keeps the key of the version that was valid at load time", () => {
  const f = E.factRows("type2");
  assert.deepEqual(f.filter(x => x.cust === "C1").map(x => x.sk), [1, 1, 4]);
  assert.deepEqual(E.factRows("type1").filter(x => x.cust === "C1").map(x => x.sk), [1, 1, 1]);
});

test("joining on customer id only doubles Anna's sales", () => {
  const v = E.joinView("id");
  assert.equal(v.total, 207);
  assert.equal(v.joined.length, 9);
  assert.equal(v.joined.filter(r => r.twice).length, 6);
  assert.equal(v.category, "fanout");
});

test("joining on the current flag gives the right total but the wrong history", () => {
  const v = E.joinView("current");
  assert.equal(v.total, 130);
  assert.equal(v.byCity["Nitra"], 0);
  assert.equal(v.category, "today");
});

test("the date-range join and the stored surrogate key both give the correct answer", () => {
  ["range", "sk"].forEach(m => {
    const v = E.joinView(m);
    assert.equal(v.category, "correct", m);
    assert.deepEqual(v.byCity, E.CORRECT);
    assert.equal(v.joined.length, 6);
  });
  assert.deepEqual(E.JOINS.map(m => E.joinView(m).ok), [false, false, true, true]);
});

test("a sale on the day of the move belongs to the new row (the end date is exclusive)", () => {
  const rows = E.dimension("type2").rows;
  assert.equal(rows.find(r => r.cust === "C1" && r.from <= "2024-06-15" && (r.to === null || "2024-06-15" < r.to)).city, "Žilina");
  assert.equal(rows.find(r => r.sk === 1).to, "2024-06-15");
});

test("attribute choices: what each one costs", () => {
  assert.equal(E.attrOutcome("city", "overwrite"), "lost");
  assert.equal(E.attrOutcome("city", "history"), "ok");
  assert.equal(E.attrOutcome("segment", "overwrite"), "lost");
  assert.equal(E.attrOutcome("email", "overwrite"), "ok");
  assert.equal(E.attrOutcome("email", "history"), "wasteful");
  assert.equal(E.attrOutcome("nameFix", "overwrite"), "ok");
  assert.equal(E.attrOutcome("nameFix", "history"), "noisy");
});

test("evaluate: pending until chosen, questions follow the attribute, rows grow with history", () => {
  let r = E.evaluate({});
  assert.deepEqual(r.questions, {q1: "pending", q2: "pending", q3: "ok"});
  assert.equal(r.annaRows, 1);
  r = E.evaluate({city: "history", segment: "overwrite", email: "history", nameFix: "overwrite"});
  assert.deepEqual(r.questions, {q1: "ok", q2: "no", q3: "ok"});
  assert.equal(r.annaRows, 3);
  assert.equal(r.outcomes.email, "wasteful");
  assert.equal(r.outcomes.nameFix, "ok");
});
