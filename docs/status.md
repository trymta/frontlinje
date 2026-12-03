# Status mellom øktene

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

- **Må på plass før fase 3: broer som egne objekter med tilstand.** Kapittel 5 og 62 krever at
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
