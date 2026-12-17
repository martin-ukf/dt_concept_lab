/* Simulated engine for the "governance" chapter: classifying columns, the sensitivity of a report built from
   them, and what remains after an erasure request. Browser: window.GV_ENGINE; Node: module.exports. */
(function(root){
/* ---------- 1. classification ---------- */
const LEVELS = ["public", "internal", "personal"];
const RANK = {public: 0, internal: 1, personal: 2};
const COLUMNS = [
  {id:"product_category", level:"public"},
  {id:"country", level:"internal"},
  {id:"order_total", level:"internal"},
  {id:"customer_id", level:"personal"},
  {id:"email", level:"personal"},
  {id:"birth_date", level:"personal"},
  {id:"ip_address", level:"personal"},
  {id:"notes", level:"personal"}
];
/* ---------- 2. a report built from columns ---------- */
const TREAT = ["keep", "hash", "drop"];
const ROLES = [{id:"partner", clearance:0}, {id:"marketing", clearance:1}, {id:"analyst", clearance:2}];
const levelOf = id => COLUMNS.find(c => c.id === id).level;
/* picks: {columnId: "keep"|"hash"|"drop"|undefined (not selected)}; hashing keeps personal data personal */
function report(picks){
  const used = Object.keys(picks).filter(k => picks[k] && picks[k] !== "drop");
  const rank = used.length ? Math.max(...used.map(k => RANK[levelOf(k)])) : 0;
  return {used, level: LEVELS[rank], hashedPersonal: used.filter(k => picks[k] === "hash" && levelOf(k) === "personal"),
    allowed: ROLES.filter(r => rank <= r.clearance).map(r => r.id)};
}
/* ---------- 3. erasure ---------- */
const PLACES = [
  {id:"raw", rebuilt:false, source:true},
  {id:"staging", rebuilt:true},
  {id:"marts", rebuilt:true},
  {id:"features", rebuilt:false},
  {id:"backup", rebuilt:false},
  {id:"export", rebuilt:false}
];
/* actions: deleted places (by hand) and whether the nightly rebuild ran */
function remaining(deleted, rebuild){
  const gone = new Set(deleted);
  return PLACES.filter(p => {
    if(gone.has(p.id)) return false;
    if(p.rebuilt && rebuild && gone.has("raw")) return false;
    return true;
  }).map(p => p.id);
}
const api = {LEVELS, COLUMNS, TREAT, ROLES, levelOf, report, PLACES, remaining};
if(typeof module !== "undefined" && module.exports) module.exports = api;
else root.GV_ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
