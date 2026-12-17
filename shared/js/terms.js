/* Term dictionary: the one place to change how a concept is translated.
   Use {$key} in a string (lower case start) or {$Key} (capitalised) and it is replaced by the term
   for the current language. Only the base form is stored, so write sentences that need this form
   (label, subject, plural "blocks"); do not need other grammatical cases of the same term.
   Slovak terms marked "confirmed" were approved by the lecturer; the rest are provisional.
   Keep this file and docs/glossary.md in step. */
LAB.addTerms("en", {
  rowStore: "row store",
  columnStore: "column store",
  block: "block",
  blocks: "blocks",
  transactionalWorkload: "transactional workload",
  analyticalWorkload: "analytical workload",
  rawLayer: "raw layer",
  stagingLayer: "staging layer",
  martsLayer: "marts layer",
  quarantine: "quarantine",
  dependency: "dependency",
  dependencyGraph: "dependency graph",
  upstreamModels: "upstream models",
  downstreamModels: "downstream models",
  violatingRows: "violating rows",
  severity: "severity",
  cdc: "change data capture (CDC)",
  lookback: "lookback window"
});
LAB.addTerms("sk", {
  rowStore: "riadkové úložisko",        /* confirmed */
  columnStore: "stĺpcové úložisko",     /* confirmed */
  block: "blok",                        /* confirmed */
  blocks: "bloky",                      /* plural of the confirmed term */
  transactionalWorkload: "transakčná záťaž",
  analyticalWorkload: "analytická záťaž",
  rawLayer: "surová vrstva",             /* provisional */
  stagingLayer: "staging vrstva",       /* provisional */
  martsLayer: "vrstva martov",          /* provisional */
  quarantine: "karanténa",              /* provisional */
  dependency: "závislosť",              /* provisional */
  dependencyGraph: "graf závislostí",   /* provisional */
  upstreamModels: "vstupné modely",     /* provisional */
  downstreamModels: "následné modely",  /* provisional */
  violatingRows: "porušujúce riadky",   /* provisional */
  severity: "závažnosť",                /* provisional */
  cdc: "zachytávanie zmien (CDC)",      /* provisional */
  lookback: "okno spätného čítania"     /* provisional */
});
