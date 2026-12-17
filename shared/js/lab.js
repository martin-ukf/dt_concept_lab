/* Concept Lab shared runtime.
   Classic scripts only (no modules, no build step), so every page also works when opened from disk.
   Responsibilities: language state, string lookup, small helpers, page start-up. */
(function(){
  const LAB = window.LAB = window.LAB || {};
  LAB.strings = LAB.strings || {en:{}, sk:{}};
  LAB.addStrings = (lang, obj) => Object.assign(LAB.strings[lang], obj);

  /* ---- language ---- */
  LAB.lang = "en";
  try{
    const saved = localStorage.getItem("lab.lang");
    if(saved === "sk" || saved === "en") LAB.lang = saved;
    else if((navigator.language || "").toLowerCase().startsWith("sk")) LAB.lang = "sk";
  }catch(e){}

  /* ---- term dictionary (shared/js/terms.js) ----
     Strings may contain {$term} placeholders, e.g. "{$rowStore}" or "{$RowStore}" (capitalised).
     They are replaced by the term for the current language, so a translation is changed in one place. */
  LAB.terms = LAB.terms || {en:{}, sk:{}};
  LAB.addTerms = (lang, obj) => Object.assign(LAB.terms[lang], obj);
  const term = k => {
    const lc = k.charAt(0).toLowerCase() + k.slice(1);
    const v = LAB.terms[LAB.lang][lc] !== undefined ? LAB.terms[LAB.lang][lc] : LAB.terms.en[lc];
    if(v === undefined) return "{$" + k + "}";
    return k === lc ? v : v.charAt(0).toUpperCase() + v.slice(1);
  };
  const resolve = v => typeof v === "string" ? v.replace(/\{\$(\w+)\}/g, (m, k) => term(k))
    : Array.isArray(v) ? v.map(resolve)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, resolve(b)])) : v;

  /* raw value (string, array or object) for the current language, falling back to English; terms resolved */
  LAB.raw = k => {
    const v = LAB.strings[LAB.lang][k];
    return resolve(v !== undefined ? v : LAB.strings.en[k]);
  };
  /* string with {placeholders} filled from vars */
  LAB.t = (k, vars) => {
    let s = String(LAB.raw(k));
    if(vars) for(const x in vars) s = s.split("{" + x + "}").join(vars[x]);
    return s;
  };

  /* ---- helpers ---- */
  LAB.esc = x => String(x).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  LAB.fmtN = n => n.toLocaleString(LAB.lang === "sk" ? "sk-SK" : "en-US");
  LAB.money = n => n.toFixed(2);
  LAB.flash = id => {
    const el = document.getElementById(id);
    if(!el) return;
    el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
  };

  /* ---- static text ---- */
  function chapterInfo(){
    const slug = document.body.dataset.chapter;
    const list = window.LAB_CHAPTERS || [];
    const parts = window.LAB_PARTS || [];
    const ch = list.find(c => c.slug === slug);
    if(!ch) return null;
    const pi = parts.findIndex(p => p.id === ch.part);
    return {chapter: ch, partLetter: String.fromCharCode(65 + pi), part: parts[pi]};
  }
  LAB.applyStatic = () => {
    document.documentElement.lang = LAB.lang;
    document.title = LAB.t("title");
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = LAB.t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = LAB.t(el.getAttribute("data-i18n-html")); });
    const en = document.getElementById("lang-en"), sk = document.getElementById("lang-sk");
    if(en) en.setAttribute("aria-pressed", LAB.lang === "en");
    if(sk) sk.setAttribute("aria-pressed", LAB.lang === "sk");
    const ey = document.getElementById("eyebrow");
    const info = ey && chapterInfo();
    if(info) ey.textContent = LAB.t("part") + " " + info.partLetter + " · " + info.part[LAB.lang];
  };

  /* ---- start-up: bind the EN/SK switch, then render now and on every language change ---- */
  LAB.start = render => {
    LAB.render = () => { LAB.applyStatic(); render(); };
    LAB.setLang = l => {
      LAB.lang = l;
      try{ localStorage.setItem("lab.lang", l); }catch(e){}
      LAB.render();
    };
    const en = document.getElementById("lang-en"), sk = document.getElementById("lang-sk");
    if(en) en.onclick = () => LAB.setLang("en");
    if(sk) sk.onclick = () => LAB.setLang("sk");
    LAB.render();
  };
})();
