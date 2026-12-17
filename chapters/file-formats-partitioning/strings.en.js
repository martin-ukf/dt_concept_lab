/* Strings for the "file-formats-partitioning" chapter (English). */
LAB.addStrings("en", {
  title: "File formats and partitioning",
  h1: "File formats and partitioning",
  lead: "In a lake or lakehouse, a table is a folder of files. How the files are laid out decides how much a query must read before it returns a single row. Two choices do most of the work: the file format, and how the files are split into partitions. This page counts megabytes read.",
  model: "How data is laid out in files decides how much a query must read: columns and partitions let it skip what it does not need.",

  s1t: "Rows or columns inside the file",
  s1i: "The table is 1,200 MB as a row-oriented text file such as CSV. A columnar file such as Parquet stores each column together and compresses it, so a query can read only the columns it needs. Choose how many of the 10 columns the query uses.",
  colsL: "Columns the query needs",
  colsN: "{n} of 10",
  f_row: "Row file (CSV)", f_columnar: "Columnar file (Parquet)",
  mbH: "Megabytes read",
  pT: "Predict, then see",
  p1Q: "A query needs 2 of the 10 columns. How many megabytes does a columnar file read?",
  p1E: "A columnar file is compressed to about a quarter of the size, so the whole table is 300 MB. Two of ten columns is a fifth of that: 60 MB.",
  right: "Correct.", wrong: "Not quite. The answer is {c}.",
  retry: "Try again",
  n1: "A row file must read every row in full, whatever the query needs. A columnar file reads only the columns asked for, and the more columns the table has, the larger the saving.",

  s2t: "Partitions: folders you can skip",
  s2i: "A partitioned table keeps its files in folders by the value of a column, such as one folder per month. A query that filters on that column reads only the matching folders. Choose the query and the file format, then see which partition key helps.",
  queryL: "The query",
  q_month: "Total for one month", q_region: "Total for one region", q_all: "Total for all rows",
  fmtL: "File format",
  pk_none: "No partitions", pk_month: "By month (12 folders)", pk_region: "By region (4 folders)", pk_customer: "By customer (10,000 folders)",
  filesN: "{n} files read",
  prunedL: "skips the rest",
  bestL: "least read",
  p2Q: "A query always filters on one month. Which partition key reads the least?",
  p2E: "Partitioning by month lets the query open only one of 12 folders. Region does not match the filter, so everything is read. Customer creates thousands of tiny files, and opening each one has a cost.",
  n2a: "A partition key only helps queries that filter on it. Pick the column that most queries filter on.",
  n2b: "A key with very many values makes thousands of tiny files, and the cost of opening them outweighs what is skipped.",

  s3t: "How fine should the partitions be?",
  s3i: "Time is the usual partition key. The query asks for one month of a columnar table. Choose how finely the table is split in time. Each file has a fixed cost to open, whatever its size.",
  g_year: "By year", g_month: "By month", g_day: "By day", g_hour: "By hour",
  mData: "MB of data read", mFiles: "Files opened", mOver: "MB of overhead", mTot: "MB in total",
  n3: "Finer partitions skip more data but create more files. Past a point, the cost of opening files is larger than the data saved. Aim for files that are large enough to be worth opening.",

  s4t: "Check yourself",
  qs: [
    {q: "Why does a columnar file read less for a query that needs two columns?", o: ["Each column is stored together, so unneeded columns are not read", "It deletes the other columns", "It stores fewer rows", "It runs the query in advance"], a: 0, x: "A columnar file groups the values of one column, so the engine skips the columns the query does not use."},
    {q: "A table is partitioned by month. Which query benefits?", o: ["One that filters on a single month", "One that filters on a customer", "One that has no filter", "None"], a: 0, x: "Only a filter on the partition key lets the engine skip folders."},
    {q: "What goes wrong if you partition by a column with 10,000 values, such as customer?", o: ["Thousands of tiny files, and the cost of opening them dominates", "The table becomes unreadable", "Queries always read less", "Files become too large"], a: 0, x: "Each file has a fixed cost to open, so very many small files make queries slower."},
    {q: "Is partitioning by hour always better than partitioning by day?", o: ["No, finer partitions create many more files, and the overhead can exceed the savings", "Yes, finer is always faster", "Only in a row file", "Only for text columns"], a: 0, x: "Past a point, the cost of opening many small files is larger than the data skipped."},
    {q: "Which table layout is usually the best for a query that filters on one month and sums two columns?", o: ["Columnar files partitioned by month", "A row file with no partitions", "Columnar files partitioned by customer", "A row file partitioned by region"], a: 0, x: "The partition key matches the filter, and the columnar format reads only the two needed columns."}
  ],
  brT: "In your tools",
  brP: "Parquet and ORC are columnar formats, and CSV and JSON are row-oriented. Spark, Trino and DuckDB write partitions as folders such as <code>month=2026-03/</code>, and a query planner skips folders that do not match the filter. Table formats such as Delta and Iceberg keep a list of files and their statistics so even more can be skipped."
});
