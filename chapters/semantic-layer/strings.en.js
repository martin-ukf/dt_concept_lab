/* Strings for the "semantic-layer" chapter (English). */
LAB.addStrings("en", {
  title: "Semantic layer and metric definitions",
  h1: "Semantic layer and metric definitions",
  lead: "\"Revenue\" is one word, but every team can write a different query for it. A semantic layer stores the meaning once, as a definition, and lets every report ask for it by name. This page shows how the same word gives different numbers, what changes when you define it once, and why a ratio cannot simply be averaged.",
  model: "A metric is a definition, not a query: define it once so every report shows the same number.",

  s1t: "One word, three numbers",
  s1i: "Ten orders, some completed, some cancelled, some refunded. Three teams each write their own query for \"revenue\". Look at what each one counts, then predict the gap.",
  tH: ["Report", "Counts completed", "Counts cancelled", "Counts refunded", "Revenue"],
  r_gross: "Sales dashboard", r_booked: "Finance report", r_net: "Board slide",
  yes: "yes", no: "no",
  pT: "Predict, then see",
  p_p1: "How much higher is the sales dashboard than the board slide?",
  p_p2: "How much higher is the sales dashboard than the finance report?",
  pe_p1: "The dashboard also counts the cancelled orders (50 + 40) and the refunded ones (90 + 70). That is 250 more than the board slide.",
  pe_p2: "The two differ only in the cancelled orders: 50 + 40 = 90.",
  right: "Correct.", wrong: "Not quite. The answer is {c}.",
  retry: "Try again",
  n1: "None of the three queries is wrong. They answer different questions under the same name.",

  s2t: "Define it once",
  s2i: "Here the definition of revenue is stored once, and three reports ask for it by name. Change what counts and every report follows. Then let one report keep its own old copy and see what happens.",
  defL: "The definition of revenue counts",
  dCan: "cancelled orders", dRef: "refunded orders",
  driftL: "The region report keeps its own old copy of the rule",
  byMonth: "By month", byRegion: "By region", totalL: "Total",
  okMsg: "All reports agree: every total is {n}.",
  badMsg: "The reports disagree. By month the total is {a}, by region it is {b}.",
  n2: "With one definition, a change is made in one place. With a copy in every report, someone has to find and edit them all, and one is always missed.",

  s3t: "A ratio is not a number you can add",
  s3i: "Average order value is revenue divided by the number of orders. Regions have different numbers of orders. Combine the regions both ways.",
  aovL: "Average order value by region",
  aovRow: "{r}: {sum} from {n} orders = {v}",
  combL: "How to get the overall number",
  c_avg: "Average the regional averages", c_ratio: "Add the revenue, add the orders, then divide",
  resL: "Overall average order value",
  p_a: "Which overall average order value is right?",
  ae_a: "A region with few big orders counts as much as a region with many small ones. The right answer divides the total revenue by the total number of orders: 640 / 6.",
  n3: "A ratio metric is defined by its numerator and denominator. Each is added up first, and the division happens last.",

  s4t: "Check yourself",
  qs: [
    {q: "Why do three reports show different numbers for \"revenue\"?", o: ["Each query applies its own rules about which orders count", "The data is different in each report", "Databases round differently", "Revenue cannot be measured"], a: 0, x: "The same word was given different definitions in different queries."},
    {q: "What does a semantic layer store?", o: ["The definition of a metric, such as which rows count and how they are combined", "A copy of every table", "The result of every report", "User passwords"], a: 0, x: "It holds the meaning of a metric once, so reports ask for it by name."},
    {q: "The definition of revenue changes. What happens when it lives in one place?", o: ["Every report that uses it changes at once", "Only new reports change", "Nothing, until each report is edited", "The data is deleted"], a: 0, x: "Reports reference the definition. They do not copy it."},
    {q: "Two regions have average order values 72.5 and 175, with 4 and 2 orders. What is the right overall average?", o: ["Total revenue divided by total orders", "The average of 72.5 and 175", "The larger of the two", "The smaller of the two"], a: 0, x: "A ratio is combined by adding numerator and denominator first. The average of averages ignores the number of orders."},
    {q: "A metric is a definition, not a query. What does this mean?", o: ["The same definition can answer many questions, by month, by region, or in total", "It can only be run once", "It never touches the data", "It replaces the warehouse"], a: 0, x: "The definition says what to compute. Each question adds how to group it."}
  ],
  brT: "In your tools",
  brP: "dbt has a semantic layer (MetricFlow) where you declare <em>measures</em>, <em>dimensions</em> and <em>metrics</em> in YAML. Other tools such as Cube and LookML do the same job. A BI tool that asks for a metric by name gets the same number as every other tool that asks for it."
});
