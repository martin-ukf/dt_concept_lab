/* Reťazce kapitoly „lineage“ (slovensky). */
LAB.addStrings("sk", {
  title: "Pôvod dát (lineage)",
  h1: "Pôvod dát (lineage)",
  lead: "Každé číslo v reporte sa z niečoho vypočítalo. Lineage je mapa tohto: od čoho číslo závisí a čo závisí od neho. Odpovedá na dve otázky, ktoré sa kladú neustále: odkiaľ tento údaj pochádza a čo sa pokazí, ak zmením tento stĺpec?",
  model: "Lineage odpovedá na to, od čoho číslo závisí a čo závisí od neho.",

  mapH: "Modely a stĺpce",
  lay0: "Zdroj", lay1: "Staging", lay2: "Jadro", lay3: "Reporty",

  s1t: "Vysledujte číslo späť",
  s1i: "Vyberte údaj v reporte. Stĺpce, od ktorých závisí, až po zdroj, sú zvýraznené. Spojovacie kľúče sa počítajú, lebo bez nich by sa číslo nedalo vypočítať.",
  pickL: "Údaj v reporte",
  rc_rev: "Tržby", rc_country: "Krajina", rc_n: "Objednávky za deň", rc_email: "Email",
  srcN: "Zdrojové stĺpce, od ktorých závisí", allN: "Stĺpce pred ním",
  pT: "Odhadnite a pozrite",
  pI: "Od koľkých zdrojových stĺpcov údaj závisí?",
  t_t1: "Tržby podľa krajiny.", t_t2: "Objednávky za deň.",
  right: "Správne.", wrong: "Nie celkom. Odpoveď je {c}.",
  te_t1: "Tržby používajú sumu, id zákazníka na spojenie a vlastné id zákazníka. To sú tri zdrojové stĺpce, aj keď peniaze drží len jeden.",
  te_t2: "Objednávky za deň používajú len čas vytvorenia z jedného zdrojového stĺpca.",
  retry: "Skúsiť znova",

  s2t: "Čo sa pokazí, ak zmením zdrojový stĺpec?",
  s2i: "Vyberte zdrojový stĺpec a predstavte si, že sa premenuje alebo zmaže. Všetko, čo sa z neho počíta, je zvýraznené a stĺpce reportov, ktoré by sa pokazili, sú spočítané.",
  srcL: "Zdrojový stĺpec",
  affN: "Dotknuté stĺpce", repN: "Dotknuté stĺpce reportov", modN: "Dotknuté modely",
  nothing: "Od tohto stĺpca nič nezávisí.",
  iT: "Odhadnite a pozrite",
  iI: "Koľko stĺpcov reportov sa pokazí?",
  i_i1: "raw_customers.email sa premenuje.", i_i2: "raw_orders.status sa zmaže.", i_i3: "raw_orders.customer_id sa premenuje.",
  ie_i1: "Číta ho len zoznam emailov.",
  ie_i2: "Tento stĺpec nič nečíta. Dá sa bezpečne zmazať.",
  ie_i3: "Oba stĺpce reportu tržieb ho používajú na spojenie objednávok so zákazníkmi, takže sa pokazia dva stĺpce reportu.",
  n2: "Táto odpoveď vychádza zo sledovania stĺpcov, nielen modelov. To je lineage na úrovni stĺpcov.",

  s3t: "Lineage na úrovni modelov a stĺpcov",
  s3i: "Mnohé nástroje ukazujú lineage len medzi modelmi. Zmena potom označí každý model za zdrojovým modelom, či ten stĺpec používa, alebo nie. Vyberte zdrojový stĺpec a porovnajte.",
  mlH: "Lineage na úrovni modelov označí", clH: "Lineage na úrovni stĺpcov označí",
  falseH: "Falošné poplachy",
  noFalse: "Pre tento stĺpec nie sú falošné poplachy.",
  fa: "Označené modely, ktoré stĺpec nepoužívajú: {n}.",
  n3: "Lineage na úrovni modelov nikdy nevynechá dotknutý model, ale hlási priveľa. Lineage na úrovni stĺpcov povie, ktoré skontrolovať.",
  tblH: ["Zdrojový stĺpec", "Úroveň modelov", "Úroveň stĺpcov", "Falošné poplachy"],

  s4t: "Skontrolujte sa",
  qs: [
    {q: "Čo ukazuje lineage?", o: ["Od čoho číslo závisí a čo závisí od neho", "Ako rýchlo beží dopyt", "Kto smie čítať tabuľku", "Koľko riadkov má tabuľka"], a: 0, x: "Lineage je mapa závislostí v oboch smeroch: zdroje pred a spotrebitelia za."},
    {q: "Prečo záleží stĺpec customer_id na údaji o tržbách, hoci nedrží peniaze?", o: ["Používa sa na spojenie objednávok so zákazníkmi, takže údaj od neho závisí", "Pripočíta sa k tržbám", "Je jediný uložený stĺpec", "Je názvom reportu"], a: 0, x: "Spojovací kľúč formuje výsledok, takže jeho zmena môže údaj pokaziť alebo zmeniť."},
    {q: "Zdrojový stĺpec nečíta žiadny model. Čo sa stane, ak ho zmažete?", o: ["Nič za ním sa nepokazí", "Pokazí sa každý report", "Pokazí sa len staging model", "Sklad sa zastaví"], a: 0, x: "Lineage na úrovni stĺpcov ukáže, že nemá používateľov za sebou, takže zmazanie je bezpečné."},
    {q: "Ako sa líši lineage na úrovni modelov od lineage na úrovni stĺpcov pri zmene stĺpca?", o: ["Označí každý model za zdrojovým modelom, aj tie, ktoré stĺpec nepoužívajú", "Niektoré dotknuté modely vynechá", "Je vždy rovnaký", "Označí len zdrojový model"], a: 0, x: "Lineage na úrovni modelov hlási priveľa, lebo nevie, ktorý stĺpec model číta."},
    {q: "Na ktorú otázku lineage odpovedá najlepšie?", o: ["Čo sa pokazí, ak zmením tento stĺpec?", "Je toto číslo správne zaokrúhlené?", "Kto schválil tento report?", "Koľko to stojí?"], a: 0, x: "Analýza dopadu je hlavné použitie: sledovať závislosti smerom dopredu."}
  ],
  brT: "Vo vašich nástrojoch",
  brP: "dbt stavia graf lineage z <code>ref()</code> a <code>source()</code>, zobrazený v jeho dokumentácii, na úrovni modelov. Lineage na úrovni stĺpcov vzniká analýzou SQL a ponúkajú ho dbt Cloud, SQLMesh a katalógové nástroje. Štandard OpenLineage popisuje behy, úlohy a datasety, aby nástroje mohli zdieľať lineage naprieč systémami."
});
