/* Simulated engine for the "history-scd" chapter.
   One customer (Anna) moves from Nitra to Žilina on 15 June. The customer dimension is stored
   as Type 1 (overwrite) or Type 2 (add a row with validity dates); sales are reported by city
   and joined to the dimension in four ways. Pure functions: no DOM, no database.
   Dates are ISO strings, so they compare correctly as text. A validity period is
   [valid_from, valid_to): the end date itself belongs to the next row.
   Works in the browser (window.HS_ENGINE) and in Node (module.exports). */
(function(root){
const START = "2024-01-01", MOVE = "2024-06-15", END = "2024-09-30";
const CITIES = ["Nitra","Žilina","Košice"];
const CUSTOMERS = [
  {id:"C1", name:"Anna",  city:"Nitra"},
  {id:"C2", name:"Boris", city:"Žilina"},
  {id:"C3", name:"Cleo",  city:"Košice"}
];
const NEW_CITY = "Žilina";
const SALES = [
  {id:1, date:"2024-03-01", cust:"C1", amount:32},
  {id:2, date:"2024-04-04", cust:"C2", amount:10},
  {id:3, date:"2024-05-10", cust:"C1", amount:20},
  {id:4, date:"2024-07-07", cust:"C3", amount:28},
  {id:5, date:"2024-08-02", cust:"C1", amount:25},
  {id:6, date:"2024-09-09", cust:"C2", amount:15}
];
const STORES = ["type1","type2"];
const JOINS = ["id","current","range","sk"];
const TOTAL = SALES.reduce((s, x) => s + x.amount, 0);     // 130
const nameOf = id => CUSTOMERS.find(c => c.id === id).name;

/* ---------- the dimension ---------- */
function dimension(store){
  if(store === "type1") return {
    cols: ["sk","customer_id","name","city"],
    rows: CUSTOMERS.map((c, i) => ({sk: i + 1, cust: c.id, name: c.name, city: c.id === "C1" ? NEW_CITY : c.city}))
  };
  if(store === "type2") return {
    cols: ["sk","customer_id","name","city","valid_from","valid_to","is_current"],
    rows: [
      {sk:1, cust:"C1", name:"Anna",  city:"Nitra",   from:START, to:MOVE, current:false},
      {sk:2, cust:"C2", name:"Boris", city:"Žilina",  from:START, to:null, current:true},
      {sk:3, cust:"C3", name:"Cleo",  city:"Košice",  from:START, to:null, current:true},
      {sk:4, cust:"C1", name:"Anna",  city:NEW_CITY,  from:MOVE,  to:null, current:true}
    ]
  };
  throw new Error("unknown store " + store);
}
const validAt = (rows, cust, date) => rows.find(r => r.cust === cust && r.from <= date && (r.to === null || date < r.to));

/* when a sale is loaded, the fact keeps the key of the dimension row that is valid on that date */
function factRows(store){
  const rows = dimension(store).rows;
  return SALES.map(s => ({...s, sk: store === "type1" ? rows.find(r => r.cust === s.cust).sk : validAt(rows, s.cust, s.date).sk}));
}

/* ---------- 1 · reports ---------- */
const blank = () => ({"Nitra":0, "Žilina":0, "Košice":0});
/* view "sale" = city when the sale happened; view "today" = city where the customer lives now */
function cityReport(store, view){
  const rows = dimension(store).rows, facts = factRows(store), byCity = blank();
  if(view === "sale" && store === "type1") return {answerable:false, byCity:null, total:null};
  facts.forEach(f => {
    const row = view === "sale" ? rows.find(r => r.sk === f.sk) : rows.find(r => r.cust === f.cust && (store === "type1" || r.current));
    byCity[row.city] += f.amount;
  });
  return {answerable:true, byCity, total: TOTAL};
}
const CORRECT = cityReport("type2", "sale").byCity;      // Nitra 52, Žilina 50, Košice 28

/* ---------- 3 · four ways to join ---------- */
function joinView(method){
  const rows = dimension("type2").rows, facts = factRows("type2");
  const joined = [], byCity = blank();
  facts.forEach(f => {
    let m;
    if(method === "id") m = rows.filter(r => r.cust === f.cust);
    else if(method === "current") m = rows.filter(r => r.cust === f.cust && r.current);
    else if(method === "range") m = [validAt(rows, f.cust, f.date)];
    else if(method === "sk") m = rows.filter(r => r.sk === f.sk);
    else throw new Error("unknown join " + method);
    m.forEach(r => { byCity[r.city] += f.amount; joined.push({sale: f.id, date: f.date, cust: nameOf(f.cust), city: r.city, amount: f.amount, twice: m.length > 1}); });
  });
  const total = joined.reduce((s, r) => s + r.amount, 0);
  const same = CITIES.every(c => byCity[c] === CORRECT[c]);
  const category = total !== TOTAL ? "fanout" : same ? "correct" : "today";
  return {method, joined, byCity, total, truth: TOTAL, correct: CORRECT, category, ok: category === "correct"};
}

/* ---------- 4 · which attributes deserve history ---------- */
/* kind: need = a business question needs the old value; optional = nothing needs it; noise = the "change" is a corrected mistake */
const ATTRS = [
  {id:"city",    kind:"need",     q:"q1"},
  {id:"segment", kind:"need",     q:"q2"},
  {id:"email",   kind:"optional"},
  {id:"nameFix", kind:"noise"}
];
const CHOICES = ["overwrite","history"];
const QUESTIONS4 = [{id:"q1", attr:"city"}, {id:"q2", attr:"segment"}, {id:"q3", attr:null}];
function attrOutcome(id, choice){
  const a = ATTRS.find(x => x.id === id);
  if(a.kind === "need") return choice === "history" ? "ok" : "lost";
  if(a.kind === "optional") return choice === "overwrite" ? "ok" : "wasteful";
  return choice === "overwrite" ? "ok" : "noisy";
}
/* choices: {attrId: "overwrite" | "history"}; attributes not chosen yet are left out */
function evaluate(choices){
  const outcomes = {}, questions = {};
  ATTRS.forEach(a => { outcomes[a.id] = choices[a.id] ? attrOutcome(a.id, choices[a.id]) : null; });
  QUESTIONS4.forEach(q => {
    questions[q.id] = q.attr === null ? "ok" : !choices[q.attr] ? "pending" : choices[q.attr] === "history" ? "ok" : "no";
  });
  const annaRows = 1 + ATTRS.filter(a => choices[a.id] === "history").length;
  return {outcomes, questions, annaRows};
}

const api = {START, MOVE, END, CITIES, CUSTOMERS, SALES, STORES, JOINS, TOTAL, CORRECT, ATTRS, CHOICES, QUESTIONS4,
  dimension, factRows, cityReport, joinView, attrOutcome, evaluate};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.HS_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
