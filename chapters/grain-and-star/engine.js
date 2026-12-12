/* Simulated engine for the "grain-and-star" chapter.
   Made-up retailer data (4 orders, 9 order lines) viewed at different grains, the fan-out
   that appears when an order-level number is joined to lines, the sorting of columns into
   facts and dimensions, and the reuse of a source key. Pure functions: no DOM, no database.
   Works in the browser (window.GS_ENGINE) and in Node (module.exports). */
(function(root){
const PRODUCTS = {
  P1:{name:"Notebook", category:"Paper", price:5},
  P2:{name:"Pen",      category:"Paper", price:2},
  P3:{name:"Lamp",     category:"Home",  price:20},
  P4:{name:"Mug",      category:"Home",  price:8}
};
const CUSTOMERS = {Anna:{city:"Nitra"}, Boris:{city:"Žilina"}, Cleo:{city:"Košice"}};
const ORDERS = [
  {id:1001, cust:"Anna",  date:"2024-03-01", ship:"2024-03-02", fee:4},
  {id:1002, cust:"Boris", date:"2024-03-01", ship:"2024-03-03", fee:4},
  {id:1003, cust:"Anna",  date:"2024-03-02", ship:"2024-03-03", fee:0},
  {id:1004, cust:"Cleo",  date:"2024-03-02", ship:"2024-03-05", fee:6}
];
const LINES = [
  [1001,1,"P1",2],[1001,2,"P2",1],[1001,3,"P3",1],
  [1002,1,"P2",5],
  [1003,1,"P1",1],[1003,2,"P2",3],[1003,3,"P4",2],
  [1004,1,"P3",1],[1004,2,"P4",1]
].map(([order,no,product,qty]) => ({order, no, product, qty, total: qty * PRODUCTS[product].price}));

const GRAINS = ["order","line","productDay"];
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const orderOf = id => ORDERS.find(o => o.id === id);
const orderTotal = id => sum(LINES.filter(l => l.order === id), l => l.total);
const REVENUE = sum(LINES, l => l.total);          // 97
const TRUE_FEE = sum(ORDERS, o => o.fee);          // 14

/* ---------- 1 · the same data at three grains ---------- */
function productDay(){
  const m = {};
  LINES.forEach(l => {
    const d = orderOf(l.order).date, k = l.product + "|" + d;
    (m[k] = m[k] || {product: l.product, date: d, qty: 0, total: 0}).qty += l.qty;
    m[k].total += l.total;
  });
  return Object.values(m).sort((a, b) => a.product < b.product ? -1 : a.product > b.product ? 1 : a.date < b.date ? -1 : 1);
}
function buildGrain(g){
  if(g === "order") return {
    cols: ["order_id","customer","order_date","shipping_fee","order_total"], key: ["order_id"],
    rows: ORDERS.map(o => [o.id, o.cust, o.date, o.fee, orderTotal(o.id)])};
  if(g === "line") return {
    cols: ["order_id","line_no","order_date","customer","product","quantity","line_total"], key: ["order_id","line_no"],
    rows: LINES.map(l => { const o = orderOf(l.order); return [l.order, l.no, o.date, o.cust, PRODUCTS[l.product].name, l.qty, l.total]; })};
  if(g === "productDay") return {
    cols: ["product","order_date","quantity","line_total"], key: ["product","order_date"],
    rows: productDay().map(r => [PRODUCTS[r.product].name, r.date, r.qty, r.total])};
  throw new Error("unknown grain " + g);
}
/* number of rows for the prediction cases: the three grains plus one row per customer */
function countRows(kind){
  if(kind === "customer") return new Set(ORDERS.map(o => o.cust)).size;
  return buildGrain(kind).rows.length;
}

/* what each grain can still tell you */
const GRAIN_ATTRS = {
  order:      ["order","customer","date","fee","revenue"],
  line:       ["order","customer","date","fee","product","qty","revenue"],
  productDay: ["product","date","qty","revenue"]
};
const QUESTIONS = [
  {id:"q1", needs:["order","date"],                  exact:"order"},
  {id:"q2", needs:["product","date","qty","revenue"], exact:"productDay"},
  {id:"q3", needs:["order","product"],                exact:"line"},
  {id:"q4", needs:["order","fee"],                    exact:"order"},
  {id:"q5", needs:["customer","revenue"],             exact:null}
];
/* state: "yes" = one row is the answer, "agg" = aggregate first, "no" = detail is gone.
   fan = the answer needs a number stored at a coarser grain, so it is repeated on each row. */
function answerable(qid, g){
  const q = QUESTIONS.find(x => x.id === qid), has = GRAIN_ATTRS[g];
  if(!q.needs.every(n => has.includes(n))) return {state:"no", fan:false};
  if(q.exact === g) return {state:"yes", fan:false};
  return {state:"agg", fan: g === "line" && q.needs.includes("fee")};
}

/* ---------- 3 · fan-out ---------- */
const FEE_METHODS = ["naive","distinct","separate","allocate"];
const joined = () => LINES.map(l => ({order: l.order, no: l.no, product: l.product, fee: orderOf(l.order).fee, repeat: l.no > 1}));
function allocated(){
  return LINES.map(l => {
    const o = orderOf(l.order), units = sum(LINES.filter(x => x.order === l.order), x => x.qty);
    return {order: l.order, no: l.no, product: l.product, fee: Math.round(o.fee * l.qty / units * 100) / 100, repeat: false};
  });
}
function feeView(method){
  let rows, total;
  if(method === "naive"){ rows = joined(); total = sum(rows, r => r.fee); }
  else if(method === "distinct"){ rows = joined(); total = [...new Set(rows.map(r => r.fee))].reduce((s, x) => s + x, 0); }
  else if(method === "separate"){ rows = ORDERS.map(o => ({order: o.id, no: null, product: null, fee: o.fee, repeat: false})); total = sum(rows, r => r.fee); }
  else if(method === "allocate"){ rows = allocated(); total = Math.round(sum(rows, r => r.fee) * 100) / 100; }
  else throw new Error("unknown method " + method);
  return {method, rows, total, truth: TRUE_FEE, ok: total === TRUE_FEE, revenue: REVENUE};
}

/* ---------- 4 · facts and dimensions ---------- */
/* bucket: add = measure you can add up, nonadd = number you never add, ctx = context, id = identifier */
const COLUMNS = [
  {id:"order_id",      sample:"1001",       bucket:"id",     dim:null},
  {id:"order_date",    sample:"2024-03-01", bucket:"ctx",    dim:"date"},
  {id:"ship_date",     sample:"2024-03-02", bucket:"ctx",    dim:"date"},
  {id:"customer_name", sample:"Anna",       bucket:"ctx",    dim:"customer"},
  {id:"customer_city", sample:"Nitra",      bucket:"ctx",    dim:"customer"},
  {id:"product_name",  sample:"Notebook",   bucket:"ctx",    dim:"product"},
  {id:"category",      sample:"Paper",      bucket:"ctx",    dim:"product"},
  {id:"quantity",      sample:"2",          bucket:"add",    dim:null},
  {id:"unit_price",    sample:"5",          bucket:"nonadd", dim:null},
  {id:"line_total",    sample:"10",         bucket:"add",    dim:null}
];
const BUCKETS = ["add","nonadd","ctx","id"];
const KEYS = ["customer_key","product_key","order_date_key","ship_date_key"];
const colOf = id => COLUMNS.find(c => c.id === id);
const checkColumn = (id, bucket) => colOf(id).bucket === bucket;
/* picks: {columnId: bucket}. The star is built from what was picked, right or wrong. */
function starFrom(picks){
  const fact = {keys: KEYS.slice(), id: [], add: [], nonadd: []};
  const dims = {customer: [], product: [], date: [], none: []};
  const wrong = [];
  let right = 0, done = 0;
  COLUMNS.forEach(c => {
    const p = picks[c.id];
    if(!p) return;
    done++;
    if(p === c.bucket) right++; else wrong.push(c.id);
    if(p === "ctx") dims[c.dim || "none"].push(c.id);
    else fact[p].push(c.id);
  });
  return {fact, dims, wrong, right, done, total: COLUMNS.length};
}

/* ---------- 5 · keys that survive ---------- */
const KEY_MODES = ["natural","surrogate"];
const SALES = [
  {date:"2024-03-01", code:"P3", sk:3, revenue:20, product:"Lamp"},
  {date:"2024-03-02", code:"P3", sk:3, revenue:20, product:"Lamp"},
  {date:"2024-07-04", code:"P3", sk:7, revenue:35, product:"Desk fan", late:true},
  {date:"2024-07-09", code:"P3", sk:7, revenue:35, product:"Desk fan", late:true}
];
function keysDemo(mode, reused){
  const facts = SALES.filter(s => reused || !s.late);
  const truth = {};
  facts.forEach(f => { truth[f.product] = (truth[f.product] || 0) + f.revenue; });
  let dim, shown = {};
  if(mode === "natural"){
    dim = [{key: "P3", code: "P3", name: reused ? "Desk fan" : "Lamp"}];      /* one code = one row, so it is overwritten */
    facts.forEach(f => { shown[dim[0].name] = (shown[dim[0].name] || 0) + f.revenue; });
  } else {
    dim = [{key: 3, code: "P3", name: "Lamp"}].concat(reused ? [{key: 7, code: "P3", name: "Desk fan"}] : []);
    facts.forEach(f => { const n = dim.find(d => d.key === f.sk).name; shown[n] = (shown[n] || 0) + f.revenue; });
  }
  const factRows = facts.map(f => ({date: f.date, key: mode === "natural" ? f.code : f.sk, revenue: f.revenue}));
  const names = [...new Set(Object.keys(truth).concat(Object.keys(shown)))];
  const report = names.map(n => ({name: n, shown: shown[n] || 0, truth: truth[n] || 0}));
  return {dim, facts: factRows, report, ok: report.every(r => r.shown === r.truth)};
}

const api = {PRODUCTS, CUSTOMERS, ORDERS, LINES, GRAINS, REVENUE, TRUE_FEE, GRAIN_ATTRS, QUESTIONS, FEE_METHODS,
  COLUMNS, BUCKETS, KEYS, KEY_MODES, SALES,
  buildGrain, countRows, answerable, feeView, checkColumn, starFrom, keysDemo};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.GS_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
