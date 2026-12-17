/* Simulated engine for the "file-formats-partitioning" chapter: megabytes read for a query, depending on the
   file format, the partition key and how fine the partitions are. Browser: window.FP_ENGINE; Node: module.exports. */
(function(root){
const TOTAL_MB = 1200, COLS = 10, COMPRESS = 0.25, FILE_COST = 0.5;
const round1 = x => Math.round(x * 10) / 10;
/* ---------- 1. format ---------- */
/* a row format reads every column; a columnar format reads only the needed ones, and stores them compressed */
function formatMB(format, cols){ return format === "row" ? TOTAL_MB : round1(TOTAL_MB * COMPRESS * cols / COLS); }
const COLS_OPTIONS = [1, 2, 5, 10];
/* ---------- 2. partition key ---------- */
const QUERIES = {month: {filter:"month", cols:2}, region: {filter:"region", cols:2}, all: {filter:null, cols:2}};
const PARTS = {
  none:     {files:1,     key:null},
  month:    {files:12,    key:"month"},
  region:   {files:4,     key:"region"},
  customer: {files:10000, key:"customer"}
};
const VALUES = {month: 12, region: 4};
function read(format, part, query){
  const q = QUERIES[query], p = PARTS[part];
  const prunes = !!q.filter && p.key === q.filter;
  const frac = prunes ? 1 / VALUES[q.filter] : 1;
  const files = Math.max(1, Math.round(p.files * frac));
  const mb = round1(formatMB(format, q.cols) * frac + files * FILE_COST);
  return {mb, files, prunes};
}
/* ---------- 3. granularity ---------- */
const GRAINS = [{id:"year", files:1}, {id:"month", files:12}, {id:"day", files:365}, {id:"hour", files:8760}];
/* a query for one month, on a columnar table partitioned by time at this granularity */
function grain(id){
  const g = GRAINS.find(x => x.id === id);
  const frac = id === "year" ? 1 : 1 / 12;
  const files = Math.max(1, Math.round(g.files * frac));
  const data = formatMB("columnar", 2) * frac;
  return {files, data: round1(data), overhead: round1(files * FILE_COST), mb: round1(data + files * FILE_COST)};
}
const PREDICT = [
  {id:"p1", answer:"columnar"},
  {id:"p2", answer:"month"}
];
const api = {TOTAL_MB, COLS, FILE_COST, formatMB, COLS_OPTIONS, QUERIES, PARTS, read, GRAINS, grain, PREDICT};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.FP_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
