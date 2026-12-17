/* Strings for the "lineage" chapter (English). */
LAB.addStrings("en", {
  title: "Lineage",
  h1: "Lineage",
  lead: "Every number in a report was computed from something. Lineage is the map of that: what a number depends on, and what depends on it. It answers two questions people ask all the time: where does this figure come from, and what breaks if I change that column?",
  model: "Lineage answers what a number depends on and what depends on it.",

  mapH: "Models and columns",
  lay0: "Source", lay1: "Staging", lay2: "Core", lay3: "Reports",

  s1t: "Trace a number back",
  s1i: "Choose a figure in a report. The columns it depends on, all the way back to the source, are highlighted. Join keys count, because without them the number could not be computed.",
  pickL: "A figure in a report",
  rc_rev: "Revenue", rc_country: "Country", rc_n: "Orders per day", rc_email: "Email",
  srcN: "Source columns it depends on", allN: "Columns upstream",
  pT: "Predict, then see",
  pI: "How many source columns does the figure depend on?",
  t_t1: "Revenue per country.", t_t2: "Orders per day.",
  right: "Correct.", wrong: "Not quite. The answer is {c}.",
  te_t1: "Revenue uses the amount, the customer id to join and the customer's own id. That is three source columns, even though only one holds money.",
  te_t2: "Orders per day uses only the creation time, from one source column.",
  retry: "Try again",

  s2t: "What breaks if I change a source column?",
  s2i: "Choose a source column and imagine it is renamed or dropped. Everything computed from it is highlighted, and the report columns that would break are counted.",
  srcL: "A source column",
  affN: "Columns affected", repN: "Report columns affected", modN: "Models affected",
  nothing: "Nothing depends on this column.",
  iT: "Predict, then see",
  iI: "How many report columns break?",
  i_i1: "raw_customers.email is renamed.", i_i2: "raw_orders.status is dropped.", i_i3: "raw_orders.customer_id is renamed.",
  ie_i1: "Only the email list reads it.",
  ie_i2: "Nothing reads this column. It can be dropped safely.",
  ie_i3: "Both columns of the revenue report use it to join orders to customers, so two report columns break.",
  n2: "This answer comes from following columns, not just models. That is column-level lineage.",

  s3t: "Model-level and column-level lineage",
  s3i: "Many tools show lineage only between models. A change then flags every model downstream of the source model, whether it uses that column or not. Choose a source column and compare.",
  mlH: "Model-level lineage flags", clH: "Column-level lineage flags",
  falseH: "False alarms",
  noFalse: "No false alarms for this column.",
  fa: "{n} models flagged that do not use the column.",
  n3: "Model-level lineage never misses a model that is affected, but it over-reports. Column-level lineage tells you which ones to check.",
  tblH: ["Source column", "Model-level", "Column-level", "False alarms"],

  s4t: "Check yourself",
  qs: [
    {q: "What does lineage show?", o: ["What a number depends on, and what depends on it", "How fast a query runs", "Who may read a table", "How many rows a table has"], a: 0, x: "Lineage is the dependency map in both directions: upstream sources and downstream consumers."},
    {q: "Why does the customer_id column matter for a revenue figure, though it holds no money?", o: ["It is used to join orders to customers, so the figure depends on it", "It is added to the revenue", "It is the only column that is stored", "It is the report's title"], a: 0, x: "A join key shapes the result, so a change to it can break or change the figure."},
    {q: "A source column is read by no model. What happens if you drop it?", o: ["Nothing downstream breaks", "Every report breaks", "Only the staging model breaks", "The warehouse stops"], a: 0, x: "Column-level lineage shows it has no downstream users, so dropping it is safe."},
    {q: "How does model-level lineage differ from column-level lineage when a column changes?", o: ["It flags every model downstream of the source model, including ones that do not use the column", "It misses some affected models", "It is always identical", "It flags only the source model"], a: 0, x: "Model-level lineage over-reports, because it cannot tell which column a model reads."},
    {q: "Which question does lineage answer best?", o: ["What breaks if I change this column?", "Is this number rounded correctly?", "Who approved this report?", "How much does this cost?"], a: 0, x: "Impact analysis is the main use: follow the dependencies downstream."}
  ],
  brT: "In your tools",
  brP: "dbt builds a lineage graph from <code>ref()</code> and <code>source()</code>, shown in its documentation site, at model level. Column-level lineage comes from parsing the SQL and is offered by dbt Cloud, SQLMesh and catalog tools. The OpenLineage standard describes runs, jobs and datasets so tools can share lineage across systems."
});
