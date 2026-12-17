/* Reťazce kapitoly „semantic-layer“ (slovensky). */
LAB.addStrings("sk", {
  title: "Sémantická vrstva a definície metrík",
  h1: "Sémantická vrstva a definície metrík",
  lead: "„Tržby“ je jedno slovo, ale každý tím môže napísať iný dopyt. Sémantická vrstva uloží význam raz, ako definíciu, a každý report si ju pýta menom. Táto stránka ukáže, ako rovnaké slovo dá rôzne čísla, čo sa zmení, keď ho definujete raz, a prečo sa pomer nedá jednoducho spriemerovať.",
  model: "Metrika je definícia, nie dopyt: definujte ju raz, aby každý report ukázal rovnaké číslo.",

  s1t: "Jedno slovo, tri čísla",
  s1i: "Desať objednávok, niektoré dokončené, niektoré zrušené, niektoré vrátené. Traja tímy si každý napíše vlastný dopyt na „tržby“. Pozrite, čo každý počíta, a potom odhadnite rozdiel.",
  tH: ["Report", "Počíta dokončené", "Počíta zrušené", "Počíta vrátené", "Tržby"],
  r_gross: "Predajný dashboard", r_booked: "Finančný report", r_net: "Slide pre vedenie",
  yes: "áno", no: "nie",
  pT: "Odhadnite a pozrite",
  p_p1: "O koľko je predajný dashboard vyšší ako slide pre vedenie?",
  p_p2: "O koľko je predajný dashboard vyšší ako finančný report?",
  pe_p1: "Dashboard počíta aj zrušené objednávky (50 + 40) a vrátené (90 + 70). To je o 250 viac ako slide pre vedenie.",
  pe_p2: "Obidva sa líšia len v zrušených objednávkach: 50 + 40 = 90.",
  right: "Správne.", wrong: "Nie celkom. Odpoveď je {c}.",
  retry: "Skúsiť znova",
  n1: "Žiadny z troch dopytov nie je chybný. Odpovedajú na rôzne otázky pod rovnakým názvom.",

  s2t: "Definujte raz",
  s2i: "Tu je definícia tržieb uložená raz a tri reporty si ju pýtajú menom. Zmeňte, čo sa počíta, a každý report ju nasleduje. Potom nechajte jeden report mať vlastnú starú kópiu a pozrite, čo sa stane.",
  defL: "Definícia tržieb počíta",
  dCan: "zrušené objednávky", dRef: "vrátené objednávky",
  driftL: "Report podľa regiónu si drží vlastnú starú kópiu pravidla",
  byMonth: "Podľa mesiaca", byRegion: "Podľa regiónu", totalL: "Spolu",
  okMsg: "Všetky reporty sa zhodujú: každý súčet je {n}.",
  badMsg: "Reporty sa nezhodujú. Podľa mesiaca je súčet {a}, podľa regiónu {b}.",
  n2: "S jednou definíciou sa zmena urobí na jednom mieste. S kópiou v každom reporte ich musí niekto nájsť a upraviť všetky a vždy sa jedna prehliadne.",

  s3t: "Pomer nie je číslo, ktoré sa dá sčítať",
  s3i: "Priemerná hodnota objednávky je tržba delená počtom objednávok. Regióny majú rôzny počet objednávok. Spojte regióny oboma spôsobmi.",
  aovL: "Priemerná hodnota objednávky podľa regiónu",
  aovRow: "{r}: {sum} z {n} objednávok = {v}",
  combL: "Ako získať celkové číslo",
  c_avg: "Spriemerovať regionálne priemery", c_ratio: "Sčítať tržby, sčítať objednávky, potom vydeliť",
  resL: "Celková priemerná hodnota objednávky",
  p_a: "Ktorá celková priemerná hodnota objednávky je správna?",
  ae_a: "Región s niekoľkými veľkými objednávkami váži rovnako ako región s mnohými malými. Správna odpoveď delí celkové tržby celkovým počtom objednávok: 640 / 6.",
  n3: "Pomerová metrika je definovaná čitateľom a menovateľom. Každý sa najprv sčíta a delenie príde nakoniec.",

  s4t: "Skontrolujte sa",
  qs: [
    {q: "Prečo tri reporty ukazujú rôzne čísla pre „tržby“?", o: ["Každý dopyt uplatňuje vlastné pravidlá o tom, ktoré objednávky sa počítajú", "Dáta sú v každom reporte iné", "Databázy zaokrúhľujú inak", "Tržby sa nedajú merať"], a: 0, x: "Rovnaké slovo dostalo v rôznych dopytoch rôzne definície."},
    {q: "Čo ukladá sémantická vrstva?", o: ["Definíciu metriky, napríklad ktoré riadky sa počítajú a ako sa kombinujú", "Kópiu každej tabuľky", "Výsledok každého reportu", "Heslá používateľov"], a: 0, x: "Drží význam metriky raz, takže si ju reporty pýtajú menom."},
    {q: "Definícia tržieb sa zmení. Čo sa stane, keď žije na jednom mieste?", o: ["Každý report, ktorý ju používa, sa zmení naraz", "Zmenia sa len nové reporty", "Nič, kým sa každý report neupraví", "Dáta sa zmažú"], a: 0, x: "Reporty definíciu odkazujú. Nekopírujú ju."},
    {q: "Dva regióny majú priemerné hodnoty objednávok 72,5 a 175 pri 4 a 2 objednávkach. Aký je správny celkový priemer?", o: ["Celkové tržby delené celkovým počtom objednávok", "Priemer z 72,5 a 175", "Väčšie z oboch", "Menšie z oboch"], a: 0, x: "Pomer sa kombinuje tak, že sa najprv sčíta čitateľ a menovateľ. Priemer priemerov ignoruje počet objednávok."},
    {q: "Metrika je definícia, nie dopyt. Čo to znamená?", o: ["Tá istá definícia vie odpovedať na mnoho otázok, podľa mesiaca, podľa regiónu alebo spolu", "Dá sa spustiť len raz", "Nikdy sa nedotkne dát", "Nahrádza sklad"], a: 0, x: "Definícia hovorí, čo vypočítať. Každá otázka pridá, ako to zoskupiť."}
  ],
  brT: "Vo vašich nástrojoch",
  brP: "dbt má sémantickú vrstvu (MetricFlow), kde v YAML deklarujete <em>measures</em>, <em>dimensions</em> a <em>metrics</em>. Rovnakú úlohu robia aj iné nástroje ako Cube a LookML. BI nástroj, ktorý si pýta metriku menom, dostane rovnaké číslo ako každý iný nástroj, ktorý si ju pýta."
});
