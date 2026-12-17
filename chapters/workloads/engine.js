/* Simulated engine for the "workloads" chapter.
   A table of 12 rows x 6 columns is stored in blocks of a fixed number of values, either row by row
   (row store) or column by column (column store). The engine counts how many blocks a query has to
   read or write. Simplified on purpose: no compression, no indexes, no caching; a block holds
   BLOCK_SMALL values in the small model and BLOCK_BIG values in the scaling model.
   Works in the browser (window.WL_ENGINE) and in Node (module.exports). */
(function(root){
const COLS = ["sale_id","date","customer","category","quantity","amount"];
const ROWS = [
  [1, "2024-03-01", "Anna",  "Paper", 2,  10],
  [2, "2024-03-01", "Anna",  "Paper", 1,  2],
  [3, "2024-03-01", "Anna",  "Home",  1,  20],
  [4, "2024-03-01", "Boris", "Paper", 5,  10],
  [5, "2024-03-02", "Anna",  "Paper", 1,  5],
  [6, "2024-03-02", "Anna",  "Paper", 3,  6],
  [7, "2024-03-02", "Anna",  "Home",  2,  16],
  [8, "2024-03-02", "Cleo",  "Home",  1,  20],
  [9, "2024-03-02", "Cleo",  "Home",  1,  8],
  [10,"2024-03-03", "Boris", "Paper", 2,  4],
  [11,"2024-03-03", "Cleo",  "Home",  1,  8],
  [12,"2024-03-03", "Anna",  "Paper", 4,  20]
];
const W = COLS.length, N = ROWS.length;
const BLOCK_SMALL = 12, BLOCK_BIG = 100;
const LAYOUTS = ["row","column"];

/* ---------- the small model: where does each value live? ---------- */
/* a cell is {r, c} (row index 0..11, column index 0..5). blockOf gives the 1-based block number. */
function blockOf(layout, r, c){
  if(layout === "row") return Math.floor(r * W / BLOCK_SMALL) + 1;          // 2 rows per block
  if(layout === "column") return c * Math.ceil(N / BLOCK_SMALL) + Math.floor(r / BLOCK_SMALL) + 1;   // one column per block
  throw new Error("unknown layout " + layout);
}
const BLOCK_COUNT = (W * N) / BLOCK_SMALL;       // 6 blocks in either layout
function blocks(layout){
  const bs = Array.from({length: BLOCK_COUNT}, (_, i) => ({id: i + 1, cells: []}));
  for(let r = 0; r < N; r++) for(let c = 0; c < W; c++) bs[blockOf(layout, r, c) - 1].cells.push({r, c});
  return bs;
}

/* a query is the set of cells it needs */
function cellsOf(q){
  const cells = [];
  if(q.kind === "row") for(let c = 0; c < W; c++) cells.push({r: q.index, c});
  else if(q.kind === "columns") q.names.forEach(n => { const c = COLS.indexOf(n); for(let r = 0; r < N; r++) cells.push({r, c}); });
  else throw new Error("unknown query " + q.kind);
  return cells;
}
const QUERIES = {
  lookup: {kind: "row", index: 6},                                   // fetch sale 7 (index 6): every column of one row
  scan:   {kind: "columns", names: ["category", "amount"]}           // revenue per category: two columns of every row
};
function touched(layout, query){
  return [...new Set(cellsOf(query).map(x => blockOf(layout, x.r, x.c)))].sort((a, b) => a - b);
}
/* selection in section 1: a row (by row index) or a column (by name) */
const selectionQuery = sel => sel.kind === "row" ? {kind: "row", index: sel.index} : {kind: "columns", names: [sel.name]};

/* ---------- writes on the small model ---------- */
/* insert: all blocks are full, so a new row needs new space. Row store: one new block. Column store: one new block per column.
   update: change one column in every row (e.g. raise every price by 5 percent). */
function writeTouched(layout, op){
  if(op === "insert") return {existing: [], added: layout === "row" ? 1 : W};
  if(op === "update") return {existing: touched(layout, {kind: "columns", names: ["amount"]}), added: 0};
  throw new Error("unknown op " + op);
}

/* ---------- the scaling model: n rows, w columns, blocks of 100 values ---------- */
const ceil = Math.ceil;
function costs(n, w, k){
  k = k || 2;
  const C = BLOCK_BIG;
  const tableBlocks = ceil(n * w / C);
  return {
    tableBlocks,
    lookup: {row: ceil(w / C), column: w},
    scan:   {row: tableBlocks, column: k * ceil(n / C)},
    insert: {row: 1, column: w},
    update: {row: tableBlocks, column: ceil(n / C)}
  };
}

/* ---------- requests to sort into transactional or analytical ---------- */
/* rows: how many rows the request touches (few / many); cols: how many columns (all / few) */
const REQUESTS = [
  {id:"r1", kind:"transactional", rows:"few",  cols:"all"},
  {id:"r2", kind:"transactional", rows:"few",  cols:"all"},
  {id:"r3", kind:"analytical",    rows:"many", cols:"few"},
  {id:"r4", kind:"transactional", rows:"few",  cols:"all"},
  {id:"r5", kind:"analytical",    rows:"many", cols:"few"},
  {id:"r6", kind:"analytical",    rows:"many", cols:"few"}
];
/* the layout that suits a request */
const layoutFor = r => r.rows === "few" && r.cols === "all" ? "row" : "column";

const api = {COLS, ROWS, W, N, BLOCK_SMALL, BLOCK_BIG, BLOCK_COUNT, LAYOUTS, QUERIES, REQUESTS,
  blockOf, blocks, cellsOf, touched, selectionQuery, writeTouched, costs, layoutFor};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.WL_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
