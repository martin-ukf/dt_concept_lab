/* Simulated engine for the "alternative-shapes" chapter: the same small retail data in five shapes, what two
   changes touch in each, and a level-of-abstraction sort. Browser: window.AS_ENGINE; Node: module.exports. */
(function(root){
const CUST = [{id:1, name:"Ana", city:"Paris", country:"FR"}, {id:2, name:"Ben", city:"Lyon", country:"FR"}, {id:3, name:"Cleo", city:"Berlin", country:"DE"}];
const PROD = [{id:1, name:"Toy car", cat:"Toys"}, {id:2, name:"Puzzle", cat:"Toys"}, {id:3, name:"Novel", cat:"Books"}];
const LINES = [{id:1, c:1, p:1, amt:10}, {id:2, c:1, p:3, amt:15}, {id:3, c:2, p:2, amt:8}, {id:4, c:2, p:1, amt:12}, {id:5, c:3, p:3, amt:20}, {id:6, c:3, p:1, amt:9}];
const CITIES = ["Paris", "Lyon", "Berlin"], COUNTRIES = ["FR", "DE"], CATS = ["Toys", "Books"];
const idOf = (list, v) => list.indexOf(v) + 1;
const SHAPES = ["star", "snowflake", "wide", "vault", "feature"];
const cust = c => idOf(CITIES, c.city);
function build(shape){
  const fact = () => ({cols:["line", "customer_id", "product_id", "amount"], rows: LINES.map(l => [l.id, l.c, l.p, l.amt])});
  if(shape === "star") return {
    fact_sales: fact(),
    dim_customer: {cols:["id", "name", "city", "country"], rows: CUST.map(c => [c.id, c.name, c.city, c.country])},
    dim_product: {cols:["id", "name", "category"], rows: PROD.map(p => [p.id, p.name, p.cat])}};
  if(shape === "snowflake") return {
    fact_sales: fact(),
    dim_customer: {cols:["id", "name", "city_id"], rows: CUST.map(c => [c.id, c.name, cust(c)])},
    dim_city: {cols:["id", "city", "country_id"], rows: CITIES.map((c, i) => [i + 1, c, idOf(COUNTRIES, CUST.find(x => x.city === c).country)])},
    dim_country: {cols:["id", "country"], rows: COUNTRIES.map((c, i) => [i + 1, c])},
    dim_product: {cols:["id", "name", "category_id"], rows: PROD.map(p => [p.id, p.name, idOf(CATS, p.cat)])},
    dim_category: {cols:["id", "category"], rows: CATS.map((c, i) => [i + 1, c])}};
  if(shape === "wide") return {
    sales_wide: {cols:["line", "customer", "city", "country", "product", "category", "amount"], rows: LINES.map(l => { const c = CUST[l.c - 1], p = PROD[l.p - 1]; return [l.id, c.name, c.city, c.country, p.name, p.cat, l.amt]; })}};
  if(shape === "vault") return {
    hub_customer: {cols:["hash_key", "business_key"], rows: CUST.map(c => [c.id, "CUST-" + c.id])},
    sat_customer: {cols:["hash_key", "load_date", "name", "city", "country"], rows: CUST.map(c => [c.id, "2026-01-01", c.name, c.city, c.country])},
    hub_product: {cols:["hash_key", "business_key"], rows: PROD.map(p => [p.id, "PROD-" + p.id])},
    sat_product: {cols:["hash_key", "load_date", "name", "category"], rows: PROD.map(p => [p.id, "2026-01-01", p.name, p.cat])},
    link_sale: {cols:["line", "customer_key", "product_key"], rows: LINES.map(l => [l.id, l.c, l.p])},
    sat_sale: {cols:["line", "load_date", "amount"], rows: LINES.map(l => [l.id, "2026-01-01", l.amt])}};
  return {customer_features: {cols:["customer_id", "orders", "total", "largest"], rows: CUST.map(c => { const ls = LINES.filter(l => l.c === c.id); return [c.id, ls.length, ls.reduce((s, l) => s + l.amt, 0), Math.max(...ls.map(l => l.amt))]; })}};
}
const NEEDED = {star: 3, snowflake: 6, wide: 1, vault: 6, feature: null};
const answers = shape => NEEDED[shape] !== null;
const joins = shape => NEEDED[shape] === null ? null : NEEDED[shape] - 1;
const tables = shape => Object.keys(build(shape)).length;
function textValues(shape){
  let n = 0; const t = build(shape);
  Object.keys(t).forEach(k => t[k].rows.forEach(r => r.forEach(v => { if(typeof v === "string" && !/^\d{4}-/.test(v)) n++; })));
  return n;
}
/* changes: rename the category Toys; move customer 1 (Ana) from Paris to Lyon */
const CHANGES = ["rename", "move"];
function change(shape, ch){
  const t = build(shape), has = (tb, col, val) => t[tb].rows.filter(r => r[t[tb].cols.indexOf(col)] === val).length;
  if(ch === "rename"){
    if(shape === "star") return {updated: has("dim_product", "category", "Toys"), inserted: 0};
    if(shape === "snowflake") return {updated: has("dim_category", "category", "Toys"), inserted: 0};
    if(shape === "wide") return {updated: has("sales_wide", "category", "Toys"), inserted: 0};
    if(shape === "vault") return {updated: 0, inserted: has("sat_product", "category", "Toys")};
    return {updated: 0, inserted: 0, na: true};
  }
  if(shape === "star") return {updated: has("dim_customer", "id", 1), inserted: 0};
  if(shape === "snowflake") return {updated: has("dim_customer", "id", 1), inserted: 0};
  if(shape === "wide") return {updated: has("sales_wide", "customer", "Ana"), inserted: 0};
  if(shape === "vault") return {updated: 0, inserted: has("sat_customer", "hash_key", 1)};
  return {updated: 0, inserted: 0, na: true};
}
/* vault history after Ana moves: the old satellite row stays, a new one is added */
function vaultHistory(moved){
  const rows = [[1, "2026-01-01", "Ana", "Paris", "FR"]];
  if(moved) rows.push([1, "2026-03-01", "Ana", "Lyon", "FR"]);
  return rows;
}
const SITUATIONS = [
  {id:"s1", answer:"wide"}, {id:"s2", answer:"vault"}, {id:"s3", answer:"feature"}, {id:"s4", answer:"star"}, {id:"s5", answer:"snowflake"}
];
const LEVELS = ["shape", "layers", "org"];
const PATTERNS = [
  {id:"star", level:"shape"}, {id:"vault", level:"shape"}, {id:"feature", level:"shape"},
  {id:"medallion", level:"layers"}, {id:"stagingMarts", level:"layers"}, {id:"mesh", level:"org"}
];
const api = {SHAPES, build, answers, joins, tables, textValues, CHANGES, change, vaultHistory, SITUATIONS, LEVELS, PATTERNS};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.AS_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
