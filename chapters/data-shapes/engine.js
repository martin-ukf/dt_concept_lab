/* Simulated engine for the "data-shapes" chapter: the same orders in four shapes, flattening nested data,
   and schema on write versus schema on read. Works in the browser (window.DS_ENGINE) and in Node. */
(function(root){
const ORDERS = [
  {id:1001, customer:"Anna",  date:"2024-03-01", lines:[{product:"Pen", qty:2, price:1.5}, {product:"Notebook", qty:1, price:4}, {product:"Stapler", qty:1, price:7}]},
  {id:1002, customer:"Boris", date:"2024-03-01", lines:[{product:"Paper pad", qty:3, price:2}]},
  {id:1003, customer:"Cleo",  date:"2024-03-02", lines:[{product:"Pen", qty:4, price:1.5}, {product:"Notebook", qty:2, price:4}]},
  {id:1004, customer:"Dan",   date:"2024-03-02", lines:[]}
];
const EXTRA_LINE = {product:"Tape", qty:1, price:3};
const SHAPES = ["csv", "json", "jsonl", "wide"];
const SLOTS = 3;

/* ---------- 1 · one order, four shapes ---------- */
function shapes(order, extra){
  const o = {...order, lines: order.lines.concat(extra ? [EXTRA_LINE] : [])};
  const csv = {
    orders: "order_id,customer,date\n" + o.id + "," + o.customer + "," + o.date,
    lines: "order_id,product,qty,price\n" + o.lines.map(l => [o.id, l.product, l.qty, l.price].join(",")).join("\n"),
    files: 2
  };
  const json = JSON.stringify({order_id: o.id, customer: o.customer, date: o.date, lines: o.lines}, null, 2);
  const jsonl = JSON.stringify({order_id: o.id, customer: o.customer, date: o.date, lines: o.lines});
  const cols = ["order_id", "customer", "date"];
  for(let i = 1; i <= SLOTS; i++) cols.push("line" + i + "_product", "line" + i + "_qty");
  const kept = o.lines.slice(0, SLOTS), lost = o.lines.slice(SLOTS);
  const row = [o.id, o.customer, o.date];
  for(let i = 0; i < SLOTS; i++) row.push(kept[i] ? kept[i].product : null, kept[i] ? kept[i].qty : null);
  return {csv, json, jsonl, wide: {cols, row, lost}, lineCount: o.lines.length};
}

/* ---------- 2/3 · flatten nested orders ---------- */
/* inner: an order without lines produces no row. left: it produces one row with empty line columns. */
function flatten(orders, mode){
  const rows = [];
  orders.forEach(o => {
    if(o.lines.length === 0){
      if(mode === "left") rows.push({order_id: o.id, customer: o.customer, product: null, qty: null, price: null, line_total: null});
    } else o.lines.forEach(l => rows.push({order_id: o.id, customer: o.customer, product: l.product, qty: l.qty, price: l.price, line_total: l.qty * l.price}));
  });
  return rows;
}
function summary(rows){
  return {
    rows: rows.length,
    orders: new Set(rows.map(r => r.order_id)).size,
    revenue: rows.reduce((s, r) => s + (r.line_total || 0), 0)
  };
}

/* ---------- 4 · schema on write versus schema on read ---------- */
const RECORDS = [
  {order_id:1005, product:"Pen",      qty:2},
  {order_id:1006, product:"Notebook", qty:1},
  {order_id:1007, product:"Pen",      qty:"two"},
  {order_id:1008, product:"Stapler",  qty:1, gift:true},
  {order_id:1009, product:"Pen",      qty:3}
];
const TABLE_FIELDS = ["order_id", "product", "qty"];
const isInt = v => typeof v === "number" && Number.isInteger(v);
/* mode "write": the table has a fixed schema, checked when data is loaded.
   mode "read": raw records are stored as they are, the structure is applied by the query. */
function simulate(mode){
  if(mode === "write"){
    const rejected = [], accepted = [], dropped = new Set();
    RECORDS.forEach(r => {
      if(!isInt(r.qty)){ rejected.push({id: r.order_id, reason: "qty"}); return; }
      Object.keys(r).filter(k => !TABLE_FIELDS.includes(k)).forEach(k => dropped.add(k));
      accepted.push(r);
    });
    return {mode, loaded: accepted.length, rejected, dropped: [...dropped], query: {ok: true, value: accepted.reduce((s, r) => s + r.qty, 0), when: "load"}};
  }
  if(mode === "read"){
    const bad = RECORDS.find(r => !isInt(r.qty));
    return {mode, loaded: RECORDS.length, rejected: [], dropped: [],
      query: bad ? {ok: false, error: bad.order_id, when: "query"} : {ok: true, value: RECORDS.reduce((s, r) => s + r.qty, 0)}};
  }
  throw new Error("unknown mode " + mode);
}

const api = {ORDERS, EXTRA_LINE, SHAPES, SLOTS, RECORDS, TABLE_FIELDS, shapes, flatten, summary, simulate};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.DS_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
