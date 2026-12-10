# Status mellom øktene

## Fase 3c, økt 2b: landskapet på nivå 4 og 5 i Regiments-stil (desember 2026)

**Modell og innsats:** Opus 5.5 i Claude Code på nett. trym avviste utseendet i PR 8 («ser veldig lav
kvalitet ut») og ga en prompt med fem steg mot to referansebilder. Ingen stridsvogner, soldater
eller kampeffekter i denne runden.

### Gjort, steg for steg

1. **Kamera og himmel:** helning opp til 60 grader (trym, 10. desember 2026; kamp.md er oppdatert),
   synsfelt som går fra 30 grader på kartet til 55 i nærvisningen, så horisonten kommer med. Himmel
   (`SkyDome.js`, en kopi av three sin SkyMesh med z opp og eksponering) og dis som tar over farge
   og kontrast med avstanden. En grov grunnflate på 120 km under flisene fyller ut til horisonten.
2. **Lys:** én sol fra dato, klokke og sted, med kaskaderte skyggekart (`CSMShadowNode`, 3 kaskader),
   himmellys, bloom og varm fargegradering i en `RenderPipeline`.
3. **Vegetasjon:** trerekker og hekker langs veier, spor og åkerkanter (der en åker møter noe annet),
   skogbelter og skog fra OSM, frukttrær i grupper i hagene. Trekronene er klumper med normaler fra
   kronens midte, så lyset faller mykt, og mørkere farge nederst og inni.
4. **Bakke:** hver åker har egen farge og striper langs radene (brede vekstbånd, kjørespor og fine
   rader som tones ut med avstanden); radretningen er åkerens lengste kant. Kantene mellom klassene
   blandes over fire klassepiksler med litt støy, så de er myke uten trappetrinn. Veiene har mørke
   grøfter og lyse skuldre. Fototeksturene er høypassfiltrert i `assets-import.py`, så de ikke
   viser rutemønster der de gjentar seg, og en dreid kopi blandes inn med en flekkete maske.
5. **Hus og vann:** små hus får saltak med takskjegg på fotavtrykkets rektangel, med takstein,
   bølgeskifer eller blikk tegnet i shaderen (`houseMaterial.ts`), pussvegger med vinduer og
   sokkel, gjerder mot veien med port og kjøkkenhager bak husene. Fotavtrykk over 5000 m² er
   gårdsanlegg tegnet som én bygning i kildedataene og tas ikke med. Vann har små bølger og
   speiler himmelen i flat vinkel (Fresnel), med solrefleks fra lav ruhet.

### Mer liv (etter trym sin andre gjennomgang)

trym: «ser bedre ut, nå føler jeg bare det mangler sjel, gress og flere 3d-modeller», og bakken var
for firkantet med brå, rette overganger. Gjort: gress og villblomster i biter på 64 m rundt det
kameraet ser på (`grass.ts`, antall fra grassPerChunk), trær, busker og gress som svaier i vinden,
skyskygger som driver over bakken, rundballer på kornåkrene, høystakker i hagene, strømstolper
med ledninger langs de større veiene og uthus bak husene. Bakken har dobbel oppløsning på
klassekartet opp til 2 km fliser, kanter som bøyes av glatt støy (ikke veiene), en fillete
overgang i stedet for en rett, og store flekker av frodig og tørr mark. Fargevariasjonen som før
ble malt i 10 m blokker (og viste som ruter), lages nå glatt i shaderen.

### Gjenstår

- Steiner fra trym sin BoulderSet: lisensiert, legges inn med Git LFS når repoet er privat.
- Gresstuster nær kameraet og detaljnivå for trær etter avstand er ikke laget ennå.
- 60 fps på Høy må måles på trym sin maskin; skyskjermbildene her går i programvare.
- Ingen merge før trym har sagt ok på skjermbildene (fase3c-land-*.png).

## Fase 3c, økt 2: zoomnivå 4 og 5 (desember 2026)

**Modell og innsats:** Opus 5.5 i Claude Code på nett, én lang økt med to kontekstoppsummeringer.
Kapittel 71 anbefaler opus på high for 3c.

### Gjort

- **Nærvisningen** (`src/render/close/`): et eget lerret under kartet, tegnet med `WebGPURenderer`
  fra three/webgpu (faller selv tilbake til WebGL2 der WebGPU mangler). Kartet tones ut mellom
  nivå 3,7 og 4,0, og grenser, veier og fronten fra papirkartet skjules der, fordi de ville
  ligget flatt over relieffet. Kameraet følger kartkameraet, vipper til 45 grader mot nivå 5 og går
  aldri lavere enn 40 meter (seksjon 17).
- **Terreng i fliser** (`TerrainTiles.ts`): kvadtre fra 65 km ned til 250 m, høyde fra
  Copernicus DEM GLO-30 rundt Robotyne (filtrert til bar mark) og prosedyrisk relieff ellers, med
  analytiske normaler så det ikke blir sømmer mellom flisene.
- **Teksturene dine fra Poly Haven er i bruk** (`npm run assets:import`): 14 bakkelag (pløyd jord,
  hvete, grønn åker, radkultur, eng, skogbunn, gårdsplass, asfalt, grusvei, vann, militært område,
  snø, brent mark og gjørme) med albedo, normal og ruhet i teksturarrays, valgt per årstid i
  `src/data/close-materials.json`. Kratre og skyttergraver males inn etter slitasje og
  festningsverk. Byggteksturene er laget, men ennå ikke lagt på husene.
- **Robotyne-utsnittet** (`scripts/fetch-slice.py`): 12 × 12 km med 1 664 bygninger, åkre,
  skogbelter, dammer og veier fra Overture/OpenStreetMap. Utenfor utsnittet lages åkre, belter og
  landsbyer prosedyrisk.
- **Soldater og kjøretøy** (`choreography.ts`, `FigureMeshes.ts`): soldatene kommer fra
  bataljonens menn og kjøretøyene fra et tenkt utstyrssett per enhetstype ganger utstyrsfyllingen
  (til fase 4 gir ekte utstyr). Angriperne rykker fram mot forsvarernes grav, tapene vises nøyaktig
  som simuleringen gir dem (en firedel falne, to tredeler sårede som dras unna, resten savnet), og
  kjøretøy blir vrak. Sporlys, munningsflammer, røyk, ild, jordsprut, blodflekker og droner.
  Høyst 200 falne, og de fjernes aldri mens du ser på dem.
- **Grafikknivå Lav, Middels og Høy** med automatisk valg ved første start og automatisk senking når
  bildefrekvensen holder seg lav. Visning-menyen øverst har grafikknivå, lyd, blod og forenklede tap.
- **Lyd som følger zoomen** (`ZoomAudio.ts`): stabsrom, dur, fjern kamp, nær kamp og radio,
  syntetisert i Web Audio og blandet etter nivå. Lyder på nivå 4 og 5 kommer fra der de skjer.
- **Kamera og fotomodus:** Q/E roterer, N peker mot nord igjen, kompass øverst til høyre. L låser
  kameraet på valgt enhet. F gir fotomodus: spillet pauser, grensesnittet forsvinner, Enter tar bilde
  (PNG), Esc går ut.
- **Godot 4-testprosjekt** (`godot/robotyne-test/`, 72.7): samme utsnitt med 1 000 soldater,
  100 kjøretøy, gress, belter, røyk og skygger, med fps-teller. Det kunne ikke kjøres her (nedlastede
  programmer blokkeres i skyen), så det må kjøres på din maskin. Se README der. Nærvisningen viser
  fps med `__frontlinje.renderer.closeView.stats()`.

### Port for økten

- Nye tester: `close.test.ts` (10: soldater i forhold til menn, kjøretøy fra utstyret, tak, nøyaktige
  tap, vrak, regelen for falne, blod av og forenklet, at inndata ikke endres, angriperne rykker fram),
  `close-sim.test.ts` (simuleringen gir samme sjekksum tikk for tikk med og uten nivå 5 åpent i et
  helt slag), `close-settings.test.ts` (7: grafikknivå, senking, lyd, vipp 45 grader og 40 meter) og
  `licenses.test.ts` (hver fil i public/assets og public/slices har lisenslinje).
  `npm run check` er grønn med 246 tester.
- Skjermbilder `fase3c-9` til `fase3c-17` i `/mnt/project-files/frontlinje/skjermbilder/`.
- Ytelse: skyen har ingen GPU (programvaregrafikk, grafikknivå Lav), så 60 fps på Middels og Høy må
  måles på din maskin, sammen med Godot-prosjektet.

### Valg jeg tok som du bør se på

- **Lisens fra source.txt:** importen godtar en «Lisens:»-linje i source.txt når LICENSE.txt mangler.
- **Utstyrssettet er tenkt** (`kit` i display.json) til fase 4 gir bataljonene ekte utstyr.
- **Høydedata er filtrert til bar mark:** Copernicus er en overflatemodell med hus og trær, så en
  grå-skala-åpning fjerner dem før høyden brukes.
- **Bare nærvisningen bruker WebGPU.** Kartet på nivå 1–3 er fortsatt WebGL.

### Gjenstår (det fase 3d bygger på)

- Ekte modeller: Blender-skript for kjøretøy og soldater med detaljnivåer og bakte animasjoner
  (seksjon 15, punkt 6). Nå er figurene enkle plassholdere bygd i koden, og soldatene har ikke
  animasjonsteksturer ennå. Fase 3d kan bytte geometrien i `models.ts` uten å røre koreografien.
- Byggteksturene på husene, ruiner, dronenett og fiberkabler, og skarpere kanter mellom åkrene på
  nivå 4 (klassekartet gir trappetrinn på store fliser).
- Sprites på Lav, etterbehandling (glød, tilt-shift), himmelbilder, tidsriktig utseende (seksjon 16),
  dronevisning med varmekamera, portretter og de fire referansescenene.
- Flere utsnitt med ekte høyde og bygninger enn Robotyne (skriptet tar en hvilken som helst boks).
- Git LFS før 3D-modeller legges inn (teksturene ligger nå som vanlige filer, ~560 MB i assets/incoming).

## Fase 3c, økt 1: zoomnivå 1 til 3, brikker og kampmåler (desember 2026)

**Modell og innsats:** Opus 5.5 i Claude Code på nett, én økt (med en pause og kontekstoppsummering
underveis). Kapittel 71 anbefaler opus på high for 3c.

Fase 3c er delt i flere økter, slik seksjon 15 i docs/kamp.md åpner for. Denne økten tok nivå 1 til 3,
kampmåleren, brikkene og kartanimasjonene med pri A i 25.14. Nivå 4 og 5 kommer i neste økt.

### Gjort

- **Fem zoomnivåer som ett tall** (`src/render/zoom.ts`): nivået regnes fra synlig bredde med
  logaritmisk interpolasjon mellom 1 600, 300, 55, 10 og 1,5 km (tallene i `src/data/display.json`).
  Alle overganger er funksjoner av nivået, så zoomen hopper aldri. Zoomen går nå fra 3 500 til 5 km.
- **Kamera med vipp** (kapittel 27): perspektivkamera som ser rett ned på nivå 1 og 2 og vipper til
  35 grader ved nivå 3. Plukking, boksvalg, panorering og zoom mot musepekeren treffer bakken med en
  stråle, så de virker med vipp.
- **Papiret tones ut mellom nivå 1 og 3**: gulnet papir med korn og fibre på nivå 1, og fra nivå 2
  til 3 kommer åkre med skogbelter (rutenett vridd per provins), skog, myr og kvartaler i byene.
  Fronten er en tykk fettstiftstrek på papiret og blir tynnere på terrenget. Alt er prosedyrisk
  plassholder til terrengflisene kommer.
- **Kampmåleren** (`src/render/battleMeter.ts`): formelen fra seksjon 14 sett fra spillerens side.
  Styrken er clamp(log2(egen/fiende) / 2, −1, 1), organisasjonen (egen − fiende) / (egen + fiende),
  og kontroll er endringen siste seks timer delt på 20 prosentpoeng. Grønn over 55, gul 45–55, rød under 45, ring
  som fylles, trendpil, puls og kort animasjon når fargen skifter, tilde og uskarp ring når en
  fiendtlig formasjon i slaget ikke er identifisert, og fargeblindmodus (blå og oransje, stiplet ring
  når det går dårlig) med en avkrysning øverst. På nivå 1 er det én samlet måler per frontseksjon
  (vektet etter bataljoner i frontbredden), og på nivå 4 krymper den til et lite merke.
- **Brikkene**: på nivå 1 ett merke per operativ gruppe (alle formasjoner i en sektor, med navn), og
  fiendens oppdagede enheter samlet per område. På nivå 2 og 3 metallplater med preget symbol,
  statusikoner (reserve, utmattet, og plass til lite forsyning og omringet) og en hover-ramme med
  navn, kommandør, styrke, utstyr, organisasjon, moral og ordre.
- **Kartanimasjoner med pri A**: platene glir til ny plass (MAP-01), offensivpiler vokser fram
  (MAP-02), måleren teller og fargen glir (MAP-03), fronten tones over på ett sekund (MAP-04),
  provinsen skifter farge med en vask fra der angrepet kom (MAP-05), et stempel når en linje tas
  (MAP-06, støttepunkter kommer i økt 4), langsom puls ved slag (MAP-10), ring ved valg (MAP-11),
  ordre som blyantstrek (MAP-12), og platene tones ut mot nivå 4 mens kompaniene fylles inn (MAP-14).
  En omstridt provins fylles nå med angriperens farge fra grensen den angripes fra, så langt som
  kontrollen, i stedet for striper.
- **Simuleringen:** hver prøve i slagets historikk har kontrollprosenten, så måleren kan regne
  endringen siste seks timer. `SAVE_VERSION` 5 med migrering fra 4. UnitView har kommandøren.

### Port for økten

- Nye tester: `tests/unit/display.test.ts` (21: formelen, logaritmisk styrke, fargene, sett fra begge sider, trend,
  snuoperasjon, tilde, fargeblind, frontseksjon, zoomnivåene og overgangene) og tre i
  `tests/unit/battle.test.ts` (kontroll i prøvene, lagring fra versjon 4, og at måleren er grønn for
  den som vinner et simulert slag og ikke endrer staten). 226 tester grønne, og `npm run check` er grønn.
- Skjermbilder `fase3c-*` i `/mnt/project-files/frontlinje/skjermbilder/`: nivå 1 med og uten
  frontseksjon, nivå 2, overgangen, nivå 3 med hover, mot nivå 4, et slag som snur fra grønn til gul,
  og fargeblindmodus.

### Valg jeg tok som du bør se på

- **Styrke på logaritmisk skala** (trym, 9. desember 2026): styrke = clamp(log2(egen/fiende) / 2, −1, 1),
  så 2:1 gir +12,5, 3:1 rundt +20 og 4:1 +25. Organisasjon er (egen − fiende) / (egen + fiende), og
  20 prosentpoeng kontroll på seks timer er +1 (anslag). Tallene ligger under `battleMeter` i
  `balance.json` (`balanceVersion` 5), og måleren rundes bort fra 50 så sidene alltid er speilet.
- **Når slaget snur** betyr at fargen skifter (grønn, gul eller rød).
- **Frontseksjon** på nivå 1 er sektoren til spillerens formasjoner i slaget. **Operativ gruppe** er
  alle formasjoner i samme sektor til kommandostrukturen kommer i fase 6.
- **Måleren bruker samme styrkeforhold som kamppanelet.** Villedning kommer senere.
- Fiendens oppdagede enheter på nivå 1 samles i ruter på 250 km, fordi sektoren deres er ukjent.

### Gjenstår (neste økter i 3c)

- Nivå 4 og 5: terreng i fliser med høydedata, bygninger fra OpenStreetMap, instanserte trær,
  soldater og kjøretøy fra bataljonenes utstyr, kampkoreografi, tap etter seksjon 28, kamera med
  dreiing, kompass, lås og fotomodus, lyd etter zoom, WebGPU med WebGL 2 som reserve, tre
  grafikknivåer, og testen av at simuleringen gir samme resultat med nivå 5 åpent og lukket.
- Ikonene for lite forsyning og omringet vises når forsyningen kommer i fase 5.
- 60 bilder i sekundet må måles på en maskin med skjermkort.

## Fase 3b: Slag og animasjon (desember 2026)

**Modell og innsats:** Opus 5.5 på high i Claude Code på nett, én økt (med kontekstoppsummeringer
underveis). Fase 4 var påbegynt og er lagt til side som en patch
(`/mnt/project-files/frontlinje/wip/fase4-wip.patch`) til fase 3c og 3d er ferdige.

### Gjort

- **Ankerpunkter i map.json** (`scripts/build-map.ts`): frontplasser mot hver nabo (like mange som
  frontbredden for terrenget), bakre plasser, artilleriplasser, tettsteder, veikryss med broer og
  sterke punkter (skogkanter mot åpent land og høyder fra terrenget). Simuleringen holder dem i et
  register utenfor GameState (`src/sim/anchors.ts`), så lagrede spill ikke blir større.
- **Slaget i fem faser** (`src/sim/battle.ts`): oppmarsj, forberedende ild, framrykking, kamp om
  stillingene og avgjørelse, med varighet fra `balance.json` etter angrepstype. Faser med 0 timer
  hoppes over. Linjene følger skyttergravsnivået, kontrollen styrer `linesTaken`, og et lag uten
  linje gir dobbel kontroll. En oppdaget oppmarsj gir forsvareren +10 %. Ferdige slag ligger i
  `endedBattles` (de siste 12) med historikk og logg.
- **Kampen i ni steg** (`src/sim/combat.ts`, `src/sim/support.ts`):
  - Støtteild fra artilleri med oppdraget Støtte innen 30 km.
  - Motbatteri mot artilleri som nettopp har skutt.
  - Interdiksjon mot formasjoner som marsjerer.
  - Dronetokter etter prioritet (kjøretøy i bevegelse, artilleri som har skutt, stående kjøretøy,
    infanteri i det åpne, infanteri i stillinger), svekket av EK, natt, dårlig vær, skog med løv
    og røyk.
  - Minetap i framrykkingen, så et angrep kan stoppe der.
- **Kamphendelser** (`src/sim/combatEvents.ts`): hver hendelse har id, minutt i timen, type,
  kilde, mål og ankerpunkt. Arbeidstråden pakker dem i en `Int32Array` og sender dem etter hvert
  tick. Grafikkvalg kommer fra en hash av id-en, aldri fra spillets frø.
- **Bataljoner på ankerpunktene** (`src/sim/placement.ts`): oppstillingene angrep, forsvar i linje,
  dybde, reserve, marsj og hvile. Spilleren kan dra en bataljon til et annet ankerpunkt i samme
  provins, og en bataljon på et sterkt punkt gir +10 % forsvar. Holdning (Hold, Elastisk) og
  artillerioppdrag velges i ordrepanelet.
- **Avspilling** (`src/render/playback.ts`, `BattleFxLayer.ts`): hendelsene spres over neste tick.
  Fart 1–2 viser alt, fart 3 slår sammen like hendelser, fart 4–5 viser puls og viktige ikoner. Høyst
  400 effekter per tick, ingenting utenfor skjermen, og merker for slag utenfor skjermen.
- **Figurene deler seg** (`src/render/FigureLayer.ts`): formasjon over 150 km, bataljoner under
  150 km, kompanier under 50 km. Kolonner følger veien og sprer seg i dronesonen.
- **Slitasje** (`src/sim/wear.ts`): stiger med kamp og nedslag. Over 20 gir skogbeltene halv bonus,
  over 50 skjuler ikke skogen mot droner, og over 80 går alle 20 % saktere. På kartet blir det
  kratre, slitt mark og ruiner.
- **Kamppanelet** (`src/ui/BattlePanel.tsx`): tidslinje, kontroll, de tre linjene, graf over
  styrkeforhold og organisasjon, støtte utenfra, hendelseslogg, reserver og knappen Følg slaget.
- `SAVE_VERSION` 4 med migrering fra 3 (slag som pågår fortsetter i kampen om stillingene).
  `balanceVersion` 4.

### Port for fase 3b

- Testene i seksjon 11 i docs/kamp.md: `tests/unit/battle.test.ts` (33). De dekker linjer og
  kontroll, fasene i rekkefølge, angrep som stopper i framrykkingen, samme frø gir samme hendelser
  (med og uten avspilling), pakking, avspilling mot en frosset state, ankerpunkter, plassering,
  sterke punkter, støtteild, motbatteri, droner, slitasje og lagring. 202 tester grønne, og
  `npm run check` er grønn.
- Et forberedt gjennombrudd mot tre linjer går gjennom alle fasene på nær zoom: se skjermbildene
  `fase3b-1` til `fase3b-6` i `/mnt/project-files/frontlinje/skjermbilder/`.
- Portene fra fase 3 holder fortsatt: angrep på slette tas på ett døgn, byslag tar rundt 23 døgn,
  og angrep over Dnipro mot nivå 3-graver feiler.
- Ytelse: målt med `npm run perf` i skyen uten skjermkort (programvaretegning). Kartet med den større
  map.json (6,6 MB) lastes på 0,8 s (krav 3 s). Med 10 slag nær Donetsk på 120 km zoom er det
  156 figurer og høyst 162 effekter samtidig, og bildefrekvensen er 4 fps mot 3 fps uten slag, så
  slagene koster lite. 60 fps med 300 figurer på en vanlig bærbar PC må måles på en maskin med
  skjermkort. Det kan ikke sjekkes her.

### Valg jeg tok som du bør se på

- **En by teller som tre linjer** selv uten skyttergraver. Ellers gikk byslag dobbelt så fort.
- **Linjene som fantes da slaget begynte, blir stående.** Forberedende ild sliter ned
  skyttergravene, og det gir mindre forsvar, men en linje forsvinner ikke midt i slaget.
- **De 7 døgnene med planlegging** før et forberedt gjennombrudd ligger foran oppmarsjen, som før.
- **Droner er tokter per side** (tall i `balance.json`) til dronebataljoner finnes i fase 4.
  Fly og glidebomber kommer med luftkrigen i fase 5.
- **Sterke punkter brukes bare når spilleren drar en bataljon dit.** Den automatiske plasseringen
  bruker front- og bakre plasser.
- **Testkroken `?debug`** endrer staten utenfor ordrekøen (graver, eier, nye enheter, slitasje).
  Den virker bare med `?debug` i adressen og brukes av skjermbildeskriptet.
- **Høyder** tas fra terrengtypen, ikke fra en høydemodell. Den kommer med kartet i fase 3c.
- Sakte film i Følg slaget er ikke laget.

### Gjenstår

- Punktene under Gjenstår i fase 3 står fortsatt.
- **Hvor mange linjer en by teller som skal avhenge av størrelsen** (trym, 4. desember 2026).
  Landsby 1, småby 2, by 3, og store byer som Bakhmut, Avdiivka og Kharkiv 3 pluss en bonus for
  bebyggelse. I dag teller alle byprovinser som 3 linjer. Tas i balanseringen sammen med
  punktet om at byslag skal vare lenger jo større byen er.
- Ekte figurer og effekter fra kapittel 27 (fase 3c og 3d). Nå er alt plassholdere.
- Fiendens tap i panelet som et spenn med usikkerhet (seksjon 9). Nå vises egne tap nøyaktig.


## Fase 3: Kamp og frontlinjer (desember 2026)

**Modell og innsats:** Opus 5.5 på high i Claude Code på nett, én økt (med en kontekstoppsummering
underveis).

### Gjort

- **Fart i Skala-tabellen** (kapittel 7 i docs/spilldesign.md) har den nye forklaringen om veifaktor.
- **Broer som egne objekter** (kravet fra fase 2):
  - `build-map` deler hromadaene som Dnipro renner gjennom, når en vei krysser elva inne i dem.
    Den største delen beholder ID-en, den andre får `_lb` eller `_rb`, og begge har feltet `bank`.
    Ti provinser er delt: Kyiv, Dnipro, Zaporizjzja, Krementsjuk, Kherson, Vysjhorod, Petrykivka,
    Nova Kakhovka, Zolotonosja og Kaniv.
  - Hver bro og demning er et objekt i `GameState.bridges` med ID, elv, plassering, veiklasse,
    tilstand 0–100 og kapasitet. 37 broer: seks i Kyiv, fire i Dnipro, DniproHES og en bro i
    Zaporizjzja, Krjukiv-broen, Antonivskyj-broen, demningene ved Vysjhorod, Kaniv, Tsjerkasy og
    Kakhovka, broer over Desna, Oskil og Siverskyj Donets, og Kertsj-broen.
  - Under 50 % er kapasiteten halv og bare lette kjøretøy kommer over. Tunge enheter (mekaniserte,
    stridsvogner, artilleri) betaler da elvekryssingen. Ved 0 % er broen stengt. Reparasjon tar
    14–90 dager, lineært i skaden, når samme side holder begge ender og det ikke er kamp der.
  - Ordren `demolishBridge` sprenger en bro ved en provins siden holder. Knappen Spreng står i
    provinspanelet.
- **Kamp** i `src/sim/combat.ts` etter kampformelen: frontbredde etter terreng, treff på 10 % opp
  til forsvaret og 40 % over, tap av organisasjon og styrke, kontroll max(0, forhold − 1) × 2 per
  tick (delt på 5 i by), eierskifte ved 100 %. Den som går tom for organisasjon trekker seg til en
  nabo den holder, eller overgir seg hvis det ikke finnes noen. Fanger telles. Etter et
  gjennombrudd får tunge enheter et kort utnyttelsestillegg.
- **Tre angrepstyper** (mekanisert, infiltrasjon, forberedt gjennombrudd) med tallene fra
  kapittel 8: kontroll, tap, sårbarhet for minefelt og skyttergraver. Forberedt venter 7 dager.
  Mekanisert krever stridsvogner eller mekaniserte enheter.
- **Festningsverk:** skyttergraver, minefelt og panserhindringer 0–5 i hver provins. Nedgravde
  enheter bygger én gang i døgnet etter kapittel 4 (2 poeng per kampbataljon, 10 per
  ingeniørbataljon, terreng og beskytning som faktor, myr høyst nivå 2). Ingeniører legger også
  miner og hindringer. Tomme graver forfaller, og en erobret provins mister to nivåer.
  Ny enhetstype `engineer` og malene ING og INGR.
- **Dronesonen:** kjøretøy i bevegelse innenfor 15 km fra fronten mister 2 % utstyr per døgn
  (mindre for infanteri til fots og i dårlig vær). Store opphopninger i en frontprovins mister
  organisasjon og folk, mindre i skog, by, natt og dårlig vær.
- **Tap** fordelt på drepte, sårede og savnede. 28 % av de sårede kommer tilbake etter 30 dager:
  40 % i designet, ganger 0,7 fordi all evakuering fra fronten går gjennom dronesonen.
- **Utmattelse og moral:** utmattelse stiger i kamp og ved fronten og faller bak linjene. Moral
  driver mot startverdien, synker med utmattelse og stiger med seire. Begge virker på kampkraften,
  og svært lav moral gir desertering.
- **Vær per oblast** (klart, regn eller snø, tåke, 1–5 døgn om gangen), natt fra dagslystabellen
  og løvverk mai–september, alt seedet. Natt og dårlig vær er modifikatorer i kamp, dronesone og
  etterretning.
- **Tåke av krig:** identifisert ved siden av egne enheter, oppdaget innenfor droneavstand (15 km,
  halvparten i dårlig vær), og Ukraina ser store opphopninger innenfor 60 km gjennom vestlige
  satellitter. Skog og by skjuler om natten. Oppdagede enheter vises som «?» uten navn og tall.
- **Frontlinjen** tegnes automatisk som før. **Kampplaner:** marker egne provinser som frontlinje
  og fiendens provinser som offensivpil (P). Formasjonene sprer seg langs fronten og graver seg
  ned. Utfør angriper første provins på pila, og så neste når den faller. En manuell ordre tar
  enheten ut av planen.
- **Grensesnitt:** Angrip (A) med valg av angrepstype, Grav ned (T), Kampplan (P), kamppanel med
  styrkeforhold, kontroll, varighet, frontbredde, tap og alle modifikatorer, kampmerker og
  bromerker på kartet, festningsverk, vær og broer i provinspanelet, og en meldingslinje øverst
  (broer sprengt, provinser tatt, enheter som flykter). Grøftemerke under nedgravde brikker.

### Port for fase 3

Målt med `tests/unit/combat.test.ts` på det ekte kartet, ti frø hver:

| Krav | Oppsett | Resultat |
| --- | --- | --- |
| Angrep over Dnipro mot forskansede feiler nesten alltid | 3 mekaniserte brigader og 1 artilleribrigade fra Hrusjivka mot 4 nedgravde BTG-er i nivå 3-graver i Verkhnij Rohatsjyk | Feiler 10 av 10 etter 14,5–14,7 døgn |
| Overlegen styrke på slette vinner | Samme styrke mot 3 BTG-er på slette i Poltava | Vinner 10 av 10 på 0,6–0,7 døgn |
| Byslag tar uker | Samme styrke mot 4 BTG-er i Kharkiv | Tatt 10 av 10 etter 21,8–22,8 døgn |

En like sterk styrke tar ikke en provins på slette (egen test).

### Tester

- `tests/unit/combat.test.ts` (20): formlene med tallene fra designet, porten over, retrett,
  overgivelse og fanger, tapsfordeling og sårede som kommer tilbake, utmattelse, moral,
  modifikatorlista, forberedt angrep, nedgravde som bruker 12 t på å komme seg ut, marsj og så
  angrep, determinisme, og lagring og lasting midt i et slag.
- `tests/unit/front.test.ts` (33): broene finnes og ligger på riktige grenser, delte byer er bare
  bundet sammen av broer, terskler for tilstand og kapasitet, reparasjonstid, tunge og lette
  enheter, sprenging, festningsverk (eksempelet i kapittel 4: nivå 1 på 3 døgn, 2 på en uke, 3 på
  18 døgn, 5 på over to måneder), ingeniører, myr, forfall, erobring, vær (determinisme, snø om
  vinteren, bare ved midnatt), natt og løvverk, de tre etterretningsnivåene, dronesonen,
  opphopninger og kampplaner.
- **Endret i gamle tester** (ikke svekket): Krementsjuk-testen i `units.test.ts` bruker nå de to
  delene av den delte provinsen og Krjukiv-broen, og `bridge` på naboen er nå `bridges`.
  Festningsnivåene i `combat.test.ts` skrives i den nye skalaen (30 000 = nivå 3).
- 169 tester grønne (53 nye), `npm run check` grønn.

### Valg jeg tok som du bør se på

- **Hvordan byene ble delt.** Alternativet var en kryssing som vet hvilken bredd enheten står på.
  Deling gir ekte provinser på hver bredd, som kan holdes og angripes hver for seg.
- **Mange tall er anslag** og står i `balance.json` (balanceVersion 3): org- og styrketap per treff,
  elvestraff −50 % angrep og halv bredde, byforsvar, angrepstypene, gjenoppretting, opphopning,
  vær. Treff per org-poeng (0,05) og per styrke (0,015 %) er fra designet.
- **Organisasjonstap fordeles på alle enhetene i bredden**, vektet med andelen. Uten det mistet
  hver enhet så lite at ingen slag tok slutt. Enheter i reserve under et slag henter seg ikke inn.
- **Festningsnivåer lagres i titusendeler** (10 000 = ett nivå), ellers ble nivå 5 aldri nådd på
  riktig tid av avrundingsfeil. UI-et får dem i hundredeler.
- **Avstand til fronten:** en provins som grenser til fienden regnes som 0 km. Ellers er
  avstanden mellom sentrene minus begge radiene. Før ble store frontprovinser liggende utenfor
  dronesonen.
- **Mekaniske angrep krever stridsvogner eller mekaniserte enheter.** Planer bruker mekanisert
  hvis gruppen har det, ellers infiltrasjon.
- **A** angriper når egne enheter er valgt, ellers flytter A kartet som før.
- `SAVE_VERSION` er 3.

### Gjenstår

- **Byslag skal vare lenger jo større byen er** (trym, 3. desember 2026). Kharkiv og Kyiv bør ta
  måneder, rundt 60–120 døgn, og mellomstore byer som Sjeverodonetsk uker. I dag tar Kharkiv
  22–23 døgn. Tas i balanseringen, for eksempel med kontrollen delt på en faktor etter
  befolkning eller areal, og med en ny porttest for Kharkiv og en mellomstor by.
- **Været skal påvirke marsjtiden, ikke bare kampen** (trym, 3. desember 2026). Regn, snø og tåke
  skal gi lengre etapper. Den eksakte ETA-testen fra fase 2 må da regne med været eller sette
  klart vær.
- Pongtongbroer med ingeniører (fase 4). Kremenchuk-demningen ved Svitlovodsk er ikke fanget opp,
  og Irpin er ikke en regelelv, så broene der mangler. Zatoka og Chonhar er ikke med.
  `inf_br_dnipro_1` (Mykhailo-Kotsiubynske–Gomel) bør sjekkes.
- Forsyningsfaktoren i kamp er 1,0 til fase 5. EK og droneandel er faste tall per side.
- Prognose for et angrep før ordren gis, og halv fart for enheter som flykter.
- Ingeniørmalene ING og INGR er ikke med i noe scenario ennå. Scenariene etter 2022 har ingen
  formasjoner, så skjermbildene er fra Donbas-linjen 24. februar 2022.
- Meldingslinjen viser de siste hendelsene, men det er ikke en full meldingslogg (telegrammer
  kommer i senere fase).

## Fase 2: Klokke, enheter og bevegelse (desember 2026)

**Modell og innsats:** Opus 5.5 på medium i Claude Code på nett, én økt for hele fasen.

### Gjort

- **Enhetstyper og maler** i `src/data/unit-types.json`: mech, tank, infantry, air_assault, marines,
  artillery, territorial og special med fart, myk og hard angrep, forsvar, hardhet og forsyningsbehov.
  Malene (MEK22, SV22, BTGM, TER osv.) har type, nivå, mannskap og side.
- **Navnelister** i `src/data/unit-names.json` og **kommandører** i `src/data/generals.json`.
- **Slagorden 24.02.2022** i `scripts/lib/oob-2022.ts`, skrevet inn i `scenarios/invasjonen-2022.json`
  av `build-scenarios`: 221 enheter (UA 69, RU 152, hvorav 122 BTG-er), med sektor og kommandør.
- **Bevegelse** i `src/sim/movement.ts` etter formelen i docs/design.md. Halve avstanden telles i
  provinsen enheten forlater og halve i den den går inn i, hver med sitt terreng og sin vei.
  Elv uten bru gir +48 t. Gjørme i mars–april og oktober–november, vinter i desember–februar.
  Enheter flytter én etappe om gangen, og tid til overs går videre til neste etappe.
- **A\*** i `src/sim/pathfinding.ts` med faste uavgjort-regler (f, h, id), så rutene blir like hver gang.
- Enheter kan bare gå inn i provinser egen side holder. Russland holder Belarus.
- **Kartet:** NATO-lignende brikker (blå rektangel for Ukraina, rød rombe for Russland sett fra
  Ukraina), nivåmerke, styrke- og organisasjonsstolpe, tall på stabler. Rutepil med ETA.
- **Styring:** venstreklikk velger, dra en boks for å velge flere, Shift legger til, dobbeltklikk
  velger alle av samme mal i synet. Høyreklikk gir flytteordre, og å holde høyre knapp viser ruten
  før du slipper. Ctrl+1–9 lagrer gruppe, 1–9 velger, to trykk sentrerer. M flytter,
  Backspace avbryter, Esc fjerner valget. Ordrepanel nederst med status og ETA.
- Sidevalg i toppfeltet (Ukraina eller Russland).
- `npm run screenshots` tar skjermbildene til PR-en.

### Rettelser i kartet

- **Belarus hadde ingen naboer i Russland.** Begge filene fra geoBoundaries hadde samme kildenavn,
  så grensen ble ikke funnet. Nå har Belarus eget kildenavn. Gomel–Brjansk, Mogiljov–Smolensk og
  Vitebsk–Smolensk henger sammen, så russiske enheter kan gå fra Belarus til Russland.
- **Dnipro-reservoarene telte ikke som elv** (nå erstattet av bredde-testen under). Hromadaer på hver sin side av Kremenchuk- og
  Kakhovka-reservoaret hadde fri kryssing. Innsjøer som Dnipro-linjen går gjennom teller nå som
  Dnipro, og to par som ikke ble fanget opp står i `data-raw/river-overrides.json`.
  146 elvegrenser (var 134), 4895 nabopar (var 4884).

### Tester

- `tests/unit/movement.test.ts`: faktorer og håndregnede etappetider for alle terreng, elv,
  vinter og gjørme, og at A\*-heuristikken aldri er større enn den ekte tiden.
- `tests/unit/pathfinding.test.ts`: rutenett, A\* gir samme kostnad som Dijkstra på det ekte kartet.
- `tests/unit/units.test.ts`: slagordenen, enheter står i eget område, en gruppe krysser kartet,
  myr tar mer enn dobbelt så lang tid, ruter går rundt myr, Dnipro gir minst +48 t, gjørme er
  tregere, ingen inngang i fiendens provinser, snu og stopp midt i en etappe, determinisme og
  samme sjekksum etter lagring og lasting.
- `tests/property/map.test.ts`: grensen Belarus–Russland og at reservoarene er Dnipro-kryssinger.
- K03, K06, K07 og K08 er slått på. K06 sjekker også at egenskapene i `generals.json` finnes i lista.

### Port for fase 2

| Krav | Status |
| --- | --- |
| En gruppe kan sendes over kartet | Test grønn, og vist i skjermbildene (Kyiv–Poltava ca. 3,5 døgn i februar) |
| Merkbart lengre gjennom myr | Myr tar mer enn 2× tiden på slette, test grønn |
| Merkbart lengre over Dnipro | Minst +48 t per kryssing uten bru, test grønn |
| Tester for A\* og bevegelsestid | 3 nye testfiler |
| K03, K06, K07, K08 | Grønne (0 feil) |

### Veier og bruer fra OpenStreetMap (etter første gjennomgang)

- `scripts/fetch-osm-roads.py` henter hovedveiene (motorway, trunk, primary, secondary) og
  bruflagget fra OpenStreetMap via Overture Maps (GeoParquet på S3, lest stykkevis).
  Overpass og Geofabrik er stengt fra skyen, Overture er åpent. Resultatet ligger i
  `data-raw/osm/roads.geojson` (ikke i git).
- `build-map` gir hver nabogrense den beste hovedveien som krysser den (2480 grenser), og hver
  provins en `roadQuality` 0–100 etter tettheten av hovedveier. Kartet tegner motorvei, trunk og
  primary.
- **Bevegelse:** krysser en hovedvei grensen, bruker hele etappen veiens faktor og slipper
  gjørmesesongen: motorway og trunk 2,0, primary 1,5, secondary 1,0 (= «god vei» i designet).
  Ellers teller de lokale veiene i provinsen, høyst som «dårlig vei» (0,7). Mekanisert fra Kyiv
  til Poltava tar nå rundt 3 døgn om sommeren og 3,5 om vinteren (test: 2–4 døgn).
- **Elvebredder:** for hver grense ses landet 3 km inn på hver side mot Dnipro-linjen. Ligger de
  på hver sin bredd, er grensen en Dnipro-kryssing, uansett hvordan den ser ut. Det rettet 19
  falske kryssinger og fant nye.
- **Bruer:** en Dnipro-grense er bare åpen der en vei krysser den, det vil si en bro eller en
  demning i OpenStreetMap. Byene er ikke lenger bruer i seg selv. Bruene i Kyiv, Dnipro,
  Zaporizjzja, Krementsjuk (Krjukiv-broen) og Kherson (Antonivskyj-broen) ligger inne i
  byprovinsene, som har land på begge bredder. Demningene ved Vysjhorod, Kaniv, Svitlovodsk,
  Kamianske og Nova Kakhovka, og Tsjerkasy-demningen, er kryssinger. En hromada med land på
  begge sider uten vei over (for det meste fordi Natural Earth-linjen er grov, og Otsjakiv med
  Kinburn-odden) hører til den største bredden, og grensene mot den andre bredden er kryssinger.
- Gomel oblast har midtpunktet ved Khojniki nær grensen (`data-raw/center-overrides.json`),
  der styrkene mot Kyiv sto. Før lå stabelen 200 km lenger nord.

### Valg jeg tok som du bør se på

- **Veifaktor over 1,0.** Designet har «god vei 1,0» og fart 30–70 km/døgn på vei. For at
  mekaniserte enheter skal bruke få døgn fra Kyiv til Poltava, har motorway og trunk faktor 2,0 og
  primary 1,5 (`balance.json`). Alt annet følger formelen.
- **Gomel-styrkene:** alle 29 bataljonsgruppene fra Slagorden (17 BTGM/BTGS og 12 BTGL) og 5
  artilleri- og rakettbrigader står i Gomel oblast. 69. heter nå dekningsbrigade, som i docs/data.md.
- **Navn som ikke står i docs/data.md:** stridsvognbataljonene 12 og 16 (UA), egne lister for
  DNR/LNR, og artilleri- og rakettnummer 210–238 som er oppdiktet.
  Oblastene til territorialbrigadene 100–124 er et anslag.
- **Ny ordre midt i en etappe** velger det raskeste av å fortsette og å snu. Avbryt snur hvis
  under halve etappen er gått, ellers fullføres den.
- **Venstre dra velger nå med boks.** Kartet flyttes med midtknappen, Alt+dra, piltaster eller WASD.
- `SAVE_VERSION` er 2, siden tilstanden har fått enheter. `map.json` er 4,6 MB med veiene.

### Gjenstår

- **(Gjort i fase 3.) Må på plass før fase 3: broer som egne objekter med tilstand.** Kapittel 5 og 62 krever at
  hver bro har tilstand 0–100 % (halv kapasitet under 50 %, stengt ved 0 %, reparasjon 14–90 dager,
  pongtong som erstatning) og kan treffes og sprenges. I dag er det ikke slik:
  - En bro over en provinsgrense er bare et navn på nabogrensen i `map.json` (`Neighbor.bridge`).
    Den har ingen ID og ingen tilstand i `GameState`, så den kan ikke treffes.
  - Broene inne i byprovinsene som har land på begge bredder, finnes ikke i spillet i det hele tatt.
    Det gjelder broene i Kyiv, Dnipro, Zaporizjzja og Krementsjuk, Antonivskyj-broen i Kherson og
    demningene i Vysjhorod, Kaniv og Nova Kakhovka. Å krysse elva inne i en slik provins er gratis
    og kan ikke kuttes.
  - Det som trengs: en liste med broer i `GameState` (ID, navn, elv, plassering fra OpenStreetMap,
    hvilke provinser eller bredder den forbinder, tilstand og kapasitet). Byprovinsene på begge
    bredder må deles i én del per bredd, eller få en kryssing som vet hvilken bredd enheten står
    på, så en sprengt bro faktisk stenger elva. Bevegelsen må lese tilstanden.
- Angrep, grav ned og hold linjen (knappene er der, men slått av til fase 3).
- Pongtongbruer med ingeniører (tallet 12 t ligger i `balance.json`, ikke i bruk ennå).
- Vær (bare «klart» i dag).
- Russiske styrker nord for Kyiv står samlet i én provins (Gomel oblast). Bør spres ut langs
  grensen når Belarus deles i mindre provinser.
- Jernbane fra OpenStreetMap (fase 5).

## Fase 1: Oppsett og kart (desember 2026)

**Modell og innsats:** Opus 5.5 i Claude Code på nett, én økt for hele fasen (kapittel 71.3 anbefaler opus på high for første økt).

### Gjort

- Prosjektet: Vite, TypeScript (strict), Three.js, React, Vitest, ESLint. Mappene fra docs/design.md.
  ESLint og en egen test stopper Math.random, trigonometri fra Math, klasser og import av
  Three.js/React/DOM i `src/sim/`.
- Simuleringen: `GameState` som rene objekter, seedet tallgenerator (sfc32) i tilstanden,
  ordrekø med tick og rekkefølge, spillklokke med heltallskalender (1 tick = 1 time),
  `saveVersion` og sjekksum. Kjører i en Web Worker (`src/worker/simWorker.ts`) fra start.
- `scripts/build-map.ts`: leser OCHA COD-AB (hromadaer), geoBoundaries (Russland og Belarus)
  og Natural Earth (elver, kyst, innsjøer, byer). Forenkler per delt grense, så naboer aldri
  får hull mellom seg. Naboskap, elvekryssinger (Dnipro, Desna, Pripjat, Siverskyj Donets,
  Oskil, Inhulets), areal, terreng med overstyring i `data-raw/terrain-overrides.json`.
- Kartet i Three.js: farge etter eier (blå/rød, 45 % over terrenget), striper for
  kontrollprosent, skravur for gråsone, hromada-grenser som tones inn ved zoom, raion-,
  oblast- og landegrenser, elver, kyst, innsjøer, de 30 største byene med navn, fronten som
  fettstiftstrek. Pan, zoom mot musepekeren, hover og provinspanel.
- Frontlinjer for fem datoer i `src/data/front/` (tegnet for hånd fra punktene i docs/data.md),
  startkontroll for alle sju scenarier i `src/data/scenarios/`, holdning per oblast i
  `src/data/population.json`.
- `scripts/validate-data.ts` med alle reglene K01–K21. K04, K05, K16 og K21 er på.
  Rapport i `reports/data-validation.md`.
- All tekst via oversettelsesnøkler i `src/data/i18n/no.json` og `en.json`.

### Det ekte kartet

Bygget fra OCHA COD-AB (`ukr_admin3`/`ukr_admin2`) og geoBoundaries:

- 1482 provinser i Ukraina: 1469 hromadaer, Kyiv, Sevastopol og de 10 raionene på Krim.
- 177 raioner i de russiske grenseoblastene (Belgorod, Kursk, Brjansk, Rostov, Voronezj),
  resten av Russland og Belarus som oblaster.
- 4884 nabopar, 38 av dem på tvers av kildene. 134 grenser går langs elver.
- Terreng i Ukraina: 1218 slette, 196 skog, 39 myr, 26 by, 3 fjell.

**Krim bruker raioner i stedet for hromadaer:** 10 raioner fra admin 2 i stedet for rundt 300
kommuner fra admin 3. Krim er russisk i alle scenarier og har ingen front i fase 1. Krim må
deles opp i hromadaer før fase 9.

### Port for fase 1

| Krav | Status |
| --- | --- |
| Kartet laster under 3 s | 0,6 s med det ekte kartet (2,8 MB) i Chromium uten GPU (`npm run perf`) |
| 60 fps ved zoom | Ikke målt på ekte maskinvare. Uten GPU gir programvaregjengivelse rundt 4 fps. Kjør `npm run perf` på din maskin |
| Alle provinser har minst én nabo | Test grønn |
| Naboskapet er symmetrisk | Test grønn |
| Summen av arealene ≈ Ukrainas areal | 599 124 km² mot 603 628 km² (−0,75 %), test grønn |
| K04, K05, K16, K21 | Grønne. K05 innenfor ±2 prosentpoeng i alle oblaster og datoer |

### Gjenstår

- **Krim må deles opp i hromadaer før fase 9.** I dag er Krim 10 raioner (se over).
- Bydelsprovinser for store byer (kapittel 5) krever egne polygoner. Ikke laget.
- Jernbane og veier fra OpenStreetMap (feltene `hasRail` og `roadQuality` har standardverdier).
- Kameraet vipper ikke ennå ved zoom (kapittel 27). Kommer med 3D-terrenget.
- Frontlinjene er anslag og bør sjekkes mot ISW og DeepState før utgivelse.

### Bør sjekkes av et menneske

- At kartet holder 60 fps på en vanlig maskin.
- Frontlinjene for 2026, som bygger på punktene i docs/data.md og ikke på et kart.
