# Glossary (EN / SK)

The Slovak column is **provisional**. Review it chapter by chapter and keep this table as the single source of terms; the strings files should follow it.

| English | Slovak (provisional) | Note |
|---|---|---|
| batch | dávka | |
| watermark | watermark | keep English, or "hranica spracovania"? decide |
| lookback window | spätné okno | |
| late-arriving record | oneskorený záznam | |
| duplicate | duplikát | |
| changed record | zmenený záznam | |
| append | pripojenie (append) | |
| merge by key | zlúčenie podľa kľúča (merge) | |
| full reload | úplné opätovné načítanie | |
| incremental load | inkrementálne načítanie | |
| warehouse | úložisko dát | alternatives: dátový sklad |
| source of truth | zdroj pravdy | |
| schema drift | zmena schémy zdroja (schema drift) | |
| idempotency | idempotencia | |
| lineage | pôvod dát (lineage) | |
| grain | granularita | |
| fact / dimension | fakt / dimenzia | |
| fact table / dimension table | faktová tabuľka / dimenzná tabuľka | |
| measure | miera | additive = aditívna (sčítateľná) |
| surrogate key / natural key | náhradný kľúč / prirodzený kľúč | |
| degenerate dimension | degenerovaná dimenzia | identifier kept in the fact |
| role-playing dimension | dimenzia s rolami | one date dimension used as order date and ship date |
| fan-out | znásobenie riadkov (fan-out) | a join repeats a coarser-grain value on each row |
| star schema | hviezdicová schéma | |
| slowly changing dimension | pomaly sa meniaca dimenzia (SCD) | |
| Type 1 / Type 2 | typ 1 (prepísanie) / typ 2 | confirmed by the lecturer |
| validity period | obdobie platnosti | valid_from / valid_to; end date excluded |
| current row | aktuálny riadok | is_current |
| snapshot (dbt) | snapshot (snímka) | |
| pipeline | pipeline | usually left in English |
| materialization | materializácia | |
| idempotent step | idempotentný krok | |
| run log | log behu | |
| transaction | transakcia | |
| rollback | vrátenie späť (rollback) | |
| restart / resume | reštart / pokračovanie | resume = continue after the last logged step |
| delete and insert | zmazať a vložiť | |
| daily total | denný súčet | |
| row store | riadkové úložisko | confirmed; central dictionary `shared/js/terms.js` |
| column store | stĺpcové úložisko | confirmed; central dictionary |
| block | blok | confirmed; plural "bloky" is provisional |
| transactional workload | transakčná záťaž | provisional |
| analytical workload | analytická záťaž | provisional |

**Central term dictionary.** Terms that appear in many sentences live in `shared/js/terms.js` and are used in strings as `{$rowStore}` (or `{$RowStore}` for a capital first letter). To change a translation, edit that one file; every chapter that uses the term follows. Only the base form is stored, so write Slovak sentences with the term in nominative or accusative, or in a label.
| nested JSON | vnorený JSON | |
| JSON Lines | JSON Lines | left in English |
| wide table | široká tabuľka | |
| flatten / explode | rozbaliť (explode) | provisional |
| inner / left unpack | rozbalenie inner / left | provisional |
| schema on write | schéma pri zápise | provisional |
| schema on read | schéma pri čítaní | provisional |
| raw layer | surová vrstva | provisional; central dictionary |
| staging layer | staging vrstva | provisional; central dictionary |
| marts layer | vrstva martov | provisional; central dictionary |
| medallion (bronze, silver, gold) | medallion (bronze, silver, gold) | left in English |
| ETL / ELT | ETL / ELT | left in English |
| quarantine | karanténa | provisional; central dictionary |
| refund | refundácia | provisional |
| duplicate row | duplicitný riadok | |
| default value | predvolená hodnota | |
| dependency | závislosť | provisional; central dictionary |
| dependency graph (DAG) | graf závislostí (DAG) | provisional; DAG left in English |
| upstream models | vstupné modely | provisional; central dictionary |
| downstream models | následné modely | provisional; central dictionary |
| circular dependency | kruhová závislosť | provisional |
| view / table (materialization) | view / tabuľka | "view" left in English |
| refresh | obnovenie | provisional |
| data test | dátový test | |
| violating rows | porušujúce riadky | provisional; central dictionary |
| severity | závažnosť | provisional; central dictionary |
| error / warn | error / warn | left in English |
| freshness check | kontrola aktuálnosti | provisional |
| change data capture (CDC) | zachytávanie zmien (CDC) | provisional; central dictionary |
| watermark | watermark | left in English |
| lookback window | okno spätného čítania | provisional; central dictionary |
| full reload | úplné načítanie | provisional |
| ghost row | duch (zmazaný riadok) | provisional; a deleted row still in the target |
| stale row | zastaraný riadok | |
| schedule | rozvrh | provisional |
| orchestration | orchestrácia | provisional |
| backfill | backfill | left in English |
| retry | zopakovanie (retry) | provisional |
| logical date / data interval | logický dátum / dátový interval | provisional |
| depends on past | depends on past | left in English (Airflow setting) |
| skipped job | preskočená úloha | |
| event time | čas udalosti | provisional |
| processing time | čas spracovania | provisional |
| micro-batch | mikrodávka | provisional |
| window | okno | provisional |
| allowed lateness / watermark | povolené oneskorenie / watermark | provisional |
| index (database) | index | left in English |
| stored result / materialised view | uložený výsledok / materializovaný pohľad | provisional |
| reverse ETL | reverse ETL | left in English |
| upsert | upsert | left in English |
| snowflake schema | snehová vločka | provisional |
| wide table | široká tabuľka | provisional |
| hub / link / satellite (Data Vault) | hub / link / satelit | provisional |
| feature table | feature tabuľka | provisional |
| data lake / lakehouse | data lake / lakehouse | left in English |
| lineage | lineage (pôvod dát) | provisional |
| model-level / column-level lineage | lineage na úrovni modelov / stĺpcov | provisional |
| semantic layer | sémantická vrstva | provisional |
| metric | metrika | provisional |
| freshness | aktuálnosť | provisional |
| observability / monitoring | pozorovateľnosť / monitorovanie | provisional |
| data test | dátový test | provisional |
| alert / false alarm | upozornenie / falošný poplach | provisional |
| personal data | osobné údaje | provisional |
| sensitivity | citlivosť | provisional |
| retention | retencia | provisional |
| erasure request | žiadosť o vymazanie | provisional |
| columnar / row file | stĺpcový / riadkový súbor | provisional |
| partition | partícia | provisional |
