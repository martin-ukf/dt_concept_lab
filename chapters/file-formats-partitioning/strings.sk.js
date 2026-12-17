/* Reťazce kapitoly „file-formats-partitioning“ (slovensky). */
LAB.addStrings("sk", {
  title: "Formáty súborov a partície",
  h1: "Formáty súborov a partície",
  lead: "V data lake alebo lakehouse je tabuľka priečinok so súbormi. Ako sú súbory rozložené, rozhoduje o tom, koľko musí dopyt prečítať skôr, než vráti čo i len jeden riadok. Väčšinu práce robia dve voľby: formát súboru a spôsob rozdelenia súborov na partície. Táto stránka počíta prečítané megabajty.",
  model: "Rozloženie dát v súboroch určuje, koľko musí dopyt prečítať: stĺpce a partície mu umožnia preskočiť, čo nepotrebuje.",

  s1t: "Riadky alebo stĺpce v súbore",
  s1i: "Tabuľka má 1 200 MB ako riadkovo orientovaný textový súbor, napríklad CSV. Stĺpcový súbor, napríklad Parquet, ukladá každý stĺpec spolu a komprimuje ho, takže dopyt vie čítať len stĺpce, ktoré potrebuje. Vyberte, koľko z 10 stĺpcov dopyt používa.",
  colsL: "Stĺpce, ktoré dopyt potrebuje",
  colsN: "{n} z 10",
  f_row: "Riadkový súbor (CSV)", f_columnar: "Stĺpcový súbor (Parquet)",
  mbH: "Prečítané megabajty",
  pT: "Odhadnite a pozrite",
  p1Q: "Dopyt potrebuje 2 z 10 stĺpcov. Koľko megabajtov prečíta stĺpcový súbor?",
  p1E: "Stĺpcový súbor je skomprimovaný asi na štvrtinu veľkosti, takže celá tabuľka má 300 MB. Dva z desiatich stĺpcov je jej pätina: 60 MB.",
  right: "Správne.", wrong: "Nie celkom. Odpoveď je {c}.",
  retry: "Skúsiť znova",
  n1: "Riadkový súbor musí prečítať každý riadok celý, nech dopyt potrebuje čokoľvek. Stĺpcový súbor číta len požadované stĺpce a čím viac stĺpcov tabuľka má, tým väčšia je úspora.",

  s2t: "Partície: priečinky, ktoré možno preskočiť",
  s2i: "Partitionovaná tabuľka drží súbory v priečinkoch podľa hodnoty stĺpca, napríklad jeden priečinok na mesiac. Dopyt, ktorý filtruje podľa tohto stĺpca, číta len zodpovedajúce priečinky. Vyberte dopyt a formát súboru a pozrite, ktorý kľúč partície pomáha.",
  queryL: "Dopyt",
  q_month: "Súčet za jeden mesiac", q_region: "Súčet za jeden región", q_all: "Súčet za všetky riadky",
  fmtL: "Formát súboru",
  pk_none: "Bez partícií", pk_month: "Podľa mesiaca (12 priečinkov)", pk_region: "Podľa regiónu (4 priečinky)", pk_customer: "Podľa zákazníka (10 000 priečinkov)",
  filesN: "Prečítané súbory: {n}",
  prunedL: "zvyšok preskočí",
  bestL: "najmenej čítania",
  p2Q: "Dopyt vždy filtruje podľa jedného mesiaca. Ktorý kľúč partície číta najmenej?",
  p2E: "Partície podľa mesiaca dovolia dopytu otvoriť len jeden z 12 priečinkov. Región filtru nezodpovedá, takže sa číta všetko. Zákazník vytvorí tisíce drobných súborov a otvorenie každého niečo stojí.",
  n2a: "Kľúč partície pomáha len dopytom, ktoré podľa neho filtrujú. Vyberte stĺpec, podľa ktorého filtruje väčšina dopytov.",
  n2b: "Kľúč s veľmi mnohými hodnotami vytvára tisíce drobných súborov a cena ich otvárania prevýši to, čo sa preskočí.",

  s3t: "Ako jemné majú byť partície?",
  s3i: "Čas je obvyklý kľúč partície. Dopyt žiada jeden mesiac zo stĺpcovej tabuľky. Vyberte, ako jemne je tabuľka rozdelená v čase. Každý súbor má pevnú cenu otvorenia, nech je akokoľvek veľký.",
  g_year: "Podľa roka", g_month: "Podľa mesiaca", g_day: "Podľa dňa", g_hour: "Podľa hodiny",
  mData: "MB prečítaných dát", mFiles: "Otvorené súbory", mOver: "MB réžie", mTot: "MB spolu",
  n3: "Jemnejšie partície preskočia viac dát, ale vytvoria viac súborov. Od istého bodu je cena otvárania súborov väčšia než ušetrené dáta. Cieľom sú súbory dosť veľké na to, aby sa oplatilo ich otvárať.",

  s4t: "Skontrolujte sa",
  qs: [
    {q: "Prečo číta stĺpcový súbor menej pri dopyte, ktorý potrebuje dva stĺpce?", o: ["Každý stĺpec je uložený spolu, takže nepotrebné stĺpce sa nečítajú", "Zmaže ostatné stĺpce", "Ukladá menej riadkov", "Spustí dopyt vopred"], a: 0, x: "Stĺpcový súbor zoskupuje hodnoty jedného stĺpca, takže engine preskočí stĺpce, ktoré dopyt nepoužíva."},
    {q: "Tabuľka je partitionovaná podľa mesiaca. Ktorý dopyt z toho profituje?", o: ["Ten, ktorý filtruje jeden mesiac", "Ten, ktorý filtruje zákazníka", "Ten bez filtra", "Žiadny"], a: 0, x: "Len filter podľa kľúča partície umožní enginu preskočiť priečinky."},
    {q: "Čo sa pokazí, ak partitionujete podľa stĺpca s 10 000 hodnotami, napríklad zákazníka?", o: ["Tisíce drobných súborov a cena ich otvárania prevládne", "Tabuľka sa stane nečitateľnou", "Dopyty vždy čítajú menej", "Súbory sú príliš veľké"], a: 0, x: "Každý súbor má pevnú cenu otvorenia, takže veľmi veľa malých súborov spomalí dopyty."},
    {q: "Sú partície podľa hodiny vždy lepšie ako podľa dňa?", o: ["Nie, jemnejšie partície vytvárajú oveľa viac súborov a réžia môže prevýšiť úsporu", "Áno, jemnejšie je vždy rýchlejšie", "Len v riadkovom súbore", "Len pre textové stĺpce"], a: 0, x: "Od istého bodu je cena otvárania mnohých malých súborov väčšia než preskočené dáta."},
    {q: "Ktoré rozloženie tabuľky je zvyčajne najlepšie pre dopyt, ktorý filtruje jeden mesiac a sčítava dva stĺpce?", o: ["Stĺpcové súbory partitionované podľa mesiaca", "Riadkový súbor bez partícií", "Stĺpcové súbory partitionované podľa zákazníka", "Riadkový súbor partitionovaný podľa regiónu"], a: 0, x: "Kľúč partície zodpovedá filtru a stĺpcový formát číta len dva potrebné stĺpce."}
  ],
  brT: "Vo vašich nástrojoch",
  brP: "Parquet a ORC sú stĺpcové formáty a CSV a JSON sú riadkovo orientované. Spark, Trino a DuckDB zapisujú partície ako priečinky, napríklad <code>month=2026-03/</code>, a plánovač dopytov preskočí priečinky, ktoré filtru nezodpovedajú. Formáty tabuliek ako Delta a Iceberg držia zoznam súborov a ich štatistiky, takže sa dá preskočiť ešte viac."
});
