# Spilldesign i detalj

Dette er spillets bibel: hvert system beskrevet så detaljert at det kan bygges og balanseres. Oversikten, utviklingsplanen og promptene ligger i hovedfanen. Formlene der er fasit, og tallene her er startverdier som justeres i balance.json etter testing.

## 0. Designprinsipper

Spillet skal være realistisk nok til at folk som følger krigen kjenner den igjen, men balansert nok til at begge sider er morsomme å spille. Disse ti prinsippene avgjør alle tvilstilfeller i resten av dokumentet.

1. **Asymmetrisk balanse.** Sidene er ulike, men begge har realistiske veier til seier. Ukraina vinner ved å overleve og gjøre krigen for dyr for Russland. Russland vinner ved å nå politiske mål før kostnadene løper løpsk.
2. **Hvert valg har en pris.** Ingen knapp er alltid riktig. Hvert alternativ skal være det beste i minst én realistisk situasjon.
3. **Alt har et mottrekk.** Droner mot EK, fly mot luftvern, stridsvogner mot miner og panservern, artilleri mot kontrabatteri, store samlinger mot etterretning. Ingen enhet eller strategi er uten svar.
4. **Spilleren skal alltid forstå hvorfor.** Hvert tall har en tooltip som viser utregningen, og hvert angrep har en prognose før det starter.
5. **Mikrostyring er valgfritt.** Fronter og kampplaner kan gjøre jobben. Den som vil, kan styre hver bataljon selv, men den som ikke vil, skal ikke tape på det.
6. **Tempo med variasjon.** 2022 er rask og dramatisk, senere blir krigen tregere. Den tregere fasen fylles med operative valg: angrepskampanjer, produksjon, diplomati og hendelser. Målet er et telegram med et valg hver 3. til 7. spilldag i snitt.
7. **Nederlag åpner nye veier.** Faller Kyiv, er ikke spillet over. Det blir et annet spill med eksilregjering og partisaner.
8. **Ingen dominerende strategi.** Frontbredde hindrer gigantiske stabler, avtakende avkastning hindrer at én ting skaleres i det uendelige, og tilpasningssyklusen gjør at nye våpen mister effekt.
9. **Realistisk innhenting.** Siden som er i ferd med å tape, får realistiske motkrefter: Vestlig vilje stiger når Kyiv er truet, og Russland får mobilisering når hæren er tømt. Det holder spillet spennende uten juks.
10. **Synlig respons.** Alt spilleren gjør, skal synes på kartet eller i et telegram innen få sekunder.

### Seiersvilkår og poeng

Hver side har 6–8 strategiske mål som gir seierspoeng. Kampanjen slutter ved forhandlet våpenhvile, kollaps hos en side, atomkatastrofe eller når tidsgrensen nås. De nøyaktige vilkårene, rekkefølgen og karakterskalaen står i kapittel 47 i fanen Spilldesign del 2. Til slutt får spilleren en karakter fra A til F, sammenlignet med hvordan det faktisk gikk.

| Mål for Ukraina | Poeng | Mål for Russland | Poeng |
| --- | --- | --- | --- |
| Kyiv holdes hele kampanjen | 30 | Kontroll over hele Donetsk og Luhansk oblast | 25 |
| Kharkiv, Odesa og Dnipro holdes | 20 | Landkorridor til Krim holdes | 20 |
| Territorium gjenerobret (per 1 % av Ukraina) | 1 | Ukraina får ikke NATO-medlemskap | 15 |
| Krim-broen ødelagt eller Krim isolert | 10 | Regimeskifte i Kyiv | 40 |
| Vestlig vilje over 60 ved slutt | 10 | Sanksjonsnivå under halvparten av maks ved slutt | 10 |
| Russisk krigsstøtte under 30 % | 15 | Ukrainsk krigsstøtte under 30 % | 15 |
| Sikkerhetsgarantier i fredsavtale | 20 | Kherson og Zaporizjzja oblast kontrollert | 15 |

### Vanskelighetsgrader

| Grad | AI-ens beslutninger | Informasjon til spilleren | Spillerbonus |
| --- | --- | --- | --- |
| Rekrutt | Enkle, lett å lese | Mer etterretning | +20 % produksjon og organisasjon |
| Offiser | Normale | Normal | Ingen |
| General | Gode, utnytter svakheter | Normal | Ingen |
| Feltmarskalk | Beste, koordinerer fronter | Mindre etterretning | −10 % produksjon |

I tillegg finnes en egen innstilling for realisme: **Historisk** bruker historiske startlagre, leveransetider og begrensninger fullt ut. **Balansert** jevner ut startforskjellene litt og gir begge sider flere valg, for den som vil ha en jevnere kamp.

### Mål for spilleropplevelsen

- Første meningsfulle valg innen 2 minutter etter start.
- Første store vendepunkt i 2022-scenariet (slaget om Kyiv) etter 2–3 timer spilltid.
- Hver spilt time skal ha minst ett øyeblikk spilleren husker: et gjennombrudd, en omringning, et vanskelig telegram.

## 1. Kontroller og ordre

Grunnregelen er enkel: marker styrkene, og klikk der de skal. Alt annet er snarveier og flere valg for den som vil styre mer.

### Markere styrker

| Handling | Resultat |
| --- | --- |
| Venstreklikk på en enhet | Markerer enheten |
| Venstreklikk på en provins med flere enheter | Markerer hele stabelen. Tab blar gjennom enhetene i den |
| Shift + venstreklikk | Legger til eller fjerner enheter i markeringen |
| Dra en boks med venstre museknapp | Markerer alle egne enheter i boksen |
| Dobbeltklikk på en enhet | Markerer alle enheter av samme mal som er synlige på skjermen |
| Ctrl + 1–9 | Lagrer markeringen som kontrollgruppe |
| 1–9 | Markerer kontrollgruppen. Trykk to ganger for å sentrere kartet på den |
| Klikk på en kommandør | Markerer alle formasjoner under kommandøren |
| Esc | Fjerner markeringen |

Markerte enheter får en lysende ramme, og ordrepanelet dukker opp nederst på skjermen.

### Flytte styrker

- **Høyreklikk på en provins** gir flytteordre. Er provinsen fiendtlig og ved siden av, blir det en angrepsordre.
- **Hold høyre museknapp nede** for å se ruten før du slipper: en pil med ankomsttid og ikoner for elv, dronesone og minefelt langs veien.
- **Shift + høyreklikk** legger til et veipunkt, så du kan styre ruten.
- **Ctrl + høyreklikk** gir forsiktig flytting: ruten unngår dronesonen og bruker natt og skog, men tar lengre tid.
- For den som heller vil bruke venstreknappen: trykk M (eller Flytt-knappen) og venstreklikk på målet.
- Flere markerte formasjoner fordeler seg automatisk på målprovinsen og naboprovinsene hvis det er for trangt (se frontbredde i kapittel 8).

Enheter i bevegelse viser en pil til målet og en fremdriftsring. Tooltip på pilen viser ankomsttid og risiko.

### Ordrepanelet

Når enheter er markert, viser ordrepanelet nederst alle ordrer som kan gis. Grå knapper betyr at ordren ikke kan gis akkurat nå, og tooltipen sier hvorfor.

| Ordre | Tast | Hva skjer |
| --- | --- | --- |
| Flytt | M | Flytter til valgt provins |
| Angrip | A | Angriper valgt provins. En liten meny lar deg velge angrepstype: mekanisert, infiltrasjon eller forberedt gjennombrudd |
| Grav ned | T | Enhetene stopper og graver skyttergraver der de står (kapittel 4) |
| Hold linjen | H | Forsvarer og trekker seg ikke før organisasjonen er under 10 |
| Trekk tilbake | R | Planlagt tilbaketrekning til valgt provins, med mindre tap enn ved flukt |
| Roter | O | Bytter plass med en uthvilt enhet fra reserven |
| Artilleristøtte | S | Artilleri støtter kamper i naboprovinser uten å flytte seg |
| Legg miner | N | Ingeniører legger minefelt i provinsen |
| Rydd miner | C | Ingeniører rydder minefelt i provinsen foran |
| Bygg bro | B | Ingeniører legger pongtongbro over elven |
| Del opp | K | Skiller ut bataljoner som egen kampgruppe |
| Slå sammen | J | Slår sammen markerte enheter i samme provins |
| Oppgrader mal | Ctrl + U | Bygger om enheten til en ny mal fra divisjonsdesigneren |
| Avbryt ordre | Backspace | Fjerner siste ordre i køen |

Ordren **Gjenoppbygg** (G) trekker en sterkt redusert formasjon bak fronten for å fylles opp igjen med menn og utstyr (kapittel 6).

Enhetsmerket viser et lite ikon for ordren: spade for graving, skjold for hold linjen, pil for bevegelse, hvitt flagg når enheten er i ferd med å overgi seg.

### Fronter og kampplaner

| Verktøy | Tast | Bruk |
| --- | --- | --- |
| Tegn frontlinje | V | Dra langs grensen. Markerte enheter fordeler seg langs linjen og graver seg ned automatisk hvis du krysser av for det |
| Offensivpil | X | Dra fra fronten mot målet. Enhetene planlegger angrepet og venter på Utfør |
| Forsvarsbelte | Y | Tegn en linje bak fronten der ingeniører og sivile entreprenører bygger forsvarslinjer (kapittel 4) |
| Utfør plan | Enter | Starter alle planlagte offensiver for markerte enheter |

En plan har en planleggingsbonus som bygges opp over 7–14 dager (opptil +20 % i angrep). Den forsvinner hvis enhetene flyttes bort fra planen.

### Tid og kamera

| Tast | Funksjon |
| --- | --- |
| Mellomrom | Pause |
| + og − | Øker og senker hastigheten (5 trinn) |
| Piltaster eller WASD, eller dra med midtre museknapp | Flytter kartet |
| Musehjul | Zoom mot musepekeren |
| Q | Neste kartmodus |
| Home | Sentrer på hovedstaden |

### Skjermer

Skjermer åpnes med F-tastene, så bokstavene er ledige for ordrer: F1 Leksikon, F2 Produksjon, F3 Lager og tap, F4 Divisjonsdesigner, F5 Fokustre, F6 Diplomati, F7 Etterretning, F8 Telegramarkiv. Alle taster kan endres i innstillingene.

## 2. Telegrammer

Alle hendelser, rapporter og diplomatiske beskjeder kommer som telegrammer på skjermen. Det gir spillet en egen stemning, og det gjør det lett å se hva som er viktig.

### Slik ser et telegram ut

- Et telegramark i off-white glir ned fra toppen av skjermen, med perforert kant og teksten limt på i strimler fra fjernskriveren, slik sovjetiske telegrammer så ut.
- Toppfelt med **TELEGRAM**, prioritetsstempel, FRA, TIL, dato og klokkeslett i spillet og et referansenummer.
- Tittel i store bokstaver, brødtekst i vanlig skrift så den er lett å lese.
- Valg vises som stemplede knapper nederst. Tooltip på hvert valg viser effektene før du velger.
- Knappen **Vis på kart** flytter kartet til stedet telegrammet handler om.
- Noen telegrammer har en liten illustrasjon eller et kartutsnitt.
- Lyd: fjernskriverlyd når et telegram kommer, en skarpere signallyd for LYN.

### Prioriteter

| Prioritet | Stempel | Pauser spillet | Plassering | Svarfrist | Eksempler |
| --- | --- | --- | --- | --- | --- |
| LYN | Rødt | Ja | Midt på skjermen, må besvares | Ingen, spillet venter | Kyiv truet, atomsignal, kuppforsøk, NATO-hendelse |
| HASTER | Oransje | Nei (kan slås på) | Stabel øverst til høyre, åpnes automatisk | 3–14 dager, ellers standardvalget | Ny støttepakke, mangel på soldater, generalskifte |
| RUTINE | Grått | Nei | Lite kort som glir inn og ut, lagres i arkivet | Ingen valg | Produksjon ferdig, leveranse kommet, fokus fullført |

Når svarfristen går ut, velges alternativet merket **(standard)**, og spilleren får et RUTINE-telegram om det.

### Typer telegram

| Type | Avsender (eksempler) | Innhold |
| --- | --- | --- |
| Hendelse | Presidentens kontor, Generalstaben, Forsvarsdepartementet | En situasjon med 1–3 valg |
| Situasjonsrapport | Generalstaben | Daglig eller ukentlig sammendrag: endringer ved fronten, tap, viktigste kamper |
| Kamprapport | Korpssjefen | Utfall av et slag, tap på begge sider, provinser vunnet eller tapt |
| Etterretningsrapport | Etterretningstjenesten | Funn om fienden med pålitelighetsgrad (se under) |
| Diplomatisk note | Utenriksdepartementet, en ambassade | Krav, tilbud eller reaksjon fra en aktør |
| Produksjonsrapport | Industridepartementet | Mangler, ferdige linjer, leveranser |
| Personaltelegram | Forsvarsministeren | Utnevnelser, avskjeder, generaler som faller |

**Etterretningsrapporter** bruker NATO-systemet for pålitelighet: kilden graderes fra A (helt pålitelig) til F (kan ikke vurderes), og informasjonen fra 1 (bekreftet) til 6 (kan ikke vurderes). En rapport merket B2 er mye sikrere enn en merket E5, og spilleren må selv vurdere hva man tror på.

### Tempo og støy

- Maks én LYN om gangen. Kommer flere, står de i kø.
- Maks tre HASTER synlige samtidig. Resten står i kø med et tall på stabelen.
- Like RUTINE-telegrammer slås sammen, for eksempel «12 leveranser mottatt denne uken».
- I innstillingene velger spilleren for hver type om den skal pause spillet, vises som telegram eller bare gå til arkivet.
- Situasjonsrapporten kan settes til daglig, ukentlig eller av.

### Telegramarkivet (F8)

Alle telegrammer lagres. Arkivet kan søkes i og filtreres på type, dato, prioritet og om det krevde et valg. Hvert telegram har en lenke til stedet på kartet og viser hvilket valg som ble tatt.

### Skriveregler for telegrammer

- Kort og saklig, i stil med en stabsmelding. 40–120 ord i brødteksten.
- Ingen moralisering. Telegrammet sier hva som skjer og hva valgene koster.
- Hvert valg har en kort tittel (2–6 ord) og en effektbeskrivelse i tooltipen.
- All tekst ligger som oversettelsesnøkler med norsk og engelsk versjon.

### Eksempler

```text
TELEGRAM                                   PRIORITET: LYN
FRA: Generalstaben, Kyiv          TIL: Presidenten
DATO: 28.02.2022  06:40           REF: GS-0228-014

KOLONNE NORD FOR KYIV

Rekognosering melder en russisk kolonne på over 60 km
mellom Ivankiv og Hostomel. Kolonnen står nesten stille
på grunn av drivstoffmangel og gjørme.

[ Sett inn droner og artilleri mot kolonnen ]
[ Spreng broene over Irpin ]
[ Hold reservene tilbake til forsvaret av byen ] (standard)
```

Effekter vist i tooltip: valg 1 gir russiske utstyrstap og +5 moral, men bruker 30 % av dronebeholdningen. Valg 2 gir +2 nivåer forsvar i Irpin-provinsene, men stenger veien for egne motangrep i 14 dager. Valg 3 gir +15 % forsvar i Kyiv by.

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: Generalstaben, Moskva        TIL: Presidenten
DATO: 12.09.2022  09:15           REF: GS-0912-221

MANGEL PÅ PERSONELL

Tapene siden februar overstiger tilgangen på kontrakts-
soldater. Flere avdelinger i Kharkiv oblast har under
60 % bemanning. Svar innen 7 dager.

[ Erklær delvis mobilisering ]
[ Øk vervebonusene i regionene ]
[ Rekrutter fra fengslene ] (standard)
```

```text
TELEGRAM                                   PRIORITET: RUTINE
FRA: Etterretningstjenesten       TIL: Generalstaben
DATO: 03.05.2023  22:10           REF: ET-0503-087

OPPMARSJ VED ORIKHIV  (KILDE B, INFORMASJON 2)

Satellittbilder viser økt aktivitet og nye depoter
nord for Orikhiv. Anslag: 3–5 brigader. Vis på kart.
```

### Data for et telegram

Hver hendelse i `src/data/events/` beskriver telegrammet med disse feltene: id, prioritet, type, avsender, mottaker, tittelnøkkel, tekstnøkkel, bilde, provins (for Vis på kart), svarfrist i dager, valg (nøkkel, effekter, standard ja/nei) og betingelser for når det kan komme.

## 3. Divisjonsdesigner

Spilleren lager sine egne formasjoner av bataljoner og bestemmer selv hvor mange menn som skal være i hver bataljon. Utstyrsbehovet følger antall menn, så en stor bataljon er sterkere men dyrere å holde fylt opp.

### Byggeklosser

Bataljoner er byggeklossene. Kampbataljoner tar en plass i frontbredden (kapittel 8), mens støttebataljoner ikke gjør det.

| Bataljonstype | Standard menn | Spenn (spilleren velger) | Hovedutstyr ved standard styrke | Frontplass |
| --- | --- | --- | --- | --- |
| Mekanisert infanteri | 450 | 250–700 | 40 infanteristridsvogner eller pansrede kjøretøy | 1 |
| Motorisert infanteri | 500 | 250–750 | 40 lette kjøretøy eller MRAP | 1 |
| Stridsvogn | 200 | 120–300 | 31 stridsvogner | 1 |
| Lett infanteri og stormtropper | 400 | 150–600 | Håndvåpen, panservern, lette kjøretøy | 1 |
| Luftangrep | 450 | 300–600 | Lette pansrede kjøretøy | 1 |
| Marineinfanteri | 450 | 300–600 | Pansrede kjøretøy, amfibiekjøretøy | 1 |
| Territorialforsvar | 500 | 200–800 | Håndvåpen, panservern | 1 |
| Rørartilleri | 350 | 200–500 | 18 skyts | 0 |
| Rakettartilleri | 250 | 150–400 | 12 utskytere | 0 |
| Luftvern (kort og mellomlang rekkevidde) | 200 | 100–300 | 12 systemer | 0 |
| Ingeniør | 300 | 150–450 | Minerydding, bromateriell, gravemaskiner | 0 |
| Drone | 150 | 50–400 | Operatører og forbruk av droner per dag | 0 |
| Elektronisk krigføring | 80 | 40–150 | Støysendere og peileutstyr | 0 |
| Rekognosering | 200 | 100–300 | Lette kjøretøy, små droner | 0 |
| Logistikk | 400 | 200–600 | 120 lastebiler | 0 |
| Sanitet | 150 | 80–250 | Ambulanser, feltsykehus | 0 |

Tallene er spillverdier, inspirert av virkelige styrker. De ligger i `unit-templates.json` og kan justeres.

### Slik fungerer designeren (F4)

1. Velg en eksisterende mal eller trykk **Ny mal**.
2. Dra bataljoner fra listen til venstre inn i malen: opptil 12 kampbataljoner og 6 støttebataljoner.
3. Klikk på en bataljon og sett **antall menn** med en glidebryter eller ved å skrive tallet. Utstyrsbehovet regnes ut på nytt med en gang.
4. Velg utstyr for hver bataljon fra lageret, for eksempel Leopard 2A4 eller T-64BV i en stridsvognbataljon.
5. Gi malen et navn. Malen kan brukes til nye formasjoner og til å bygge om eksisterende.

Høyre side av designeren viser summen hele tiden:

| Felt | Viser |
| --- | --- |
| Menn | Totalt antall menn |
| Utstyr | Antall per type, og om lageret har nok |
| Kampverdier | Myk og hard angrep, forsvar, panser, gjennomtrenging, hardhet |
| Frontplasser | Hvor mye frontbredde formasjonen tar |
| Fart | Farten til den tregeste bataljonen |
| Forsyningsbehov | Per dag |
| Kostnad | Utstyr og trening |
| Treningstid | Dager før formasjonen er klar |
| Kommandobelastning | Hvor mye den teller mot kommandørens grense |

### Regler for utstyr og menn

- Utstyrsbehovet skalerer med menn. En mekanisert bataljon satt til 300 menn trenger 27 kjøretøy i stedet for 40.
- En kampbataljon tar alltid én frontplass, uansett hvor mange menn den har. En underbemannet bataljon er derfor svakere per plass. Det gir en grunn til å holde enhetene fylt opp, slik som i virkeligheten.
- Mangler lageret utstyr, får formasjonen det som finnes og får straff i kampverdi. Utstyrsstatus vises i prosent på enhetsmerket.
- Mange ulike utstyrstyper i samme formasjon gir straff på forsyning og reparasjon (se kapittel 7).

### Startmaler

| Mal | Side | Innhold | Menn |
| --- | --- | --- | --- |
| Mekanisert brigade 2022 | Ukraina | 3 mekaniserte, 1 stridsvogn, 2 rørartilleri, 1 rakettartilleri, luftvern, ingeniør, rekognosering, logistikk, sanitet | ca. 4 500 |
| Territorialbrigade | Ukraina | 5 territorialforsvar, ingeniør, logistikk | ca. 2 800 |
| Stormbrigade 2023 | Ukraina | 4 lett infanteri, 1 stridsvogn, 2 drone, 1 rørartilleri, EK, ingeniør, logistikk | ca. 3 000 |
| Bataljonsgruppe (BTG) 2022 | Russland | 1 mekanisert, 1 stridsvogn (redusert), 1 rørartilleri, luftvern, logistikk | ca. 800 |
| Motorisert rifleregiment | Russland | 3 mekaniserte, 1 stridsvogn, 2 rørartilleri, luftvern, ingeniør, rekognosering, logistikk | ca. 2 500 |
| Motorisert rifledivisjon | Russland | 9 mekaniserte, 3 stridsvogn, 6 rørartilleri, 2 rakettartilleri, luftvern, ingeniør, rekognosering, logistikk, sanitet | ca. 10 000 |
| Stormavdeling (Storm-Z) | Russland | 4 lett infanteri, 1 rørartilleri | ca. 1 800 |

Alle maler med utstyr per mal, også maler for 2023 og 2025 og flere russiske typer, står under **Slagorden ved start** i fanen Data og lister.

### Store eller små formasjoner

|  | Store formasjoner | Små formasjoner |
| --- | --- | --- |
| Fordel | Bedre koordinering, mindre kommandobelastning per mann | Fleksible, kan fylle hull og rotere lettere |
| Ulempe | Treg å flytte, tar mye frontbredde, stort tap hvis omringet | Flere enheter å styre, mer kommandobelastning |
| Regel | Koordineringsbonus opptil 12 kampbataljoner, deretter ingen bonus | Under 3 kampbataljoner: −10 % organisasjon |

### Trening, forsterkning og ombygging

- Nye formasjoner trenes i 30–120 dager, avhengig av type og treningskapasitet. Halvtrente formasjoner kan sendes ut tidligere med straff på erfaring og organisasjon.
- Erstatninger fyller opp formasjonene automatisk fra mannskapsreserven og lageret. Hver formasjon har prioritet høy, normal eller lav.
- Ombygging til en ny mal skjer gradvis: utstyr byttes etter hvert som det finnes på lager, og formasjonen har redusert organisasjon i 7 dager.
- Formasjoner får automatiske navn fra lister med historiske navn per side, og spilleren kan endre dem.

## 4. Skyttergraver og forsvarslinjer

Marker enhetene ved fronten og trykk **Grav ned** (T). De stopper der de står og begynner å grave. Jo lenger de graver, jo sterkere blir stillingen. Det er det viktigste forsvarsverktøyet i spillet, og det gjør at angriperen må planlegge.

### Slik graver enhetene

- Skyttergraver har nivå 0–5 og tilhører provinsen, ikke enheten. Graver blir stående når enhetene drar, og nye enheter kan bruke dem.
- Enhetene samler gravepoeng hver dag. Når summen når en terskel, stiger nivået.

```text
gravepoeng per dag = (kampbataljoner × 2 + ingeniørbataljoner × 10 + gravemaskiner × 1)
                     × bakke × under_ild

bakke:     normal 1.0 · by 0.8 · frossen 0.5 · myr 0.3
under_ild: 1.0 uten kamp · 0.5 når provinsen er i kamp eller under artilleriild

terskler (samlet):  nivå 1: 20 · nivå 2: 60 · nivå 3: 140 · nivå 4: 300 · nivå 5: 600
maks nivå:          slette, skog og by 5 · myr 2
```

Eksempel: fire kampbataljoner på slette gir 8 poeng per dag. Nivå 1 tar 3 dager, nivå 2 rundt en uke, nivå 3 rundt 18 dager og nivå 5 over to måneder. Med en ingeniørbataljon går det mer enn dobbelt så fort.

### Hva skyttergravene gir

| Nivå | Forsvar | Mindre tap fra artilleri | Mindre tap fra droner | Utseende på kartet |
| --- | --- | --- | --- | --- |
| 1 | +10 % | 5 % | 4 % | Enkle hull langs fronten |
| 2 | +20 % | 10 % | 8 % | Sammenhengende grav |
| 3 | +30 % | 15 % | 12 % | Sikksakkgraver og dekningsrom |
| 4 | +40 % | 20 % | 16 % | Flere linjer bak hverandre |
| 5 | +50 % | 25 % | 20 % | Bunkere og tunneler |

### Ulempene

- **Treg overgang til angrep:** nedgravde enheter bruker 12 timer på å gjøre seg klare til angrep eller forflytning.
- **Tunge våpen bryter ned stillinger:** glidebomber, termobariske våpen og tungt artilleri senker nivået (for eksempel −0,5 nivå per glidebombeangrep).
- **Forfall:** graver uten enheter mister 0,1 nivå per uke. Gjørmesesongen gir dobbelt forfall.
- **Erobrede graver** vender feil vei og mister 2 nivåer når provinsen bytter eier.

### Minefelt

- Ingeniører legger minefelt med ordren **Legg miner** (N). Det krever miner fra lageret: 500 miner per nivå i en vanlig provins.
- Minefelt har nivå 0–5 og gir −15 % angrep per nivå for mekaniserte angrep, og utstyrstap når kjøretøy kjører gjennom.
- Angriperen rydder med ordren **Rydd miner** (C): ingeniører fjerner 0,5 nivå per dag, mineryddingskjøretøy og eksplosive rydningsladninger gir mer.
- Egne minefelt hindrer også egne motangrep. Det er en reell avveining: mine for mye, og du stenger døren for din egen offensiv.

### Panserhindringer

Dragetenner og grøfter (nivå 0–5) bremser pansrede kjøretøy: −10 % fart og −5 % angrep for mekaniserte angrep per nivå. De bygges bare av ingeniører og sivile entreprenører, og forfaller ikke.

### Forsvarsbelter bak fronten

Med verktøyet **Forsvarsbelte** (Y) tegner spilleren en linje bak fronten. Langs linjen bygges skyttergraver, minefelt og panserhindringer i en kø, selv uten tropper til stede.

- Byggingen gjøres av ingeniører eller av sivile entreprenører, som koster penger og byggematerialer i stedet for soldater.
- Sivile entreprenører bygger med 15 gravepoeng per dag per lag, men stopper når fronten er nærmere enn 20 km.
- Byggeplasser innen rekkevidde av fiendens artilleri og droner kan bli angrepet.
- Spilleren ser fremdriften som en stiplet linje som blir heltrukket etter hvert som nivåene øker.

### Visning og tooltip

- På kartet tegnes skyttergraver som linjer langs provinsgrensen mot fienden, tettere og mørkere jo høyere nivået er. Når man zoomer inn, vises sikksakkmønster.
- Enheter som graver har et spadeikon med en fremdriftsring mot neste nivå.
- Kartmodusen **Forsvarslinjer** fargelegger alle provinser etter samlet forsvarsnivå.
- Tooltip på en provins viser nivå for skyttergraver, minefelt og panserhindringer, dager til neste nivå og hva som bremser byggingen.

## 5. Kart og geografi

Kartet er hromadaer i Ukraina, raioner i grenseområdene i Russland og oblaster lenger unna (se Kart og data i hovedfanen). Dette kapitlet beskriver alt som ligger oppå provinsene: byer, infrastruktur, spesielle steder og vær.

### Byer og bydeler

Store byer deles i bydelsprovinser, slik at byslag tar tid og kan vinnes bit for bit.

| By | Bydelsprovinser | Seierspoeng | Merknad |
| --- | --- | --- | --- |
| Kyiv | 10 | 50 | Hovedstad. Faller den, utløses forgreiningen Kyiv faller |
| Kharkiv | 6 | 25 | Stor industri, 30–40 km fra grensen |
| Odesa | 4 | 25 | Hovedhavn, kornhavn |
| Dnipro | 4 | 20 | Logistikknutepunkt og industri |
| Zaporizjzja | 3 | 15 | Industri og demning |
| Lviv | 2 | 10 | Inngangsport for vestlig støtte |
| Mariupol | 4 | 10 | Azovstal som egen festningsprovins |
| Mykolajiv | 2 | 10 | Porten til Odesa |
| Kherson | 2 | 10 | Eneste regionhovedstad vest for Dnipro som kan falle tidlig |
| Donetsk | 3 | 10 | Russisk kontrollert fra start |
| Sevastopol | 2 | 15 | Svartehavsflåtens base |
| Bakhmut, Avdiivka, Pokrovsk, Kramatorsk, Sloviansk | 1 hver | 3–5 | Festningsbyer i Donbas |

### Infrastruktur

| Element | Nivåer | Virkning |
| --- | --- | --- |
| Vei | Motorvei, hovedvei, sekundærvei, ingen | Fart og forsyningskapasitet. Utenfor vei er tregt, særlig i gjørmesesongen |
| Jernbane | Hovedlinje, sidelinje, ingen | Forsyningskapasitet 100 per knutepunkt på hovedlinje, 50 på sidelinje (1 poeng = 100 tonn per dag, kapittel 42) |
| Elektrifisering | Ja eller nei | Elektriske linjer stopper ved strømbrudd og må bruke diesellok med halv kapasitet |
| Sporvidde | 1520 mm (Ukraina, Russland, Belarus), 1435 mm (EU) | Omlasting ved grensen til Polen, Slovakia og Ungarn tar 2 dager |

### Viktige broer

| Bro | Elv eller stræde | Betydning |
| --- | --- | --- |
| Antonivskyj-broen | Dnipro ved Kherson | Eneste veibro til Kherson by fra sør. Kutt den, og russiske styrker vest for Dnipro sulter |
| Kakhovka-demningen | Dnipro | Vei over demningen. Kan sprenges (se under) |
| Kertsj-broen | Kertsjstredet | Vei og jernbane fra Russland til Krim |
| Tsjonhar og Henitsjesk | Sivasj ved Krim | Hovedveiene mellom Krim og fastlandet |
| Broene i Kyiv, Zaporizjzja, Dnipro og Krementsjuk | Dnipro | Kryssingspunkter for reserver mellom øst og vest |
| Broene over Irpin | Irpin | Kan sprenges for å stoppe angrep mot Kyiv |
| Zatoka-broen | Dnister-limanen | Eneste vei- og jernbanelinje til sørvest i Odesa oblast |
| Overganger over Siverskyj Donets | Siverskyj Donets | Kryssingspunkter i Donbas |

En bro har tilstand 0–100 %. Under 50 % er kapasiteten halvert, ved 0 % er den stengt. Reparasjon tar 14–90 dager, og ingeniører kan legge pongtongbro som midlertidig erstatning.

### Demninger og flom

Kakhovka-demningen kan ødelegges som en hendelse eller et valg. Da oversvømmes provinsene langs nedre Dnipro i 30 dager (ingen bevegelse, alle skyttergraver og minefelt der mister 3 nivåer), vannmagasinet tømmes, og Dnipro blir lettere å krysse lenger opp etter 6 måneder. Det gir stor eskalering og kraftige reaksjoner internasjonalt.

### Havner, flybaser og energi

| Type | Ukraina | Russland og Krim |
| --- | --- | --- |
| Havner | Odesa, Tsjornomorsk, Pivdennyj, Mykolajiv, Izmail og Reni på Donau | Sevastopol, Novorossijsk, Feodosija, Berdjansk og Mariupol hvis tatt |
| Flybaser | Starokostiantyniv, Myrhorod, Vasylkiv, Ozerne, Lutsk, Kulbakino | Engels, Sjajkovka, Morozovsk, Millerovo, Belbek, Saky, Baltimor, Kursk |
| Atomkraftverk | Zaporizjzja, Rivne, Khmelnytskyj, Sør-Ukraina | Kursk, Novovoronezj |
| Vannkraft | Dnipro-kraftverket, Kakhovka, Kyiv, Kaniv, Krementsjuk, Dnister | Ikke relevant i spillet |
| Raffinerier som mulige mål | Krementsjuk | Tuapse, Rjazan, Volgograd, Novokujbysjevsk, Syzran, Kirisji, Afipskij |

Flybaser har en radius som avgjør hvor fly kan operere. Atomkraftverk er spesialprovinser: kamp der gir eskalering og internasjonale reaksjoner.

### Grenseoverganger for vestlig støtte

Støtte fra Vesten kommer inn via et knutepunkt i øst-Polen (inspirert av Rzeszów) og grenseoverganger mot Polen, Slovakia, Romania og Moldova. Hver overgang har kapasitet, og russiske angrep på jernbanen i vest-Ukraina kan redusere den.

### Terreng som betyr noe

- **Skogbelter** mellom jordene gir dekning for infanteri og droner. Provinser med mange skogbelter får +10 % forsvar for infanteri.
- **Perekop-eidet** og Tsjonhar er flaskehalser inn til Krim med smal frontbredde.
- **Polesia** i nord er myr og skog, nesten umulig for mekaniserte angrep.
- **Dnipro** er bred nok til at kryssing nesten alltid er en stor operasjon.
- **Kinburn-odden** og Dnipro-øyene gir små brohoder for spesialstyrker.

### Havområder

Svartehavet og Azovhavet deles i 12 sjøsoner med kontroll fra 0 til 100 % per side. Sjøkontroll avgjør om kornkorridoren er åpen, om landgang er mulig og om skip kan skyte Kalibr fra trygg avstand.

### Vær og årstid

| Måned | Temperatur i Kyiv (ca.) | Bakke | Løv | Dagslys | Virkning i spillet |
| --- | --- | --- | --- | --- | --- |
| Januar | −3 °C | Frossen | Nei | 8 t | God fremkommelighet, treg graving |
| Februar | −2 °C | Frossen | Nei | 10 t | Som januar |
| Mars | 3 °C | Gjørme | Nei | 12 t | Gjørmesesong, bevegelse utenfor vei halvert |
| April | 10 °C | Gjørme, tørker sent | Spirer | 14 t | Gjørme til midten av måneden |
| Mai | 16 °C | Tørr | Ja | 15 t | Offensivsesong starter |
| Juni | 19 °C | Tørr | Ja | 16 t | Best for offensiver, mye skjul i skogbelter |
| Juli | 21 °C | Tørr | Ja | 16 t | Som juni |
| August | 20 °C | Tørr | Ja | 14 t | Som juni |
| September | 15 °C | Tørr | Ja | 13 t | Siste gode offensivmåned |
| Oktober | 9 °C | Gjørme fra midten | Faller | 11 t | Gjørmesesong begynner |
| November | 3 °C | Gjørme | Nei | 9 t | Treg bevegelse, korte dager |
| Desember | −1 °C | Frossen sent | Nei | 8 t | Overgang til vinter |

Hver oblast har sitt eget vær som varierer rundt disse snittene. Sør og øst er tidligere tørr om våren. Tåke og regn kommer som værhendelser som varer 1–5 dager og svekker droner og fly.

## 6. Styrkeoppstilling

Hvert scenario starter med en oppstilling som ligner den virkelige på armenivå og brigadenivå. Oversikten under er et utgangspunkt fra åpne kilder og må kvalitetssikres mot åpne oversikter over styrkeoppstilling før den legges inn i `scenarios/`. Plasseringer er omtrentlige.

### Alt er dynamisk

Oppstillingene i dette kapitlet er **øyeblikksbilder** som bare brukes når et scenario starter. I en kampanje som allerede er i gang, kommer ingen enheter fordi kalenderen sier det. Hver nye formasjon må bygges av det siden faktisk har.

| Byggekloss | Hvor den kommer fra |
| --- | --- |
| Menn | Mannskapsreserven: mobilisering, kontrakter, frivillige og fanger (kapittel 14) |
| Utstyr | Lager, produksjon, overhaling, fangst og våpenpakker (kapittel 7 og 13) |
| Trening | Ledig treningskapasitet hjemme eller i Vesten |
| Mal | En mal fra divisjonsdesigneren, og noen maler krever fokus (for eksempel divisjoner for Russland) |
| Kommandør | En ledig general, ellers får formasjonen straff i koordinering |

```text
ny formasjon kan settes opp når:
  menn tilgjengelig  ≥ malens behov × 0,7
  utstyr på lager    ≥ malens behov × 0,5
  treningsplass ledig
tid til klar = malens treningstid × (1 + mangel på utstyr)
```

Regler som gjør at alt følger det som skjer i spillet:

- **Ingen gratis enheter.** Unntakene er territorialforsvaret som vokser de første ukene av krigen (fra befolkning og krigsstøtte) og NATO-styrker i nabolandene, som ikke kan styres.
- **Store tap endrer hæren.** En formasjon under 30 % styrke kan slås sammen med en annen, eller trekkes bak fronten med ordren **Gjenoppbygg** (G) for å fylles opp igjen. En formasjon som er omringet og overgir seg, forsvinner.
- **Nye arméer og korps** opprettes når siden har nok formasjoner og har tatt fokuset som tillater det, for eksempel Fra bataljonsgrupper til divisjoner for Russland eller Korpsreform for Ukraina.
- **Utenlandske styrker** kommer bare inn når utløseren deres skjer: Belarus går inn i krigen, pakten med Nord-Korea, eller en europeisk sikringsstyrke etter en våpenhvile.
- **Navn:** nye formasjoner får historiske navn fra en liste per side og type, i den rekkefølgen de ble satt opp i virkeligheten. Når listen er brukt opp, får de nye nummer.
- **AI-en følger samme regler** som spilleren.

### Invasjonen, 24. februar 2022: Russland

Rundt 190 000 soldater totalt, inkludert styrkene fra Donetsk og Luhansk, fordelt på fire akser.

| Akse | Hovedstyrker | Startområde | Historisk mål |
| --- | --- | --- | --- |
| Kyiv fra nord (vest for Dnipro) | 29., 35. og 36. armé fra Det østlige militærdistriktet, luftbårne styrker (VDV) | Sør-Belarus | Hostomel, Bucha, Kyiv fra vest |
| Kyiv fra nordøst | 41. armé og 2. gardearmé fra Det sentrale militærdistriktet, 90. stridsvogndivisjon | Belarus og Kursk/Brjansk | Tsjernihiv, Konotop, Kyiv fra øst |
| Kharkiv og Sumy | 1. gardestridsvognarmé, 6. og 20. armé fra Det vestlige militærdistriktet | Belgorod, Kursk, Voronezj | Kharkiv, Sumy, Izium |
| Donbas | 8. gardearmé, 1. og 2. armékorps (Donetsk og Luhansk) | Okkupert Donbas og Rostov | Mariupol, Sjevjerodonetsk, Kramatorsk |
| Sør fra Krim | 58. og 49. armé, 22. armékorps, 7. luftbårne divisjon | Krim | Kherson, Melitopol, Mariupol, Zaporizjzja |
| Svartehavet | Svartehavsflåten med landgangsskip | Sevastopol, Novorossijsk | Slangeøya, trussel mot Odesa |

Bataljonsgruppene i 2022 starter med 70–85 % bemanning og lav organisasjon for infanteri, som gjenspeiler mangelen på infanteri i virkeligheten.

### Invasjonen, 24. februar 2022: Ukraina

Rundt 250 000 i hæren, Nasjonalgarden og grensevakten, pluss reservister og territorialforsvar som kan mobiliseres de første ukene.

| Operativ kommando | Eksempler på brigader | Område |
| --- | --- | --- |
| Nord | 1. stridsvognbrigade, 58. motoriserte, 72. mekaniserte | Tsjernihiv, Sumy, Kyiv |
| Øst | 92. og 93. mekaniserte | Kharkiv, Okhtyrka |
| Fellesstyrkene i Donbas | 24., 53. og 54. mekaniserte, 25. luftbårne, 36. marineinfanteri, 56. motoriserte, 81. luftmobile | Frontlinjen i Donbas, Mariupol |
| Sør | 59. motoriserte, 28. mekaniserte, 79. luftangrep, 35. marineinfanteri, 17. stridsvognbrigade | Kherson, Mykolajiv, Odesa, Kryvyj Rih |
| Vest | 14. mekaniserte, 10. og 128. fjellangrep, 80. luftangrep, 44. artilleri | Vest-Ukraina, sendes østover |
| Andre | Nasjonalgarden (blant annet Azov i Mariupol), grensevakt, spesialstyrker, territorialforsvaret | Over hele landet |

Territorialforsvaret starter som 25 brigader på 30 % styrke og vokser raskt de første ukene hvis krigsstøtten er høy. Det gir Ukraina realistisk mange ekstra enheter rundt byene.

### Oversikt over alle scenarier

| Scenario | Start | Russland (omtrent) | Ukraina (omtrent) | Struktur |
| --- | --- | --- | --- | --- |
| Opptakt | 1. november 2021 | Garnisoner i fredstid, oppmarsj langs grensen må bygges | Normal beredskap | Russland: militærdistrikter og arméer. Ukraina: operative kommandoer |
| Invasjonen | 24. februar 2022 | Rundt 190 000 | Rundt 250 000 pluss reservister | Se tabellene over |
| Motoffensivene | 1. september 2022 | Uttynnet etter store tap, før mobiliseringen | Rundt 700 000 i forsvaret etter mobiliseringen | Tynn russisk front i Kharkiv oblast |
| Sommeroffensiven | 1. juni 2023 | Rundt 500 000 etter delvis mobilisering | Nye korps med vestlig utstyr | Russiske forsvarsbelter i sør |
| Utmattelseskrigen | 1. januar 2024 | Rundt 500 000–600 000 | Mangel på granater og folk | Russiske grupperinger angriper |
| Forhandlinger under ild | 1. november 2026 | Rundt 720 000 | Korpsstruktur, sterke droneenheter | Nesten stillestående front |
| Sandkasse | Valgfri | Generert | Generert | Se under |

Tallene er grove anslag fra åpne kilder og ligger i scenariofilene med `source: 'estimate'`.

### Motoffensivene, 1. september 2022

- **Russland:** de fleste styrkene fra nord er flyttet til Donbas og sør. Fronten i Kharkiv oblast holdes av få og svake enheter, delvis fra Rosgvardija og styrkene fra Luhansk. Vest for Dnipro ved Kherson står sterke, men dårlig forsynte styrker.
- **Ukraina:** mange nye brigader fra mobiliseringen, første HIMARS i bruk, og en forberedt offensiv mot Kherson. Startverdiene gjør at H11 (Svak russisk front ved Kharkiv) kan utløses tidlig.

### Sommeroffensiven, 1. juni 2023

| Side | Front | Hovedstyrker (eksempler) | Merknad |
| --- | --- | --- | --- |
| Russland | Zaporizjzja | 58. armé og luftbårne enheter | Forsvarsbelte i tre lag (Surovikin-linjen er ferdig) |
| Russland | Kherson (venstre bredd) | Gruppering Dnepr | Forsvar langs Dnipro |
| Russland | Bakhmut | Wagner (til juni), deretter luftbårne og faste enheter | Wagner-opprøret kan utløses |
| Russland | Kupjansk–Kreminna | 1. gardestridsvognarmé, 6. og 20. armé | Lokale angrep |
| Russland | Donetsk og Vuhledar | 8. gardearmé, styrker fra Det østlige militærdistriktet | Forsvar og lokale angrep |
| Ukraina | Zaporizjzja | 9. og 10. armékorps med nye brigader (blant annet 47. mekaniserte med Bradley og Leopard 2, 82. luftangrep med Challenger 2, Marder og Stryker) | Klar for offensiv, men minefeltene er dype |
| Ukraina | Bakhmut og resten av fronten | Eksisterende brigader, mange med 60–80 % bemanning | Forsvar |

### Utmattelseskrigen, 1. januar 2024

| Side | Front | Situasjon |
| --- | --- | --- |
| Russland | Avdiivka | Gruppering Tsentr angriper. Byen er nesten omringet (H24 kan utløses) |
| Russland | Kupjansk | Gruppering Zapad angriper |
| Russland | Bakhmut og Tsjasiv Jar | Gruppering Jug angriper |
| Russland | Vuhledar | Gruppering Vostok |
| Russland | Kherson og Zaporizjzja | Gruppering Dnepr forsvarer. Det ukrainske brohodet ved Krynky er under press |
| Ukraina | Hele fronten | Granatlageret under 30 dagers forbruk fordi amerikansk støtte er stoppet (H25). Brigadene har lav bemanning, og 11. armékorps er reserve |

Gruppering Sever finnes ikke ved start. Den opprettes bare hvis Russland velger å åpne en ny front ved Kharkiv.

### Forhandlinger under ild, 1. november 2026

| Side | Struktur | Startverdier |
| --- | --- | --- |
| Russland | Seks grupperinger (Sever, Zapad, Tsentr, Jug, Vostok, Dnepr), nesten bare kontraktssoldater, egne droneenheter | Rundt 720 000 i Ukraina, rekruttering omtrent lik tapene, 6 000–7 000 FPV-droner per dag |
| Ukraina | 18 korps (2 fra Nasjonalgarden), fire regionale kommandoer (nord, sør, øst, vest), egne styrker for ubemannede systemer | Mangel på infanteri, sterk dronekapasitet, stor langtrekkende kapasitet mot raffinerier |

Fronten settes fra kartene for november 2026. Russland kontrollerer rundt 19 % av Ukraina.

### Andre land og styrker

Disse styrkene er bare med når utløseren deres skjer. Før det står de i landet sitt og kan sees på kartet, men ikke brukes.

| Styrke | Kommer inn når | Størrelse (omtrent) | Regler |
| --- | --- | --- | --- |
| Belarus' hær | Belarus går inn i krigen (fokus) | Rundt 50 000 aktive, flere med reservister | Lav beredskap. Stabiliteten i Belarus faller raskt i krig. Åpner en front mot Volyn og Rivne |
| Russiske styrker i Belarus | Oppmarsj via Belarus | Etter valget spilleren tar | Kan angripe fra nord uten at Belarus selv er i krig |
| Russiske styrker i Transnistria | Transnistria-hendelsen (A10) og russiske styrker nær Odesa | Rundt 1 500 russiske soldater og noen tusen lokale | Isolert og uten forsyning til en korridor er åpnet. Moldova og Romania reagerer |
| NATO i nabolandene | Alltid synlige i Polen, Baltikum, Romania, Slovakia, Ungarn og Bulgaria | Multinasjonale bataljonsgrupper i åtte land, mer ved høy eskalering | Kan ikke styres. Går bare inn i krigen ved eskalering 6 og hendelsen A06. Gjør russisk AI forsiktigere |
| Nordkoreanske styrker | Pakt med Nord-Korea og Nordkoreanske tropper | 10 000–12 000 per kontingent | Bare på russisk jord uten videre eskalering. Dårlig samvirke, men får raskt erfaring |
| Wagner og andre private hærer | Russland fra start | Vokser med Gi Wagner mer makt og fangerekruttering | Egen tilfredshet og makt. Etter opprør eller Tøyle Wagner går restene inn i hæren |
| Tsjetsjenske styrker | Fokuset Tsjetsjenske styrker | Noen brigader | Lojale til Kadyrov, kostbare |
| Den internasjonale legionen | Ukraina fra start | 500–2 000 per måned | Følger vestlig opinion |
| Russiske frivilligkorps | Hendelser | Små enheter | Raid inn i Belgorod, binder russiske reserver |
| Europeisk sikringsstyrke | Den diktede hendelsen F03 etter en våpenhvile | Etter koalisjonen | Bare i vest-Ukraina, avskrekker brudd på våpenhvilen |

### Sandkasse

I sandkassen lager en generator oppstillingen ut fra spillerens valg:

| Valg | Spenn |
| --- | --- |
| Startår | 2021–2030 |
| Styrkenivå per side | 50–150 % av nærmeste scenario |
| Støtte utenfra | Hvem som støtter hvem, og hvor mye |
| Belarus og Nord-Korea | Med eller ikke |
| Teknologi | Etter året, eller valgfritt |

Generatoren tar utgangspunkt i scenariet som ligger nærmest i tid, skalerer menn og utstyr, bruker sidenes maler og navnelister, og fordeler formasjonene langs fronten etter verdien av provinsene.

### Forsterkninger i historisk og fri modus

|  | Historisk modus | Fri modus |
| --- | --- | --- |
| Hvem bestemmer | AI-en får vekter som drar mot de historiske valgene, for eksempel delvis mobilisering høsten 2022 | Bare betingelser og spillerens eller AI-ens valg |
| Ressurser | Kreves alltid. Historiske enheter kommer bare hvis menn og utstyr finnes | Samme |
| Tidspunkt | Nær det historiske hvis situasjonen ligner. Går krigen annerledes, flytter tidspunktet seg | Når kravene er oppfylt |
| Eksempel | Går det bedre for Ukraina enn i 2022, kan Russland mobilisere tidligere | Russland kan velge å aldri mobilisere og heller bruke penger på kontrakter |

Slik henger det sammen med resten av spillet:

- **Russland** får nye formasjoner fra kontrakter, mobilisering, fanger og utenlandske rekrutter (kapittel 14), og utstyr fra produksjon, overhaling og import (kapittel 13).
- **Ukraina** får nye brigader fra mobiliseringsbølger, og utstyr fra egen industri og våpenpakker (kapittel 17). Brigader med vestlig utstyr krever opplæring først.
- **Korps og grupperinger** følger antallet formasjoner. Ukraina får korpsstrukturen gjennom fokuset Korpsreform, og Russland grupperinger etter hvor mange fronter som er aktive.
- **Etter en våpenhvile** går begge sider over til fredsoppsett: mobiliserte kan dimitteres (mindre kostnad, færre soldater), og formasjoner kan bygges om for et nytt forsvar.

I kampanjer som varer lenger enn det som har skjedd (kapittel 31), bygges hele hæren av disse reglene, uten historiske maler for hvordan den skal se ut.

### Format i datafilene

Hele slagordenen per scenario, med mal, område, bemanning og utstyrsgrad for hver formasjon, står under **Slagorden ved start** i fanen Data og lister.

Kontroll per oblast, frontlinjen og hvilke avsnitt av fronten hver sektor hører til, står under **Kontroll og frontlinje ved start** i fanen Data og lister.

Kommandøren for hvert hovedkvarter ved start står under **Kommandører ved start** i fanen Data og lister.

Navnelistene per side og type, i den rekkefølgen formasjonene ble satt opp, står under **Navnelister** i fanen Data og lister.

Hver enhet i scenariofilen har: id, side, navn, mal, provins, kommandør, bemanning i prosent, utstyr per type, erfaring og en kilde-merknad (`source: 'estimate'` der tallene er usikre). Navnelister ligger i `unit-names.json` per side og type, og styrkene til andre land i `foreign-forces.json`.

Kilder for 2023–2026 (bør sjekkes på nytt før tallene legges inn):

- [Militarnyi: russiske styrker i Ukraina i juni 2026](https://militarnyi.com/en/news/russia-concentrate-721000-troops-in-ukraine/)
- [Kyiv Independent: andre trinn av korpsreformen](https://kyivindependent.com/second-stage-of-ukrainian-militarys-corps-reform-underway-syrskyi-says)
- [Kyiv Independent: korpsreformen etter et år](https://kyivindependent.com/despite-almost-year-long-overhaul-ukrainian-armed-forces-still-grapple-with-corps-reform)
- [Long War Journal: Ukrainas nye korps](https://www.longwarjournal.org/archives/2025/05/ukraines-reintroduction-of-corps-gathers-steam.php)

## 7. Utstyrsdatabase

Hvert våpensystem har egne verdier, og en formasjons styrke er summen av utstyret den har. Tabellene under viser skalaen og startverdier for de viktigste systemene. Hele listen med rundt 270 systemer, pris, mannskap, kampverdi og balanseregler står i fanen Data og lister. Der tallene er ulike, gjelder tallene der.

### Skala

| Verdi | Betydning | Typisk spenn per enhet |
| --- | --- | --- |
| Myk angrep | Skade mot infanteri og ubeskyttede mål | 0–30 |
| Hard angrep | Skade mot pansrede mål | 0–15 |
| Forsvar | Hvor godt enheten tåler angrep | 0–10 |
| Panser | Beskyttelse. Angrep med lavere gjennomtrenging gjør halv skade | 0–50 |
| Gjennomtrenging | Evne til å slå gjennom panser | 0–45 |
| Rekkevidde | Hvor langt systemet kan treffe (km) | 0,5–2 500 |
| Fart | km per dag på vei, før veifaktor. Veifaktor i balance.json: motorvei og hovedvei 2,0, primærvei 1,5 (balanceVersion 2, desember 2026). Mekaniserte enheter bruker da rundt 3 døgn fra Kyiv til Poltava | 30–70 |
| Pålitelighet | Andel som er operativ til enhver tid | 0,70–1,00 |
| Pris | Spillverdi i millioner USD, grove anslag | 0,2–10 |

Infanteri regnes som utstyr: hver 100 menn teller som én enhet «Infanteri» med egne verdier. Legg til feltet `piercing` i EquipmentType, og utvid ammunisjonstypene med 115 mm og 100 mm for eldre stridsvogner.

### Bakkesystemer

| System | Side | Kategori | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålitelighet | Pris | Ammunisjon |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Infanteri (per 100 menn) | Begge | Infanteri | 6 | 1 | 8 | 0 | 2 | 0,5 | 30 | 1,00 | 0,5 | Ingen |
| T-64BV | UA | Stridsvogn | 6 | 8 | 4 | 30 | 32 | 2 | 45 | 0,80 | 1,0 | 125 mm |
| T-72B3 | RU | Stridsvogn | 6 | 9 | 4 | 32 | 34 | 2 | 45 | 0,82 | 1,5 | 125 mm |
| T-80BVM | RU | Stridsvogn | 6 | 10 | 4 | 34 | 36 | 2 | 55 | 0,75 | 2,5 | 125 mm |
| T-90M | RU | Stridsvogn | 7 | 11 | 5 | 40 | 38 | 2,5 | 45 | 0,85 | 4,0 | 125 mm |
| T-62M | RU | Stridsvogn (reserve) | 5 | 6 | 3 | 22 | 24 | 1,5 | 40 | 0,70 | 0,5 | 115 mm |
| Leopard 2A4 | UA | Stridsvogn | 7 | 11 | 4 | 34 | 38 | 2,5 | 50 | 0,88 | 4,0 | 120 mm |
| Leopard 2A6 | UA | Stridsvogn | 7 | 12 | 5 | 42 | 42 | 3 | 50 | 0,88 | 7,0 | 120 mm |
| M1A1 Abrams | UA | Stridsvogn | 7 | 12 | 5 | 44 | 42 | 3 | 50 | 0,80 | 8,0 | 120 mm |
| Challenger 2 | UA | Stridsvogn | 7 | 11 | 6 | 46 | 38 | 3 | 40 | 0,85 | 6,0 | 120 mm |
| BMP-2 | Begge | Infanteristridsvogn | 8 | 3 | 3 | 8 | 12 | 2 | 50 | 0,80 | 0,6 | Ingen |
| BMP-3 | RU | Infanteristridsvogn | 10 | 5 | 3 | 9 | 18 | 3 | 50 | 0,80 | 1,5 | Ingen |
| M2 Bradley | UA | Infanteristridsvogn | 10 | 7 | 5 | 14 | 30 | 3,5 | 50 | 0,88 | 3,0 | Ingen |
| CV90 | UA | Infanteristridsvogn | 11 | 4 | 5 | 15 | 18 | 2,5 | 55 | 0,90 | 4,0 | Ingen |
| BTR-82A | RU | Pansret kjøretøy | 6 | 2 | 2 | 5 | 10 | 2 | 70 | 0,85 | 0,5 | Ingen |
| MT-LB | Begge | Pansret kjøretøy | 3 | 1 | 1 | 3 | 5 | 1 | 50 | 0,85 | 0,2 | Ingen |
| MRAP | UA | Pansret kjøretøy | 3 | 0 | 3 | 6 | 0 | 1 | 70 | 0,90 | 0,6 | Ingen |
| D-30 | Begge | Rørartilleri | 12 | 2 | 1 | 0 | 5 | 15 | 40 | 0,90 | 0,3 | 122 mm |
| 2S19 Msta-S | Begge | Rørartilleri | 18 | 3 | 2 | 4 | 8 | 25 | 45 | 0,85 | 2,0 | 152 mm |
| M777 | UA | Rørartilleri | 18 | 3 | 1 | 0 | 8 | 30 | 35 | 0,85 | 3,0 | 155 mm |
| PzH 2000 | UA | Rørartilleri | 22 | 4 | 2 | 5 | 9 | 40 | 50 | 0,75 | 10,0 | 155 mm |
| CAESAR | UA | Rørartilleri | 19 | 3 | 1 | 1 | 8 | 40 | 60 | 0,85 | 5,0 | 155 mm |
| 2S22 Bohdana | UA | Rørartilleri | 18 | 3 | 1 | 1 | 8 | 40 | 60 | 0,80 | 2,5 | 155 mm |
| BM-21 Grad | Begge | Rakettartilleri | 20 | 1 | 1 | 0 | 4 | 20 | 60 | 0,85 | 0,3 | 122 mm rakett |
| HIMARS | UA | Rakettartilleri | 25 | 8 | 1 | 2 | 15 | 80 | 70 | 0,95 | 5,0 | Missil |
| Tornado-S | RU | Rakettartilleri | 24 | 4 | 1 | 2 | 10 | 120 | 60 | 0,85 | 4,0 | Missil |
| TOS-1A | RU | Rakettartilleri (termobarisk) | 30 | 2 | 2 | 20 | 6 | 8 | 40 | 0,80 | 3,0 | Termobarisk rakett |
| Javelin (lag med 10 missiler) | UA | Panservern | 1 | 12 | 2 | 0 | 40 | 2,5 | 30 | 0,95 | 2,0 | Missil |
| NLAW (10 stk) | UA | Panservern | 1 | 7 | 1 | 0 | 35 | 0,8 | 30 | 0,95 | 0,4 | Missil |
| Stugna-P | UA | Panservern | 1 | 10 | 2 | 0 | 38 | 5 | 30 | 0,90 | 0,5 | Missil |
| Kornet | RU | Panservern | 1 | 11 | 2 | 0 | 40 | 5,5 | 30 | 0,90 | 0,6 | Missil |

TOS-1A gir i tillegg +50 % myk angrep mot nedgravde enheter.

### Luftvern

| System | Side | Rekkevidde (km) | Mot droner | Mot kryssermissiler | Mot ballistiske missiler | Merknad |
| --- | --- | --- | --- | --- | --- | --- |
| Patriot | UA | 100 | 95 % | 95 % | 85 % | Dyre missiler, få batterier |
| SAMP/T | UA | 100 | 90 % | 90 % | 70 % | Som Patriot, færre missiler |
| IRIS-T SLM | UA | 40 | 90 % | 90 % | 0 % | God mot kryssermissiler |
| NASAMS | UA | 30 | 90 % | 85 % | 0 % | Fleksibelt |
| S-300P | UA | 75 | 80 % | 80 % | 40 % | Begrenset lager av sovjetiske missiler |
| Buk-M1 | UA | 35 | 80 % | 75 % | 10 % | Som over |
| Gepard | UA | 5 | 70 % | 40 % | 0 % | Billig ammunisjon, god mot Shahed |
| Mobile grupper med maskingevær | UA | 2 | 40 % | 10 % | 0 % | Veldig billig |
| Avskjæringsdroner | UA | 10 | 60 % | 0 % | 0 % | Teknologi, se kapittel 19 |
| S-400 | RU | 250 | 90 % | 90 % | 70 % | Langt luftvern over Russland og Krim |
| Buk-M3 | RU | 70 | 85 % | 80 % | 20 % | Mellomlang rekkevidde |
| Tor-M2 | RU | 15 | 90 % | 70 % | 0 % | Mot droner |
| Pantsir-S1 | RU | 20 | 85 % | 70 % | 0 % | Mot droner |

Hvert batteri har et antall missiler på lager. Når de er brukt opp, er batteriet ubrukelig til nye kommer.

### Fly og helikoptre

| System | Side | Rolle i spillet |
| --- | --- | --- |
| MiG-29 | UA | Luftkamp, bærer HARM mot radarer og glidebomber (JDAM-ER) |
| Su-27 | UA | Luftkamp og avskjæring av kryssermissiler |
| Su-24 | UA | Bærer Storm Shadow og SCALP |
| Su-25 | Begge | Nærstøtte, sårbar for luftvern |
| F-16 | UA | Avskjæring av kryssermissiler, presisjonsvåpen |
| Mirage 2000 | UA | Som F-16, færre fly |
| Su-34 | RU | Glidebomber mot forsvarslinjer |
| Su-35 | RU | Luftkamp med langtrekkende missiler |
| MiG-31K | RU | Bærer Kinzhal |
| Tu-95MS og Tu-22M3 | RU | Kryssermissiler fra trygg avstand |
| A-50 | RU | Luftbåren radar som gir russisk luftvern og fly bedre oversikt |
| Mi-8, Mi-24, Ka-52, Mi-28 | Begge | Transport, nærstøtte og panserjakt nær fronten |

Fly er gruppert i skvadroner som tildeles et luftområde med en oppgave: luftherredømme, nærstøtte, angrep på luftvern, glidebomber eller avskjæring av kryssermissiler.

### Forbruksvåpen

Droner, missiler og granater brukes opp. Prisene er grove offentlige anslag og brukes som spillverdier.

| Våpen | Side | Rekkevidde (km) | Pris per stk (USD) | Brukes mot |
| --- | --- | --- | --- | --- |
| FPV-drone | Begge | 15 | 500 | Kjøretøy og infanteri ved fronten. Treffsjanse halveres av EK |
| Fiberoptisk FPV | Begge | 20 | 1 500 | Som FPV, men upåvirket av EK |
| Lancet | RU | 40 | 35 000 | Artilleri og kjøretøy |
| Orlan-10 | RU | 120 | 100 000 | Rekognosering for artilleri |
| Bayraktar TB2 | UA | 150 | 5 000 000 (gjenbrukbar) | Sterk i 2022, svært sårbar for luftvern senere |
| Shahed / Geran-2 | RU | 2 000 | 50 000 | Energi, industri, byer |
| Langtrekkende ukrainsk drone | UA | 1 000+ | 200 000 | Raffinerier, flybaser, depoter |
| Maritim drone | UA | 800 | 250 000 | Skip og havner |
| GMLRS-rakett | UA | 80 | 150 000 | Depoter, kommandoplasser, luftvern |
| ATACMS | UA | 300 | 1 500 000 | Flybaser, luftvern, depoter |
| Storm Shadow / SCALP | UA | 250 | 2 500 000 | Hovedkvarterer, broer, skip i havn |
| Iskander-M | RU | 500 | 3 000 000 | Alt innen rekkevidde, vanskelig å skyte ned |
| Kalibr | RU | 1 500 | 2 000 000 | Energi og infrastruktur |
| Kh-101 | RU | 2 500 | 10 000 000 | Energi og infrastruktur |
| Kinzhal | RU | 2 000 | 10 000 000 | Mål med sterkt luftvern |
| Glidebombe (FAB med glidesett) | RU | 60 | 30 000 | Forsvarslinjer, −0,5 nivå skyttergrav |
| Granat 152 mm | Begge | Etter skyts | 1 500 | Artilleri |
| Granat 155 mm | UA | Etter skyts | 4 000 | Artilleri |
| Patriot-missil | UA | 100 | 4 000 000 | Avskjæring |
| IRIS-T-missil | UA | 40 | 400 000 | Avskjæring |

Forholdet mellom billige angrepsvåpen og dyre avskjæringsmissiler er med vilje en av de viktigste avveiningene i spillet.

### Regler for utstyr

- **Skadet eller ødelagt:** 60 % av tapt utstyr er skadet og går til reparasjon (7–30 dager), 40 % er ødelagt.
- **Fangst:** når en provins faller etter flukt eller omringning, kan vinneren fange 10–30 % av det etterlatte utstyret.
- **Vedlikehold:** hvert system bruker reservedeler per dag. Vestlige systemer repareres i verksteder i nabolandene og tar 50 % lengre tid.
- **Blandede flåter:** hver ekstra type i samme kategori i en formasjon (utover to) gir −3 % effektivitet i forsyning og reparasjon.
- **Oppgraderinger:** et system kan oppgraderes til en nyere variant for 40 % av prisen på nytt, for eksempel T-72B til T-72B3.

## 8. Kampsystemet i detalj

Kampformelen i hovedfanen avgjør skaden hvert tick. Dette kapitlet beskriver alt rundt den: hvor mange som får kjempe, hvordan angrep planlegges, hva som skjer når noen bryter gjennom eller blir omringet, og hva spilleren ser underveis.

### Et slag fra start til slutt

1. **Prognose.** Når spilleren holder musen over en angrepsordre, vises en prognose: sannsynlig utfall, forventede tap (for eksempel 300–500 mann og 4–8 kjøretøy), antall dager og de viktigste modifikatorene.
2. **Kontakt.** Angriperens bataljoner fyller frontbredden. Resten venter i reserve og roterer inn når noen må hvile.
3. **Kamp.** Hvert tick regnes skade og kontrollprosent etter kampformelen.
4. **Avgjørelse.** Når en side går tom for organisasjon, trekker den seg eller flykter. Når angriperen når 100 % kontroll, bytter provinsen eier.
5. **Etterpå.** Et telegram med kamprapport viser tap på begge sider, fanger, erobret utstyr og nye provinser.

### Frontbredde

Frontbredden sier hvor mange kampbataljoner som kan kjempe samtidig i en provins. Det hindrer at én side stabler alt på ett sted.

| Terreng | Bataljonsplasser per side |
| --- | --- |
| Slette | 12 |
| Skog | 8 |
| Fjell | 6 |
| By (bydelsprovins) | 6 |
| Myr | 4 |

Angrep fra flere naboprovinser samtidig gir +50 % bredde for angriperen per ekstra retning, opptil +100 %. Det gjør det lønnsomt å angripe fra flere kanter, slik som i virkeligheten.

### Tre angrepstyper

|  | Mekanisert angrep | Infiltrasjon | Forberedt gjennombrudd |
| --- | --- | --- | --- |
| Kontroll per tick | ×1,5 | ×0,5 | ×1,0 |
| Tap av utstyr | Høyt | Lavt | Middels |
| Tap av menn | Middels | Høyt | Middels |
| Sårbar for droner og miner | Svært | Lite | Middels |
| Krav | Pansrede kjøretøy | Infanteri | Artilleri med ammunisjon, ingeniører, 7 dagers planlegging |
| Best når | Fienden er svak eller på flukt | Fienden er godt nedgravd og det er mye dekning | Du skal bryte en sterk linje |

### Samvirke

En angripende styrke med flere våpentyper samtidig er sterkere enn summen av delene.

- +5 % for hver av disse som er med i kampen: infanteri, stridsvogner, artilleri med ammunisjon, droner, EK. Maks +20 %.
- Uten infanteri i by: −30 %.
- Uten artilleri mot nedgravde forsvarere: −20 %.
- Uten luftvern i nærheten når motstanderen har luftoverlegenhet: −15 %.

### Reserver og motangrep

Enheter i reserve bak fronten kan settes til **Motangrep**. Da rykker de automatisk inn og angriper hvis en naboprovins faller, innen 24 timer. Det gir forsvareren en realistisk måte å tette gjennombrudd på uten å sitte og passe på.

### Gjennombrudd og utnyttelse

Når en provins tas og forsvareren flykter, får angriperens mekaniserte enheter +30 % fart og +10 % angrep i 72 timer. Det er slik en offensiv som Kharkiv i 2022 blir mulig: først et hardt gjennombrudd, så et raskt fremstøt før forsvareren får tettet hullet.

### Kulminasjon

Hver angripende formasjon har en verdi for **offensiv kraft** fra 0 til 100 %. Den synker med hver dag i kamp og med avstanden til nærmeste depot. Under 30 % får formasjonen −30 % angrep. Kraften kommer tilbake etter 7 dagers hvile nær et depot. Spilleren ser verdien på enhetsmerket og må vite når det er på tide å stoppe.

### Tilbaketrekning og flukt

|  | Planlagt tilbaketrekning (R) | Flukt (organisasjon 0) |
| --- | --- | --- |
| Utstyrstap | 5 % | 10–30 % |
| Fanget av fienden | Nei | Noe utstyr og noen soldater |
| Fart | Normal | Halv |
| Moral | −5 | −20 |

### Omringning

- En enhet er omringet når den ikke har forsyningsvei til en kilde. Provinsen får et rødt omringningsmerke.
- Omringede enheter mister 5 % forsyning og 2 moral per dag.
- Ordren **Bryt ut** samler alle omringede enheter mot det svakeste punktet i ringen.
- Under 5 organisasjon, 20 % forsyning og 20 moral kan enhetene overgi seg. Soldatene blir krigsfanger.
- Festningsprovinser som Azovstal har +100 % forsvar og eget lager, og kan holde ut i flere uker.

### Elvekryssing

- Angrep over elv: −50 %. Med pongtongbro: −25 %.
- Provinsen på den andre siden får status **brohode**. Forsyning over elven begrenses av broer og pongtonger, og pongtongbroer er yndede mål for artilleri og droner.

### Landgang og luftlandsetting

- **Landgang** krever minst 60 % sjøkontroll, marineinfanteri og landgangsskip. Første døgn: −60 % angrep.
- **Luftlandsetting** krever helikoptre innen rekkevidde og minst 50 % luftkontroll over målet. Uten det blir tapene svært store, slik som på Hostomel.

### Byslag

- Byer er delt i bydeler (kapittel 5). Kontroll vinnes fem ganger saktere, og forsvareren får +40 %.
- Sivile i byen gir sivile tap når det kjempes, som påvirker opinion og diplomati (kapittel 21).
- Beleiringer kan få humanitære korridorer gjennom forhandling.

### Kommandoplasser

Presise angrep på en kommandoplass gir −20 % koordinering for formasjonene under den i 48 timer, og 1 % sjanse for at kommandøren faller.

### Krigsfanger og sårede

- Fanger samles i en fangebeholdning per side. Fangeutvekslinger kommer som hendelser og gir menn og moral tilbake.
- 40 % av de sårede kommer tilbake til tjeneste innen 30 dager hvis medisinsk evakuering fungerer. I dronesonen er evakueringen 30 % dårligere. Sanitetsbataljoner gir +20 %.

### Kamppanelet

Klikk på et kampikon på kartet for å åpne kamppanelet. Det viser enhetene på begge sider, styrkeforholdet, kontrollprosent, alle modifikatorer med verdier, tap så langt og forventet tid til avgjørelse.

## 9. Logistikk

Logistikk er det som gjør at en sterk hær stopper opp. Spilleren skal kjenne at en offensiv uten forsyning dør, og at et kuttet jernbanespor kan vinne et slag. Hele modellen med tonn, depoter, tog og dronesonen står i kapittel 42.

### Forsyningskjeden

```text
Kilde  →  jernbane  →  forsyningsknutepunkt  →  lastebiler  →  formasjoner ved fronten
```

- **Kilder:** hovedlagre og industri. Ukraina får også tilførsel fra vest, Russland fra militærdistriktene.
- **Jernbane:** bærer det meste. Kapasiteten står i kapittel 5.
- **Forsyningsknutepunkt:** bygges av spilleren ved en jernbanestasjon (14 dager, koster byggematerialer). Herfra kjører lastebilene.
- **Lastebiler:** frakter forsyning fra knutepunktet til formasjonene. Behovet for lastebiler øker med avstanden.

```text
lastebiler som trengs = forsyningsbehov / (last × turer per dag), se kapittel 42
```

### Hvor nær fronten skal knutepunktet ligge?

| Avstand til fronten | Fordel | Ulempe |
| --- | --- | --- |
| Under 30 km | Få lastebiler trengs, rask forsyning | Innen rekkevidde av droner og artilleri. Stor sjanse for angrep |
| 30–80 km | Balansert | Innen rekkevidde av HIMARS og lignende |
| Over 80 km | Trygt for det meste | Trenger mange lastebiler, tregere forsyning |

Dette er en av de viktigste avveiningene i spillet. I 2022 lå russiske lagre nær fronten og ble truffet. Spilleren som gjør det samme, får samme problem.

### Lastebiler og drivstoff

- Hver side har en lastebilbeholdning. Lastebiler går tapt i dronesonen og ved angrep på veier.
- Nye lastebiler kommer fra produksjon og import. Mangler det lastebiler, får formasjonene langt fra jernbanen mindre forsyning.
- Drivstoff er en egen ressurs. Russland lager eget, men raffineriene kan angripes. Ukraina importerer det meste.

### Ammunisjon

- Hver kaliber har eget lager og egen flyt (152, 155, 122, 125, 120, 115 mm, raketter og missiler).
- For hver front velger spilleren **ammunisjonsforbruk**:

| Innstilling | Forbruk | Virkning for artilleri |
| --- | --- | --- |
| Spar | 50 % | −25 % |
| Normal | 100 % | Ingen endring |
| Massiv | 200 % | +20 %, og +10 % kontroll per tick for angriperen |

Når lageret for en kaliber er under 14 dagers forbruk, kommer et HASTER-telegram. Under 3 dager kommer et LYN.

### Reparasjon

- Skadet utstyr går i en reparasjonskø hos verkstedene. Reparasjonstiden er 7–30 dager, avhengig av type.
- Logistikkbataljoner kan reparere lette skader i felt på halve tiden.
- Vestlig utstyr som må til verksteder i nabolandene, bruker 50 % lenger tid.

### Forsyningskjeden for vestlig støtte

```text
Produsentland  →  knutepunkt i øst-Polen  →  grenseovergang  →  omlasting (2 dager)  →  jernbane i Ukraina
```

Hver grenseovergang har kapasitet. Russiske angrep på jernbaneknutepunkter i vest-Ukraina kan redusere den. Et LYN-telegram kommer hvis støtten blokkeres i mer enn 7 dager.

### Russisk logistikk

- Jernbane fra Russland er ryggraden. Den er sterk, men knutepunktene er sårbare.
- Krim forsynes via Kertsj-broen (vei og jernbane), landkorridoren gjennom Zaporizjzja og Kherson oblast, og ferjer over Kertsjstredet.
- Kuttes både broen og landkorridoren, får Krim bare 30 % av normal forsyning via ferjer.
- Belarus kan brukes som oppmarsjområde hvis Belarus tillater det.

### Årstid og vei

I gjørmesesongen faller lastebilkapasiteten utenfor asfalt med 50 %. Hovedveier og jernbane påvirkes ikke. Det gjør at offensiver om våren og høsten må følge veiene.

### Det spilleren ser

- Kartmodusen **Forsyning** farger provinser grønt, gult eller rødt etter forsyningsnivå og viser piler for flyten.
- Knutepunkter vises som ikoner med kapasitet og hvor mye som brukes.
- Forsyningspanelet per front viser dager med ammunisjon per kaliber, lastebiler, drivstoff og flaskehalser.

## 10. Etterretning og villedning

Spilleren ser aldri hele sannheten. Fiendens enheter vises med usikkerhet, og den som investerer i etterretning og villedning, får et reelt overtak.

### Hva spilleren ser av fienden

| Nivå | Vises på kartet | Kan angripes med langtrekkende våpen |
| --- | --- | --- |
| Ukjent | Ingenting | Nei |
| Oppdaget | Et grått merke med anslag, for eksempel «2–4 bataljoner» | Bare med lav treffsjanse |
| Identifisert | Riktig merke, type, omtrentlig styrke og utstyr | Ja |

Etterretningen forfaller: et identifisert mål blir «oppdaget» igjen etter 48 timer uten ny observasjon, og forsvinner etter 7 dager.

### Kilder

| Kilde | Rekkevidde | Styrke | Svakhet |
| --- | --- | --- | --- |
| Rekognoseringsdroner | 15–120 km | Kontinuerlig, presis | EK og luftvern, dårlig vær |
| Satellitter | Hele kartet | Ser store oppmarsjer og depoter | Passerer bare noen ganger per døgn, skyer stopper bilder |
| Signaletterretning | 50–300 km | Finner kommandoplasser og radioer | Radiotaushet |
| Agenter og partisaner | Okkuperte områder og bak fronten | Finner depoter og jernbanetrafikk | Kan bli tatt |
| Åpne kilder | Hele kartet | Billig, finner sosiale medier-lekkasjer | Upresist, forsinket |
| Vestlig etterretning (bare Ukraina) | Hele kartet | Nivå 0–3, ser langt bak fronten | Kan stanses av politikk i USA |

### Vestlig etterretningsdeling

Ukraina får en etterretningsbonus fra Vesten på nivå 0–3. Nivået følger holdningen til USA og Storbritannia. Hendelser kan stanse delingen i en periode, og da mister Ukraina mye av oversikten over russiske bevegelser bak fronten.

### Store offensiver kan lekke

Når en side samler mer enn 15 kampbataljoner i et område i over 7 dager, øker sjansen for at motstanderen får et etterretningstelegram om oppmarsjen. Jo større samling og jo lengre tid, jo større sjanse. Det gjør det dyrt å forberede en stor offensiv åpenlyst, slik som i 2023.

### Villedning

| Tiltak | Kostnad | Virkning |
| --- | --- | --- |
| Lokkeduer (oppblåsbare og falske systemer) | Penger og ingeniørtid | 10–30 % av presisjonsangrep mot området treffer lokkeduer |
| Falsk oppmarsj | Drivstoff og 2–4 bataljoner i 14 dager | Motstanderen får et telegram om en offensiv som ikke kommer, og AI-en flytter reserver dit |
| Radiotaushet | −10 % koordinering | Signaletterretning kan ikke finne kommandoplasser |
| Maskering og spredning | Tregere bevegelse | Vanskeligere å oppdage, mindre straff for konsentrasjon |
| Falske radiomeldinger | EK-enheter | Gir motstanderen feil anslag på styrken |

### Kontraetterretning

Hver side har en verdi for kontraetterretning. Lav verdi gir sjanse for spioner som lekker planer, og for sabotasje bak linjene. Hendelser kan avsløre en spion høyt oppe, som gir et valg mellom å arrestere ham eller bruke ham til å sende falsk informasjon.

### Usikker skadevurdering

Etter et langtrekkende angrep får spilleren en rapport med usikkerhet: «Trolig ødelagt», «Skadet» eller «Ukjent». Den sanne effekten vises først når målet observeres på nytt. Spilleren kan derfor bruke dyre missiler på et mål som allerede er ødelagt, eller tro at en lokkedue er truffet.

### Etterretningsskjermen (F7)

Viser alle kjente fiendtlige enheter med siste observasjon og pålitelighet, estimerte tap hos motstanderen (alltid som et spenn), dronedekning og satellittpasseringer de neste 24 timene.

## 11. Cyberkrig

Cyberkrig er et sidesystem med få men tydelige valg. Det gir korte, kraftige effekter som må times sammen med offensiver eller angrepsbølger.

### Ressurser

- **Cyberkapasitet** (0–100): hvor mange operasjoner siden kan kjøre. Vokser med teknologi og fokus.
- **Cyberforsvar** (0–100): reduserer sjansen for at motstanderens angrep lykkes. Ukraina får +20 fra vestlig støtte hvis holdningen i USA og EU er høy.

### Operasjoner

| Operasjon | Kapasitet | Varighet | Virkning | Nedkjøling |
| --- | --- | --- | --- | --- |
| Angrep på satellittsamband | 30 | 48 t | −15 % koordinering for motstanderen i hele landet | 60 dager |
| Angrep på strømnett | 25 | 24–72 t | Strømbrudd i én oblast, −20 % industri der | 30 dager |
| Angrep på mobilnett | 20 | 48 t | −10 % moral og krigsstøtte i én region | 30 dager |
| Angrep på banker | 20 | 72 t | −5 % inntekter i en uke | 45 dager |
| Angrep på jernbanens styringssystem | 30 | 48 t | −30 % jernbanekapasitet i én oblast | 45 dager |
| Informasjonsinnhenting | 15 | 7 dager | Avslører én av motstanderens planer eller en fokusretning | 30 dager |

Sjansen for at en operasjon lykkes:

```text
sjanse = 50 % + (egen kapasitet − motstanderens cyberforsvar) / 2, mellom 10 % og 90 %
```

### Frivillige hackergrupper

Ukraina kan aktivere en frivillig hackerarmé via fokus. Den gir gratis småangrep mot russiske nettsider og banker, som gir små straffer og litt moral hjemme, men også litt eskalering. Russland har tilsvarende grupper som kan rettes mot vestlige land, med risiko for at det samler opinionen der mot Russland.

### Hendelser

Krigen kan starte med et stort cyberangrep på satellittsamband (inspirert av angrepet 24. februar 2022). Senere kan store angrep på en mobiloperatør eller på strømnettet komme som hendelser med valg om motangrep eller å be Vesten om hjelp.

## 12. Informasjonskrig og opinion

Krigen føres også om hva folk tror og føler. Opinionen hjemme og i andre land er ressurser som kan vinnes og tapes, og som styrer hvor mye støtte og hvor mange soldater en side får.

### Opinion per land

Hvert land med betydning har sin egen opinion (0–100) mot hver side. Den påvirker regjeringen i landet, og dermed holdningen i diplomatiet (kapittel 17).

| Hendelse | Typisk effekt på vestlig opinion om Ukraina |
| --- | --- |
| Stor ukrainsk seier | +3 til +8 |
| By tatt av Russland | −2 |
| Stillstand i over 3 måneder | −1 per måned |
| Store sivile tap fra russiske angrep | +2 til +6 (særlig i Europa) |
| Korrupsjonsskandale i Ukraina | −3 til −6 |
| Ukrainske angrep dypt i Russland | ±1, avhenger av land |
| Høye energipriser om vinteren | −2 i land som er avhengige av energiimport |

### Nyhetsstrømmen

Store hendelser lager overskrifter som vises i en nyhetslinje nederst på skjermen. Overskriftene viser hvordan verden ser på krigen akkurat nå, og hvilke land som reagerer. Det er både stemning og en måte å se effekten av egne valg på.

### Dronevideoer og folkefinansiering

- Ukraina har ressursen **Folkeinnsamling**. Hver måned får Ukraina penger fra frivillige innsamlinger, som kan brukes til droner og utstyr utenom statsbudsjettet.
- Beløpet stiger med moral, vellykkede angrep og synlige seire, og synker ved stillstand og skandaler.
- Spilleren kan velge å publisere dronevideoer av vellykkede angrep: +moral og +innsamling, men motstanderen lærer litt mer om egne metoder (raskere tilpasning, kapittel 19).

### Russiske krigsbloggere

Russland har en verdi for **misnøye blant krigsbloggere**. Den stiger når russiske tap er store eller skjules, og når ledelsen gjør feil. Høy misnøye gir misnøye i eliten og i militærledelsen (kapittel 16), men kan også gi mer frivillig rekruttering hvis den kanaliseres riktig via fokus.

### Propaganda og sensur

| Valg | Side | Virkning | Pris |
| --- | --- | --- | --- |
| Statlig mediekontroll | Russland | +10 krigsstøtte, tregere fall i krigsstøtte | −10 opinion i Vesten, hindrer at problemer oppdages tidlig |
| Felles nyhetssending | Ukraina | +5 nasjonal enhet | −3 opinion i Vesten over tid |
| Kampanje i det globale sør | Begge | +holdning hos land i det globale sør | Politisk kapital |
| Avsløre motstanderens tap | Begge | −krigsstøtte hos motstanderen | Krever etterretning |

### Kampen om fortellingen

Det globale sør er en samlet aktør med verdien **legitimitet** for hver side. Høy legitimitet gir støtte i FN-avstemninger, lettere handel og færre land som hjelper motstanderen med å omgå sanksjoner. Legitimiteten påvirkes av kornkorridoren, matpriser, sivile tap og diplomatiske kampanjer.

## 13. Økonomi

Økonomien bestemmer hvor lenge en side kan føre krig. Hele modellen med formler står i kapittel 40. Den er laget enkel nok til å forstå på ett skjermbilde, men med nok dybde til at sanksjoner, energi og lån føles.

### Statsbudsjettet

Alle beløp vises i milliarder USD per måned. Russland ser også beløpene i rubler.

| Inntekter | Utgifter |
| --- | --- |
| Skatter (følger aktiviteten i økonomien) | Forsvar: produksjon, lønn, bonuser |
| Eksport: olje og gass (Russland), korn og stål (Ukraina) | Sosiale utgifter |
| Utenlandsk budsjettstøtte (Ukraina) | Infrastruktur og gjenoppbygging |
| Nye lån | Renter og avdrag |
| Folkeinnsamling (Ukraina) | Etterretning, cyber og diplomati |

Spilleren fordeler utgiftene med glidebrytere. Kutt i sosiale utgifter gir mer til forsvar, men senker stabiliteten.

### Startverdier (omtrentlige, 2021)

|  | Ukraina | Russland |
| --- | --- | --- |
| BNP per år | ca. 200 mrd. USD | ca. 1 800 mrd. USD |
| Forsvarsandel av BNP | ca. 3 % | ca. 4 % |
| Viktigste eksport | Korn, stål, jernmalm | Olje, gass, metaller |
| Gjeld | Middels | Lav |

### Underskudd og inflasjon

- Underskudd kan dekkes med **lån** (gir renter senere) eller **pengetrykking** (gir inflasjon).
- Inflasjon over 10 % gir −1 stabilitet per måned og spiser opp verdien av budsjettet.
- Russland har en sentralbank som må velge styringsrente som en hendelse med jevne mellomrom: høy rente demper inflasjonen men bremser industrien, lav rente gir vekst men mer inflasjon.

### Arbeidskraft

Arbeidskraften er befolkningen i arbeidsfør alder minus mobiliserte, flyktninger og drepte. Mangel på arbeidskraft gir lavere effektivitet i fabrikkene. Dette er den skjulte prisen for store mobiliseringer.

### Eksport og handel

- **Russisk olje:** inntekt = volum × verdenspris × (1 − rabatt). Rabatten øker med sanksjoner og pristak, og synker når Russland bygger ut skyggeflåten og finner nye kjøpere.
- **Russisk gass:** å kutte gass til Europa reduserer inntektene, men øker energiprisene i Europa og kan svekke opinionen der om vinteren.
- **Ukrainsk korn:** eksporteres via Svartehavet hvis sjøkontrollen tillater det, eller via Donau og jernbane med lavere kapasitet. Kornet påvirker også legitimiteten i det globale sør.

### Global olje- og gasspris

Oljeprisen starter rundt 80 USD per fat og varierer med tilfeldige svingninger og hendelser, som kutt fra oljeprodusentene, global nedgang eller angrep på raffinerier. Gassprisen i Europa følger russiske kutt og vinteren.

### Sanksjonspakker

Vestlige land vedtar sanksjoner i pakker. Hver pakke krever at nok aktører er enige (kapittel 17).

| Pakke | Virkning på Russland |
| --- | --- |
| Utestengelse fra SWIFT for store banker | −5 % handel, dyrere import |
| Frysing av sentralbankens reserver | Mindre buffer mot underskudd, svakere rubel |
| Eksportforbud for teknologi og mikrobrikker | Mangel på elektronikk, tregere produksjon av presisjonsvåpen |
| Importforbud for olje til EU | Større oljerabatt |
| Pristak på olje | Større oljerabatt, særlig til sjøs |
| Sanksjoner mot skyggeflåten | Mindre oljevolum |
| Sanksjoner mot banker i tredjeland | Vanskeligere å omgå sanksjoner |
| Reiseforbud og frysing av eiendeler for eliten | Misnøye i eliten, men også mer lojalitet hos noen |
| Forbud mot luksusvarer | Litt lavere støtte i byene |
| Bruk av avkastningen fra frosne midler til Ukraina | Penger til Ukraina, eskalering i forholdet til Russland |

### Strømnettet i Ukraina

- Produksjonskapasitet og forbruk regnes i GW per kraftregion. Forbruket er høyest om vinteren. Hele modellen står i kapittel 44.
- Angrep på kraftverk og transformatorer senker kapasiteten. Reparasjon tar uker, og reservedeler kommer fra Vesten.
- Underskudd gir planlagte strømbrudd: −industri, −moral, men også +opinion i Vesten.
- Import av strøm fra EU dekker en del av underskuddet. Fokus kan bygge desentral produksjon (sol, små gasskraftverk) som er vanskeligere å angripe.

### Lån og støtte til Ukraina

Ukraina får budsjettstøtte fra IMF, EU og USA. Støtten følger holdningen hos giverne og kommer i store utbetalinger med krav om reformer. Lån sikret i avkastningen av frosne russiske midler kan låses opp som hendelse.

### Korrupsjon

Korrupsjon (0–100) gjør at en andel av forsvarsbudsjettet forsvinner. Antikorrupsjonsreformer reduserer det, men koster politisk kapital og kan gi skandaler når saker kommer frem.

### Ny forsvarsindustri

Nye fabrikker bygges på 6–18 måneder og koster mye. Fabrikker i Ukraina er mål for russiske angrep, så Ukraina må velge mellom nærhet og sikkerhet. Bedrifter vises som modifikatorer: ukrainske dronebedrifter senker prisen på droner, vestlige forsvarskonsern gir fellesproduksjon, og det russiske statskonsernet Rostec gir stor kapasitet men lav effektivitet.

### Økonomiskjermen

Viser budsjettet med glidebrytere, inflasjon, rente, arbeidskraft, eksport, sanksjonsstatus og strømbalanse, med grafer over tid.

## 14. Mannskap og samfunn

Soldater kommer fra et samfunn som merker hver mobilisering. Mannskapssystemet gjør at begge sider må velge mellom flere soldater nå og et sterkere samfunn senere.

### Mannskapsreserven

Befolkningen er delt per oblast i aldersgrupper og kjønn. Lovene bestemmer hvem som kan rekrutteres.

| Aldersgruppe | Ukraina ved start | Russland ved start |
| --- | --- | --- |
| 18–24 | Frivillige. Mobilisering bare med lov | Vernepliktige, kan ikke sendes til krigen uten erklært krig |
| 25–26 | Frivillige. Mobilisering hvis alderen senkes (som i 2024) | Kontrakt og mobilisering |
| 27–45 | Mobiliserbare | Kontrakt og mobilisering |
| 46–60 | Mobiliserbare med lavere prioritet | Mobilisering ved total mobilisering |

### Kilder til soldater (spillverdier per måned)

| Kilde | Side | Mengde | Pris |
| --- | --- | --- | --- |
| Frivillige | Begge | Høyt de første månedene for Ukraina, følger krigsstøtten | Ingen |
| Mobiliseringsbølge | Ukraina | 30 000–80 000 per bølge | −stabilitet, mer unndragelse, mindre arbeidskraft |
| Kontraktsrekruttering | Russland | 15 000–35 000, følger bonusnivået | Penger: bonusene øker over tid |
| Delvis mobilisering | Russland | Engangsbølge på rundt 300 000 over 2 måneder | −krigsstøtte, −stabilitet, utvandring av unge menn |
| Fanger | Russland | 5 000–15 000 | Lav kvalitet, misnøye hvis tapene blir kjent |
| Utenlandske rekrutter | Russland | 1 000–5 000 | Diplomatiske kostnader i opprinnelseslandene |
| Okkuperte områder | Russland | Etter befolkning | Økt motstand og partisaner |
| Nordkoreanske styrker | Russland | Engangskontingent via avtale | Eskalering, krever pakt med Nord-Korea |
| Den internasjonale legionen | Ukraina | 500–2 000 | Ingen, følger vestlig opinion |

### Trening

- Hver side har en treningskapasitet per måned. Overstiger rekrutteringen kapasiteten, venter rekruttene.
- Ukraina kan sende soldater til trening i vestlige land via avtaler. Det gir bedre trening, men tar lenger tid.
- Veteraner fra fronten kan bli instruktører: −erfarne soldater ved fronten, +treningskvalitet.

### Rotasjon og krav om dimittering

Ukraina har verdien **krav om dimittering** som stiger med antall måneder soldater står ved fronten uten rotasjon. Høy verdi gir protester fra familier, lavere krigsstøtte og hendelser der regjeringen må velge mellom dimittering (færre soldater) og å holde dem (lavere moral). Russland har tilsvarende misnøye blant familier til mobiliserte.

### Unndragelse og utvandring

Hver mobiliseringsbølge gir en andel unndragelse (2–10 %) og utvandring av menn i mobiliserbar alder. Andelen stiger med lav krigsstøtte og strenge regler. Utvandrere er borte fra både hæren og arbeidsstyrken.

### Flyktninger og internt fordrevne

- Krig i en provins sender befolkningen på flukt, innenlands eller til utlandet (formlene står i kapittel 43).
- Flyktninger i Europa gir +opinion først, men kan gi tretthet over tid i landene som tar imot flest.
- Når fronten er stabil og strømnettet fungerer, kommer noen tilbake og gir arbeidskraft igjen.

### Veteraner og sårede

Veteraner og varig skadde gir en samfunnskostnad i budsjettet (rehabilitering og pensjoner) og en stemme i politikken. Godt støttede veteraner gir +krigsstøtte, dårlig støttede gir misnøye.

### Regional tapsfølsomhet

I Russland påvirker tap fra fattige regioner krigsstøtten mindre enn tap fra Moskva og St. Petersburg. Det gir en realistisk avveining: rekruttering fra regionene er politisk billigere, men gir misnøye i regionene over tid. Mobilisering i storbyene kan gi protester.

### Sivilforsvar

Flyalarmer koster produktivitet i byene som varsles. Tilfluktsrom og sivilforsvar reduserer sivile tap. Hyppige angrep på byer gir både tretthet og trass: krigsstøtten kan både synke og stige, avhengig av moral.

## 15. Ledere, regjering og generaler

Personene gir spillet ansikter og valg. Som i HoI4 er lederne og rådgiverne ekte personer med egenskaper som er rene spillmekanikker, basert på rollene de har hatt.

### Statslederne

| Leder | Egenskap | Virkning |
| --- | --- | --- |
| Zelenskyj | Krigstidsleder | +10 krigsstøtte, +5 Vestlig vilje |
| Zelenskyj | Kommunikator | Diplomatiske handlinger mot vestlige land koster 20 % mindre |
| Zelenskyj | Høye forventninger | Krigsstøtten faller dobbelt så mye når en annonsert offensiv mislykkes |
| Putin | Maktvertikal | +10 stabilitet, kupp er vanskeligere |
| Putin | Tålmodig | Russisk krigsstøtte tåler 20 % mer tap |
| Putin | Lukket informasjonsmiljø | Problemer i hæren og økonomien vises først etter en forsinkelse |

### Regjering og rådgivere

Hver side har seks plasser for rådgivere. Utnevnelser koster politisk kapital, og å bytte en populær person koster krigsstøtte.

| Plass | Eksempler Ukraina | Eksempler Russland | Typiske bonuser |
| --- | --- | --- | --- |
| Forsvarsminister | Reznikov, Umerov, Sjmyhal, Fedorov, Khmara | Sjojgu, Belousov | Innkjøp, produksjon, korrupsjon |
| Utenriksminister | Kuleba, Sybiha | Lavrov | Diplomati, sanksjoner |
| Presidentkontoret | Jermak, Budanov | Vajno, Kirijenko | Beslutninger, forhandlinger |
| Etterretningssjef | Budanov, Ivasjtsjenko, Maljuk | Kostjukov, Bortnikov | Spesialoperasjoner, etterretning |
| Sentralbanksjef | Sjevtsjenko, Pysjnyj | Nabiullina | Inflasjon, rente |
| Statsminister | Sjmyhal, Svyrydenko, Koretskyj | Misjustin | Industri, budsjett |

Hver rådgiver har én hovedbonus og noen ganger en ulempe. Eksempler: en forsvarsminister med bakgrunn som økonom gir +10 % produksjonseffektivitet og −10 korrupsjon, mens en sentralbanksjef som er teknokrat holder inflasjonen nede men gir mindre rom for pengetrykking. Alle rådgivere og bonuser ligger i `advisors.json`. Øverstkommanderende og generalstabssjef er ikke rådgivere, men en del av overkommandoen. Hele listen med personer står i kapittel 34.

### Generaler

Rundt 100 generaler per side, med ferdighet 1–5, erfaring, lojalitet og 1–3 egenskaper. De navngitte står i kapittel 34, og resten lages av en generator.

| Egenskap | Virkning |
| --- | --- |
| Forsvarsekspert | +10 % forsvar |
| Offensiv doktrine | +10 % angrep, +10 % tap |
| Logistiker | +15 % forsyningseffektivitet |
| Byspesialist | +20 % i byslag |
| Panserkommandør | +10 % for stridsvogner og mekaniserte |
| Artillerist | +15 % artilleri, −10 % ammunisjonsforbruk |
| Dronepioner | +20 % droneeffekt |
| Improvisatør | Mindre straff for blandet utstyr og lav forsyning |
| Planlegger | Planleggingsbonus bygges 50 % raskere |
| Inspirerende | +10 moral, raskere gjenvinning av organisasjon |
| Hensynsløs | +15 % angrep, +25 % tap, −krigsstøtte ved store tap |
| Forsiktig | −20 % tap, −10 % angrep |
| Forsvarsbygger | +30 % gravefart for formasjonene under seg |
| Elvekrysser | Halv straff for elvekryssing |
| Luftlandsetter | +30 % for luftlandsetting og luftangrep |

Generaler får erfaring og nye egenskaper gjennom kamp. De kan falle ved angrep på kommandoplasser.

### Kommandostruktur

| Nivå | Leder | Grense | Over grensen |
| --- | --- | --- | --- |
| Korps | General | 8 formasjoner | −2 % koordinering per ekstra formasjon |
| Operativ gruppe | General | 4 korps | −2 % koordinering per ekstra korps |
| Front eller militærdistrikt | Generalstaben | Ingen | – |

Spilleren drar formasjoner til en general i et kommandotre på en egen fane i enhetspanelet.

### Lojalitet, popularitet og spenning

- I Russland har generaler **lojalitet**. Lav lojalitet øker kupprisikoen og kan gi utrenskninger som hendelser.
- I Ukraina har generaler **popularitet**. En svært populær general gir +moral, men øker **sivil-militær spenning**. Høy spenning gir hendelser der presidenten må velge mellom å beholde eller bytte generalen.
- Historiske utskiftninger kommer som hendelser i historisk modus. I fri modus utløses de av spenning, lojalitet og resultater ved fronten.

## 16. Innenrikspolitikk

Ingen leder styrer alene. Ukraina er et parlamentarisk demokrati i krig, Russland et sentralisert system med mektige grupper. Begge deler gir egne valg og egne kriser. Politikk vises på en egen fane i fokustreskjermen (F5).

### Ukraina

**Parlamentet (Verkhovna Rada).** Regjeringen har en støtte i parlamentet fra 0 til 100 %. Viktige tiltak er lovforslag som må vedtas:

| Lovforslag | Krever støtte | Tid | Virkning |
| --- | --- | --- | --- |
| Ny mobiliseringslov | 50 % | 60–120 dager | Mer effektiv mobilisering, −stabilitet |
| Senke mobiliseringsalderen | 55 % | 30–90 dager | Større mannskapsreserve, −krigsstøtte hos unge |
| Forlenge krigsloven | 40 % | Hver 90. dag | Beholder mobilisering og mediekontroll |
| Antikorrupsjonsreform | 50 % | 60 dager | −korrupsjon, +EU-fremdrift, risiko for skandaler |
| EU-reformpakke | 50 % | 90 dager | +EU-fremdrift, +støtte |
| Krigsbudsjett | 45 % | 30 dager | Låser forsvarsandelen opp |

Støtten stiger med seire og nasjonal enhet, og synker med skandaler, tap og mobilisering.

**Krigslov og valg.** Krigsloven gjør at valg utsettes. Når et presidentvalg ellers skulle vært holdt, kommer en hendelse: holde valg i krigstid (risiko, men +legitimitet hos noen aktører) eller utsette (stabilt, men gir motstanderen et propagandapoeng).

**EU-fremdrift (0–100).** Reformer gir fremdrift. Ved 30 får Ukraina kandidatstatus, ved 60 starter forhandlinger. Fremdriften gir +støtte fra EU og +moral.

**Elitesamhold.** Oligarker, ordførere og regionale ledere har et samlet samhold. Lavt samhold gir skandaler og konflikter mellom Kyiv og regionene.

### Russland

**Maktgruppene.** Hver gruppe har tilfredshet og makt fra 0 til 100.

| Gruppe | Vil ha | Gir når den er fornøyd |
| --- | --- | --- |
| Sikkerhetseliten | Kontroll, ressurser til sikkerhetstjenestene | Stabilitet, kontraetterretning |
| Militærledelsen | Seire, ressurser, autonomi | Bedre planlegging, færre feil |
| Oligarker og storselskaper | Lettelser i sanksjoner, eiendom | Penger, smugling rundt sanksjoner |
| Teknokrater | Stabil økonomi, lav inflasjon | Effektiv økonomi |
| Regionale ledere | Penger til regionene | Rekruttering, ro i regionene |
| Private hærer (Wagner) | Ammunisjon, berømmelse, autonomi | Sterke stormenheter |
| Kadyrov og Tsjetsjenia | Penger og autonomi | Tsjetsjenske enheter, lojalitet |

Spilleren kan **favorisere** en gruppe (koster ressurser, −tilfredshet hos rivaler) eller **rense** den (−makt, +frykt, −tilfredshet hos alle).

**Kupp og opprør.** Risikoen for opprør regnes ut fra tilfredsheten i de væpnede gruppene, tap, stabilitet og misnøye blant krigsbloggere. Wagner-opprøret er en hendelseskjede som kan løpe som i virkeligheten, bli slått ned tidlig, eller lykkes.

**Protester og undertrykking.** Under 40 % krigsstøtte og ved mobilisering i storbyene kan det komme protester. Undertrykking stopper dem, men gir −opinion i utlandet og mer utvandring.

**Presidentvalget i 2024** er en hendelse som gir stabilitet hvis det går rolig, og uro hvis krigen går dårlig.

**Arvefølgekrise.** Under 10 stabilitet og med lav tilfredshet i eliten kan en arvefølgekrise utløses. Den åpner sluttspillet Kollaps i Russland.

### Belarus

Belarus har stabilitet, beredskap i hæren og avhengighet av Russland. Russland kan presse Belarus til å åpne territoriet eller gå inn i krigen via fokus. Krig koster Belarus stabilitet raskt, og opposisjonen kan bli aktiv.

### Moldova og Georgia

Moldova har en EU-vennlig regjering og russiske styrker i Transnistria. Russisk påvirkning kan destabilisere landet hvis Russland nærmer seg Odesa. Georgia er en mulig distraksjon for Russland gjennom hendelser.

## 17. Diplomati og forhandlinger

Diplomatiet avgjør hvor mye støtte Ukraina får og hvor isolert Russland blir. Det er også her krigen kan ende: ved forhandlingsbordet. Hele maskineriet med formler står i kapittel 45.

### Aktørmodellen

Hver aktør har disse verdiene:

| Verdi | Spenn | Betydning |
| --- | --- | --- |
| Holdning | −100 til +100 per side | Hvor mye aktøren støtter hver side |
| Interesser | Liste | Hva aktøren vil: sikkerhet, energi, handel, regional innflytelse |
| Innenrikspress | 0–100 | Opinionen i landet (kapittel 12) |
| Trussel | 0–100 | Hvor truet aktøren føler seg av Russland |
| Avhengighet | 0–100 | Avhengighet av russisk energi eller handel |
| Regjering | Navn og valgsyklus | Valg kan endre holdningen |
| Profil | Forsiktig eller dristig | Hvor raskt aktøren handler |

### Aktørene

- **Store aktører:** USA, EU som blokk, Tyskland, Frankrike, Storbritannia, Polen, Kina, Tyrkia, India.
- **Øvrige EU- og NATO-land enkeltvis**, med egne holdninger. Alle profiler står i kapittel 35. Ungarn og Slovakia kan blokkere EU-vedtak.
- **Andre:** Japan, Sør-Korea, Australia, Canada, Israel, Saudi-Arabia, Emiratene, Iran, Nord-Korea, Belarus, Kasakhstan, Brasil, Sør-Afrika, Serbia, Armenia, Aserbajdsjan, Georgia, Moldova.

### Organisasjoner

| Organisasjon | Rolle i spillet |
| --- | --- |
| FN | Avstemninger i generalforsamlingen påvirker legitimitet. Russland har vetorett i Sikkerhetsrådet |
| EU | Sanksjoner krever enstemmighet. Blokkerende land kan kjøpes med innrømmelser |
| NATO | Medlemskap for Finland og Sverige som hendelser. Angrep på et medlem gir stor eskalering |
| G7 | Pristak på olje og bruk av frosne midler |
| OSSE | Observatører ved våpenhvile |
| IAEA | Inspeksjoner ved Zaporizjzja kjernekraftverk |
| Den internasjonale straffedomstolen | Arrestordre som begrenser reiser |
| Røde Kors | Tilgang til krigsfanger, fangeutvekslinger |

### Diplomatiske handlinger

| Handling | Kostnad (politisk kapital) | Virkning | Nedkjøling |
| --- | --- | --- | --- |
| Lobbye | 10 | +3–8 holdning | 30 dager |
| Be om våpenpakke | 15 | Aktøren vurderer en pakke ut fra holdning og kapasitet | 60 dager |
| Be om budsjettstøtte | 10 | Penger hvis holdningen er over 30 | 90 dager |
| Handelsavtale | 20 | +handel, +holdning | 180 dager |
| Energiavtale | 20 | Energi eller inntekter, +avhengighet | 180 dager |
| True | 15 | +trussel hos aktøren. Kan skremme den bort eller samle den mot deg | 60 dager |
| Gi innrømmelser | 5–30 | Kjøper støtte eller avståelse i en avstemning | 90 dager |
| Be om megling | 10 | Åpner for forhandlinger med aktøren som megler | 90 dager |
| Fangeutveksling | 5 | Menn og moral tilbake for begge sider | 30 dager |
| Kampanje i det globale sør | 15 | +legitimitet | 60 dager |
| Utvise diplomater | 5 | +stabilitet hjemme, −holdning | 90 dager |

### Våpenpakker og Ramstein

- Hver vestlig aktør har en kapasitet for hva den kan gi (lagre og produksjon) og en vilje (holdning og innenrikspress).
- Hver måned kommer et HASTER-telegram fra Ramstein-møtet med tilbudene. Ukraina velger prioriteringer, for eksempel luftvern foran stridsvogner, og kan lobbye for mer.
- Hver pakke har innhold, leveringstid (uker til måneder) og opplæringstid.
- Restriksjoner følger pakkene, for eksempel forbud mot bruk mot mål i Russland eller rekkeviddegrenser. De kan løftes av hendelser og høy holdning.

### Forhandlinger

Forhandlingsskjermen åpnes når begge sider har sagt ja til samtaler, ofte gjennom en megler.

| Vilkår | Alternativer |
| --- | --- |
| Territorium | Dagens frontlinje, grensene fra 2022, grensene fra 1991, egne linjer |
| Status for okkuperte områder | Ingen anerkjennelse, de facto kontroll, formell anerkjennelse |
| Sikkerhetsgarantier | NATO-medlemskap, koalisjon av villige, ingen |
| Nøytralitet | Ja eller nei |
| Hærens størrelse | Ingen grense eller tak |
| Sanksjoner | Beholdes, lettes gradvis, fjernes |
| Frosne midler | Til gjenoppbygging, frigis, beholdes frosset |
| Fangeutveksling | Alle mot alle, delvis |
| Demilitarisert sone | Ingen, 15 km, 30 km |
| Fredsstyrke | Ingen, europeisk, FN |

Hvert vilkår har en verdi for hver side. En side sier ja når:

```text
aksept = krigspoeng + (egen krigsstøtte − motstanderens) / 2 + press utenfra + utmattelse
         + meglerbonus − verdien av vilkårene man gir fra seg
```

Krigspoeng kommer fra territorium, tap, økonomi og seierspoeng. Forhandlinger har tre trinn: midlertidig våpenhvile (30–90 dager, kan brytes), rammeavtale og fredsavtale. Hendelser kan bryte en våpenhvile, og en side som bryter den, får store tap i holdning.

### Arrestordren

Arrestordren fra Den internasjonale straffedomstolen gjør at Russlands president ikke kan reise til medlemsland uten risiko. Det begrenser noen diplomatiske handlinger og gir hendelser når et medlemsland inviterer ham.

### Hybridkrig i Europa

Russland kan sette i gang skjult sabotasje i Europa (brannstiftelse, kabelkutt, forstyrrelser i luftrommet). Det kan senke viljen til støtte i noen land, men har en sjanse for å bli avslørt og samle Europa mot Russland. Spillet viser sjansen før spilleren velger.

### Avtaler

Kornavtalen (med Tyrkia og FN som meglere), fangeutvekslinger og en mineralavtale mellom Ukraina og USA er eksempler på avtaler som kommer som hendelser og gir varige effekter.

## 18. Atomvåpen og eskalering

Atomvåpen er ikke et våpen man vinner med i spillet. De er en skygge over alle valg: jo høyere eskaleringen er, jo mer forsiktige blir noen land, og jo nærmere er en slutt der alle taper.

### Eskaleringsmåleren

Eskaleringen er en felles verdi fra 0 til 7, vist i toppfeltet. Tooltipen viser hva som har drevet den opp. Den synker med 0,1 per måned uten nye harde valg.

| Handling | Økning |
| --- | --- |
| Angrep med vestlige våpen mot mål i Russland | +0,2 per kampanje |
| Angrep på strategiske bombefly eller tidlig varsling i Russland | +0,5 |
| Massive angrep på strømnettet | +0,2 per bølge |
| Angrep på Krim-broen | +0,3 |
| Kamp ved et atomkraftverk | +0,3 per uke |
| Sprengning av Kakhovka-demningen | +1,0 |
| Belarus går inn i krigen | +0,8 |
| Russisk øvelse med atomstyrker | +0,3 |
| Taktiske atomvåpen flyttes til Belarus | +0,5 |
| Ny atomdoktrine | +0,3 |
| Bruk av nytt strategisk våpen som signal | +0,5 |
| Missil eller drone faller i et NATO-land | +0,3 til +1,0 |
| Ukrainske styrker inn i Russland | +0,5 |

### Hva som skjer på hvert nivå

| Nivå | Virkning |
| --- | --- |
| 0–2 | Normalt |
| 3 | Forsiktige aktører (for eksempel Tyskland i starten) gir 10 % mindre langtrekkende våpen |
| 4 | NATO øker beredskapen. Polen og Baltikum får +trussel og blir mer villige til å støtte |
| 5 | Hendelser med NATO-land kan komme, for eksempel nedfalne missiler og sabotasje |
| 6 | Direkte NATO-involvering blir mulig: flyforbudssone over vest-Ukraina eller styrker i Ukraina |
| 7 | Atomvåpen brukes. Kampanjen slutter med epilogen Atomkatastrofe, og alle taper |
|  |  |

### Avskrekking virker begge veier

Russiske atomsignaler gir **avskrekkingseffekt**: forsiktige aktører reduserer støtten med 10–20 % i 60 dager. Dristige aktører reagerer motsatt og øker støtten. Hvert nytt signal virker svakere enn det forrige (−25 % effekt per signal innen ett år), så trusler kan ikke brukes i det uendelige.

### Røde linjer

Hver vestlig aktør har en liste med røde linjer, for eksempel ingen kampfly, ingen angrep dypt i Russland og ingen soldater i Ukraina. Linjene flyttes over tid av holdning, hendelser og hva andre aktører gjør. Når én aktør krysser en linje, blir det lettere for de andre.

### Zaporizjzja kjernekraftverk

- Kamp innen 20 km fra kraftverket gir en sjanse per uke for en hendelse: strømbrudd til kraftverket, brann eller skade på kjølesystemet.
- En IAEA-misjon halverer risikoen.
- En alvorlig ulykke gir +2 eskalering, sterke internasjonale reaksjoner og en forurenset sone på kartet, men avslutter ikke spillet.

### AI og atomvåpen

Russisk AI bruker atomsignaler som et verktøy når krigen går dårlig. AI-en går bare til nivå 7 i ekstreme situasjoner, som når Krim er tapt og regimet er truet, og også da bare med lav sannsynlighet. Spilleren som Russland kan velge det, men det gir alltid tap for alle.

## 19. Teknologi og tilpasning

Denne krigen har vært et kappløp der et nytt våpen virker godt i noen måneder, til motstanderen finner et svar. Spillet bygger dette inn med et forskningssystem og en tilpasningssyklus. Hele forskningssystemet står i kapittel 41.

### Forskning

- Hver side har 3 forskningsplasser ved start. Ukraina kan få to til via fokus om vestlig samarbeid og egen industri. Russland kan få to til via krigsøkonomi og samarbeid med Kina og Iran.
- Et forskningsprosjekt tar 60–180 dager.
- Ukraina kan få noen teknologier gratis gjennom våpenpakker og teknologioverføring.
- I historisk modus blir teknologier tilgjengelige rundt samme tid som i virkeligheten. I fri modus avgjør spillerens valg tempoet.

### Tilpasningssyklusen

Hver ny teknologi eller taktikk har en effektivitet. Når den brukes, samler motstanderen **motmiddelpoeng**. Ved 100 poeng er motmiddelet ferdig utviklet.

```text
effektivitet = grunnverdi × (1 − 0,5 × motmiddelpoeng / 100)
motmiddelpoeng per uke = bruk × 0,5 + motstanderens forskning på mottiltak
```

En ny generasjon av teknologien setter effektiviteten tilbake til full, og syklusen starter på nytt. Spilleren må derfor velge mellom å bruke et nytt våpen massivt nå (stor effekt, rask tilpasning) eller spare det til et avgjørende øyeblikk.

### Eksempler på sykluser

| Våpen | Mottrekk | Neste generasjon |
| --- | --- | --- |
| FPV-droner | Lokale dronejammere | Fiberoptiske FPV-droner |
| Shahed-droner | Mobile grupper med maskingevær, Gepard | Jetdrevne varianter, lavere flyhøyde |
| HIMARS mot depoter | Spredning av depoter lenger bak | Langtrekkende droner og missiler |
| Bayraktar TB2 | Bedre luftvern og EK | Billigere og mindre droner |
| Glidebomber | Luftvern nær fronten, F-16 | Lengre rekkevidde |
| Maritime droner | Bommer, patruljer, flytting av flåten | Undervannsdroner |
| Stridsvogner i kolonne | FPV og miner | Bur, støysendere og «skilpaddevogner» |

### Teknologitre

| Kategori | Teknologi | Historisk tilgjengelig | Virkning |
| --- | --- | --- | --- |
| Droner | Kommersielle droner til artilleri | 2022 | +15 % artilleritreff |
| Droner | FPV i stor skala | 2023 | Låser opp dronebataljoner med FPV |
| Droner | Tunge bombedroner om natten | 2023 | Angrep på skyttergraver og kjøretøy om natten |
| Droner | Langtrekkende angrepsdroner | 2023 | Angrep på raffinerier og flybaser |
| Droner | Fiberoptiske FPV | 2024 | Upåvirket av EK |
| Droner | Avskjæringsdroner | 2025 | Billig forsvar mot Shahed |
| Droner | KI-styrt sluttfase | 2025 | +20 % treff under EK |
| Droner | Maritime droner | 2022 | Angrep på skip og havner |
| EK | Lokale dronejammere | 2022 | −30 % FPV-treff hos motstanderen |
| EK | GPS-forstyrrelse | 2022 | −20 % treff for GPS-styrte våpen |
| EK | Frekvenshoppende droner | 2024 | Halverer effekten av jammere |
| Luftvern | Mobile brannlag | 2022 | Billig forsvar mot droner |
| Luftvern | Integrert luftvernnett | 2023 | +10 % treff for alt luftvern |
| Missiler | Neptune mot landmål | 2023 | Langtrekkende angrep for Ukraina |
| Missiler | Drone-missiler | 2024 | Billigere langtrekkende angrep |
| Missiler | Glidesett for flybomber | 2023 (Russland) | Låser opp glidebomber |
| Artilleri | Digital ildledning | 2022 (Ukraina) | Raskere ild, mindre kontrabatteri |
| Artilleri | Presisjonsgranater | 2022 | Treffer identifiserte mål med færre granater |
| Panser | Bur mot droner | 2022 | −15 % dronetap for kjøretøy |
| Panser | Skilpaddevogner | 2024 (Russland) | −40 % dronetap, −50 % angrep |
| Infanteri | Termiske kapper | 2023 | Vanskeligere å oppdage om natten |
| Infanteri | Stormgruppetaktikk | 2023 | +15 % infiltrasjon |
| Infanteri | Motorsykkelangrep | 2024 (Russland) | Rask infiltrasjon, høye tap |
| Logistikk | Ubemannede forsyningskjøretøy | 2025 | Mindre tap av lastebiler i dronesonen |
| Industri | Dronefabrikker i stor skala | 2023 | −30 % dronepris |
| Doktrine | Dronelinje | 2025 | Dronesonen blir 25 % bredere for forsvareren |

Endelige verdier ligger i `technologies.json`.

## 20. Spesialoperasjoner

Spesialoperasjoner er dristige enkelttrekk med stor gevinst og stor risiko. De styres fra en egen fane i etterretningsskjermen (F7).

### Ressurser

- Hver side har et antall **spesialteam**: Ukraina fra etterretningstjenesten, sikkerhetstjenesten og spesialstyrkene, Russland fra militær etterretning, sikkerhetstjenesten og spesialstyrkene.
- Ukraina starter med 6 team, Russland med 8. Nye team trenes på 90 dager.
- Et team kan være på én operasjon om gangen. Mislykkede operasjoner kan koste teamet.

### Operasjoner

| Operasjon | Side | Grunnsjanse | Virkning ved suksess | Risiko | Nedkjøling |
| --- | --- | --- | --- | --- | --- |
| Sabotasje mot jernbane | Begge | 60 % | −50 % jernbanekapasitet i én oblast i 7 dager | Teamet tas | 14 dager |
| Angrep på depot bak linjene | Begge | 50 % | Ødelegger 30–60 % av depotet | Teamet tas | 21 dager |
| Droneangrep mot flybase dypt i landet | Ukraina | 35 % | Ødelegger fly på bakken, inkludert strategiske bombefly | +0,5 eskalering | 120 dager |
| Angrep på Krim-broen | Ukraina | 25 % | Broen stengt i 30–90 dager | +0,3 eskalering | 90 dager |
| Angrep på høytstående offiserer og kommandoplasser | Begge | 30 % | En general faller, −30 % koordinering i et korps i 7 dager | +0,2 eskalering, teamet tas | 60 dager |
| Støtte til partisaner | Ukraina | 70 % | +partisanaktivitet i én oblast i 30 dager | Lav | 30 dager |
| Raid over grensen | Begge | 50 % | Motstanderen må flytte reserver til grensen | Tap av teamet | 60 dager |
| Informasjonsinnhenting | Begge | 70 % | Avslører en fiendtlig plan eller fokusretning | Teamet tas | 30 dager |
| Sabotasje i Europa | Russland | 50 % | −vilje til støtte i ett land | 30 % sjanse for avsløring, da +trussel og +støtte | 90 dager |

Sjansen justeres av motstanderens kontraetterretning, teamets erfaring og avstand bak fronten:

```text
sjanse = grunnsjanse + teamerfaring × 5 % − motstanderens kontraetterretning / 4 − avstand_km / 100
```

### Det spilleren ser

Spilleren velger operasjon, mål på kartet og team. Skjermen viser sjanse, virkning, risiko og eskalering før bekreftelse. Resultatet kommer som telegram etter 1–7 dager, og store suksesser gir en overskrift i nyhetsstrømmen.

## 21. Humanitære følger

Sivilbefolkningen er ikke en spillbrikke, men den er der, og krigen påvirker den. Systemet viser følgene nøkternt og lar dem virke inn på opinion, økonomi og diplomati. Hele modellen for befolkning, flukt og okkuperte områder står i kapittel 43.

### Sivilbefolkning per provins

- Hver provins har en befolkning. Når det kjempes i eller nær provinsen, flykter en del av befolkningen, og noen blir drept eller såret.
- Byer har flest sivile, og byslag gir derfor flest sivile tap.
- Befolkningen som blir igjen i okkuperte områder, påvirker motstand og partisaner (kapittel 15 og Moderne krigføring).

### Evakuering

Spilleren kan beordre evakuering av en provins eller by. Det gir færre sivile tap og mindre befolkning som kan rekrutteres av motstanderen, men koster transportkapasitet og gir flere internt fordrevne.

### Humanitære korridorer

Under en beleiring kan begge sider be om en humanitær korridor gjennom en megler som Røde Kors eller Tyrkia.

| Valg for beleireren | Virkning |
| --- | --- |
| Godta korridor | Sivile kommer seg ut, +legitimitet, forsvarerne får også litt pusterom |
| Avslå | Beleiringen går raskere, −legitimitet og −opinion |
| Godta og bryte | Stor straff i legitimitet og opinion hvis det blir kjent |

### Sivile tap og reaksjoner

Sivile tap regnes ut fra kamp i befolkede provinser og angrep på byer og infrastruktur. De vises i statistikken, ikke som grafiske skildringer. Store tap påvirker:

- opinion og holdning i andre land (kapittel 12 og 17)
- legitimitet i det globale sør
- støtten til nye sanksjonspakker
- krigsstøtten hjemme, som kan både synke og stige av trass

### Internasjonale etterforskninger

Store sivile tap og angrep på sivile mål kan utløse internasjonale etterforskninger som hendelser. De gir en varig diplomatisk kostnad for siden som er ansvarlig, og kan påvirke reiser og forhandlinger. Spillet har ingen egne mekanikker for overgrep mot sivile, slik det står under Tone og grenser i hovedfanen.

### Statistikk

Statistikkskjermen viser antall flyktninger, internt fordrevne, sivile tap og befolkning i okkuperte områder over tid, side om side med militære tap.

## 22. Fokustrær i full lengde

Fokustrærne er spillerens langsiktige plan, og et fokus er mer enn en bonus. Det kan sette i gang en militær operasjon, bytte ut en leder, låse opp en beslutning eller starte en kjede av hendelser. Kravene er realistiske, så et fokus kan bare velges når situasjonen faktisk gjør det mulig.

### Fokustyper

| Type | Ikon i treet | Hva skjer når fokuset er ferdig | Eksempel |
| --- | --- | --- | --- |
| Effekt | Grønn sirkel | Varig bonus, alltid med en ulempe | Krigsindustri |
| Operasjon | Rødt sikte | En militær operasjon med sjanse for full suksess, delvis suksess eller fiasko. Motstanderen får et telegram | Operasjon Kertsj-broen |
| Leder | Portrett | En minister, øverstkommanderende eller general byttes. Den nye har egne bonuser og ulemper | Ny øverstkommanderende |
| Beslutning | Stempel | Låser opp en handling spilleren kan bruke når det passer, ofte med nedkjøling | Delvis mobilisering |
| Reform | Tannhjul | Virker gradvis over måneder og kan gi kriser underveis | Antikorrupsjonsreform |
| Diplomati | Håndtrykk | Krever holdning hos en aktør og endrer forholdet varig | Kampfly-koalisjonen |
| Kjede | Lenke | Første steg i en kjede av fokus og hendelser | Krim-broen som mål |
| Krise | Rød trekant | Finnes bare i krisegrener som Eksilregjering og Kuppkrise | Lojale enheter til Moskva |

### Realistiske krav

| Kravtype | Eksempel |
| --- | --- |
| Dato (bare i historisk modus) | Tidligst mars 2023 |
| Utstyr på lager | Minst 6 Storm Shadow eller 10 maritime droner |
| Teknologi | Langtrekkende angrepsdroner |
| Rekkevidde | Målet må være innenfor rekkevidden til våpenet som skal brukes |
| Etterretning | Målet må være identifisert |
| Kontroll | Mariupol og Melitopol kontrolleres |
| Verdier | Krigsstøtte over 60 %, Vestlig vilje over 50 |
| Aktører | Holdning i USA over 60 |
| Politikk | Rada-støtte over 55 %, Wagner-tilfredshet under 30 |
| Situasjon | Ukrainske styrker på russisk jord, ingen våpenhvile |
| Andre fokus | Krim-broen som mål er fullført |

Tooltipen på et fokus viser hvert krav med grønn hake eller rødt kryss, så spilleren ser nøyaktig hva som mangler.

### Kostnad og ulemper

- Mange fokus koster politisk kapital eller penger når de startes.
- Operasjoner bruker opp utstyr og spesialteam, og kan binde enheter mens de pågår.
- Hvert fokus har minst én ulempe: eskalering, tap av holdning, lavere stabilitet, en reaksjon fra motstanderen, eller at en annen gren stenges.

### Operasjoner: sjanse og utfall

```text
sjanse for full suksess = grunnsjanse
  + identifisert mål                              +10 %
  + kommandørens egenskaper                       opptil +10 %
  − luftvern og beskyttelse rundt målet           opptil −40 %
  − tidligere forsøk mot samme mål              −10 % per forsøk
  − dårlig vær ved luft- og droneangrep          −15 %
```

Hver operasjon har tre utfall: full suksess, delvis suksess og fiasko. Sjansen for delvis suksess er fast for hver operasjon, og resten er fiasko. Begge sider får telegram om utfallet, og motstanderen får ofte et valg om hvordan den svarer.

### Lederbytter

- Ministre, øverstkommanderende og generaler byttes med Leder-fokus. Kandidatene er ekte personer i roller de faktisk har hatt, med egenskaper som gir bonuser og ulemper.
- Den som går av, kan gi en effekt: en populær general gir tap i krigsstøtte, eller blir ambassadør og gir litt holdning i et annet land.
- Statsledere byttes bare gjennom valg, planlagt maktoverføring eller krisegrener. Etterfølgerne er fiktive med valgbare profiler, slik at spillet kan ha flere typer etterfølgere med helt ulike bonuser og ulemper.

### Ukraina

Ukraina har 64 fokus i åtte grener, pluss 5 i en krisegren. Grenen for etterretning og spesialoperasjoner er den mest dramatiske, med operasjoner mot Krim-broen, flybaser og Svartehavsflåten.

**Forsvar og hærreform**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Forsvar Kyiv | Effekt | 35 | Krigen har startet | +20 % forsvar i Kyiv oblast i 180 dager, 4 territorialbrigader rundt byen | −5 % produksjon i 90 dager |
| Territorialforsvaret | Effekt | 35 | Forsvar Kyiv | 10 territorialbrigader til 60 % styrke | −2 % arbeidskraft |
| Massehær | Effekt | 70 | Territorialforsvaret | +50 % mobilisering | −10 % erfaring i nye enheter. Utelukker Kvalitetshær |
| Kvalitetshær | Effekt | 70 | Territorialforsvaret | +20 % erfaring, −20 % treningstid | −20 % mobilisering. Utelukker Massehær |
| Vestlig trening | Diplomati | 49 | Vestlig vilje over 50, Massehær eller Kvalitetshær | 5 000 soldater trenes i Vesten per måned med +20 % erfaring | Soldatene er borte i 2–3 måneder |
| NATO-standard stab | Reform | 70 | Fra 2023, Vestlig trening | Gradvis over 90 dager: +10 % koordinering, +25 % planleggingsbonus | −10 % organisasjon i 30 dager mens strukturen endres |
| Stormbrigader | Effekt | 49 | NATO-standard stab | Stormbrigade-malen, +10 % infiltrasjon | Høyere tap i stormbrigadene |
| Korpsreform | Reform | 56 | Fra 2024, minst 40 brigader | Brigadene samles i korps, kommandogrensen +2 | −koordinering i 14 dager |
| Ny øverstkommanderende | Leder | 21 | Sivil-militær spenning over 60, eller en mislykket offensiv | Ny sjef med egne egenskaper (se eksempel) | Avtroppende sjef: −3 krigsstøtte |

**Våpenindustri**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Krigsindustri | Effekt | 35 | – | +2 militærfabrikker, +10 % produksjon | Fabrikkene blir mål for angrep |
| Drone-arméen | Effekt | 70 | Krigsindustri | −30 % dronepris, en dronebataljon i hver brigade uten frontplass | Utelukker Artillerisatsing |
| Artillerisatsing | Effekt | 70 | Krigsindustri | +25 % egen granatproduksjon, linjer for Bohdana | Utelukker Drone-arméen |
| Dronelinjen | Effekt | 56 | Fra 2025, Drone-arméen | Dronesonen er 25 % bredere der Ukraina forsvarer | 30 % flere droner brukes per dag |
| Fellesproduksjon med Vesten | Diplomati | 56 | Vestlig vilje over 50, Krigsindustri | Vestlige fabrikker i Ukraina: +15 % produksjon av artilleri og kjøretøy | Fabrikkene er mål, og treff gir eskalering |
| Egen langtrekkende kapasitet | Effekt | 70 | Fra 2023, Krigsindustri | Langtrekkende droner og Neptune mot landmål | −5 % på andre produksjonslinjer |
| Drone-missiler | Effekt | 56 | Fra 2024, Egen langtrekkende kapasitet | Billigere langtrekkende angrep | Russland får +10 motmiddelpoeng mot langtrekkende droner |
| Underjordisk industri | Effekt | 56 | Krigsindustri | −50 % skade fra angrep på fabrikker | −10 % effektivitet |

**Diplomati vestover**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Lend-lease | Diplomati | 35 | Holdning i USA over 40 | +15 Vestlig vilje, raskere leveranser | Gjeld etter krigen |
| Ramstein-gruppen | Diplomati | 49 | Lend-lease | Månedlige Ramstein-møter med +20 % i pakkene | Pakkene har restriksjoner på bruk |
| Kampvogner fra Vesten | Diplomati | 49 | Fra 2023, Vestlig vilje over 60, Ramstein-gruppen | Pakke med Leopard 2 og Challenger 2 etter 3–4 måneder | Blandet flåte, og opplæringen tar mannskaper fra fronten |
| Kampfly-koalisjonen | Diplomati | 70 | Fra 2023, Vestlig vilje over 65, Ramstein-gruppen | F-16 etter 9 måneder med opplæring av piloter | Pilotene er borte fra fronten, og flybasene blir mål |
| Løft restriksjonene | Diplomati | 35 | Holdning i USA over 60, og russisk eskalering som nordkoreanske soldater | Vestlige våpen kan brukes mot mål i Russland | +0,3 eskalering, forsiktige aktører −5 holdning |
| EU-kandidatstatus | Diplomati | 56 | EU-fremdrift 30, Antikorrupsjonsreform startet | +EU-støtte, +5 moral | Flere reformer kreves, risiko for skandaler |
| NATO-kurs | Diplomati | 70 | Ramstein-gruppen | +holdning i Polen, Baltikum og Storbritannia, NATO som sluttvilkår | +0,2 eskalering. Utelukker Nøytralitet |
| Nøytralitet med garantier | Diplomati | 70 | Ramstein-gruppen | +holdning hos forsiktige aktører, lettere forhandlinger | −5 krigsstøtte. Utelukker NATO-kurs |
| Sikkerhetsgarantier | Diplomati | 70 | NATO-kurs eller Nøytralitet | Avtaler med over 10 land, +budsjettstøtte | Avtalene krever reformer |

**Det globale sør og meglere**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Kornkorridoren | Diplomati | 35 | Blokade i over 90 dager, holdning i Tyrkia over 30 | Kornavtale: +eksport, +legitimitet | Russland kan trekke seg når som helst |
| Egen kornkorridor | Operasjon | 35 | Kornavtalen avsluttet, maritime droner, 30 % sjøkontroll i vest | Full: korridor uten avtale. Delvis: lav kapasitet. Fiasko: skip treffes | Flere russiske angrep på havnene i Odesa |
| Tyrkia som megler | Diplomati | 49 | – | +holdning i Tyrkia, enklere fangeutvekslinger | Tyrkia fortsetter å handle med Russland |
| Fangeutvekslinger via Emiratene | Diplomati | 35 | Over 1 000 fanger hos begge sider | Faste utvekslinger hver 60. dag | Russland får like mange soldater tilbake |
| Fredsformelen | Diplomati | 56 | – | +legitimitet, toppmøtehendelser | Utelukker Ingen forhandlinger |
| Ingen forhandlinger | Effekt | 35 | – | +10 krigsstøtte | −legitimitet. Utelukker Fredsformelen |

**Økonomi og energi**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Krigsøkonomi | Effekt | 49 | – | +forsvarsandel i budsjettet | −sosiale utgifter, −2 stabilitet |
| Reparasjon av strømnettet | Effekt | 49 | Russiske angrep på strømnettet | +50 % reparasjonsfart | Koster penger hver måned |
| Desentral energi | Reform | 70 | Reparasjon av strømnettet | Gradvis over 120 dager: −40 % skade fra angrep på strømnettet | Dyrt |
| Gass gjennom vinteren | Diplomati | 35 | Holdning i EU over 50, høst | Gassimport dekker vinteren | Penger og avhengighet av EU |
| Frosne russiske midler | Diplomati | 70 | Vestlig vilje over 60 | Lån sikret i avkastningen av frosne midler | Russland svarer med mot-tiltak mot vestlige selskaper |
| Mineralavtale med USA | Diplomati | 35 | Fra 2025, holdning i USA mellom 20 og 70 | +20 holdning i USA, felles investeringsfond | En andel av fremtidige mineralinntekter går til fondet |

**Innenrikspolitikk**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Krigslov | Effekt | Start | – | Mobilisering, mediekontroll, valg utsettes | Må forlenges hver 90. dag |
| Antikorrupsjonsreform | Reform | 120 | – | Gradvis −20 korrupsjon, +EU-fremdrift | 30 % sjanse for skandale underveis |
| Ny forsvarsminister | Leder | 21 | Korrupsjonsskandale i forsvaret, eller fra 2023 | Ny minister: +innkjøp, −10 korrupsjon | Vestlige partnere mister et kjent ansikt: −2 holdning i 30 dager |
| Regjeringsomlegging | Leder | 35 | Stabilitet under 50, eller fra 2024 | Velg krigskabinett (+produksjon) eller reformkabinett (+EU-fremdrift) | −10 Rada-støtte i 60 dager |
| Nasjonal enhet | Effekt | 49 | Krigsstøtte over 60 % | +10 stabilitet, +Rada-støtte | −2 legitimitet hos noen aktører |
| Senke mobiliseringsalderen | Beslutning | 35 | Rada-støtte over 55 %, mannskapsreserven under 20 % | Alderen kan senkes fra 27 til 25 | −krigsstøtte hos unge, +utvandring |
| Valg i krigstid | Leder | 49 | Krigsloven opphevet eller våpenhvile, og valget er forfalt | Valghendelse: sittende president fortsetter, eller en ny president med fiktiv profil | Uro i valgkampen, Russland får et propagandamål |
| Utsett valg | Effekt | 21 | Krigslov og forfalt valg | Stabiliteten beholdes | Russland får propagandapoeng, −2 legitimitet |

**Etterretning og spesialoperasjoner**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Etterretningstjenesten | Effekt | 35 | – | +2 spesialteam | Koster penger |
| Partisannettverk | Effekt | 49 | Okkuperte områder finnes | +partisaner og sabotasje mot jernbane | Russland øker undertrykkingen i de okkuperte områdene |
| Dype angrep i Russland | Effekt | 70 | Egen langtrekkende kapasitet | +50 % effekt for langtrekkende droner mot mål i Russland | +eskalering. Utelukker Fokus på okkuperte områder |
| Fokus på okkuperte områder | Effekt | 70 | Partisannettverk | +sabotasje på Krim og i okkuperte områder | Mindre press på Russland. Utelukker Dype angrep |
| Raffinerikampanjen | Operasjon | 56 | Dype angrep i Russland, minst 150 langtrekkende droner per måned | 6 måneder med ukentlige angrep: −10 til −20 % russisk raffinering, høyere drivstoffpris i Russland | +0,2 eskalering per måned, binder dronene |
| Befri Slangeøya | Operasjon | 21 | Russisk garnison, artilleri eller missiler innen rekkevidde | Full: øya tatt, +20 % sjøkontroll i vest. Delvis: garnisonen svekket. Fiasko: utstyr tapt | Russisk gjengjeldelse mot Odesa |
| Raid mot Svartehavsflåten | Operasjon | 35 | Minst 10 maritime droner eller 4 Neptune | Full: 2 skip senket. Delvis: 1 skip skadet. Fiasko: dronene tapt | Kan gjentas. Etter 3 suksesser får Russland valget om å flytte flåten |
| Angrip flybaser på Krim | Operasjon | 21 | Minst 4 ATACMS eller 6 Storm Shadow | Full: 10–20 fly og helikoptre ødelagt. Delvis: noen skadet | Bruker missiler, +0,1 eskalering |
| Krim-broen som mål | Kjede | 28 | Russland kontrollerer Krim, egen langtrekkende kapasitet eller maritime droner | Broen overvåkes og er identifisert. Låser opp Operasjon Kertsj-broen | 20 % sjanse for at Russland oppdager planene |
| Operasjon Kertsj-broen | Operasjon | 21 | Krim-broen som mål, og ett av: 6 Storm Shadow, 10 maritime droner eller 2 spesialteam | Broen stengt i 60–180 dager (se eksempel) | +0,3 eskalering, Russland får LYN med valg om gjengjeldelse |
| Isoler Krim | Kjede | 49 | Kertsj-broen stengt | Ukentlige angrep mot ferjer og Azov-jernbanen | Bruker 20 % av de langtrekkende våpnene hver måned |
| Krim beleiret | Operasjon | 35 | Isoler Krim, og landkorridoren kuttet eller under artilleriild | Krim får 30 % forsyning, Svartehavsflåten må flytte, Krim-offensiven låses opp | +0,5 eskalering, større sjanse for russiske atomsignaler |
| Operasjon Spiderweb | Operasjon | 120 | Fra 2025, 3 spesialteam, langtrekkende droner, russisk kontraetterretning under 60 | Full: 30–40 % av de strategiske bombeflyene ødelagt, −30 % russiske kryssermissilbølger i 6 måneder. Delvis: 10–15 % | +0,5 eskalering. Teamene tapt ved fiasko |
| Kursk-operasjonen | Operasjon | 28 | Fra 2024, under 3 bataljoner langs grensen i Kursk oblast, 4 brigader i reserve nær Sumy | Angrep inn i Russland med overraskelse (se eksempel) | +0,5 eskalering, enhetene bindes, Russland kan få nordkoreanske soldater |

**Sluttspill** (bare ett kan velges)

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Full frigjøring | Effekt | 70 | Over 80 % av territoriet fra 2022 kontrollert | Mål: grensene fra 1991, +10 % angrep | Lavere aksept for forhandlinger |
| Grensene fra 2022 | Effekt | 49 | – | Mål: linjen fra februar 2022 | – |
| Våpenhvile med garantier | Diplomati | 49 | Sikkerhetsgarantier | +20 aksept i forhandlinger | −5 krigsstøtte |
| Krim-offensiven | Operasjon | 35 | Krim beleiret, Full frigjøring | +30 % planleggingsbonus mot Perekop og Tsjonhar | Stor eskalering ved angrep |

**Eksilregjering** (krisegren, bare hvis Kyiv faller)

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Lviv som hovedstad | Krise | 14 | Kyiv har falt | Regjeringen fungerer igjen, halvparten av straffen for å miste Kyiv fjernes | −20 % produksjon i øst |
| Motstandsbevegelsen | Krise | 35 | Lviv som hovedstad | Store partisanstyrker i okkuperte områder | Hard undertrykking i de okkuperte områdene |
| Eksilhæren | Krise | 56 | Lviv som hovedstad | Nye brigader i vest med vestlig utstyr | Lang treningstid |
| Appell til Vesten | Krise | 21 | Lviv som hovedstad | +20 Vestlig vilje | +0,3 eskalering |
| Gjenerobring av Kyiv | Operasjon | 35 | Eksilhæren | +30 % planleggingsbonus mot Kyiv | Store tap |

### Russland

Russland har 59 fokus i ti grener, pluss 4 i en krisegren. Den nye grenen Krim og logistikk er Russlands svar på de ukrainske operasjonene mot Krim-broen.

**Mobilisering og krigens navn**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Spesialoperasjon | Effekt | Start | – | +stabilitet, krigen kalles ikke krig | Vernepliktige kan ikke sendes til krigen |
| Regionale vervebonuser | Effekt | 35 | – | +50 % kontraktsrekruttering fra regionene | Bonusene stiger 10 % hver 6. måned |
| Rekruttering fra fengslene | Beslutning | 21 | Mannskapsmangel, eller Wagner med makt over 40 | 5 000–15 000 per måned til stormavdelinger | Lav kvalitet, misnøye når tapene blir kjent |
| Delvis mobilisering | Beslutning | 35 | Bemanning under 70 % i mange formasjoner, eller tap over 15 % av styrken | Engangsbølge på rundt 300 000 over 2 måneder | −10 krigsstøtte, utvandring av unge menn, −arbeidskraft |
| Profesjonell kontraktshær | Reform | 70 | Delvis mobilisering, eller fra 2023 | +erfaring, mer stabil rekruttering | Høyere bonuskostnad. Utelukker Total mobilisering |
| Erklært krig | Beslutning | 70 | Ukrainske styrker på russisk jord eller Krim truet, stabilitet over 50 | Vernepliktige kan sendes, økonomien kan settes i krigsmodus | −10 krigsstøtte, +0,5 eskalering |
| Total mobilisering | Beslutning | 70 | Erklært krig | Svært stor mannskapsreserve | −20 stabilitet, −30 % arbeidskraft, protester i storbyene. Utelukker Profesjonell kontraktshær |
| Rekruttering i okkuperte områder | Beslutning | 35 | Kontroll over okkuperte områder | Mannskap fra de okkuperte områdene | +motstand og partisaner |

**Militærreform**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Lærdom fra 2022 | Reform | 49 | Fra desember 2022, eller over 20 provinser tapt | Mindre straff for bataljonsgrupper, +koordinering | −organisasjon i 30 dager |
| Fra bataljonsgrupper til divisjoner | Reform | 70 | Lærdom fra 2022 | Divisjonsmalen, +koordinering | Omorganisering: −10 % angrep i 60 dager |
| Stormgrupper | Effekt | 49 | Lærdom fra 2022 | +15 % infiltrasjon, Storm-Z-malen | Høye tap |
| Mekanisert manøverkrig | Effekt | 70 | Fra bataljonsgrupper til divisjoner | +15 % mekanisert angrep | Sårbar for droner og miner. Utelukker Utmattelsesdoktrine |
| Utmattelsesdoktrine | Effekt | 70 | Fra bataljonsgrupper til divisjoner | +20 % artilleri, +10 % infiltrasjon | +20 % ammunisjonsforbruk. Utelukker Mekanisert manøverkrig |
| Motorsykkel- og bilangrep | Effekt | 35 | Fra 2024, Stormgrupper | Raskere infiltrasjon gjennom dronesonen | +25 % tap |
| Glidebomber | Effekt | 56 | Teknologien glidesett, luftoverlegenhet over minst én front | +50 % produksjon av glidebomber | Flyene må nær fronten og kan skytes ned |
| Surovikin-linjen | Operasjon | 120 | Ukrainsk offensiv truer i sør, eller fra høsten 2022 | Et forsvarsbelte i tre lag bygges automatisk langs fronten i Zaporizjzja og Kherson oblast | Store kostnader, −10 % produksjon mens det bygges |
| Ny sjef for operasjonen | Leder | 21 | Over 10 provinser tapt på 30 dager, eller en mislykket offensiv | Velg Surovikin (forsvarsbygger: +30 % gravefart, −10 % angrep) eller Gerasimov (planlegger: +10 % koordinering) | Militærledelsen −5 tilfredshet. Gerasimov gir −10 Wagner-tilfredshet |

**Krigsøkonomi**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Forsvarsindustri i tre skift | Effekt | 56 | – | +30 % produksjon | −arbeidskraft, inflasjon. Utelukker Sivil stabilitet |
| Sivil stabilitet | Effekt | 56 | – | +stabilitet, lavere inflasjon | Tregere vekst i produksjonen. Utelukker tre skift |
| Overhaling fra lager | Effekt | 35 | – | Dobbel overhalingskapasitet | Lageret går tomt raskere |
| Importsubstitusjon | Reform | 70 | Minst 3 sanksjonspakker | Gradvis −30 % virkning av sanksjoner på komponenter | Dyrt, lavere kvalitet i starten |
| Egen Shahed-fabrikk | Effekt | 70 | Samarbeid med Iran | Egen produksjon av Geran-2 | Fabrikken blir et mål for langtrekkende droner |
| Ny forsvarsminister | Leder | 21 | Korrupsjon over 60, eller fra 2024 | Belousov (økonom): +10 % produksjonseffektivitet, −10 korrupsjon | Militærledelsen −10 tilfredshet |
| Utrenskning i forsvarsdepartementet | Kjede | 35 | Ny forsvarsminister | Arrestasjoner: −20 korrupsjon, +frykt i eliten | −10 % koordinering i 14 dager, sikkerhetseliten får mer makt |

**Krim og logistikk**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Forsterk Krim-broen | Effekt | 35 | Ukraina har langtrekkende våpen eller maritime droner | Luftvern, bommer og røykskjerm: −40 % sjanse for ukrainske operasjoner mot broen | 2 luftvernbataljoner bindes til broen |
| Ferjeflåte over Kertsjstredet | Effekt | 35 | – | Ferjene kan frakte 50 % av Krims behov, mot 30 % | Ferjene er sårbare for droner |
| Jernbanen langs Azovhavet | Kjede | 180 | Kontroll over kysten fra Rostov til Krim (Mariupol, Berdjansk, Melitopol) | Ny jernbane gjennom landkorridoren: Krim kan forsynes over land | Svært dyrt, og jernbanen ligger innen rekkevidde av ukrainske våpen |
| Spre depotene | Effekt | 35 | Over 3 depoter tapt for langtrekkende angrep | −50 % skade fra angrep på depoter | Flere lastebiler trengs |

**Allianser**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Integrasjon med Belarus | Diplomati | 49 | – | Oppmarsj via Belarus | −5 stabilitet i Belarus |
| Belarus går inn i krigen | Diplomati | 70 | Integrasjon med Belarus, stabilitet i Belarus over 50 | Belarusiske styrker kommer inn i krigen | +0,8 eskalering, stabiliteten i Belarus faller raskt. Utelukker Belarus holdes utenfor |
| Belarus holdes utenfor | Diplomati | 35 | Integrasjon med Belarus | +stabilitet i Belarus, taktiske våpen kan plasseres der | Ingen belarusiske styrker. Utelukker Belarus går inn |
| Samarbeid med Iran | Diplomati | 49 | Holdning i Iran over 40 | Import av Shahed-droner | Iran får russisk teknologi, nye sanksjoner mot Iran |
| Pakt med Nord-Korea | Diplomati | 70 | Fra 2023, granatlageret under 30 dagers forbruk | Store mengder granater og missiler over 12 måneder | +0,3 eskalering, Sør-Korea nærmer seg Ukraina |
| Nordkoreanske tropper | Beslutning | 21 | Pakt med Nord-Korea, ukrainske styrker på russisk jord | 10 000–12 000 soldater ved Kursk | +0,5 eskalering, dårlig samvirke med russiske enheter |
| Grenseløst vennskap med Kina | Diplomati | 70 | Minst 3 sanksjonspakker | Komponenter, oljekjøp, diplomatisk dekning | Avhengighet av Kina, større oljerabatt til Kina |

**Energi og sanksjoner**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Gasskutt til Europa | Effekt | 35 | – | +energipris i Europa, −vestlig opinion om vinteren | −inntekter. Utelukker Stabile eksportinntekter |
| Stabile eksportinntekter | Effekt | 35 | – | +inntekter | Europa blir mindre avhengig over tid. Utelukker Gasskutt |
| Skyggeflåten | Effekt | 56 | Pristak på olje | −30 % oljerabatt | Sanksjoner mot skyggeflåten kan komme |
| Olje til India og Kina | Diplomati | 49 | Importforbud for olje i EU | +oljevolum | Rabatt til kjøperne |
| Energikampanjen mot Ukraina | Operasjon | 35 | Minst 100 kryssermissiler og 500 Shahed per måned, høst eller vinter | 6 måneder med store angrepsbølger mot strømnettet (se eksempel) | +0,2 eskalering per bølge, +vestlig opinion om Ukraina |

**Eliter og innenriks**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Kontroll med opposisjonen | Effekt | 35 | – | +stabilitet | −opinion i utlandet, utvandring |
| Gi Wagner mer makt | Effekt | 56 | – | Sterkere Wagner-enheter | +kupprisiko. Utelukker Tøyle Wagner |
| Tøyle Wagner | Reform | 56 | – | Wagner går gradvis inn i hæren, −kupprisiko | −Wagner-styrke, −20 Wagner-tilfredshet. Utelukker Gi Wagner mer makt |
| Wagner tar Bakhmut | Operasjon | 28 | Gi Wagner mer makt, kamp i Bakhmut | Wagner leder angrepet: +50 % stormkraft i 120 dager | Wagner krever dobbelt så mye ammunisjon, +20 Wagner-makt |
| Tsjetsjenske styrker | Effekt | 35 | – | Tsjetsjenske enheter | Kadyrov krever mer penger hver måned |
| Presidentvalget 2024 | Beslutning | 14 | Mars 2024 | +10 stabilitet hvis krigsstøtten er over 50 % | Uro hvis krigsstøtten er lav |
| Planlagt maktoverføring | Leder | 90 | Fra 2027, stabilitet over 60, elitens tilfredshet over 50 | Ny president med fiktiv profil (se eksempel) | −10 stabilitet i 60 dager under overgangen |
| Krigsbloggere inn i systemet | Effekt | 35 | Misnøye blant krigsbloggere over 50 | −misnøye, +frivillig rekruttering | Kritikken kommer tilbake ved store tap |

**Informasjonskrig**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Statlig mediekontroll | Effekt | 35 | – | +10 krigsstøtte | −10 opinion i Vesten |
| Splitt EU | Diplomati | 70 | Statlig mediekontroll | Vanskeligere EU-vedtak, +holdning i Ungarn og Slovakia | Avsløringer kan samle EU. Utelukker Lukk landet innover |
| Lukk landet innover | Effekt | 56 | Statlig mediekontroll | +stabilitet, mindre virkning av nyheter om sanksjoner | Vanskeligere å importere teknologi. Utelukker Splitt EU |

**Avskrekking**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Atomstyrker i beredskap | Beslutning | 14 | – | Avskrekkingssignal | +0,3 eskalering, svakere for hver gang |
| Taktiske våpen til Belarus | Beslutning | 56 | Integrasjon med Belarus | Avskrekkingssignal | +0,5 eskalering |
| Ny doktrine | Effekt | 56 | Vestlige våpen brukt mot mål i Russland | Lavere terskel, varig avskrekking | +0,3 eskalering |
| Signal med nytt våpen | Beslutning | 14 | Vestlige våpen brukt mot mål i Russland | Sterkt avskrekkingssignal | +0,5 eskalering, Vesten kan svare med mer luftvern til Ukraina |

**Sluttspill**

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Annektere oblaster | Beslutning | 49 | Kontroll over deler av fire oblaster | +krigsstøtte hjemme, oblastene regnes som russiske | Låser forhandlinger om disse, −legitimitet |
| Ny grense ved Dnipro | Effekt | 49 | – | Mål: alt øst for Dnipro | Utelukker de andre målene |
| Regimeskifte i Kyiv | Effekt | 70 | Kyiv truet | Mål: Kyiv, +10 % angrep mot Kyiv | Stor eskalering hvis det lykkes. Utelukker de andre målene |
| Frosset konflikt | Diplomati | 49 | – | +20 aksept for våpenhvile langs fronten | −tilfredshet blant krigsbloggerne |

**Kuppkrise** (krisegren, bare hvis et opprør lykkes)

| Fokus | Type | Dager | Krav | Utfall | Ulempe |
| --- | --- | --- | --- | --- | --- |
| Ny maktbalanse | Krise | 14 | Opprøret lyktes | Ny ledelse med fiktiv profil | −20 stabilitet |
| Lojale enheter til Moskva | Krise | 21 | Ny maktbalanse | Hovedstaden sikres | 15 % av styrkene trekkes fra fronten |
| Forhandlinger med opprørerne | Krise | 35 | Ny maktbalanse | Opprørerne blir en del av styret | +30 Wagner-makt |
| Tilbaketrekning fra fronten | Krise | 35 | Ny maktbalanse, stabilitet under 20 | Styrker trekkes hjem, våpenhvile foreslås | Store tap av territorium |

### Eksempler i detalj

Fire eksempler viser hvordan de nye fokustypene fungerer fra start til slutt. Resten av fokusene følger samme mønster.

#### 1. Krim-broen-kjeden (Ukraina mot Russland)

Kjeden starter med at broen overvåkes, og ender i beste fall med at Krim nesten er avskjåret. Russland kan svare med egne fokus som gjør operasjonen vanskeligere eller mindre virkningsfull.

&#91;embedded content: Krim-broen-kjeden · eksempel med maritime droner\]

Når spilleren starter Operasjon Kertsj-broen, velges metoden:

| Metode | Krav | Full suksess | Delvis suksess | Virkning ved full suksess | Virkning ved delvis suksess |
| --- | --- | --- | --- | --- | --- |
| Missiler (Storm Shadow eller ATACMS) | 6 missiler, innen rekkevidde | 30 % | 40 % | Vei og jernbane stengt i 180 dager | Veien stengt i 60 dager, jernbanen på halv kapasitet |
| Maritime droner | 10 droner | 35 % | 35 % | Et spenn kollapser, stengt i 180 dager | Veien stengt i 60 dager |
| Sprengladninger under vann | 2 spesialteam | 25 % | 50 % | Pilarene skadet, jernbanen stengt i 240 dager | Stengt i 90 dager |

Sjansen justeres etter reglene over: Forsterk Krim-broen gir −40 %, dårlig vær gir −15 % for missiler og droner, og hvert tidligere forsøk gir −10 %.

**Når broen er stengt**

- Forsyning over broen faller bort. Krim får det ferjene klarer (30 %, eller 50 % med Ferjeflåte) pluss landkorridoren.
- Med Jernbanen langs Azovhavet kan Russland forsyne Krim over land, og da virker stengningen mye mindre.
- Russland får et LYN-telegram med tre valg: **gjengjeld mot strømnettet** (+eskalering, +vestlig opinion om Ukraina), **prioriter reparasjon** (30 % raskere reparasjon, koster mye) eller **forsterk Krim** (luftvern flyttes fra fronten).
- Ukraina kan gå videre til Isoler Krim og Krim beleiret.

#### 2. Lederbytter

**Ny øverstkommanderende (Ukraina).** Krever at sivil-militær spenning er over 60, eller at en offensiv har mislyktes (planlagt offensiv som mistet over 20 % organisasjon og tok færre enn 2 provinser). Når fokuset er ferdig, velger spilleren kandidat i et telegram:

| Kandidat | Egenskaper | Bonus | Ulempe |
| --- | --- | --- | --- |
| Syrskyj | Offensiv doktrine, Planlegger | +10 % angrep, planleggingsbonus bygges 50 % raskere | +10 % tap, −3 moral de første 60 dagene |
| En reformgeneral (fiktiv) | Forsvarsekspert, Inspirerende | +10 % forsvar, +10 moral | −5 % angrep |
| Behold sittende sjef | – | Ingen tap av krigsstøtte | +5 spenning per måned fremover |

Den avtroppende sjefen kan bli ambassadør (+5 holdning i Storbritannia) eller trekke seg tilbake (−3 krigsstøtte).

**Planlagt maktoverføring (Russland).** Krever stabilitet over 60, elitens tilfredshet over 50 og tidligst 2027. Navnene på etterfølgerne er fiktive, og spilleren velger profil:

| Profil | Bonus | Ulempe |
| --- | --- | --- |
| Sikkerhetshauk | +10 krigsstøtte, sikkerhetseliten fornøyd | −5 % økonomi, −10 holdning i Vesten, mer villig til eskalering |
| Teknokrat | +10 % økonomi, +15 aksept i forhandlinger, −korrupsjon | Sikkerhetseliten −15 tilfredshet, −5 krigsstøtte |
| Partisjef | +10 stabilitet, kontinuitet | Ingen bonus til økonomien, misnøye blant krigsbloggere |

#### 3. Energikampanjen (Russland)

- Varer i 6 måneder. Hver uke velger spilleren hvor mange kryssermissiler og Shahed-droner som skal brukes i bølgen, og hvilke mål som prioriteres: kraftverk, transformatorstasjoner eller gassanlegg.
- Ukraina fordeler luftvernet mellom byer, energi og front, og får et HASTER-telegram før hver stor bølge hvis etterretningen ser den komme.
- Skaden senker kapasiteten i strømnettet. Om vinteren teller den dobbelt.

```text
skade per bølge = treff × målets verdi × (1 − desentralisering) × vinterfaktor
```

- Strømbrudd gir Ukraina opptil −30 % produksjon og −moral, men øker vestlig opinion og gir mer luftvern i Ramstein-pakkene.
- Ukrainas mottrekk: Reparasjon av strømnettet, Desentral energi, mobile grupper, Gepard og avskjæringsdroner.
- Etter kampanjen er det russiske lageret av kryssermissiler kraftig redusert, og eskaleringen har steget.

#### 4. Kursk-operasjonen (Ukraina)

1. **Planlegging (28 dager):** krever under 3 bataljoner langs grensen i Kursk oblast og 4 brigader i reserve nær Sumy. 20 % sjanse for at Russland oppdager planene og forsterker grensen.
2. **Angrep:** de første 7 dagene får Ukraina +30 % angrep fra overraskelsen, og russiske grenseenheter får halv organisasjon.
3. **Utvidelse:** spilleren velger hvor langt inn det skal gå. Forsyningen går på få veier, så hver provins lenger inn er mer sårbar.
4. **Russlands svar:** Russland får et LYN-telegram og må velge mellom å hente styrker fra Donbas (letter presset der) eller bruke reserver, og kan låse opp Nordkoreanske tropper.
5. **Hold eller trekk ut:** hver måned gir hver kvadratkilometer i Russland +aksept i forhandlinger for Ukraina, men risikoen for omringning øker når Russland samler styrker.

Ulemper: +0,5 eskalering, enhetene er bundet i Russland, og vestlige aktører reagerer ulikt: noen positivt, andre med uro.

### Dataformat

Hvert fokus ligger i `src/data/focus/ua.json` eller `ru.json`. Eksempelet viser en operasjon med tre metoder og et lederbytte.

```json
{
  "id": "ua_op_kerch_bridge",
  "side": "UA",
  "branch": "special_ops",
  "type": "operation",
  "days": 21,
  "requires": { "all": [
    { "focus": "ua_kerch_target" },
    { "controller": { "province": "kerch_bridge", "side": "RU" } },
    { "notCeasefire": true }
  ] },
  "cost": { "politicalCapital": 25 },
  "methods": [
    { "id": "missiles",
      "requires": { "any": [ { "equipment": { "id": "storm_shadow", "min": 6 } },
                             { "equipment": { "id": "atacms", "min": 6 } } ] },
      "chance": { "full": 0.30, "partial": 0.40 },
      "outcomes": {
        "full":    [ { "closeBridge": { "id": "kerch_bridge", "days": 180 } } ],
        "partial": [ { "closeBridge": { "id": "kerch_bridge", "days": 60, "railCapacity": 0.5 } } ] } },
    { "id": "sea_drones",
      "requires": { "equipment": { "id": "maritime_drone", "min": 10 } },
      "chance": { "full": 0.35, "partial": 0.35 },
      "outcomes": {
        "full":    [ { "closeBridge": { "id": "kerch_bridge", "days": 180 } } ],
        "partial": [ { "closeBridge": { "id": "kerch_bridge", "days": 60 } } ] } },
    { "id": "underwater_charges",
      "requires": { "specialTeams": { "min": 2 } },
      "chance": { "full": 0.25, "partial": 0.50 },
      "outcomes": {
        "full":    [ { "closeBridge": { "id": "kerch_bridge", "days": 240 } } ],
        "partial": [ { "closeBridge": { "id": "kerch_bridge", "days": 90 } } ] } }
  ],
  "modifiers": [
    { "if": { "opponentFocus": "ru_fortify_kerch" }, "full": -0.40 },
    { "if": { "weather": "bad" }, "full": -0.15, "methods": ["missiles", "sea_drones"] },
    { "perPreviousAttempt": -0.10 }
  ],
  "onFail": [ { "event": "ua_kerch_failed" } ],
  "drawbacks": [ { "escalation": 0.3 } ],
  "opponentEvent": "ru_kerch_bridge_hit",
  "unlocks": [ "ua_isolate_crimea" ],
  "ai": { "weight": 40, "profiles": { "opportunist": 1.5, "cautious_defense": 0.5 } }
}
```

```json
{
  "id": "ua_new_commander",
  "side": "UA",
  "branch": "defense",
  "type": "leader",
  "days": 21,
  "requires": { "any": [
    { "value": { "civilMilitaryTension": { "min": 60 } } },
    { "flag": "failed_offensive" }
  ] },
  "choices": [
    { "id": "syrskyi", "appoint": { "slot": "commander_in_chief", "person": "syrskyi" } },
    { "id": "reform_general", "appoint": { "slot": "commander_in_chief", "person": "fictional_reform_general" } },
    { "id": "keep", "effects": [ { "tensionPerMonth": 5 } ] }
  ],
  "drawbacks": [ { "warSupport": -3, "unlessChoice": "keep" } ]
}
```

### Regler for valideringen

- Hvert fokus må ha minst én ulempe. Valideringsskriptet stopper bygget hvis `drawbacks` mangler.
- Alle krav vises i tooltipen, så alle kravtyper må ha en tekstnøkkel.
- Alle hendelser, utstyr, provinser og personer det vises til, må finnes i datafilene.
- Ingen sirkler i treet, og gjensidig utelukkende fokus må vise til hverandre begge veier.

## 23. Hendelser i full lengde

Her er de første 53 hendelsene, nok til å starte fase 9. Målet er over 200. Alle hendelser utløses av betingelser, ikke datoer, så de kan komme tidligere, senere eller aldri. Tekstene skrives etter skrivereglene i kapittel 2, og effektene ligger i `src/data/events/`.

### Historiske hendelser 2021–2025

| ID | Hendelse | Side | Prioritet | Utløses når | Valg |
| --- | --- | --- | --- | --- | --- |
| H01 | Varsel fra amerikansk etterretning | UA | HASTER | Russisk oppmarsj over 100 bataljoner ved grensen | Full beredskap (−økonomi) · Delvis beredskap · Avvent for å unngå panikk |
| H02 | Invasjonen begynner | Begge | LYN | Krigen starter | UA: Presidenten blir i Kyiv (+20 krigsstøtte, +10 Vestlig vilje) · Regjeringen flytter vestover |
| H03 | Hostomel flyplass | Begge | LYN | Russisk luftlandsetting mot Hostomel | UA: Motangrep med reserver · Ødelegg rullebanen · Hold linjen ved Irpin. RU: Forsterk · Vent på bakkestyrkene |
| H04 | Slangeøya | UA | HASTER | Russiske skip angriper Slangeøya | Gjør motstand (+moral) · Overgi garnisonen (soldatene spares) |
| H05 | Kolonne nord for Kyiv | UA | LYN | Russisk kolonne står stille med lav forsyning | Droner og artilleri · Spreng broene over Irpin · Hold reservene tilbake |
| H06 | Mariupol omringet | Begge | LYN | Mariupol omringet | UA: Hold ut i Azovstal · Bryt ut · Be om korridor. RU: Storm byen · Beleir |
| H07 | Offensiven mot Kyiv har stoppet | RU | HASTER | Offensiv kraft under 30 % i 14 dager ved Kyiv | Trekk tilbake til Donbas · Fortsett angrepet |
| H08 | Samtaler i Istanbul | Begge | HASTER | Mars–april 2022, krigspoeng nær null | Delta (forhandlingsskjermen åpnes) · Avslå |
| H09 | Krysseren Moskva innen rekkevidde | UA | HASTER | Neptune tilgjengelig og flaggskipet nær kysten | Angrip (40 % sjanse) · Vent |
| H10 | Kornavtalen | Begge | HASTER | Blokade av ukrainske havner i over 90 dager | Godta · Avslå |
| H11 | Svak russisk front ved Kharkiv | UA | HASTER | Under 1 bataljon per 10 km front i Kharkiv oblast | Planlegg offensiv (+planleggingsbonus) · Prioriter Kherson |
| H12 | Mangel på personell | RU | HASTER | Bemanning under 60 % i flere formasjoner | Delvis mobilisering · Høyere vervebonuser · Rekrutter fra fengslene |
| H13 | Annektering av okkuperte oblaster | RU | HASTER | Kontroll over deler av fire oblaster | Annekter · Vent |
| H14 | Krim-broen angrepet | Begge | LYN | Vellykket operasjon mot broen | RU: Gjengjeldelse mot strømnettet · Prioriter reparasjon |
| H15 | Angrepene på strømnettet | UA | HASTER | Russiske angrepsbølger mot energi | Luftvern til energi · Luftvern til fronten · Be Vesten om generatorer |
| H16 | Kherson vest for Dnipro | RU | HASTER | Antonivskyj-broen stengt og forsyning under 50 % | Trekk tilbake over Dnipro · Hold |
| H17 | Slaget om Bakhmut | Begge | HASTER | Kamp i Bakhmut i over 60 dager | UA: Hold for enhver pris · Trekk tilbake. RU: Gi Wagner ammunisjon · Nekt |
| H18 | Kampvogner fra Vesten | UA | HASTER | Vestlig vilje over 60, fra 2023 | Be om stridsvogner · Be om luftvern i stedet |
| H19 | Wagner-opprøret | RU | LYN | Wagner tilfredshet under 20 og makt over 50 | Forhandle via Belarus · Slå ned · Gi etter |
| H20 | Kakhovka-demningen | RU | LYN | Ukrainsk trussel mot Kherson oblast | Spreng demningen · La være |
| H21 | Sommeroffensiven | UA | HASTER | Nye brigader med vestlig utstyr klare | Mot Melitopol · Mot Bakhmut · Vent til høsten |
| H22 | Flåten under angrep | RU | HASTER | Tre eller flere skip tapt for maritime droner | Flytt flåten til Novorossijsk · Bli i Sevastopol |
| H23 | Spenning i ledelsen | UA | HASTER | Sivil-militær spenning over 70 | Bytt øverstkommanderende · Behold |
| H24 | Avdiivka nesten omringet | Begge | HASTER | Bare én forsyningsvei inn til Avdiivka | UA: Trekk ut · Hold. RU: Fortsett stormen · Vent |
| H25 | Amerikansk støtte stopper opp | UA | LYN | Holdning i USA under 30 eller hendelse i kongressen | Be Europa om mer · Spar ammunisjon · Kjøp granater via tredjeland |
| H26 | Ny forsvarsminister | RU | HASTER | Korrupsjon over 60 eller fra 2024 | Utnevn en økonom · Behold |
| H27 | Svak russisk grense | UA | HASTER | Under 3 bataljoner langs grensen i Kursk oblast | Angrip inn i Kursk · La være |
| H28 | Nordkoreanske soldater | RU | HASTER | Pakt med Nord-Korea | Sett inn ved Kursk · Sett inn i Ukraina (+eskalering) · Bare ammunisjon |
| H29 | Tillatelse til langtrekkende våpen mot Russland | UA | HASTER | Holdning i USA over 60 og russisk eskalering | Bruk mot flybaser · Bruk mot depoter · Spar |
| H30 | Signal med nytt strategisk våpen | RU | HASTER | Vestlige våpen brukt mot mål i Russland | Avfyr som signal · Avstå |
| H31 | Pause i amerikansk støtte og etterretning | UA | LYN | 2025 eller lav holdning i USA | Signer mineralavtale · Be Europa · Vent |
| H32 | Angrep på flybaser dypt i Russland | UA | HASTER | Spesialteam og langtrekkende droner tilgjengelig | Gjennomfør · Avstå |
| H33 | Fangeutveksling | Begge | HASTER | Over 1 000 fanger hos begge sider | Godta · Avslå |

### Alternative hendelser

| ID | Hendelse | Side | Prioritet | Utløses når | Valg |
| --- | --- | --- | --- | --- | --- |
| A01 | Kyiv omringet | UA | LYN | Kyiv omringet | Presidenten blir · Regjeringen til Lviv |
| A02 | Kyiv faller | Begge | LYN | Kyiv tatt | UA: Eksilregjering. RU: Krev kapitulasjon · Innsett ny regjering |
| A03 | Landgang ved Odesa | RU | HASTER | Over 60 % sjøkontroll og Mykolajiv tatt | Start landgang · Vent |
| A04 | Belarus mobiliserer | Begge | LYN | Belarus går inn i krigen | UA: Flytt reserver nordvest · Be Polen om hjelp |
| A05 | Opprøret lykkes | Begge | LYN | Wagner-opprøret lykkes | RU: Kuppkrise. UA: Angrip nå · Tilby forhandlinger |
| A06 | NATO-fly over vest-Ukraina | Begge | LYN | Eskalering 6 og stor humanitær krise | RU: Tilbaketrekning · Videre eskalering |
| A07 | Krim isolert | Begge | LYN | Krim-broen og landkorridoren kuttet | RU: Forsyn via ferjer · Atomsignal. UA: Angrip Krim · Tilby forhandlinger |
| A08 | Regjeringskrise i Kyiv | UA | HASTER | Stabilitet under 30 og skandale | Ny regjering · Nasjonal samling · Valg |
| A09 | Rubelkrise | RU | HASTER | Inflasjon over 20 % og oljepris under 60 | Kraftig renteheving · Kapitalkontroll · Trykk penger |
| A10 | Transnistria mobiliserer | Begge | HASTER | Russiske styrker nær Odesa | UA: Forebyggende angrep · Be Moldova om hjelp |
| A11 | Ulykke ved Zaporizjzja kjernekraftverk | Begge | LYN | Kamp nær kraftverket | Be om IAEA-misjon · Lokal våpenhvile · Fortsett |
| A12 | Våpenhvilen brytes | Begge | LYN | Våpenhvile og en grensehendelse | Gjengjeld · Be megleren gripe inn |

### Tilfeldige hendelser

| ID | Hendelse | Prioritet | Utløses | Valg eller effekt |
| --- | --- | --- | --- | --- |
| T01 | Tåke over fronten | RUTINE | Vær | Droner og fly svekket i 1–3 dager |
| T02 | Ammunisjonslager eksploderer | HASTER | Tilfeldig, oftere nær fronten | Undersøk sabotasje · Godta tapet |
| T03 | Korrupsjonsskandale i innkjøp | HASTER | Korrupsjon over 40 | Avskjedig ansvarlige · Dekk over |
| T04 | Tekniske problemer med nytt vestlig utstyr | RUTINE | Nytt system i bruk | −10 % pålitelighet i 30 dager |
| T05 | Spion avslørt | HASTER | Lav kontraetterretning hos motstanderen | Arrester · Bruk til falsk informasjon |
| T06 | Viral dronevideo | RUTINE | Vellykket droneangrep | +innsamling, +moral |
| T07 | Kald vinter i Europa | HASTER | Vinter og høy gasspris | Vestlige land: −opinion. UA: Be om mer energi |
| T08 | NATO-toppmøte | HASTER | Én gang i året | UA: Be om invitasjon · Be om luftvern · Be om penger |

### Slik lages flere hendelser

Hver gren i fokustrærne, hver aktør i diplomatiet og hver forgreining skal ha 3–10 egne hendelser. Det gir over 200 til sammen. Nye hendelser skrives først som en rad i denne tabellen, og deretter som telegramtekst og effekter i datafilene.

## 24. AI

AI-en skal være en motstander som føles menneskelig: den har planer, gjør av og til feil, lærer av tap og jukser ikke. Den ser bare det spilleren ville sett i dens sted. Hele arkitekturen står i kapittel 46.

### Lagene

| Lag | Hvor ofte | Bestemmer |
| --- | --- | --- |
| Strategisk | Hver 24. time | Angrepsmål, hvilke frontavsnitt som skal forsvares, reserver |
| Operativt | Hvert tick | Flytting, angrepstype, rotasjon, graving, tetting av hull |
| Taktisk | Per kamp | Om angrepet skal fortsette eller stoppes, artilleristøtte |
| Industri | Hver uke | Produksjon, maler, forsyningsknutepunkter |
| Politikk | Hver uke | Fokus, mobilisering, lover, maktgrupper |
| Diplomati | Hver måned | Handlinger mot aktører, forhandlinger |
| Aktører | Hver måned | Hver geopolitisk aktør tar egne valg om støtte og sanksjoner |

### Nyttebasert beslutning

Hvert lag lister mulige handlinger og gir dem en nytteverdi. AI-en velger den beste, justert av personlighet og litt tilfeldighet så den ikke blir forutsigbar.

```text
nytte = forventet gevinst × (1 + aggressivitet / 100)
        − forventet tap × (tapsfølsomhet / 100)
        − risiko × (1 − risikovilje / 100)
        + tilfeldig støy (±10 %)
```

### Personlighet

| Verdi | AI-Zelenskyj | AI-Putin | Hva den styrer |
| --- | --- | --- | --- |
| Aggressivitet | 50 | 60 | Hvor ofte AI-en angriper |
| Risikovilje | 50 | 60 | Om den tar sjanser med svake odds |
| Tålmodighet | 50 | 70 | Hvor lenge den bygger opp før angrep |
| Eskaleringsvilje | 30 | 50 | Hvor lett den tar harde valg |
| Tapsfølsomhet | 60 | 30 | Hvor mye tap betyr |

Generaler legger sine egne egenskaper oppå for formasjonene de leder.

### Strategiprofiler

Ved start trekkes en profil, som endrer personligheten og prioriteringene: **Lynkrig** (store tidlige angrep), **Utmattelse** (artilleri og små angrep), **Forsiktig forsvar** (graving, reserver, motangrep), **Opportunist** (angriper der fienden er svakest) og **Historisk** (følger historiske mål så lenge det gir mening).

### Frontavsnitt

- Fronten deles i avsnitt på 20–40 km.
- For hvert avsnitt regnes styrkeforhold, terreng, verdi, forsyning og forsvarslinjer.
- Angrep vurderes der styrkeforholdet er over 1,5 for mekaniserte angrep, over 1,2 for infiltrasjon, eller der et forberedt gjennombrudd har høy nok prognose.
- 15–25 % av styrken holdes i reserve, og reserver sendes til avsnitt som er brutt gjennom.
- Alle forsvarsavsnitt graves ned, og AI-en bygger forsvarsbelter bak avsnitt som er truet.

### Regler mot dumme feil

- **Ingen selvmordsangrep:** et angrep krever en prognose med minst 40 % sjanse for suksess, unntatt når profilen sier noe annet.
- **Ingen tomme hull:** hvert frontavsnitt skal ha minst én formasjon. Bryter AI-en regelen, får det høyeste prioritet neste tick.
- **Ingen frem og tilbake:** en beslutning holdes i minst 48 timer, med mindre noe stort skjer.
- **Ingen juks:** AI-en ser fiendens enheter gjennom samme etterretning som spilleren. På høyere vanskelighetsgrader tar den bedre beslutninger, men får ikke mer informasjon.

### Historisk modus

I historisk modus får AI-en vekter som drar den mot de historiske valgene, for eksempel angrep mot Kyiv i 2022 og tilbaketrekning når offensiven har stoppet. Vekten faller hvis situasjonen blir veldig annerledes enn i virkeligheten, så AI-en ikke gjør noe meningsløst bare fordi det skjedde.

### Aktørenes AI

Hver geopolitisk aktør tar valg ut fra interessene sine hver måned: endre holdning, gi en våpenpakke, støtte eller blokkere sanksjoner, tilby megling. Valgene vises som telegrammer eller i nyhetsstrømmen.

### Ytelse og feilsøking

Strategisk lag får maks 50 ms, operativt lag maks 10 ms per tick, i Web Workeren. En feilsøkingsvisning viser AI-ens frontavsnitt, styrkeforhold, planlagte angrep og hvorfor den valgte dem.

## 25. Spillmoduser og prestasjoner

Ulike moduser gir spillet lang levetid: noen vil gjenskape historien, noen vil se hva som kunne skjedd, og noen vil ha korte utfordringer.

### Moduser

| Modus | Beskrivelse |
| --- | --- |
| Historisk | AI og hendelser holder seg nær det som skjedde, så lenge spillet tillater det |
| Fri | Hendelser og AI følger bare betingelsene. Alt kan skje |
| Ironman | Bare én autolagring, ingen innlasting av eldre lagringer. Kreves for prestasjoner |
| Sandkasse | Spilleren velger startstyrker, år og hvem som støtter hvem |
| Utfordringer | Korte scenarier med ett mål og en tidsgrense |
| Tilskuer | AI mot AI. Fint for å se hvordan krigen kan utvikle seg, og for balansetesting |
| Flerspiller (senere) | Én mot én, eller samarbeid der hver spiller har sin front |

### Utfordringsscenarier

| Utfordring | Side | Mål | Tid |
| --- | --- | --- | --- |
| Hold Kyiv | Ukraina | Ingen russisk kontroll i Kyiv by | 30 dager fra 24. februar 2022 |
| Lynet mot Kyiv | Russland | Ta Kyiv | 21 dager |
| Kharkiv 2022 | Ukraina | Gjenerobre Kharkiv oblast øst til Oskil | 30 dager fra 6. september 2022 |
| Kherson | Ukraina | Ta Kherson by | 90 dager fra 1. august 2022 |
| Landkorridoren | Russland | Hold landkorridoren til Krim | Sommeroffensiven 2023 |
| Gjennom linjen | Ukraina | Bryt gjennom tre forsvarslinjer i sør | 120 dager fra 1. juni 2023 |
| Festningen Avdiivka | Ukraina | Hold Avdiivka | 120 dager fra oktober 2023 |
| Kursk | Ukraina | Hold minst 500 km² i Kursk oblast | 90 dager |
| Vinter uten strøm | Ukraina | Hold strømnettet over 50 % gjennom vinteren | 1. desember til 1. mars |

### Prestasjoner

| Prestasjon | Krav |
| --- | --- |
| Hovedstaden står | Hold Kyiv gjennom hele 2022-kampanjen |
| Lyn fra klar himmel | Ta Kyiv innen 30 dager |
| Pansret knyttneve | Bryt gjennom en provins med forsvarsnivå 5 med mekanisert angrep |
| Gravemaskinen | Ha forsvarsnivå 5 i 50 provinser samtidig |
| Ingen kjører forbi | Stopp en offensiv uten å miste en eneste provins |
| Lomme | Omring og fang over 10 000 soldater |
| Flaggskipet | Senk krysseren Moskva |
| Broen | Stenge Krim-broen i over 90 dager |
| Lys i mørket | Kom gjennom en vinter uten strømbrudd |
| Arsenal | Produser 1 million granater i én kampanje |
| Diplomat | Få holdning over 80 hos 10 aktører |
| Kaldt hode | Avslutt en kampanje med eskalering under 2 |
| Fredsslutter | Forhandle frem en fredsavtale |
| Eksilets vei | Gjenerobre Kyiv etter at byen har falt |
| Feltmarskalk | Vinn på vanskeligste grad i ironman |

### Etter kampanjen

Når en kampanje slutter, får spilleren en rapport med:

- karakter fra A til F og sammenligning med det som faktisk skjedde
- grafer over tap, territorium, økonomi, krigsstøtte og Vestlig vilje over tid
- en tidslapse av fronten fra start til slutt, som kan spilles av og deles som video
- de viktigste valgene og hendelsene i kampanjen
- epilogen for sluttilstanden (kapittel Forgreininger i hovedfanen)

## 26. Brukergrensesnitt

Grensesnittet skal gi mye informasjon uten å drukne spilleren. Skisser av alle skjermene står i kapittel 36. Kartet er alltid hovedsaken, og alt annet ligger i kantene og kan lukkes.

### Hovedskjermen

| Område | Innhold |
| --- | --- |
| Toppfelt, venstre | Flagg og lederportrett, dato og klokkeslett, fart og pause |
| Toppfelt, midten | Mannskap, krigsstøtte, stabilitet, politisk kapital, Vestlig vilje (Ukraina) eller oljeinntekter (Russland), eskalering |
| Toppfelt, høyre | Knapper for skjermene F1–F10 |
| Venstre panel | Valgt enhet eller provins. Kan lukkes |
| Høyre side | Telegramstabel og varsler |
| Nederst i midten | Ordrepanelet når enheter er markert, ellers nyhetslinjen |
| Nederst til venstre | Kartmodusvelger |
| Nederst til høyre | Minikart med fronten og skjermutsnittet |

### Tooltips

- Vises etter 0,3 sekunder over et tall, et ikon eller en knapp.
- Viser utregningen linje for linje, for eksempel grunnverdi, hver modifikator og summen.
- Hold Shift for å låse tooltipen og se tooltips inne i den.

### Formater

- Tall med mellomrom som tusenskille: 12 500.
- Datoer som 24.02.2022 og klokkeslett som 06:40.
- Avstander i km, temperatur i °C, penger i milliarder USD (Russland også i rubler).

### Farger og skrift

| Element | Farge |
| --- | --- |
| Ukraina | Blå |
| Russland | Rød |
| Omstridt | Striper i begge farger etter kontrollprosent |
| Nøytral og utenfor spillet | Grå |
| Advarsel | Oransje |
| Kritisk | Rød med blink |
| Bra | Grønn |

Stilen er et gammelt sovjetisk stabsrom med papir, skrivemaskinskrift og stempler. Skrift, materialer og farger står i fanen Grensesnitt og menyer (docs/ui.md), som er fasit. Kapittel 36 viser skissene.

### Tilgjengelighet

- Tre moduser for fargeblinde, der sidene også skilles med mønster.
- Skalering av grensesnittet fra 80 til 150 %.
- Alle hurtigtaster kan endres.
- Valg for mindre animasjon.
- Valg for at alle telegrammer pauser spillet.

### Innstillinger

| Gruppe | Valg |
| --- | --- |
| Grafikk | Detaljnivå på kartet, animasjoner, bildefrekvens |
| Lyd | Musikk, effekter, fjernskriverlyd, hovedvolum |
| Spill | Autolagring, regler for telegrammer, situasjonsrapport, forsinkelse på tooltips, rulling ved skjermkanten |
| Språk | Norsk eller engelsk |

### Statistikkskjermen

En egen statistikkskjerm (åpnes fra toppfeltet) viser grafer over tid for tap per type, territorium, produksjon, lager, økonomi, krigsstøtte og holdninger, med sammenligning mellom sidene der det er kjent.

### De første 30 minuttene

Opplæringen er en del av 2022-scenariet som Ukraina og kan hoppes over. Kapittel 51 i fanen Spilldesign del 2 har den fulle første timen for begge sider, og gjelder foran listen under.

1. Telegram om at invasjonen har startet, med valget om presidenten blir i Kyiv.
2. Marker to brigader og flytt dem til Irpin med høyreklikk.
3. Trykk Grav ned og se spaden og fremdriftsringen.
4. Første russiske angrep: kamppanelet og prognosen forklares.
5. Telegram om Hostomel med tre valg.
6. Sett en reserve på Motangrep bak Kyiv.
7. Tegn en frontlinje med V og se enhetene fordele seg.
8. Åpne produksjonsskjermen (F2) og flytt en linje til panservern.
9. Første Ramstein-telegram med våpenpakker.
10. Første situasjonsrapport, og spilleren er på egen hånd.

I tillegg til opplæringen vises korte hint første gang spilleren åpner hver skjerm.

## 27. Utseende: kart, enheter og animasjon

Spillet ses ovenfra som et levende 3D-kart: rent og lett å lese på avstand, detaljert og animert når du zoomer inn. Zoomet ut ser det ut som et trykt stabskart på gulnet papir med fronten tegnet med fettstift. Zoomet inn går det over til levende 3D i de samme dempede fargene (kapittel 36). Terrenget skal synes tydelig, fordi slette, skog, by, fjell, myr og elver gir ulike fordeler og ulemper i kamp.

### Kamera og zoomnivåer

Kameraet ser rett ned med nord opp. Når spilleren zoomer inn, vippes det gradvis opptil 35 grader, så bygninger og fjell får dybde. Kartet kan ikke roteres, så man aldri mister retningen. Dette gjelder nivå 1 til 3. På nivå 4 og 5 gjelder seksjon 14 og 17 i fanen Kampsystem og animasjon: vipp til høyst 45 grader, minst rundt 40 meter over bakken, og kameraet kan dreies.

| Zoomnivå | Hva som vises | Enheter vises som |
| --- | --- | --- |
| 1 Strategisk | Hele Europa og Russland. Land i flate farger, fronten som en tykk linje, store byer som prikker | Ett merke per operativ gruppe, med tall |
| 2 Operativt | Ukraina og fronten. Oblastgrenser, relieff i terrenget, store elver, byer som ikoner, hovedjernbane | Korps og formasjoner som små figurer |
| 3 Taktisk | En del av fronten. Hromadagrenser, skog, åkre, veier, jernbane, skyttergraver, byer i 3D | Animerte figurer med status |
| 4 Nært | En by eller et slag. Bygninger i full detalj, trær, kampeffekter, munningsflammer | Animerte figurer i full detalj |

Zoomnivåene er utvidet til fem, med et eget nivå der hver soldat og hvert kjøretøy vises, og en kampmåler fra 0 til 100 på brikkene. Det står i seksjon 14 i fanen Kampsystem og animasjon og gjelder foran tabellen over og den tekniske løsningen lenger ned i dette kapitlet.

### Hvor mange land som vises

| Gruppe | Land | Slik vises de |
| --- | --- | --- |
| Aktive land (4) | Ukraina, Russland, Belarus, Moldova med Transnistria | Full detalj med provinser, terreng og byer |
| Naboland på kartkanten (12) | Polen, Slovakia, Ungarn, Romania, Bulgaria, Tyrkia, Georgia, Litauen, Latvia, Estland, Finland, Kasakhstan | Terreng og byer, men ingen provinser. Lys gråtone, NATO-land med en svak blå kant |
| Strategisk kart (rundt 30 til) | Resten av Europa, Kaukasus, Midtøsten, Sentral-Asia, Kina, India og Nord-Korea, med USA som ikon | Forenklede flater i rolige farger. Brukes til diplomati og fjerne mål |

Det operative kartet dekker omtrent fra 20° øst til 50° øst og fra 43° nord til 58° nord: fra øst-Polen til Volga, og fra kysten av Tyrkia til nord for Moskva. Fjerne mål som flybaser i nord og i Sibir vises på det strategiske kartet.

### Territoriefarger og fronten

- Ukraina er blå, Russland rød (de nøyaktige fargene og symbolene står i kapittel 49 i fanen Spilldesign del 2). Belarus får olivengrønn og Transnistria lys rød med skravur hvis de blir aktive.
- Fargen ligger som et halvgjennomsiktig lag over terrenget (rundt 50 %), så skog, byer og fjell fortsatt synes.
- **Fargen beveger seg.** I en omstridt provins glir angriperens farge inn fra grensen det angripes fra, i takt med kontrollprosenten. Når provinsen bytter eier, fyller fargen resten av provinsen på rundt ett sekund.
- **Fronten** er en tynn, lysende linje mellom fargene. Der det kjempes, pulserer den svakt og blir tykkere jo hardere kampen er.
- Områder okkupert før 2022 kan få et svakt skravert mønster (valgfritt).
- **Tåke av krig:** områder uten etterretning er litt nedtonet med et fint kornmønster.
- Kartmodusene (forsyning, luftvern og så videre) bytter ut fargelaget med sine egne farger.

### Terreng og hva det gir

Terrenget skal kunne leses på sekunder, fordi det avgjør hvor det lønner seg å angripe og forsvare.

| Terreng | Slik ser det ut | Virkning i spillet |
| --- | --- | --- |
| Slette | Åkre i lyse grønne og gule toner med rutemønster og smale skogbelter | Fart 1,0, frontbredde 12, ingen forsvarsbonus, lett å oppdage fra lufta |
| Skogbelter | Smale trerekker mellom åkrene | +10 % forsvar for infanteri |
| Skog | Mørk grønn, med enkle 3D-trær på nær zoom | Fart 0,7, frontbredde 8, +forsvar for infanteri, skjul mot droner om sommeren |
| By | Bygninger i 3D, høyere jo større byen er | Fart 0,6, frontbredde 6, +40 % forsvar, kontroll vinnes fem ganger saktere |
| Fjell og høydedrag | Relieff med skygge: fjell på sørlige Krim, lave høydedrag i Donbas | Fart 0,5, frontbredde 6, +10 % forsvar for den som holder høyden |
| Myr | Mørk grønn med vannflekker og siv | Fart 0,4, frontbredde 4, skyttergraver maks nivå 2 |
| Elv | Rennende vann i animasjon, bredere jo større elven er | −50 % angrep over elv. Broer synes tydelig |
| Innsjø, magasin og hav | Animert vann med små bølger på nær zoom | Ufremkommelig uten skip og broer |

Årstiden synes på bakken: snø om vinteren, brun gjørme i gjørmesesongen, grønt om sommeren og gull og brunt om høsten. Det gjør at spilleren ser fra kartet når det er dårlig tid for en offensiv.

### Byer i 3D

- De 40 største byene får bygninger i 3D, laget fra bygningsomriss i OpenStreetMap og forenklet til enkle blokker. Mindre byer og landsbyer får generiske klynger av hus.
- **Byggestiler:** sovjetiske boligblokker på 5 og 9 etasjer, høyblokker, eneboliger, fabrikker og industrihaller, kirker med kupler, kraftverk med kjøletårn, havnekraner og jernbanestasjoner.
- **Skade:** i provinser med langvarige kamper blir bygningene gradvis mørkere og går over til ruiner, og røyk stiger fra områder som brenner. Ingen grafiske detaljer.
- **Strøm:** om natten lyser byene. Når strømnettet er angrepet, blir byer mørke. På den måten synes energikrigen direkte på kartet.
- Grensene mellom bydelsprovinser vises som tynne linjer.

### Vann og elver

- Vann har en enkel animasjon: svake bølger, refleks av himmelen og skum langs kysten på nær zoom.
- Elvene renner i riktig retning, og bredden følger elven: Dnipro er bred, små elver er tynne.
- Om vinteren får små elver is i grafikken.
- Sprenges Kakhovka-demningen, brer vannet seg over provinsene nedstrøms i en animasjon, og magasinet tømmes over flere uker.

### Enhetene

Hver formasjon vises som en animert figur på en liten sokkel. Figuren viser hovedtypen, og sokkelen viser siden og statusen.

&#91;embedded content: enhetsmerket · figur, sokkel og status\]

Figurene har samme størrelse på skjermen uansett zoom, så de alltid er lette å se. Når flere formasjoner står i samme provins, vises én figur med et tall. Hold musen over for å folde ut stabelen.

| Hovedtype | Figur | I kamp |
| --- | --- | --- |
| Infanteri, territorialforsvar, luftangrep, marineinfanteri | Soldat i sidens uniform | Kneler og skyter, munningsflamme fra geværløpet og små lysspor |
| Spesialstyrker | Soldat med lettere utrustning | Som infanteri, men raskere bevegelser |
| Mekanisert | Infanteristridsvogn etter utstyret (BMP, Bradley, CV90) | Maskinkanonen skyter i korte serier med flammer |
| Stridsvogn | Stridsvogn etter utstyret (T-64, T-72, T-90, Leopard 2, Abrams, Challenger) | Tårnet dreier, rekyl, munningsflamme og røyk |
| Rørartilleri | Slept eller selvdrevet skyts | Stor munningsflamme og røykdott |
| Rakettartilleri | Lastebil med utskyter | Raketter går opp i en serie med spor |
| Luftvern | Utskyter med radar | Missil skytes opp når noe skytes ned |
| Drone | Operatør med kontroll og en drone som sirkler over | Dronen stuper mot målet med et lite glimt |
| Ingeniør | Gravemaskin eller mineryddingskjøretøy | Graver eller rydder |
| Logistikk | Lastebil | Kjører |
| Elektronisk krigføring | Lastebil med antenner | Små bølger som pulserer ut fra antennene |
| Rekognosering | Lett kjøretøy med liten drone | Dronen flyr ut og tilbake |

Stridsvogner og kjøretøy viser modellen enheten faktisk har mest av. En stridsvognbataljon med Leopard 2 ser annerledes ut enn en med T-64.

### Uniformer og kjennetegn

|  | Ukraina | Russland |
| --- | --- | --- |
| Kamuflasje | Ukrainsk pikselmønster (MM-14). Enheter med mye vestlig utstyr kan bruke Multicam fra 2023 | Russisk digitalt mønster (EMR) |
| Kjennetegn på soldater | Gul eller blå tape på armer og bein | Hvit tape på armer og bein |
| Kjøretøy | Grønn kamuflasje med egne kjennetegn | Grønn kamuflasje med hvite taktiske merker |
| Vinter | Hvite kapper over uniformen når det er snø | Samme |
| Særegne enheter | Territorialforsvaret med enklere utrustning | Wagner med blandet utrustning |

Russiske kjøretøy får de ekte merkene for perioden, også Z, V og O (seksjon 28 i fanen Kampsystem og animasjon). Fordi symbolene kan gi juridiske problemer i enkelte land, blant annet Tyskland, kan innstillingen Krigssymboler bytte dem med generiske hvite merker.

### Animasjoner

| Tilstand | Animasjon |
| --- | --- |
| Står i ro | Lett bevegelse: soldaten ser seg rundt, tårnet dreier sakte |
| Flytter seg | Går eller kjører i retningen, med støv eller gjørmesprut |
| Graver | Spade og jord som spruter, med fremdriftsring mot neste nivå |
| Nedgravd | Figuren står lavere i en skyttergrav med sandsekker. Fra nivå 3 vises tak av stokker |
| I kamp | Skyter med jevne mellomrom: munningsflamme fra geværløpet eller kanonen, røyk og små lysspor mot fienden |
| Under artilleriild | Små nedslag rundt sokkelen, figuren dukker |
| Trekker seg tilbake | Går bakover i rolig tempo |
| På flukt | Løper, figuren blinker |
| Overgir seg | Hvitt flagg |
| Omringet | Rød pulserende ring rundt sokkelen |
| Lite forsyning | Gult ikon, figuren blir blekere |
| Utmattet | Tregere bevegelser, figuren setter seg når den står stille |
| Oppløst | Figuren falmer bort i røyk |

Hvor ofte enhetene skyter, følger hvor hard kampen er. Om natten lyser munningsflammene sterkere.

### Fly, droner, missiler og skip

- **Fly:** små silhuetter over luftområdene. Luftkamp vises med lysspor og missilstriper.
- **Helikoptre:** lavt over bakken med roterende rotor.
- **Droner ved fronten:** små prikker som surrer langs fronten i dronesonen på nær zoom.
- **Shahed-bølger:** langsomme prikker med svakt spor over kartet mot målene. Nedskytinger gir små gnister, treff gir et glimt og en røyksøyle som står en stund.
- **Ballistiske missiler:** høy bue med lyst spor, raske.
- **Kryssermissiler:** lave, og følger terrenget.
- **Skip:** små 3D-modeller med kjølvann. Maritime droner er små, raske båter.
- **Tog og lastebiler:** tog kjører langs jernbanen på forsyningsrutene, og lastebiler vises i kartmodusen for forsyning. En ødelagt bro bryter linjen synlig.

### Vær, årstid og døgn

- Skyer kaster svake skygger, tåke ligger som et lag over bakken, og regn og snø faller som partikler.
- Natten gjør kartet mørkere i takt med antall timer dagslys. Byer med strøm lyser.
- Vær og natt kan slås av i innstillingene for den som vil ha et helt rent kart.

### Regler for et rent kart

1. Terrengfarger er dempet. Bare sidenes farger og varsler er sterke.
2. Én figur per stabel, med tall.
3. Navn på byer og elver flyttes automatisk så de ikke overlapper, og størrelsen følger hvor viktige de er.
4. Effekter tegnes bak enhetene og skjuler aldri et enhetsmerke.
5. På strategisk zoom er det ingen animasjoner, bare pulsen i fronten.
6. Enheter kan vises som NATO-symboler i stedet for figurer, med én knapp.
7. Sidenes farger skal være lette å skille på alt terreng og i alle årstider, også i modusene for fargeblinde.
8. Effektnivået kan settes til Av, Lav eller Full.

### Teknisk løsning

- **Three.js (WebGL 2)** med et kamera som ser ned og vippes ved zoom.
- **Terreng:** høydedata fra Copernicus DEM eller SRTM (åpne data), nedskalert, med skyggelegging og farger fra arealdekket.
- **Territoriefarger:** en provins-ID-tekstur der hver provins har sin egen farge, pluss en liten tabell med eier og kontrollprosent per provins som sendes til shaderen. Når kontrollen endres, oppdateres bare tabellen, så 1 470 provinser koster nesten ingenting.
- **Byer:** bygningsblokker tegnet med instansiering, med lavere detaljnivå lenger unna.
- **Trær:** enkle billboard-trær med instansiering, bare på nær zoom.
- **Enheter:** animerte 2D-figurer fra sprite-ark, tegnet som billboards som alltid vender mot kameraet. 8 bilder per animasjon og 4 retninger.
- **Effekter:** et enkelt partikkelsystem for munningsflammer, røyk, støv, nedslag og missilspor.
- **Ytelse:** 60 bilder per sekund med 300 synlige enheter og full bydetalj i én by på en vanlig bærbar PC. Spillet senker detaljnivået automatisk ved behov.

### Grafikk som må lages

Figurene lages som 3D-modeller i Blender med skript, som beskrevet i seksjon 19 og 27 i fanen Kampsystem og animasjon. På nivå 1 til 3 kan de samme modellene gjøres om til sprite-ark automatisk. Da kan en ny uniform eller en ny stridsvogn legges til uten å tegne hvert bilde for hånd.

| Type | Antall | Merknad |
| --- | --- | --- |
| Soldatfigurer | 2 uniformer per side, pluss vinter og særegne enheter | 13 animasjoner, 8 bilder, 4 retninger |
| Stridsvogner | 10 modeller | T-62, T-64, T-72, T-80, T-90, PT-91, Leopard 1, Leopard 2, Abrams, Challenger |
| Pansrede kjøretøy | 10 modeller | BMP-1, BMP-2, BMP-3, BTR, MT-LB, Bradley, CV90, Marder, Stryker, MRAP |
| Artilleri og luftvern | 12 modeller | Slept og selvdrevet artilleri, rakettartilleri, luftvern |
| Fly, helikoptre og droner | 15 modeller | Kampfly, bombefly, helikoptre, FPV, Shahed, Bayraktar |
| Skip | 8 modeller | Krysser, fregatt, landgangsskip, ubåt, maritim drone |
| Bygningsstiler | 12 | Boligblokker, eneboliger, industri, kirker, kraftverk |
| Vegetasjon | 6 | Løvtrær, bartrær, busker, siv, skogbelter, vintertrær |
| Effekter | 20 | Munningsflamme, røyk, støv, nedslag, missilspor, gnister, brann, regn, snø, tåke |
| Ikoner | Rundt 360 | 300 utstyrsikoner og 60 ikoner i grensesnittet |
| Portretter | Rundt 250 | Ledere, rådgivere og generaler som personalkort i SVG uten fotografier (seksjon 17 i fanen Kampsystem og animasjon) |

### Lyd og musikk

| Lyd | Når |
| --- | --- |
| Fjernskriver | Telegram kommer |
| Signal | LYN-telegram |
| Kort bekreftelse | Ordre gitt |
| Dempet skyting og artilleri | Når kartet er zoomet inn ved en kamp |
| Summing fra droner | Når kartet er zoomet inn ved dronesonen |
| Radiostøy | Etterretningsrapport |
| Stempel | Valg i et telegram |

Musikken er stemningsfull og nøktern med strykere, piano og elektroniske flater. Den er rolig i stille perioder og mer intens under store slag og LYN-telegrammer. Ingen nasjonalsanger eller kjente sanger uten lisens.

Alle bilder, modeller og lyder ligger i `assets/` med en liste over kilde og lisens for hver fil, så krediteringen alltid er i orden.

## 28. Teknisk

Dette kapitlet utdyper Teknisk stack i hovedfanen med det som trengs for at et så stort spill skal holde seg ryddig: datafiler med skjema, modding, lagring, ytelse og testing.

### Datafiler

| Fil eller mappe | Innhold |
| --- | --- |
| `map.json` | Provinser, naboskap, terreng, infrastruktur |
| `equipment.json` | Alle våpensystemer med verdier |
| `unit-templates.json` | Bataljonstyper og startmaler |
| `factories.json` | Fabrikker per provins |
| `technologies.json` | Teknologier, krav og motmidler |
| `advisors.json` og `generals.json` | Rådgivere og generaler med egenskaper |
| `actors/` | Én fil per geopolitisk aktør |
| `focus/ua.json`, `focus/ru.json` | Fokustrær |
| `events/` | Hendelser og telegrammer |
| `scenarios/` | Startoppsett per scenario |
| `balance.json` | Alle konstanter fra Formler og startverdier |
| `i18n/no.json`, `i18n/en.json` | All tekst |

Hver fil har et JSON-skjema i `schemas/`. Skriptet `npm run validate-data` sjekker skjema, at alle id-er det vises til finnes, at alle tekstnøkler finnes på begge språk, og at fokustrærne ikke har sirkler.

### Modding

Mods ligger i `mods/<navn>/` med samme mappestruktur som `src/data/`. En mod kan legge til eller overstyre filer, og mods lastes i en rekkefølge spilleren velger. Senere kan mods deles via Steam Workshop.

### Lagring

- Spillet lagres som komprimert JSON: som filer på desktop og i IndexedDB i nettleseren. Alle detaljer står i kapittel 67 i docs/spilldesign2.md.
- Hver lagring har `saveVersion`. Når formatet endres, oppgraderer et migrasjonsskript gamle lagringer.
- Tre roterende autolagringer, pluss manuelle lagringer. I ironman bare én.

### Ytelsesbudsjett

| System | Maks tid | Hvor ofte |
| --- | --- | --- |
| Bevegelse | 2 ms | Hvert tick |
| Kamp | 3 ms | Hvert tick |
| Forsyning | 5 ms | Hvert 6. tick |
| Operativ AI | 10 ms | Hvert tick |
| Strategisk AI | 50 ms | Hver 24. tick |
| Produksjon og økonomi | 5 ms | Hver 24. tick |
| Tegning av kartet | 16 ms | Hver bilderute (60 fps) |

På høyeste hastighet skal simuleringen klare minst 24 tick per sekund på en vanlig bærbar PC.

### Determinisme og avspilling

- All tilfeldighet kommer fra en seedet tallgenerator. Simuleringen bruker aldri `Math.random` eller klokken.
- Alt som løkker over objekter, gjør det i fast rekkefølge (sorterte nøkler).
- Alle ordre lagres med tick. En kampanje kan spilles av fra start med samme seed og samme ordre, og gir nøyaktig samme resultat. Det gjør feilsøking og flerspiller mulig.

### Testing

| Testtype | Hva | Når |
| --- | --- | --- |
| Enhetstester | Alle formler | Ved hver endring |
| Egenskapstester | For eksempel at naboskap er symmetrisk og at kontroll aldri er over 100 | Ved hver endring |
| Fasitkjøringer | 90 dager med fast seed. Resultatet sammenlignes med en lagret fasit | Ved hver endring |
| AI mot AI | Et skript kjører mange kampanjer uten grafikk og lager statistikk | Før hver versjon |

### Automatisk bygging

Ved hver endring i koden kjøres lint, typesjekk, tester, validering av data og bygging automatisk (for eksempel med GitHub Actions).

### Steam

Desktop-versjonen pakkes med Tauri, med et Steamworks-bibliotek for prestasjoner og skylagring.

### Utviklerkonsoll

Åpnes med § eller \` i utviklermodus. Hele verktøykassen, med flere kommandoer, kommandolinje og feilsøkingslag, står i kapittel 50 i fanen Spilldesign del 2.

| Kommando | Virkning |
| --- | --- |
| `side ua` / `side ru` | Bytter side |
| `add_equipment <id> <antall>` | Legger utstyr på lager |
| `tick <antall>` | Spoler frem |
| `reveal` | Slår av tåke av krig |
| `ai_debug on` | Viser AI-ens planer |
| `event <id>` | Utløser en hendelse |
| `control <provins> <side> <prosent>` | Setter kontroll |
| `spawn <mal> <provins>` | Lager en formasjon |

## 29. Balanse og historisk kalibrering

Reglene som sjekker at datafilene stemmer med hverandre, og prompten til valideringsskriptet, står under **Kontrolliste for datafilene** i fanen Data og lister. Skriptet lages i fase 1 og kjøres før alle andre tester.

Spillet balanseres på to måter: mot historien, så det føles ekte, og mot moro, så begge sider kan vinne. Begge deler måles med AI mot AI og med tester fra spillere.

### Kalibreringsmål

Med realisme satt til Historisk og AI på historisk profil skal 50 kjøringer av 2022-scenariet gi omtrent dette:

| Mål | Virkeligheten | Godkjent i spillet |
| --- | --- | --- |
| Russiske styrker når utkanten av Kyiv | Slutten av februar 2022 | Innen 10 dager etter start |
| Kherson by faller | Begynnelsen av mars 2022 | Innen 3 uker |
| Russland trekker seg fra nord | April 2022 | Mars–mai i minst 60 % av kjøringene |
| Mariupol faller | Mai 2022 | April–juli |
| Ukrainsk offensiv ved Kharkiv lykkes | September 2022 | Mulig i 50–80 % av kjøringene der russisk front er tynn |
| Kherson by tilbake til Ukraina | November 2022 | September 2022–februar 2023 |
| Slaget om Bakhmut | Rundt 10 måneder | 3–12 måneder |
| Sommeroffensiven 2023 | Små gevinster | Under 2 % av territoriet i de fleste kjøringer |
| Utstyrstap første år | Dokumentert i Oryx | Samme størrelsesorden for begge sider |

Avvik betyr ikke nødvendigvis feil, men skal forklares før en versjon slippes.

### Balansemål

- Med realisme satt til **Balansert** og like dyktig AI på begge sider skal hver side vinne 45–55 % av kampanjene, målt i seierspoeng.
- Ingen enkelt strategi skal gi over 65 % seier mot AI på General.
- Begge sider skal være morsomme på alle vanskelighetsgrader: måles med spørreskjema til testspillere.

### Spaker for balanse

Alle tall som brukes til balansering, ligger i `balance.json`, for eksempel skadefaktorer, terrengmodifikatorer, gravepoeng, forsyningstap, produksjonseffektivitet, rekrutteringsrater, leveransetider, eskaleringsverdier og effekter i fokus og hendelser.

### Strategier vi passer på

| Strategi | Faren | Mottiltak i spillet |
| --- | --- | --- |
| Gigantiske stabler | Ett uknuselig angrep | Frontbredde, konsentrasjon blir oppdaget |
| Bare artilleri | For billig tap for fienden | Kontrabatteri, ammunisjonsmangel |
| Bare droner | Ingen mottrekk | EK og tilpasningssyklus |
| All-in mobilisering | Uendelig mannskap | Arbeidskraft, stabilitet, utvandring |
| Misbruk av eskalering | Atomtrusler som står på hver tur | Avtakende effekt og dristige aktører som øker støtten |
| Lure AI-en | Gjentatte finter | Hysterese og minne om tidligere finter i AI-en |

### Prosess

1. Hver versjon: 200 kampanjer AI mot AI på tvers av scenarier og profiler, med automatisk rapport.
2. Testspillere spiller nye scenarier og svarer på et kort skjema om moro, vanskelighet og realisme.
3. Valgfri, anonym statistikk fra spillere: hvilke fokus som velges, hvor folk slutter å spille, seiersrate per side.
4. Endringer i balance.json beskrives i en endringslogg som spillerne kan lese.

## 30. Forretning og juss

Dette kapitlet samler det praktiske rundt å gi ut spillet. Det er ikke juridisk rådgivning. Før utgivelse bør navn, lisenser og bruk av ekte personer sjekkes av noen som kan dette.

### Kreditering

En egen side i spillet krediterer alle datakilder og lisenser:

| Kilde | Lisens | Kreditering |
| --- | --- | --- |
| OCHA COD-AB (grenser i Ukraina) | CC BY-IGO | Navn på kilde og lisens |
| geoBoundaries | CC BY 4.0 | Navn på kilde og lisens |
| OpenStreetMap | ODbL | «© OpenStreetMap-bidragsytere» |
| Natural Earth | Fri bruk | Anbefalt, ikke påkrevd |
| ESA WorldCover | CC BY 4.0 | Navn på kilde og lisens |
| GeoNames | CC BY 4.0 | Navn på kilde og lisens |
| Skrifttyper | SIL Open Font License | Navn på skrift og lisens |

### Navn og varemerke

Sjekk at navnet er ledig på Steam, i varemerkeregistrene (Patentstyret og EUIPO) og som domene før du bruker penger på markedsføring. Lag gjerne et engelsk navn også, siden det meste av salget trolig kommer fra engelskspråklige spillere.

### Ekte personer og avdelinger

Strategispill bruker ofte ekte ledere og avdelinger. Hold det nøkternt: tegnede portretter, ingen ekte logoer eller avdelingsmerker som kan være beskyttet (bruk NATO-symboler), og ingen antydning om at noen står bak spillet.

### Aldersgrense

Digitale spill får aldersgrense gjennom IARC, og Steam har et eget innholdsskjema der du svarer på spørsmål om vold og virkelige konflikter. Spillet viser realistisk vold, sårede, falne og krigssymboler (seksjon 28 i fanen Kampsystem og animasjon) og lages derfor for aldersgrense 18.

### Pris og utgivelse

- Sammenlignbare indie-strategispill selges ofte for rundt 15–30 USD.
- **Tidlig tilgang** på Steam kan være riktig etter MVP og fase 7: spillet er spillbart, og spillerne kan påvirke resten.
- En gratis demo med utfordringen Hold Kyiv er en god måte å skaffe ønskelister på.

### Mulige utvidelser

| Utvidelse | Innhold |
| --- | --- |
| Svartehavet | Dypere sjøkrig, havner, kornkorridor og landganger |
| Hybridkrig | Mer cyber, informasjonskrig og sabotasje i Europa |
| 2014 | Scenarier for Krim og Donbas i 2014–2015 |
| Generalstaben | Flere generaler, portretter og egenskaper |

### Markedsføring

1. Lag Steam-siden tidlig, så ønskelistene begynner å vokse.
2. Lag en trailer som viser tidslapsen av fronten, telegrammer og en omringning.
3. Del utviklingen jevnlig med korte videoer og bilder på sosiale medier.
4. Start en Discord-server for testere og fans.
5. Meld deg på Steam Next Fest med demoen.
6. Send nøkler til YouTubere og strømmere som spiller grand strategy.

## 31. Krigen etter 2025: fremtid og diktede hendelser

Kampanjen kan vare til 2035. Det som faktisk har skjedd, er startpunktet, og alt etter det er diktet, men plausibelt: det bygger på trender som allerede finnes, og det utløses av hva spillerne gjør, ikke av datoer.

### Fra fakta til fiksjon

| Periode | Innhold | Grunnlag |
| --- | --- | --- |
| 2021–2025 | Historiske hendelser og startscenarier | Fakta (kapittel 6 og 23) |
| 2026 | Startscenariet Forhandlinger under ild | Den siste kjente situasjonen (se under) |
| 2027 og senere | Diktede hendelser, teknologier, valg og personer | Fiksjon, merket som det i leksikonet |

Spilleren velger sluttår mellom 2027 og 2035 når kampanjen starter (standard 2030). Når sluttåret nås uten avtale, avgjøres kampanjen på seierspoeng.

### Startscenario: Forhandlinger under ild (november 2026)

Det nyeste scenariet bygger på situasjonen høsten 2026:

- **Fronten står nesten stille.** Ifølge ISW tok Russland rundt 117 km² de første ti månedene av 2026, mot over 5 300 km² i 2025.
- **Ukraina angriper raffinerier** dypt i Russland i stor skala, med åtte raffinerier truffet på sju dager tidlig i november.
- **Russland sender store angrepsbølger** mot Ukraina: over 2 300 droner og over 80 missiler på én uke.
- **Forhandlinger uten gjennombrudd.** USA, Ukraina og Russland har møttes i flere runder. Russland holder fast på kravene om territorium, og Ukraina vil fryse fronten der den står. Lokale humanitære våpenhviler har forekommet.
- **Mannskapspress på Russland:** tapene er høye, mens rekrutteringen anslås til 24 000–30 000 i måneden.

I spillet er forhandlingsskjermen åpen fra start. Hver måned kommer en forhandlingsrunde som HASTER-telegram, og spillerne må velge om de vil kjøpe seg en bedre posisjon ved fronten, ved bordet, eller begge deler. Fronten settes fra ISW sine kart for november 2026, og lagrene er estimater.

### Prinsipper for diktet innhold

1. **Plausibelt:** hver diktet hendelse bygger på en trend som finnes i dag, som dronekrig, angrep på raffinerier, forhandlinger, opprustning i Europa og spenning rundt Taiwan.
2. **Betingelser, ikke datoer:** diktede hendelser har et tidligste år og krav, akkurat som de historiske.
3. **Fiktive personer i fremtiden:** nye statsledere etter valg i spillet er fiktive profiler. Ekte personer brukes bare i roller de faktisk har hatt.
4. **Merket som fiksjon:** leksikonet og telegrammet viser «Diktet hendelse» på alt etter 2026.
5. **Variasjon:** to lange kampanjer skal ikke ligne hverandre. Hendelsesgeneratoren (under) sørger for det.

### Nye systemer for en lang krig

| System | Slik virker det |
| --- | --- |
| Krigstretthet (0–100) | Stiger per side med tap, mobilisering, økonomisk press og antall år. Over 70 gir press for forhandlinger, over 90 gir krisehendelser |
| Demografi | Tap og utvandring gir varig færre menn i alderen 20–40, og mannskapsreserven krymper år for år |
| Lagrene tar slutt | Russlands sovjetiske lagre gir mindre for hvert år, og produksjonen må ta over. Vestlige lagre tar også slutt, og europeisk industri blir avgjørende |
| Opprustning i Europa | Europeisk granatproduksjon øker år for år hvis holdningen i EU er høy, og gir Ukraina mer over tid |
| Gjeld og fond | Gjeld og inflasjon hoper seg opp. Når Russlands nasjonale velferdsfond er tomt, kommer en budsjettkrise |
| Generasjonsskifte i teknologi | Nye diktede teknologier fra 2027 (tabell under) |
| Valgsykluser | Diktede valg i USA (2028, 2032), i store EU-land, i Ukraina hvis krigsloven oppheves, og i Russland (2030). Hvert valg gir en profil med bonuser og ulemper |

### Våpenhvile og kald fred

Mange kampanjer når en våpenhvile før sluttåret. Da fortsetter spillet i modusen **Kald fred**:

- Fronten fryses som en demarkasjonslinje med demilitarisert sone og observatører på kartet.
- Begge sider ruster opp, og fokustrærne får nye etterkrigsgrener (under).
- **Spenningsnivå (0–100):** stiger med brudd, sabotasje, valg og økonomisk krise. Over 80 kommer krisehendelser, og en side kan velge å bryte våpenhvilen, til en svært høy diplomatisk pris.
- **Gjenoppbygging i Ukraina:** investeringer, flyktninger som kommer hjem og industri som vokser.
- **Russland etter krigen:** sanksjoner lettes gradvis eller ikke i det hele tatt, og veteraner som kommer hjem kan gi uro.
- Ved sluttåret gir økonomi, sikkerhet og allianser seierspoeng.

### Diktede teknologier 2026–2035

| Teknologi | Tidligst | Virkning | Mottrekk |
| --- | --- | --- | --- |
| Jetdroner i stor skala | 2026 | Raskere langtrekkende droner, vanskeligere å skyte ned | Avskjæringsdroner med høyere fart |
| Ukrainske ballistiske missiler | 2027 | Egne angrep langt inn i Russland uten restriksjoner | Russisk luftvern mot ballistiske missiler |
| Dronesvermer med KI | 2027 | +30 % droneeffekt, mindre påvirket av EK | Mikrobølgevåpen |
| Robotbataljoner | 2027 | Ny bataljonstype med ubemannede bakkekjøretøy: få menn, høye tap uten krigstretthet | EK, miner, FPV |
| Undervannsdroner | 2027 | Angrep på skip og havner under vann | Bommer, sonar |
| Hypersoniske missiler i serie | 2027 | −20 % treff for vestlig luftvern mot disse | Nyere Patriot-missiler |
| Laserluftvern | 2028 | Billig avskjæring av droner nær byer | Dårlig vær, kort rekkevidde |
| Mikrobølgevåpen mot droner | 2028 | Stopper små droner i et område | Fiberoptiske droner |
| Autonom logistikk | 2028 | −50 % tap av lastebiler i dronesonen | EK |
| Europeisk satellittnett for samband | 2028 | Ukraina blir uavhengig av én leverandør av satellittsamband | Russisk støysending og antisatellittvåpen |
| KI i stab og målvalg | 2028 | Planleggingsbonus bygges 50 % raskere | Risiko for feil målvalg som hendelse |
| Dronemur langs NATOs østgrense | 2027 | Færre droner og missiler havner i NATO-land | – |

### Diktede hendelser 2026–2035

| ID | Hendelse | Tidligst | Utløses når | Valg eller effekt |
| --- | --- | --- | --- | --- |
| F01 | Energivåpenhvile | 2026 | Store skader på energi hos begge, og forhandlinger pågår | Godta (ingen angrep på energi i 90 dager) · Avslå |
| F02 | Våpenhvile langs fronten | 2027 | Krigstretthet over 70 hos begge, eller sterkt press fra USA og Kina | Godta (Kald fred) · Avslå |
| F03 | Europeisk sikringsstyrke | 2027 | Våpenhvile og koalisjon av villige | Styrker i vest-Ukraina. Russland: protest eller eskalering |
| F04 | Brudd på våpenhvilen | – | Kald fred med spenning over 80 | Gjengjeld · Be megleren gripe inn |
| F05 | Krise i Taiwanstredet | 2027 | Tilfeldig, 8 % sjanse per år | USA flytter luftvern og ammunisjon til Stillehavet: −30 % amerikanske pakker i 12 måneder |
| F06 | Ny krig i Midtøsten | 2026 | Tilfeldig | Oljepris +30 % (mer penger til Russland), Patriot-missiler går til Midtøsten |
| F07 | Global resesjon | 2027 | Tilfeldig | Lavere oljepris, mindre budsjetter, −Vestlig vilje |
| F08 | Oljeprisen kollapser | 2026 | Overproduksjon eller resesjon | Budsjettkrise i Russland |
| F09 | Bankkrise i Russland | 2027 | Inflasjon over 15 %, rente over 18 %, tomt velferdsfond | Redningspakke · Kapitalkontroll · Trykk penger |
| F10 | Presidentvalg i USA | 2028 | November 2028 og 2032 | Fiktiv profil vinner: Atlantiker (+støtte), Isolasjonist (−støtte) eller Forhandler (+press for avtale) |
| F11 | Valg i Ukraina | – | Krigsloven opphevet eller våpenhvile | Sittende president eller fiktiv profil |
| F12 | Presidentvalg i Russland | 2030 | Mars 2030 | Stabilitet, eller fiktiv etterfølger hvis maktoverføring er i gang |
| F13 | Europeisk granatproduksjon på topp | 2027 | Holdning i EU over 60 | +50 % europeiske leveranser av granater |
| F14 | Ukraina inn i EU | 2030 | EU-fremdrift 100 | +økonomi, +moral. Russland protesterer |
| F15 | Invitasjon til NATO | 2028 | NATO-kurs, våpenhvile, holdning i USA over 70 | Stor eskalering hvis Ukraina sier ja |
| F16 | Provokasjon ved baltisk grense | 2026 | Eskalering minst 3, Russland har fokuset Splitt EU | NATO reagerer: +eskalering eller −holdning til Russland |
| F17 | Kabelkutt i Østersjøen | 2026 | Russisk hybridkrig aktiv | Avsløring samler Europa, eller tvil splitter det |
| F18 | Ny russisk mobiliseringsbølge | 2027 | Mannskapsreserven under 20 % og krigstretthet under 60 | Som Delvis mobilisering, men med større utvandring |
| F19 | Demografisk krise i Ukraina | 2027 | Mannskapsreserven under 15 % | Senk alderen igjen · Flere frivillige kvinner · Utenlandske rekrutter |
| F20 | Korrupsjonsskandale i Kreml | 2026 | Korrupsjon over 60 | Rens · Dekk over |
| F21 | Kinesisk våpenhjelp avsløres | 2027 | Grenseløst vennskap og minst 6 sanksjonspakker | Sanksjoner mot Kina. Kina velger å stoppe eller å gå videre |
| F22 | Nytt nordkoreansk korps | 2027 | Pakt med Nord-Korea og mannskapsmangel | Flere soldater, +eskalering |
| F23 | Iran leverer ballistiske missiler | 2026 | Samarbeid med Iran | Flere missiler til Russland, sanksjoner mot Iran |
| F24 | Hetebølge og avlingssvikt | 2027 | Tilfeldig om sommeren | Mindre korneksport, høyere matpriser i verden |
| F25 | Zaporizjzja-kraftverket startes igjen | 2027 | Russisk kontroll og våpenhvile | Krise med IAEA, eskalering |
| F26 | Uro på Krim | 2027 | Krim beleiret og lav stabilitet | Forsterk Krim · Evakuer familier · Hardere kontroll |
| F27 | Gjenoppbyggingskonferanse | 2027 | Våpenhvile | Store investeringer i Ukraina |
| F28 | Ukrainsk våpeneksport | 2028 | Sterk våpenindustri og våpenhvile | +inntekter, +holdning hos kjøperlandene |
| F29 | Rekordangrep mot Kyiv | 2026 | Russisk Shahed-produksjon over 3 000 i måneden | Prøve for luftvernet, +vestlig opinion |
| F30 | Ukrainsk angrep mot Moskva-regionen | 2026 | Dype angrep i Russland | +eskalering, −russisk krigsstøtte eller +trass |
| F31 | Ny militær opposisjon i Russland | 2027 | Lav lojalitet hos generaler og store tap | Ny kupprisiko med en fiktiv general |
| F32 | Russisk atomprøvesprengning | 2027 | Eskalering minst 5 | Sterkt signal, kraftige reaksjoner i verden |
| F33 | Konflikt om satellittsamband | 2026 | Lav holdning i USA eller en hendelse | −15 % koordinering for Ukraina til et alternativ er på plass |
| F34 | Fangeutveksling alle mot alle | – | Forhandlingene er langt fremme | Menn og moral tilbake for begge |
| F35 | Partisankrigen blusser opp | 2027 | Høy motstand i okkuperte områder | Mer sabotasje, russisk undertrykking |
| F36 | Dronesverm-gjennombruddet | 2028 | Dronesvermer med KI | Første store slag med svermer, stor effekt i 30 dager |
| F37 | Fredsavtale undertegnes | – | Forhandlingene er fullført | Epilog etter vilkårene |

### Hendelsesgeneratoren

I tillegg til de skrevne hendelsene lager en generator nye hendelser fra maler med utbyttbare deler. Det gir variasjon i lange kampanjer uten at hver hendelse må skrives for hånd.

| Mal | Utbyttbare deler | Eksempel |
| --- | --- | --- |
| Korrupsjonsskandale i {område} | Område, beløp | Korrupsjonsskandale i innkjøp av droner |
| Sabotasje mot {anlegg} i {region} | Anlegg, region | Sabotasje mot jernbanebro i Belgorod |
| Ny våpenpakke fra {aktør} | Aktør, innhold | Ny pakke fra Tyskland med luftvern |
| Valg i {land}: {profil} vinner | Land, profil | Valg i Polen: Haukete regjering vinner |
| Protester i {by} | By, årsak | Protester i Jekaterinburg mot mobilisering |
| Ulykke ved {anlegg} | Anlegg | Brann ved kruttfabrikk |
| Værhendelse i {region} | Region, type | Tidlig frost i Donbas |
| Avhopper fra {side} | Side, informasjon | Russisk offiser avslører en planlagt offensiv |
| Teknologisk gjennombrudd hos {side} | Side, teknologi | Ukraina får ny drone ut i serie |
| Diplomatisk krise mellom {aktør} og {aktør} | To aktører | Krise mellom Ungarn og EU om sanksjoner |

Regler: vekten følger tilstanden i spillet, samme mal maks én gang per 90 dager, samme kombinasjon maks én gang per kampanje, og rundt én generert hendelse hver 2.–3. uke i lange kampanjer.

### Nye fokusgrener etter 2026

| Side | Gren | Eksempler på fokus |
| --- | --- | --- |
| Ukraina | Etterkrigsforsvar | Pinnsvinstrategi, Befestet grense, Dronemur, Reservehær |
| Ukraina | Gjenoppbygging | Gjenoppbyggingsfond, Hjem til Ukraina, Nye industriparker |
| Ukraina | Våpeneksport | Eksportlisenser, Felles europeiske prosjekter |
| Russland | Ny generasjon hær | Lærdom fra krigen, Robotbataljoner, Ny stridsvogngenerasjon |
| Russland | Økonomisk omstilling | Fra krigsøkonomi til sivil, Demobilisering, Nye handelspartnere |
| Russland | Etterfølger | Planlagt maktoverføring, Elitens pakt, Ny kurs |

### Balanse etter 2026

Det finnes ingen historie å kalibrere mot etter 2026, så balansen måles med AI mot AI. Målet er variasjon: innen 2030 bør 40–60 % av kampanjene ha endt i våpenhvile eller avtale, 20–30 % fortsatt være i krig, og resten ha endt med at én side har kollapset.

### Kilder for scenariet 2026

- [Al Jazeera, 6. november 2026: Russia’s land gains in Ukraine dwindle](https://www.aljazeera.com/news/2026/11/6/in-ukraine-russias-territorial-gains-dwindle-as-its-diesel-goes-unsold)
- [ISW, Russian Offensive Campaign Assessment, 12. november 2026](https://www.criticalthreats.org/analysis/russian-offensive-campaign-assessment-november-12-2026)
- [Kyiv Independent om forhandlingene i Genève, februar 2026](https://kyivindependent.com/ukraine-russia-begin-second-day-of-geneva-talks/)

## 32. Sjøkrig

Skip, sjødroner og russisk kontroll i hver sjøsone ved start av hvert scenario står under **Sjøstyrker ved start** i fanen Data og lister.

Svartehavet og Azovhavet er en egen front. Den som kontrollerer sjøen, kan blokkere havner, true med landgang og skyte kryssermissiler fra trygg avstand. Russland har en stor flåte. Ukraina har nesten ingen, men kan presse flåten tilbake med missiler fra land og billige maritime droner. Den asymmetrien er kjernen i sjøkrigen.

### Sjøsoner

| Sone | Viktige havner | Betydning |
| --- | --- | --- |
| Odesa-bukta | Odesa, Tsjornomorsk, Pivdennyj | Ukrainas viktigste eksporthavner |
| Donaumunningen | Izmail, Reni | Eksport via Donau når Odesa er blokkert |
| Slangeøya | – | Kontroll over vestlige skipsruter |
| Vest-Krim | Sevastopol, Jevpatorija | Svartehavsflåtens hovedbase |
| Sør-Krim | Feodosija, Jalta | Flåtens reservehavner |
| Kertsjstredet | Kertsj, Port Kavkaz | Broen og ferjene til Krim |
| Nordlige Azovhav | Mariupol, Berdjansk | Forsyning langs landkorridoren |
| Sørlige Azovhav | Jejsk, Temrjuk | Russisk bakland |
| Novorossijsk | Novorossijsk | Flåtens tilfluktshavn hvis Sevastopol blir for farlig |
| Sentrale Svartehavet | – | Åpent hav, utskytingsområde for Kalibr |
| Sørvestlige Svartehavet | Constanța, Varna | Nøytrale NATO-kyster, skipsfart til Ukraina |
| Bosporus | Istanbul | Inngangen til Svartehavet, styres av Tyrkia |

### Sjøkontroll

Hver side har en kontroll fra 0 til 100 % i hver sone, regnet ut fra sjømakt som kan virke der.

```text
sjømakt = sum over skip(kampverdi)
         + kystmissilbatterier innen rekkevidde × 10
         + maritime droner tilgjengelig × 2
         + luftkontroll over sonen × 0,5
         − minefare i sonen × 5

kontroll = egen sjømakt / (egen + motstanderens sjømakt)
```

| Kontroll | Hva det gir |
| --- | --- |
| Over 30 % | Egne handelsskip kan seile med akseptabel risiko |
| Over 60 % | Blokade av motstanderens havner, og landgang blir mulig |
| Over 80 % | Skip kan skyte kryssermissiler fra sonen uten risiko |

Ukraina trenger ikke kontroll for å vinne sjøkrigen. Det holder å nekte Russland kontroll: holdes russisk kontroll under 60 % i Odesa-bukta, kan ikke Russland blokkere havnene.

### Bosporus og Montreux-konvensjonen

Ved krigsutbrudd får Tyrkia en hendelse om å stenge strædene for krigsskip fra sidene som er i krig, slik det skjedde i 2022. Når strædene er stengt:

- Svartehavsflåten kan ikke forsterkes med skip fra andre russiske flåter. Tapte skip kan bare erstattes av skip som bygges i Svartehavet.
- Ukraina kan ikke få krigsskip levert sjøveien, for eksempel minesveipere fra vestlige land.
- NATO-skip kan bare være i Svartehavet i korte perioder og i begrenset antall.

### Skip

| Klasse | Side | Eksempel | Rolle | Kampverdi | Luftvern | Kryssermissiler | Sårbarhet |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Krysser | RU | Moskva | Flaggskip, langtrekkende luftvern | 40 | Sterkt | Nei | Stor og lett å finne |
| Fregatt | RU | Admiral Makarov | Kalibr, luftvern, eskorte | 25 | Middels | 8 Kalibr | Middels |
| Missilkorvett | RU | Bujan-M | Kalibr fra kort hold | 12 | Svakt | 8 Kalibr | Høy for droner |
| Patruljeskip | RU | Bykov-klassen | Patrulje og blokade | 10 | Svakt | Nei | Høy for droner |
| Landgangsskip | RU | Ropucha-klassen | Landgang, transport til Krim | 8 | Svakt | Nei | Høy |
| Ubåt | RU | Kilo-klassen | Kalibr fra under vann | 20 | – | 4 Kalibr | Lav på sjøen, høy i havn |
| Minesveiper | Begge | – | Rydder miner | 4 | Svakt | Nei | Middels |
| Patruljebåt | UA | Gjurza-klassen | Kystpatrulje, elver | 4 | Svakt | Nei | Høy |
| Fregatt | UA | Hetman Sahajdatsjnyj | Flaggskip ved start (senket av egne i 2022) | 15 | Svakt | Nei | Høy |

Skip ligger i havn eller i en sone, og havner kan angripes. Et skip i havn er lettere å treffe med missiler, men tryggere mot droner hvis havnen har bommer.

### Ukraina: sjønektelse uten flåte

| Våpen | Rekkevidde | Brukes mot | Merknad |
| --- | --- | --- | --- |
| Neptune fra land | Rundt 280 km | Skip | Krever at skipet er identifisert |
| Harpoon fra land | Rundt 120 km | Skip nær kysten | Vestlig leveranse |
| Maritime droner | Rundt 800 km | Skip, havner, broer | Billige, kan gjentas, tilpasningssyklus (kapittel 19) |
| Undervannsdroner | Diktet fra 2027 | Skip og havner | Se kapittel 31 |
| Missiler fra fly | Rundt 250 km | Skip i havn, hovedkvarter | Storm Shadow mot Sevastopol |

Ukrainske angrep gir motmiddelpoeng til Russland: bommer i havnene, flere patruljer, helikoptre med maskingevær og luftvern på skipene.

### Russland: hva flåten kan gjøre

- **Kalibr-angrep:** skip og ubåter skyter kryssermissiler mot mål over hele Ukraina. Angrep fra en sone med under 80 % kontroll gir risiko for at skipet blir funnet og angrepet.
- **Blokade:** med over 60 % kontroll i Odesa-bukta og Donaumunningen stopper sjøeksporten fra Ukraina. Ukraina må da bruke jernbane og Donau, med mye lavere kapasitet.
- **Trussel om landgang:** når landgangsskip er i en sone med over 60 % kontroll, må Ukraina holde styrker ved kysten. Hvis ikke, får landgangen bonus. Det binder ukrainske bataljoner rundt Odesa, slik som i 2022.
- **Flytte flåten:** hvis Sevastopol blir for farlig, kan flåten flyttes til Novorossijsk (hendelse H22). Det gjør flåten tryggere, men gir den mindre kontroll i vest.

### Sjøminer

- Begge sider kan legge miner i en sone (nivå 0–5). Ukraina kan minelegge kysten ved Odesa mot landgang, Russland kan minelegge skipsruter.
- Miner gir risiko for alle skip, også nøytrale. Drivende miner kommer som tilfeldige hendelser og kan treffe skip utenfor Ukraina.
- Rydding gjøres med minesveipere. Romania, Bulgaria og Tyrkia kan rydde i sine egne farvann gjennom en hendelse om felles minerydding.
- Miner langs egen kyst gir også −kapasitet i egne havner.

### Handel og kornkorridor

```text
eksport over sjø = havnekapasitet × kontrollfaktor × (1 − minefare) × forsikringsfaktor

kontrollfaktor    = 1 hvis egen kontroll er over 30 %, ellers egen kontroll / 30
forsikringsfaktor = synker når skip er truffet de siste 30 dagene
```

- Kornavtalen (hendelse H10) gir trygg passasje uansett kontroll så lenge den varer.
- Uten avtale kan Ukraina lage sin egen korridor (fokuset Egen kornkorridor) når russisk kontroll er presset ned.
- Russiske angrep på havnene i Odesa og Izmail senker havnekapasiteten og må repareres.

### Landgang

1. **Forberedelse (14 dager):** marineinfanteri og landgangsskip samles. Motstanderen kan oppdage det via etterretning.
2. **Overfart:** hvert landgangsskip har en sjanse for å bli truffet av kystmissiler og maritime droner på veien. Et skip som synker, tar med seg bataljonen om bord.
3. **Landgang:** −60 % angrep første døgn. Bare kystprovinser med egnet strand kan brukes.
4. **Brohode:** forsyning går over sjøen og begrenses av antall skip. Når brohodet når en havn eller vei inn i landet, normaliseres forsyningen.

Små raid fra sjøen, som ukrainske angrep mot Krim-kysten, er spesialoperasjoner (kapittel 20) med maritime droner og båter.

### Elver og Dnipro-deltaet

- Små båter kan operere på Dnipro og i deltaet ved Kherson. De gjør det mulig å ta øyer og holde små brohoder, som ved Krynky.
- Donau er en egen eksportrute til Izmail og Reni. Russland kan angripe havnene med droner, men må holde seg unna rumensk luftrom for å unngå eskalering.

### Ordrer for skip

| Ordre | Hva skjer |
| --- | --- |
| Patruljer sone | Øker egen kontroll i sonen |
| Blokade | Stopper skipsfart til motstanderens havner i sonen |
| Eskorte | Beskytter handelsskip eller landgangsskip |
| Kalibr-angrep | Skyter kryssermissiler mot valgte mål |
| Landgang | Starter landgang i en valgt kystprovins |
| Legg miner | Legger miner i sonen |
| Rydd miner | Rydder miner i sonen |
| Til havn | Trekker skipet inn i nærmeste egne havn |

### Det spilleren ser

- Kartmodusen **Sjø** farger sonene etter kontroll og viser havner med kapasitet, minefelt som skravur og handelsskip som beveger seg.
- Skip vises som små 3D-modeller med kjølvann, og maritime droner som små raske båter (kapittel 27).
- Sjøpanelet viser alle skip, ordrer, Kalibr-lager og eksport over sjø den siste måneden.

Skipsklasser legges i `equipment.json` med kategorien naval, og sonene i `sea-zones.json`.

## 33. Luftkrig

Lager, tilførsel og bruk av luftvernmissiler per scenario, og de russiske angrepene ved start, står under **Luftvernmissiler ved start** i fanen Data og lister.

Ingen av sidene har full kontroll over luftrommet. Luftvernet på begge sider holder flyene unna fronten, og derfor handler luftkrigen mest om missiler, droner og glidebomber, og om å beskytte egne byer, energi og flybaser. Spilleren styrer luftkrigen på tre måter: skvadroner med oppdrag, luftvern med prioriteringer, og angrepsbølger.

### Luftområder

Kartet er delt i 19 luftområder. Hvert område har en luftkontroll fra 0 til 100 % per side.

| Gruppe | Luftområder |
| --- | --- |
| Ukraina | Kyiv, Nord, Kharkiv, Donbas, Zaporizjzja, Kherson, Odesa, Sentral, Vest |
| Krim og havet | Krim, Vestlige Svartehav, Østlige Svartehav |
| Russland og Belarus | Belgorod og Kursk, Brjansk og Voronezj, Rostov, Moskva-regionen, Volga, Belarus |
| Fjernt | Strategisk dybde (flybaser i nord og øst, bare på det strategiske kartet) |

```text
luftmakt  = jagerfly på luftherredømme × luftkampverdi × (1 + 0,2 med luftbåren radar)
          + luftvernets dekning i området × 0,5
          − egne tap siste 7 dager × 0,2

luftkontroll = egen luftmakt / (egen + motstanderens luftmakt)
```

| Luftkontroll | Status | Virkning |
| --- | --- | --- |
| Over 70 % | Luftoverlegenhet | +20 % i kamp, trygg nærstøtte og glidebomber, helikoptre kan operere |
| 30–70 % | Omstridt | Fly og helikoptre får høyere tap. Glidebomber kan brukes fra avstand |
| Under 30 % | Luftnektelse | Egne fly får svært høye tap, nærstøtte er nesten umulig |

### Skvadroner og oppdrag

Fly samles i skvadroner på 12–16 fly. Hver skvadron har en flybase, et luftområde og et oppdrag. Avstanden fra basen til området må være innenfor flyets aksjonsradius. Lenger unna betyr færre tokt.

| Oppdrag | Hva det gjør | Typiske fly | Risiko |
| --- | --- | --- | --- |
| Luftherredømme | Øker luftkontrollen og skyter ned fiendtlige fly | Su-35, Su-30SM, MiG-29, F-16 | Luftkamp |
| Avskjæring | Skyter ned kryssermissiler og droner over eget område | F-16, MiG-29, Su-27, helikoptre mot droner | Lav |
| Nærstøtte | +angrep for bakkestyrker i en provins | Su-25, Ka-52, Mi-28 | Høy over frontens luftvern |
| Glidebomber | Angriper forsvarslinjer fra 40–70 km | Su-34, og fly med JDAM-ER på ukrainsk side | Middels |
| Undertrykking av luftvern | Angriper radarer og luftvern | Fly med antiradarmissiler (HARM, Kh-31P) | Høy |
| Langtrekkende angrep | Kryssermissiler fra fly | Su-24 med Storm Shadow, Tu-95 og Tu-22M3, MiG-31K med Kinzhal | Lav til middels |
| Rekognosering | Finner og identifiserer mål | Rekognoseringsfly og store droner | Middels |
| Luftbåren radar | +luftkontroll og bedre luftvern i området | A-50 | Lav, men et svært verdifullt mål |
| Transport | Flytter forsyning eller gjør luftlandsetting | Il-76, Mi-8 | Høy nær fronten |

Spilleren gir oppdrag ved å dra en skvadron fra luftpanelet til et luftområde og velge oppdrag.

### Tokt, beredskap og tap

```text
tokt per dag     = klare fly × toktfaktor (2 normalt, 1 i dårlig vær, 0,5 fra skadet base)
beredskap        = synker med 5 % per tokt, stiger med 10 % per dag på bakken
tapssjanse/tokt  = grunnrisiko × (fiendtlig luftvern i området / 100)
                   × (1 − egen undertrykking av luftvern) × (1 − egen EK) + luftkamp
```

- **Piloter** er en egen ressurs. Tap av piloter er varige, og nye tar tid å lære opp. Piloter til vestlige fly trenger 6–9 måneders opplæring.
- **Vedlikehold:** fly med lav pålitelighet og vestlige fly uten verksted i nærheten har lavere beredskap.

### Flybaser

| Egenskap | Betydning |
| --- | --- |
| Kapasitet | Hvor mange skvadroner basen kan huse |
| Rullebane (0–100 %) | Under 50 % halveres toktene. Repareres på 1–7 dager |
| Beskyttede hangarer (0–3) | Hvor mange fly som overlever angrep på bakken |
| Luftvern | Beskyttelse mot missiler og droner |

- Spilleren kan **spre** flyene på flere baser og veistrekninger: −50 % tap ved angrep på basen, men −20 % tokt.
- Strategiske bombefly står langt inne i Russland og er bare sårbare for langtrekkende droner og spesialoperasjoner (som Operasjon Spiderweb).
- Å angripe flybaser er ofte bedre enn å møte flyene i lufta. Det gjør flybasene til viktige mål for ATACMS, Storm Shadow og langtrekkende droner.

### Luftvern i detalj

- **Lag på lag:** lang rekkevidde (Patriot, S-400), mellomlang (IRIS-T, NASAMS, Buk), kort (Gepard, Tor, Pantsir), mobile grupper og avskjæringsdroner. Kartmodusen viser dekningen som sirkler.
- **Prioriteringer:** spilleren fordeler luftvernet med glidebrytere mellom byer, energi, front, industri og flybaser. Det er her de vanskelige valgene tas, fordi det aldri er nok.
- **Skyteregel:** Spar (ett avskjæringsmissil per trussel) eller Sikker (to). Sikker gir høyere treffsjanse, men lageret tar slutt dobbelt så fort.
- **Lave kryssermissiler** oppdages senere enn droner og gir mindre tid til å reagere. Luftbåren radar gir mer tid.
- **Skyt og flytt:** et batteri som står lenge på samme sted etter å ha skutt, blir lettere å finne og kan bli angrepet med ballistiske missiler.
- **Kostnadskrigen:** statistikken viser hva begge sider har brukt på angrep og avskjæring, så spilleren ser om forholdet er bærekraftig.

### Angrepsbølger

Store angrep med droner og missiler planlegges i en egen bølgeplanlegger.

1. **Velg mål:** kraftverk, transformatorstasjoner, raffinerier, flybaser, fabrikker, depoter eller byer.
2. **Sett sammen bølgen:** antall angrepsdroner, lokkedroner, jetdroner, kryssermissiler og ballistiske missiler. Lokkedroner bruker opp motstanderens avskjæringsmissiler.
3. **Velg tidspunkt og ruter:** natt er standard. Ruter rundt kjent luftvern gir færre nedskytinger, men bare der etterretningen er god.
4. **Prognose:** planleggeren viser forventet antall nedskytinger ut fra kjent luftvern, med usikkerhet.
5. **Resultat:** hver trussel følges langs ruten gjennom luftvernets dekning. Begge sider får telegram: hvor mange som ble skutt ned, hva som ble truffet og skaden.

Forsvareren får et HASTER-telegram før store bølger hvis etterretningen ser oppbyggingen, og kan flytte luftvern, sende jagerfly eller sette ut mobile grupper.

Ukraina bruker det samme systemet mot russiske raffinerier og flybaser. Russland må da spre luftvernet over et enormt område, som gjør luftvernet svakere ved fronten. Den avveiningen er en av de viktigste i spillet.

### Helikoptre

- Angrepshelikoptre ligger i bakhold bak fronten og angriper pansrede kolonner med panservernmissiler fra avstand. De er svært farlige for mekaniserte angrep uten luftvern.
- De er sårbare for bærbart luftvern og, nær fronten, for droner.
- Transporthelikoptre flytter spesialstyrker og sårede, og brukes i luftlandsetting (kapittel 8).

### Droner og elektronisk krigføring i lufta

- Rekognoseringsdroner gir mål til artilleriet og er et hovedmål for luftvern og EK på kort hold.
- GPS-forstyrrelser senker treffsikkerheten for GPS-styrte våpen som JDAM, GLSDB og GMLRS (kapittel 19).
- Fly kan bære egne støysendere som senker tapene mot luftvern.

### Vær og natt

- Dårlig vær halverer toktene og svekker droner.
- De fleste store angrepsbølger kommer om natten. Luftvern med god radar er like effektivt om natten, mens mobile grupper og jagerfly uten nattutstyr er svakere.

### Det spilleren ser

- Kartmodusen **Luft** farger luftområdene etter kontroll og viser luftvernets dekning, flybaser og skvadroner.
- Luftpanelet viser alle skvadroner med oppdrag, beredskap, tap og piloter.
- Bølgeplanleggeren åpnes fra luftpanelet.
- Fly vises som små silhuetter, og missiler og droner som spor over kartet (kapittel 27).

### Startverdier (omtrentlige, må kvalitetssikres)

|  | Ukraina 2022 | Russland 2022 (nær Ukraina) |
| --- | --- | --- |
| Kampfly | 6–8 skvadroner (MiG-29, Su-27, Su-24, Su-25) | 20–25 skvadroner |
| Angrepshelikoptre | 2–3 skvadroner | 8–10 skvadroner |
| Luftvern med lang og mellomlang rekkevidde | Sovjetiske S-300 og Buk, begrenset med missiler | S-400, S-300 og Buk i stort antall |
| Strategiske bombefly | Ingen | Tu-95, Tu-160 og Tu-22M3 fra baser langt inne i Russland |

Verdiene ligger i scenariofilene og settes endelig ut fra åpne kilder. Luftområdene ligger i `air-zones.json`.

## 34. Generaler og rådgivere

Kapittel 15 beskriver hvordan ledere, rådgivere og generaler virker. Dette kapitlet er selve listen: hvem som er med, hvilke stillinger de kan ha, hva de gir, og hva som kan få dem til å gå. Tallene er startverdier for `advisors.json` og `generals.json` og balanseres i fase 10. Stillinger og datoer er hentet fra åpne kilder fram til november 2026 og må kvalitetssikres før de legges inn.

### Regler for ekte personer

- **Bare roller de faktisk har hatt.** En person kan bare settes inn i stillinger vedkommende har hatt i virkeligheten. Tidspunktet er derimot fritt: Fedorov kan bli forsvarsminister allerede i 2024 hvis kravene er oppfylt, men han kan aldri bli øverstkommanderende.
- **Krav før utnevnelse.** Hver person har et tidligste år og krav til rang, erfaring eller situasjon. Drapatyj kan for eksempel først bli øverstkommanderende etter å ha ledet en operativ gruppe i minst 90 dager.
- **Én stilling om gangen.** Budanov kan være etterretningssjef eller sitte i presidentkontoret, ikke begge.
- **Fiktive etterfølgere.** Når de ekte navnene for en stilling er brukt opp, eller krigen går forbi november 2026, lager generatoren en fiktiv person. Gerasimovs etterfølger er derfor alltid fiktiv.
- **Ingen tilfeldig død for ekte personer.** Ekte personer kan bli såret og være ute i 30–120 dager etter angrep på kommandoplasser, men dør bare gjennom egne hendelser, som flystyrten etter Wagner-oprøret. Fiktive generaler kan falle.
- **Tegnede portretter** og nøkterne beskrivelser (kapittel 30).

### Historisk og fri modus

|  | Historisk modus | Fri modus |
| --- | --- | --- |
| Hvem utnevnes | AI-en og forslagene til spilleren drar mot de historiske personene i rekkefølge | Alle som oppfyller kravene |
| Når noen går | Nær det historiske tidspunktet hvis situasjonen ligner, ellers utløst av resultater og spenning | Utløst av resultater, spenning, lojalitet og skandaler |
| Eksempel | Mislykkes sommeroffensiven, øker sjansen for at Zaluzjnyj byttes ut vinteren etter | Zaluzjnyj kan sitte hele krigen hvis han vinner og spenningen holdes nede |

### Profilformat

```json
{
  "id": "ua_fedorov",
  "name": { "no": "Mykhajlo Fedorov", "en": "Mykhailo Fedorov" },
  "side": "UA",
  "roles": ["defence_minister"],
  "historical": [{ "role": "defence_minister", "from": "2026-01-14", "to": "2026-07-16" }],
  "available": { "minYear": 2023, "requires": { "any": ["tech:drones>=3"] } },
  "skill": 4,
  "traits": ["digital_reformer"],
  "popularity": 70,
  "faction": "reformers",
  "rivals": ["ua_syrskyi"],
  "onDismiss": { "warSupport": -8, "event": "ua_minister_protests" }
}
```

`historical` brukes bare i historisk modus. Russiske personer har `loyalty` i stedet for `popularity` (kapittel 15).

### Nye egenskaper i dette kapitlet

| Egenskap | Virkning |
| --- | --- |
| Reformator | Reformfokus går 20 % raskere, −10 % straff for omorganisering |
| Administrator | −10 % kostnad for stab og trening, ingen kampbonus |
| Systemets mann | +15 lojalitet, men adapsjonssyklusen går 10 % saktere |
| Populær hos militærbloggere | +5 moral i egne formasjoner, avskjed gir −5 stabilitet i Russland |
| Digital reformator (rådgiver) | +20 % droneproduksjon, +10 % forskningsfart for ubemannede systemer |
| Luftvernsjef | +10 % treff mot kryssermissiler og droner |
| Sjødronesjef | +20 % effekt av sjødroner mot skip |
| Diplomat (rådgiver) | +10 % politisk kapital per uke og 15 % kortere nedkjøling på diplomatiske handlinger (kapittel 45) |

### Ukraina: politiske rådgivere

| Plass | Person | I virkeligheten | Bonus | Ulempe eller risiko |
| --- | --- | --- | --- | --- |
| Forsvarsminister | Oleksij Reznikov | 2021–sept. 2023 | Våpenpakker kommer 10 % raskere | Innkjøpsskandale kan utløses ved høy korrupsjon |
| Forsvarsminister | Rustem Umerov | sept. 2023–juli 2025 | Fangeutvekslinger og diplomati med Tyrkia og Golfstatene koster 25 % mindre | Ingen produksjonsbonus |
| Forsvarsminister | Denys Sjmyhal | juli 2025–jan. 2026 | +10 % effektivitet i forsvarsbudsjettet | Ingen |
| Forsvarsminister | Mykhajlo Fedorov | jan.–juli 2026 | Digital reformator, og beslutningen Steng Starlink for Russland | Spenningen med øverstkommanderende øker hver uke. Avskjed gir protester og −8 krigsstøtte |
| Forsvarsminister | Jevhenij Khmara | aug. 2026– | −10 korrupsjon, +15 % kontraetterretning | Lite kjent: ingen krigsstøttebonus |
| Statsminister | Denys Sjmyhal | 2020–juli 2025 | Stabil budsjettstyring: −10 % inflasjon fra underskudd | Ingen |
| Statsminister | Julija Svyrydenko | juli 2025–juli 2026 | Råvareavtalen med USA: +5 amerikansk vilje | Ingen |
| Statsminister | Serhij Koretskyj | juli 2026– | Energileder: reparasjon av kraftverk og gassanlegg går 25 % raskere | Ny i politikken: −10 % politisk kapital de første 60 dagene |
| Presidentkontoret | Andrij Jermak | 2020–nov. 2025 | Beslutninger koster 20 % mindre politisk kapital, +diplomati med USA | Skandalehendelse ved høy korrupsjon: han går av og krigsstøtten faller |
| Presidentkontoret | Kyrylo Budanov | jan. 2026– | Fredsforhandlinger: +15 % sjanse for fremgang i samtaler | Kan ikke samtidig være etterretningssjef |
| Utenriksminister | Dmytro Kuleba | 2020–sept. 2024 | +10 % effekt av sanksjonskampanjer. Diplomat | Ingen |
| Utenriksminister | Andrij Sybiha | sept. 2024– | +10 % sjanse for nye sikkerhetsavtaler. Diplomat | Ingen |
| Etterretningssjef | Kyrylo Budanov (HUR) | 2020–jan. 2026 | +25 % sjanse for spesialoperasjoner, langtrekkende droneangrep i Russland koster mindre | Store raid gir Russland høyere eskalering |
| Etterretningssjef | Oleh Ivasjtsjenko (HUR) | jan. 2026– | +20 % etterretning om russiske reserver | Mindre bonus til store operasjoner enn Budanov |
| Etterretningssjef | Vasyl Maljuk (SBU) | 2022–jan. 2026 | +20 % sjanse for sabotasje dypt i Russland og for operasjoner mot Kertsj-brua | Ingen |
| Sentralbanksjef | Kyrylo Sjevtsjenko | 2020–okt. 2022 | Mer rom for pengetrykking i krisen | Høyere inflasjon |
| Sentralbanksjef | Andrij Pysjnyj | okt. 2022– | −20 % inflasjon, stabil valuta | Mindre rom for pengetrykking |

### Ukraina: overkommandoen

Overkommandoen er øverstkommanderende, generalstabssjefen og grensjefene. Den er ikke en del av de seks rådgiverplassene. Øverstkommanderende gir egenskapene sine til hele hæren med halv styrke, generalstabssjefen påvirker planlegging og reformer, og grensjefene gir bonus til sin gren.

| Stilling | Person | I virkeligheten | Ferdighet | Egenskaper |
| --- | --- | --- | --- | --- |
| Øverstkommanderende | Valerij Zaluzjnyj | juli 2021–feb. 2024 | 5 | Planlegger, Inspirerende, Forsvarsekspert. Svært populær, noe som øker spenningen med presidenten |
| Øverstkommanderende | Oleksandr Syrskyj | feb. 2024–juli 2026 | 4 | Offensiv doktrine, Byspesialist. Populariteten hos soldatene faller ved store tap |
| Øverstkommanderende | Mykhajlo Drapatyj | juli 2026– | 4 | Forsvarsekspert, Inspirerende, Reformator |
| Generalstabssjef | Serhij Sjaptala | 2021–feb. 2024 | 3 | Planlegger |
| Generalstabssjef | Anatolij Barhylevytsj | feb. 2024–mars 2025 | 2 | Administrator |
| Generalstabssjef | Andrij Hnatov | mars 2025–juli 2026 | 4 | Planlegger, Elvekrysser |
| Generalstabssjef | Ihor Skybiuk | juli 2026– | 4 | Luftlandsetter, Inspirerende |
| Landstyrkene | Syrskyj (2019–2024), Oleksandr Pavljuk (2024), Drapatyj (2024–2025), Hennadij Sjapovalov (2025–2026), Svjatoslav Zajets (sept. 2026–) | Se navnene | 2–4 | Bonus til trening og nye formasjoner |
| Luftstyrkene | Mykola Olesjtsjuk (2021–aug. 2024), Anatolij Kryvonozjko (aug. 2024–) | Se navnene | 3 | Luftvernsjef |
| Marinen | Oleksij Neizjpapa | 2021– | 4 | Sjødronesjef |
| Luftangrepsstyrkene | Ihor Skybiuk (til juni 2025), Oleh Apostol (juni 2025–) | Se navnene | 4 | Luftlandsetter |
| Ubemannede systemer | Vadym Sukharevskyj (2024–2025), Robert Brovdi «Madjar» (juni 2025–) | Se navnene | 3 og 5 | Dronepioner |

### Ukraina: feltgeneraler

Rundt 90 av de 100 generalene per side er fiktive. Disse er ekte:

| Person | Roller i virkeligheten | Ferdighet | Egenskaper |
| --- | --- | --- | --- |
| Oleksandr Pavljuk | Forsvaret av Kyiv oblast (2022), landstyrkene (2024) | 3 | Forsvarsbygger |
| Oleksandr Tarnavskyj | Operativ-strategisk gruppe Tavria (2023) | 3 | Forsvarsekspert |
| Jurij Sodol | Marineinfanteriet, Felles styrker (feb.–juni 2024) | 3 | Elvekrysser |
| Andrij Biletskyj | 3. angrepsbrigade, 3. armékorps | 4 | Offensiv doktrine, Byspesialist, Inspirerende |
| Oleh Apostol | 95. luftangrepsbrigade, luftangrepsstyrkene | 4 | Luftlandsetter, Forsvarsekspert |
| Robert Brovdi | 414. brigade «Madjars fugler», ubemannede systemer | 5 | Dronepioner, Inspirerende |
| Svjatoslav Zajets | 20. armékorps (2026), landstyrkene | 3 | Dronepioner, Planlegger |
| Mykhajlo Drapatyj | Felles styrker og gruppe Khortytsia (2025–2026) | 4 | Forsvarsekspert |

### Russland: politiske rådgivere

| Plass | Person | I virkeligheten | Bonus | Ulempe eller risiko |
| --- | --- | --- | --- | --- |
| Forsvarsminister | Sergej Sjojgu | 2012–mai 2024 | +10 lojalitet hos generalene | +10 korrupsjon. Wagner-misnøyen øker hver måned han sitter |
| Forsvarsminister | Andrej Belousov | mai 2024– | +10 % produksjonseffektivitet, −10 korrupsjon | Utrenskninger: −5 lojalitet hos generalene de første 60 dagene |
| Statsminister | Mikhail Misjustin | 2020– | +10 % skatteinngang | Ingen |
| Presidentkontoret | Anton Vajno (leder) | 2016– | +5 stabilitet | Ingen |
| Presidentkontoret | Sergej Kirijenko (første nestleder) | 2016– | Raskere integrering av okkuperte områder | Ingen |
| Utenriksminister | Sergej Lavrov | 2004– | +15 % effekt av diplomati med Kina, India og Det globale sør. Diplomat | Ingen bonus mot Vesten |
| Etterretningssjef | Igor Kostjukov (GRU) | 2018– | +20 % sjanse for sabotasje i Europa | Avsløringer øker Vestlig vilje |
| Etterretningssjef | Aleksandr Bortnikov (FSB) | 2008– | +20 % kontraetterretning, lavere kupprisiko | Ingen |
| Sentralbanksjef | Elvira Nabiullina | 2013– | Holder inflasjonen nede | Høy rente bremser den sivile økonomien |

### Russland: overkommandoen

| Stilling | Person | I virkeligheten | Ferdighet | Egenskaper |
| --- | --- | --- | --- | --- |
| Sjef for operasjonen | Aleksandr Dvornikov | april–juni 2022 (rapportert, aldri bekreftet offisielt) | 3 | Artillerist, Hensynsløs |
| Sjef for operasjonen | Sergej Surovikin | okt. 2022–jan. 2023 | 4 | Forsvarsbygger, Planlegger. Bånd til Wagner: fjernes hvis oprøret skjer |
| Sjef for operasjonen | Valerij Gerasimov | jan. 2023– | 3 | Systemets mann, Forsiktig |
| Generalstabssjef | Valerij Gerasimov | 2012– | 3 | Systemets mann. Pensjonshendelse kan komme fra høsten 2026 |
| Landstyrkene | Oleg Saljukov (2014–mai 2025), Andrej Mordvitsjev (mai 2025–) | Se navnene | 2 og 4 | Bonus til trening og nye formasjoner |
| Luftstyrkene (VKS) | Sergej Surovikin (2017–2023), deretter Viktor Afzalov og senere Aleksandr Tsjajko | Se navnene | 3 | Bonus til glidebomber og luftoperasjoner |
| Marinen | Nikolaj Jevmenov (2019–2024), Aleksandr Mojsejev (2024–) | Se navnene | 2 og 3 | Bonus til ubåter og kryssermissiler fra sjøen |
| Svartehavsflåten | Igor Osipov (2019–2022), Viktor Sokolov (2022–2024) | Se navnene | 2 | Ingen |
| Luftbårne styrker | Andrej Serdjukov (2016–juni 2022), Mikhail Teplinskij (juni 2022–) | Se navnene | 2 og 4 | Luftlandsetter |
| Ubemannede systemer | Denis Ljamin | aug. 2026– | 3 | Dronepioner |
| Bakre tjenester | Valerij Solodtsjuk (viseforsvarsminister) | aug. 2026– | 3 | Logistiker |

### Russland: grupperinger

| Gruppering | Sjefer i virkeligheten, i rekkefølge |
| --- | --- |
| Tsentr | Aleksandr Lapin (2022), Andrej Mordvitsjev (2023–mai 2025), Valerij Solodtsjuk (mai 2025–aug. 2026), Andrej Ivanajev (aug. 2026–) |
| Vostok | Rustam Muradov (2022–2023), Andrej Ivanajev (til aug. 2026), Pjotr Bolgarev (aug. 2026–, fungerende) |
| Sever | Aleksandr Lapin (2024–2025), Jevgenij Nikiforov (aug. 2025–) |
| Zapad, Jug og Dnepr | Zapad: Andrej Sytsjovoj (2022), Jevgenij Nikiforov (2023–feb. 2024). Jug: Sergej Surovikin (2022), Sergej Kuzovlev (2023–2024), Gennadij Anasjkin (mai–nov. 2024), Aleksandr Sanchik (nov. 2024–). Dnepr: Oleg Makarevitsj (2023), Mikhail Teplinskij (okt. 2023–). Ukjente perioder bruker fiktive sjefer (se Kommandører ved start i fanen Data og lister) |

### Russland: feltgeneraler og andre ledere

| Person | Roller i virkeligheten | Ferdighet | Egenskaper |
| --- | --- | --- | --- |
| Ivan Popov | 58. armé (2022–juli 2023) | 4 | Forsvarsekspert, Inspirerende |
| Rustam Muradov | Gruppering Vostok (2022–2023) | 2 | Hensynsløs |
| Aleksandr Lapin | Gruppering Tsentr (2022), Sever (2024–2025) | 3 | Forsiktig |
| Mikhail Teplinskij | Luftbårne styrker, gruppering Dnepr | 4 | Luftlandsetter, Forsvarsekspert, Populær hos militærbloggere |
| Andrej Mordvitsjev | 8. armé (Mariupol), gruppering Tsentr (Avdiivka) | 4 | Byspesialist, Hensynsløs |
| Jevgenij Prigozjin | Wagner | 4 | Byspesialist, Hensynsløs. Styrer Wagners makt og tilfredshet (kapittel 16) |
| Dmitrij Utkin | Wagner, feltsjef | 3 | Offensiv doktrine |
| Ramzan Kadyrov | Tsjetsjenia | – | Gir tsjetsjenske styrker gjennom fokus, krever penger og frihet |
| Apti Alaudinov | Akhmat-styrkene | 3 | Inspirerende for tsjetsjenske enheter |

### Belarus og Nord-Korea

- Aleksandr Lukasjenko er AI-leder for Belarus, ikke rådgiver. Viktor Khrenin leder Belarus' hær som forsvarsminister hvis landet går inn i krigen.
- Kim Jong-un er AI-leder for Nord-Korea. Sjefen for den nordkoreanske kontingenten er fiktiv.

### Rivaler og spenning

| Par | Hva som skjer |
| --- | --- |
| Zelenskyj og Zaluzjnyj | Når Zaluzjnyjs popularitet er over 80 og fronten står stille, kan hendelsen Essay om fastlåst krig komme. Presidenten velger å beholde ham (+20 spenning) eller bytte ham (−5 krigsstøtte) |
| Fedorov og Syrskyj | Spenningen øker med 2 per uke mens begge sitter. Over 60 må spilleren velge hvem som går. Går Fedorov, kommer protester (−8 krigsstøtte) og Syrskyj mister popularitet. Går Syrskyj, får den nye øverstkommanderende +10 popularitet |
| Prigozjin og Sjojgu eller Gerasimov | Wagner-misnøyen øker når Wagner mangler ammunisjon eller tar store tap. Høy misnøye kan gi oprøret (kapittel 23) |
| Popov og Gerasimov | Har 58. armé store tap i forsvar, kan Popov klage åpent. Russland velger å avsette ham (−moral i 58. armé) eller la det gå (−lojalitet) |
| Lapin og Kadyrov | Tap av en by i Lapins område gir offentlig kritikk og −10 lojalitet hos Lapin |

### Generator for fiktive personer

- Navnelister med minst 300 fornavn og 500 etternavn per side.
- Ferdighet: 1 (30 %), 2 (35 %), 3 (22 %), 4 (10 %), 5 (3 %).
- 1–2 egenskaper ut fra typen formasjon personen begynner med.
- Fiktive toppsjefer etter 2026 får en bakgrunn: Frontgeneral, Reformator, Systemets mann eller Teknokrat. Bakgrunnen styrer egenskapene og lojaliteten.
- Fiktive personer får erfaring og nye egenskaper på samme måte som ekte.

### Datafiler

- `advisors.json`: alle politiske rådgivere.
- `generals.json`: overkommandoen, feltgeneraler og navnelister.
- `rivalries.json`: parene over, med terskler.

## 35. Aktørprofiler

Kapittel 17 beskriver aktørmodellen og de diplomatiske handlingene. Dette kapitlet er profilen til hver aktør: hvem som styrer, hva aktøren vil, hva den kan gi, og hva som kan endre den. Alle tall er startverdier og balanseres i fase 10. Situasjonen er hentet fra åpne kilder fram til november 2026 og må kvalitetssikres før den legges inn.

### Alt er dynamisk

- **Startverdier, ikke manus.** Tallene under gjelder bare når et scenario starter. Etterpå endres holdningen av seire, tap, angrep på sivile, energipriser, flyktninger, diplomati og hendelser.
- **Valg avgjøres i spillet.** Valgdatoene står fast, men utfallet beregnes fra krigen og økonomien i landet. Etter november 2026 er alle nye ledere fiktive profiler (se under). Ekte personer brukes bare i roller de faktisk har hatt.
- **Andre scenarier** får verdier som ligger mellom 2022 og 2026, satt av hvem som styrte på startdatoen.
- **Aktørene husker.** Hver aktør har en logg over de siste 12 månedene (brutte avtaler, angrep, gaver). Loggen gjør at samme handling virker svakere eller sterkere neste gang.

### Startverdier

| Aktør | Holdning 2022 (UA / RU) | Holdning nov. 2026 (UA / RU) | Trussel | Avhengighet av Russland, 2022 → 2026 | Profil |
| --- | --- | --- | --- | --- | --- |
| USA, presidenten | +60 / −70 | 0 / 0 | 25 | 0 → 0 | Dristig |
| USA, Kongressen | +60 / −70 | +45 / −50 fra januar 2027 | 25 | 0 → 0 | Forsiktig |
| EU som blokk | +55 / −60 | +65 / −75 | 60 | 40 → 12 | Forsiktig |
| Tyskland | +35 / −40 | +75 / −70 | 55 | 55 → 5 | Forsiktig |
| Frankrike | +40 / −35 | +65 / −65 | 40 | 15 → 5 | Dristig |
| Storbritannia | +80 / −80 | +75 / −80 | 50 | 5 → 0 | Dristig |
| Polen | +90 / −90 | +70 / −90 | 85 | 45 → 5 | Dristig |
| Baltikum | +95 / −95 | +95 / −95 | 95 | 50 → 0 | Dristig |
| Norden | +80 / −80 | +85 / −85 | 70 | 20 → 0 | Forsiktig |
| Tsjekkia | +80 / −80 | +30 / −40 | 55 | 60 → 10 | Forsiktig |
| Slovakia | +60 / −50 | −10 / +15 | 40 | 80 → 60 | Forsiktig |
| Ungarn | −10 / +20 | +10 / −10 | 30 | 85 → 70 | Forsiktig |
| Tyrkia | +20 / +10 | +25 / +5 | 35 | 50 → 45 | Dristig |
| Kina | −20 / +45 | −25 / +55 | 0 | 10 → 15 | Forsiktig |
| India | 0 / +30 | +5 / +20 | 0 | 5 → 30 | Forsiktig |
| Iran | −40 / +60 | −50 / +50 | 0 | 0 | Dristig |
| Nord-Korea | −80 / +90 | −90 / +95 | 0 | 0 | Dristig |
| Belarus | −70 / +90 | −75 / +90 | 0 | 95 → 95 | Forsiktig |
| Japan og Sør-Korea | +55 / −55 | +60 / −65 | 40 | 15 → 5 | Forsiktig |
| Golfstatene | 0 / +10 | +5 / +10 | 0 | 0 | Forsiktig |
| Det globale sør | −5 / +15 | 0 / +10 | 0 | 10 | Forsiktig |
| Moldova | +60 / −60 | +70 / −70 | 85 | 90 → 20 | Forsiktig |
| Georgia | +20 / −10 | 0 / +10 | 60 | 30 | Forsiktig |
| Serbia | −10 / +30 | −10 / +25 | 0 | 70 | Forsiktig |

For Kina gjelder avhengigheten motsatt vei: Russland er avhengig av Kina, og verdien viser hvor mye Kina tjener på Russland.

Holdningene for Opptakt, september 2022, juni 2023 og januar 2024 står under **Økonomi og politikk ved start** i fanen Data og lister.

### Profilformat

```json
{
  "id": "usa",
  "name": { "no": "USA", "en": "United States" },
  "start": {
    "invasion_2022": { "attitude": { "UA": 60, "RU": -70 }, "government": "usa_biden" },
    "talks_2026": { "attitude": { "UA": 0, "RU": 0 }, "government": "usa_trump" }
  },
  "interests": ["trade", "china", "energy_prices", "deal_making"],
  "threat": 25,
  "dependence": 0,
  "capacity": { "patriot": "high", "artillery155": "high", "money": "high", "intel": "unique" },
  "subActors": ["usa_president", "usa_congress"],
  "elections": ["2026-11-03:congress", "2028-11-07:president"],
  "memoryMonths": 12
}
```

### USA

- **Hvem styrer:** Biden (2021–jan. 2025), Trump (jan. 2025–). Demokratene vant begge kamrene i Kongressen i november 2026, og den nye Kongressen tar over i januar 2027.
- **To aktører:** presidenten styrer etterretningsdeling, leveringstakt, sanksjoner og forhandlinger. Kongressen bevilger penger. Fra januar 2027 kan Kongressen vedta støtte, men presidenten kan bremse leveransene.
- **Hva USA kan gi:** Patriot, artilleri, HIMARS, penger og etterretning som ingen andre kan erstatte. Uten amerikansk etterretning får Ukraina −30 % treff med langtrekkende våpen.
- **Avtalemaker (Trump):** holdningen svinger opptil ±20 etter møter og hendelser. Europeiske land kan kjøpe amerikanske våpen til Ukraina, slik at leveransene går selv når USA ikke gir selv.
- **Sanksjoner:** USA kan sanksjonere russiske oljeselskaper, slik det skjedde med Rosneft og Lukoil i oktober 2025, og kan lette sanksjonene igjen som del av en avtale.
- **Forhandlinger:** USA kan være megler og legge press på begge sider, slik som i samtalene i Abu Dhabi i november 2026.
- **Valg:** presidentvalg i november 2028. Vinneren er en fiktiv profil.

### EU

- **Regler:** sanksjoner og støtte krever enstemmighet. Ett land kan blokkere, og blokkeringen kan kjøpes bort med innrømmelser (kapittel 17).
- **Penger:** et lån på 90 milliarder euro for 2026–2027 ble vedtatt i desember 2025 og endelig godkjent i april 2026, etter valget i Ungarn.
- **Frosne russiske midler:** rundt 210 milliarder euro, mest i Belgia. Et lån basert på midlene stoppet fordi Belgia, Tsjekkia, Ungarn og Slovakia var imot. I spillet er Belgia en egen aktør for denne beslutningen og krever garantier fra de andre.
- **Sanksjonspakker:** nummererte pakker som treffer energi, banker, teknologi og skyggeflåten. Hver pakke må forhandles og kan stoppes av én stat.
- **Medlemskap:** Ukraina får kandidatstatus som hendelse. Hvert steg mot medlemskap gir +krigsstøtte i Ukraina og −holdning til EU i Russland.

### Tyskland

- **Hvem styrer:** Scholz (2021–mai 2025), Merz (mai 2025–).
- **Scholz:** forsiktig profil. Taurus og stridsvogner krever høy vestlig vilje og at andre land går først.
- **Merz:** Tyskland er største europeiske støttespiller og var vert for et møte i Koalisjonen av villige med rundt 40 land i Berlin i november 2026.
- **Hva Tyskland kan gi:** IRIS-T, Patriot, Leopard, penger og produksjon av granater og droner i Ukraina.
- **Innenrikspress:** et sterkt høyrepopulistisk parti gir press når energiprisene stiger.
- **Valg:** forbundsdagsvalg i 2029.

### Frankrike

- **Hvem styrer:** Macron (2017–mai 2027).
- **Hva Frankrike kan gi:** Caesar, SCALP, Mirage 2000, luftvern og lederskap i Koalisjonen av villige sammen med Storbritannia.
- **Dristig profil:** Frankrike kan foreslå en europeisk sikringsstyrke etter en våpenhvile (hendelse F03, kapittel 31).
- **Valg:** presidentvalg i april 2027. Utfallet avgjør om Frankrike fortsetter som en av de største støttespillerne. Vinneren er en fiktiv profil.

### Storbritannia

- **Hvem styrer:** Johnson (til sept. 2022), Truss (sept.–okt. 2022), Sunak (okt. 2022–juli 2024), Starmer (juli 2024–juli 2026), Burnham (juli 2026–).
- **Først ute:** Storbritannia løfter ofte restriksjoner først (Storm Shadow, Challenger 2). Når Storbritannia gir noe nytt, får andre land +5 holdning til å gjøre det samme.
- **Valg:** senest i 2029.

### Polen

- **Hvem styrer:** president Duda (til aug. 2025), deretter Nawrocki. Statsminister Morawiecki (til des. 2023), deretter Tusk.
- **Knutepunktet:** nesten alle våpenleveranser går gjennom Polen. Faller Polens holdning under 30, får alle leveranser +50 % leveringstid.
- **Konflikter:** korn og lastebiltrafikk ved grensen og historiske stridsspørsmål kan gi hendelser som senker holdningen selv om trusselen er høy.
- **Valg:** parlamentsvalg høsten 2027.

### Baltikum og Norden

- Høyest trussel av alle. Gir mye i forhold til størrelsen og presser andre land (+2 holdning per måned hos naboene når de lobbyer).
- Finland og Sverige blir NATO-medlemmer som hendelser (2023 og 2024). Etter det får Russland en lengre grense å forsvare.
- Russisk sabotasje i Østersjøen (kabler, droner over flyplasser) treffer disse landene først.

### Ungarn

- **Hvem styrer:** Orbán (til april 2026), deretter Magyar. Magyars parti Tisza vant nesten 70 % av setene.
- **Orbán:** blokkerer EU-vedtak hvis ikke Ukraina eller EU gir innrømmelser. Russland kan bruke politisk kapital for å holde ham på sin side.
- **Magyar:** løfter blokkeringen av lånet, men vil ikke ha rask EU-medlemskap for Ukraina. Ungarn er fortsatt avhengig av russisk olje gjennom Druzjba-rørledningen.
- **Druzjba:** angrep på rørledningen gir −15 holdning til Ukraina i Ungarn og Slovakia.

### Tsjekkia og Slovakia

- **Tsjekkia:** Fiala (2021–des. 2025), deretter Babiš. Ammunisjonsinitiativet fortsetter under Babiš, men bare hvis andre land betaler. Antallet land som finansierer det har falt fra 18 til 9. I spillet gir initiativet artillerigranater fra land utenfor EU, og mengden følger hvor mange land som er med.
- **Slovakia:** regjeringen som ga MiG-29 og S-300 i 2022–2023, deretter Fico fra oktober 2023. Fico kan blokkere sammen med Ungarn og krever lav gasspris.
- **Valg:** Slovakia i 2027, Tsjekkia i 2029.

### Tyrkia

- **Hvem styrer:** Erdoğan.
- **Bosporus:** Tyrkia stenger stredet for krigsskip fra krigens start (Montreux-avtalen). Russland kan ikke forsterke Svartehavsflåten (kapittel 32).
- **Megler:** kornavtalen og fangeutvekslinger. Tyrkia tjener på handel med begge sider og vil ikke at noen vinner helt.
- **Hva Tyrkia kan gi:** droner og granater til Ukraina, handel og omlasting til Russland.

### Kina

- **Hvem styrer:** Xi.
- **Livlinen:** Kina kjøper olje og gass og selger komponenter som brukes i russiske våpen. Russland står for rundt 20 % av Kinas råoljeimport.
- **Grenser:** Kina gir ikke våpen åpenlyst. Hvis Russland nærmer seg sammenbrudd, øker Kina støtten. Hvis Russland bruker atomvåpen, faller Kinas holdning til Russland med 40.
- **Megler:** Kina kan legge fram en fredsplan, og Russland får +10 aksept for forhandlinger der Kina er megler.
- **Taiwan:** en krise rundt Taiwan (fiktiv hendelse) flytter amerikansk oppmerksomhet og våpen bort fra Europa.

### India

- **Hvem styrer:** Modi.
- **Olje:** India kjøper billig russisk olje. Hvor mye avhenger av rabatten og presset fra USA. Etter sanksjonene på Rosneft og Lukoil kuttet de største indiske raffineriene kjøpene, men olje fra andre russiske selgere fant veien.
- **Spillregel:** Russlands oljeinntekter fra India = volum × (verdenspris − rabatt). USA kan true med toll, og Russland kan øke rabatten.

### Iran

- **Leverandør:** Shahed-droner og ammunisjon fra 2022. Russland bygger senere egen produksjon av dronene (kapittel 7).
- **Krigen i 2026:** USA og Israel angrep Iran i slutten av februar 2026. Oljeprisen gikk over 100 dollar fatet. Høyere priser og lettelser i sanksjonene på russisk olje ga Russland ekstra inntekter.
- **Spillregel:** i scenarier etter mars 2026 har Iran halv kapasitet til å levere, og oljeprisen starter høyt.

### Nord-Korea

- **Hvem styrer:** Kim Jong-un.
- **Hva Nord-Korea kan gi:** millioner av granater, KN-23-missiler og soldater (kapittel 6). Pakten med Russland er en hendelse.
- **Pris:** Nord-Korea vil ha teknologi, mat og olje. Hver leveranse øker trusselen hos Japan og Sør-Korea.

### Belarus

- **Hvem styrer:** Lukasjenko.
- **Oppmarsjområde:** Russland kan bruke Belarus til å angripe Kyiv i 2022. Russiske atomvåpen kan plasseres i landet som hendelse.
- **Inn i krigen:** bare gjennom fokus (kapittel 6). Stabiliteten i Belarus faller raskt når hæren er i kamp.

### Golfstatene

- Emiratene megler fangeutvekslinger. Saudi-Arabia og Emiratene kan være vertskap for samtaler.
- Gjennom OPEC+ påvirker de oljeprisen og dermed Russlands inntekter.
- Emiratene er også et knutepunkt der Russland omgår sanksjoner.

### Moldova og Georgia

- **Moldova:** Sandu. Transnistria (kapittel 6) og avhengighet av russisk gass. Russisk påvirkning ved valg kan gi hendelser.
- **Georgia:** regjeringen nærmer seg Russland, noe som gir Russland en vei for import rundt sanksjonene.

### Japan, Sør-Korea, Australia og Canada

- Penger, kjøretøy, luftvern og granater, ofte gjennom USA.
- Sør-Korea kan selge granater og våpen direkte hvis nordkoreanske soldater kjemper (holdning +20).

### Det globale sør

- Én blokk med Brasil, Sør-Afrika, Indonesia og andre.
- Avstemninger i FN, kornpriser og russisk propaganda påvirker holdningen.
- Kornavtalen og ukrainske korneksporter gir +holdning til Ukraina. Angrep på kornhavner gir −holdning til den som angriper.

### Valgkalender

| Land | Valg | Merknad |
| --- | --- | --- |
| USA | Mellomvalg nov. 2026 (Demokratene vant begge kamrene), presidentvalg nov. 2028 | Kongressen og presidenten er egne aktører |
| Frankrike | Presidentvalg april 2027 | Stor betydning for Koalisjonen av villige |
| Polen | Parlamentsvalg høsten 2027 | Påvirker knutepunktet for leveranser |
| Slovakia | Parlamentsvalg 2027 | Kan fjerne eller beholde Fico |
| Tyskland | Forbundsdagsvalg 2029 |  |
| Storbritannia | Senest 2029 |  |
| Tsjekkia | 2029 |  |
| Ungarn | 2030 |  |
| Russland | Presidentvalg 2030 | Bare formelt, men gir en stabilitetssjekk |
| Ukraina | Bare etter våpenhvile eller hvis krigsretten oppheves | Kapittel 16 |

```text
sjanse for at sittende side vinner =
    grunnverdi fra meningsmålinger
  + 0,2 × (økonomisk vekst − inflasjon)
  − 0,3 × økning i energipris siden forrige valg
  − 0,1 × flyktninger per 1 000 innbyggere
  ± russisk påvirkning (hybridpoeng, kan avsløres)
  ± hendelser i krigen (store seire, angrep på sivile, terror)
```

### Fiktive regjeringer etter valg

Etter november 2026 får vinneren av et valg en av disse profilene, med et fiktivt navn fra en liste per land:

| Profil | Holdning UA | Holdning RU | Særtrekk |
| --- | --- | --- | --- |
| Atlantisk sentrum | +15 | −15 | Fortsetter støtten, støtter sikkerhetsgarantier |
| Nasjonal høyre, skeptisk | −20 | +5 | Kutter støtte, vil ha lavere energipriser |
| Venstrepopulist, fredsfløy | −15 | 0 | Vil ha forhandlinger raskt, mindre våpen |
| Grønn og liberal | +10 | −20 | Strengere energisanksjoner |
| Isolasjonist (bare USA) | −30 | 0 | Trekker støtte og etterretning, Europa må ta over |
| Haukete øst-europeisk (bare Polen og Baltikum) | +20 | −25 | Gir mer, men krever innflytelse i forhandlingene |

### Verdenshendelser

Kriser andre steder flytter oppmerksomhet, våpen og oljepris:

| Hendelse | Virkning |
| --- | --- |
| Krig i Persiabukta (skjedde i 2026) | Oljeprisen +40 %, USA letter sanksjonene på russisk olje, Iran leverer mindre |
| Taiwan-krise (fiktiv) | −30 % amerikanske leveranser av luftvern til Europa i 6 måneder |
| Gass- og strømkrise i Europa | +innenrikspress i alle EU-land, −holdning til Ukraina hos de mest avhengige |
| Stor terrorhendelse i Europa | +trussel, ofte +holdning til Ukraina hvis Russland mistenkes |
| Ny flyktningbølge | +innenrikspress i Polen, Tyskland og Tsjekkia |

### Datafiler

- `src/data/actors/<id>.json`: én fil per aktør med formatet over.
- `elections.json`: valgkalender og formelvekter.
- `government-profiles.json`: de fiktive profilene og navnelister per land.
- `world-events.json`: verdenshendelsene.

## 36. Skisser av skjermene

Skissene ligger på et eget lerret: [Skisser av skjermene](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw). De viser **oppsett og system**: hvor ting ligger, hva hver skjerm inneholder og hvordan spilleren bruker den. De viser ikke den endelige stilen, som er beskrevet rett under. Hver skjerm er tegnet i 1440 × 900, som er referansestørrelsen for grensesnittet, og alle tall i skissene er eksempelverdier.

### Stilen: et gammelt sovjetisk stabsrom

Fargene, skriftene og komponentene i fanen Grensesnitt og menyer (docs/ui.md) er fasit der de skiller seg fra dette kapitlet. Spillet skal se ut som et slitt stabsrom fra den kalde krigen: papir, papp, skrivemaskin, stempler, bakelitt og grønnmalt metall. Alt skal se brukt ut, men være lett å lese. Spilleren skal føle at han sitter ved et skrivebord i en bunker og leser rapporter, ikke at han bruker en app.

| Skjerm | Ser ut som |
| --- | --- |
| Hovedmeny | Et skrivebord sett ovenfra i lyset fra en bordlampe: en mappe med scenariene, skrivemaskin, telefon og et kart som ligger delvis brettet ut |
| Kartet, zoomet ut | Et trykt stabskart på gulnet papir med rutenett, påskrift for hånd og fronten tegnet med fettstift. Territoriet er skravert som med fargeblyant, blått og rødt |
| Kartet, zoomet inn | Går gradvis over til levende 3D med byer, fjell, elver og animerte enheter, med de samme dempede papirfargene (kapittel 27) |
| Toppfeltet | Et instrumentpanel i grønnmalt metall med mekaniske telleverk for tallene, viserinstrumenter og vippebrytere for fart og pause |
| Paneler på kartet | Kartotekkort og skjemaer festet med binders, med stempel i hjørnet |
| Telegram | En telegramblankett der teksten er limt på i strimler fra fjernskriveren, slik sovjetiske telegrammer så ut, med stempel for prioritet |
| Leksikon og forskning (F1 og teknologi) | En slitt innbundet bok med gulnede sider, eseløre, understrekninger og tekniske tegninger. Man blar mellom kapitlene, og forskning som er ferdig, får et stempel i margen |
| Produksjon (F2) | En regnskapsprotokoll med linjerte kolonner og tall ført for hånd, og produksjonsordrer festet på en tavle ved siden av |
| Lager og tap (F3) | En kartotekskuff med ett registerkort per lager, og en protokoll over tap |
| Divisjonsdesigner (F4) | Et organisasjonskart på millimeterpapir med tegn tegnet etter sjablong |
| Fokustre (F5) | En grønn filttavle med kort festet med stifter og koblet med tråd. Fullførte kort får stempel |
| Diplomati (F6) | En arkivskuff med én mappe per land, med faner, notater og tegnede portretter |
| Etterretning (F7) | Mapper stemplet HEMMELIG, med bilder festet med binders og sladdede linjer |
| Telegramarkiv (F8) | En perm med telegramblanketter i rekkefølge |
| Forhandlinger | Et forhandlingsbord med grønt filtbelegg sett ovenfra, med dokumentene til hver side |
| Slutt og epilog | Forsiden av en avis, og arkivmappen som lukkes og stemples ARKIVERT |

| Materiale | Farge | Brukes til |
| --- | --- | --- |
| Papir | #E8DFC8 | Skjemaer, kort, bokside |
| Gulnet papir | #D9CBA8 | Gamle sider, kartpapir |
| Blekk | #2B2A26 | All tekst på papir |
| Rødt stempel | #A8322D | Russland, LYN, advarsler |
| Blått blekk | #2E4A7A | Ukraina, valgte ting |
| Papp | #B7A27A | Mapper, faner, permer |
| Grønnmalt metall | #4F5A45 | Toppfeltet og rammer |
| Bakelitt | #3A2A20 | Knapper, brytere, telefon |

- **Skrift:** skrivemaskin (for eksempel Courier Prime) for telegrammer og rapporter, smal grotesk med kyrillisk (for eksempel PT Sans Narrow) for etiketter og tall, sjablong bare for overskrifter og stempler, og en enkel blyantskrift for notater i margen. Alle med fri lisens.
- **Lyd:** sider som blas, skuffer som åpnes, stempel som slås ned, skrivemaskin og en telefon som ringer ved LYN.
- **Begge sider bruker samme stabsrom,** fordi begge hærene har arvet sovjetiske skjemaer og vaner. Detaljene skiller dem: Russland får røde stempler og departementsbrevhoder, Ukraina blå og gule stempler og egne brevhoder. Ingen ekte riksvåpen eller avdelingsmerker (kapittel 30).

**Regler så stilen ikke går ut over spillet:**

- Tall, knapper og tekst er alltid skarp tekst, aldri del av et bilde. Slitasje ligger bare i kanter, hjørner og bakgrunn.
- Kontrast minst 4,5:1 for all tekst. Håndskrift brukes bare der det samme tallet også står som vanlig tekst i tooltipen.
- Få teksturer, og de gjentas ikke synlig. Ingen flekker over viktig informasjon.
- Bevegelser er fysiske: mapper glir inn, sider blas, stempler slås ned. Alle animasjoner kan kortes ned i innstillingene.
- Valget **Moderne grensesnitt** i innstillingene gir det rene oppsettet fra skissene for den som vil det.

### Felles regler for alle skjermer

- **Toppfeltet** ligger alltid øverst og er 56 px høyt: flagg, leder, dato og klokkeslett, fart, seks nøkkeltall og knappene F1–F10. Knappen for skjermen som er åpen, er markert. For Russland vises oljeinntekter i stedet for Vestlig vilje.
- **Paneler over kartet** ligger i kantene og kan lukkes. Kartet er alltid hovedsaken.
- **F-skjermene** dekker hele kartet. Esc lukker dem og går tilbake til kartet.
- **Telegrammer** ser like ut i popup og i arkivet.
- **Hurtigtaster** står under navnet på hver knapp som har en.
- **Tall** står i en skrift der alle sifre er like brede, med mellomrom som tusenskille. Farge brukes bare når tallet er en advarsel eller en endring.
- **Valgt element** markeres tydelig, i stabsstilen med blått blekk og en sirkel som med blyant.

### Skjermene

| Skjerm | Åpnes med | Innhold | Skisse |
| --- | --- | --- | --- |
| Hovedmeny og scenariovalg | Start | Meny, de sju scenariene, valg av side, modus og vanskelighetsgrad | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-Meny) |
| Hovedskjermen | Kartet | Valgt enhet til venstre, telegrammer til høyre, ordrepanel nederst, kartmodus og minikart | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-Main) |
| Telegram med valg | Hendelser | Papirkort midt på skjermen, kartet er dempet og spillet pauses | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-Telegram) |
| Kamppanel | Klikk på et slag | Styrker på begge sider, prognose, faktorer med modifikatorer og tap per døgn | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-Slag) |
| Leksikon | F1 | Kategorier, liste og oppslag med fakta og verdier i spillet | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F1-Leksikon) |
| Produksjon | F2 | Linjer med fabrikker, effektivitet og flaskehalser, leveranser på vei inn og råvarer | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F2-Produksjon) |
| Lager og tap | F3 | Dager igjen per lager, tap per måned og tap per type | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F3-Lager) |
| Divisjonsdesigner | F4 | Maler, plasser for bataljoner og støtte, verdier og utstyrsbehov mot lager | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F4-Divisjonsdesigner) |
| Fokustre og politikk | F5 | Grener, treet med tilstander og et detaljpanel med krav, metoder og virkning | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F5-Fokustre) |
| Diplomati | F6 | Aktører med holdning, detaljer, siste endringer og handlinger med kostnad | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F6-Diplomati) |
| Etterretning og spesialoperasjoner | F7 | Rapporter med sikkerhet, dekning per område og operasjoner med sjanse og risiko | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F7-Etterretning) |
| Telegramarkiv | F8 | Filtre, liste og telegrammet med valget som ble tatt | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-F8-Telegramarkiv) |
| Forhandlinger | Når begge sider sier ja til samtaler | Tre trinn, vilkår med valg og aksept for hver side med utregning | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-Forhandlinger) |
| Slutt og epilog | Når kampanjen ender | Utfall, epilog, nøkkeltall, kurve over kontroll og de viktigste valgene | [Åpne](https://claude.ai/artifact/MCnXYzRwsoCe1CEAmabvHw#artboard-Epilog) |

Toppfeltet og kartet er tegnet som delte deler som de andre skjermene bruker. Når de endres, endres alle skjermene.

### Ikke tegnet ennå

- Innstillinger, lagring og statistikkskjermen. Statistikk følger samme oppsett som F3.
- Taktisk og nær zoom (nivå 3 og 4 i kapittel 27), med animerte figurer i stedet for merker.
- Russisk versjon av F-skjermene. Oppsettet er det samme, men innholdet følger russiske systemer, for eksempel eliter og oljeinntekter.

### Prompt for Claude Code

```text
Les kapittel 26, 27 og 36 i docs/spilldesign.md. Bygg grensesnittet i React etter
skissene: først toppfeltet og panelene på hovedskjermen, deretter F-skjermene én og
én. Bruk fargene og skriftene i kapittel 36 som designtokens i src/ui/theme.ts.
Alle tall kommer fra simuleringen gjennom selectors, aldri hardkodet.
Ferdig når: hver skjerm åpnes med sin F-tast, Esc lukker, og layouten følger skissen
i 1440 × 900 og skalerer fra 80 til 150 %.
```

## 37. Telegramtekster og epiloger

Kapittel 2 beskriver hvordan telegrammer virker. Dette kapitlet er selve teksten: formatet på blanketten, maler for rutinetelegrammer, ferdige telegrammer for hendelsene i kapittel 23 og epilogene for hver slutt. Alle tekster ligger som oversettelsesnøkler i `src/i18n/` med norsk og engelsk versjon.

### Formatet på blanketten

```text
TELEGRAM                                   {PRIORITET}
FRA: {avsender}                    TIL: {mottaker}
DATO: {dd.mm.åååå tt:mm}            REF: {kode}-{mmdd}-{nr}

{TITTEL}

{brødtekst, limt på i strimler}

[ valg 1 ]
[ valg 2 ]
[ valg 3 ] (standard)
```

- **Tekstene skrives i vanlig skrift** i datafilene. Spillet gjør dem om til store bokstaver og setter STOP mellom setningene når de vises på blanketten, slik sovjetiske telegrammer så ut. Innstillingen **Vanlig skrift i telegrammer** viser dem som vanlig tekst for den som vil lese lettere.
- **Lengde:** 40–120 ord i brødteksten (kapittel 2). LYN er kortest.
- **Valg:** 2–6 ord per valg. Effektene står i tooltipen, ikke på blanketten.
- **Variasjon:** hver mal har 2–3 versjoner av første setning, så samme rapport ikke ser lik ut hver gang.
- **Ekte personer** nevnes bare i roller de hadde på den tiden i spillet. Ellers brukes tittelen: presidenten, forsvarsministeren, sjefen for gruppering Tsentr. Etter november 2026 brukes tittel eller fiktivt navn.
- **Ingen detaljer om grusomheter.** Følgene vises som tall, tap og valg.

### Avsendere og referansekoder

| Kode | Ukraina | Russland |
| --- | --- | --- |
| PK | Presidentens kontor, Kyiv | Presidentadministrasjonen, Kreml |
| GS | Generalstaben, Kyiv | Generalstaben, Moskva |
| FD | Forsvarsdepartementet | Forsvarsdepartementet |
| ET | HUR (militær etterretning) | GRU |
| SI | SBU | FSB |
| UD | Utenriksdepartementet | Utenriksdepartementet |
| IN | Departementet for strategisk industri | Industridepartementet |
| KR | Sjefen for {korps} | Sjefen for gruppering {gruppering} |
| EN | Ukrenergo, strømnettet | Sentralbanken |

### Plassholdere

| Plassholder | Eksempel |
| --- | --- |
| {provins} | Pokrovsk |
| {oblast} | Donetsk oblast |
| {enhet} | 47. mekaniserte brigade |
| {gruppering} / {korps} | Tsentr / 3. armékorps |
| {antall}, {prosent}, {dager} | 12, 64, 18 |
| {aktør} | Tyskland |
| {rolle:forsvarsminister} | Navnet på den som har rollen nå |
| {motpart} | Russland eller Ukraina, etter hvem som leser |
| {lagerliste} | 152 mm (6 dager), FPV-droner (9 dager) |

### Maler for rutinetelegrammer

| ID | Prioritet | Når | Tekst |
| --- | --- | --- | --- |
| R01 | RUTINE | Hver morgen (valgfritt) | Situasjonsrapport for {dato}. Fronten er {stabil / i bevegelse ved {provins}}. Siste døgn er {antall} km² {vunnet / tapt}. Hardest kamp ved {provins}. Egne tap {antall}, anslag for fienden {antall}. Lager under 10 dager: {lagerliste}. |
| R02 | RUTINE | Hver mandag | Ukesrapport. Netto endring {antall} km². {antall} provinser har skiftet eier. Produksjonen nådde {prosent} % av målet. Viktigste hendelse: {hendelse}. |
| R03 | RUTINE | Provins vunnet | {enhet} har tatt {provins} etter {dager} dager med kamp. Fienden trekker seg mot {retning}. Egne tap {antall}. |
| R04 | HASTER | Provins tapt | Vi har mistet {provins}. {enhet} har trukket seg tilbake til {provins}. Ny forsvarslinje må bemannes innen {dager} dager. |
| R05 | HASTER | Omringing | {antall} formasjoner er omringet ved {provins}. Forsyningen rekker {dager} dager. Valg: Bryt ut · Hold og vent på undsetning · Overgi når forsyningen er slutt (standard) |
| R06 | HASTER | Lager under 10 dager | Lageret av {type} rekker {dager} dager ved dagens forbruk. Valg: Rasjoner (−30 % ild) · Flytt fabrikker · Be om leveranse |
| R07 | RUTINE | Leveranser, slås sammen | {antall} leveranser mottatt denne uken: {liste}. |
| R08 | RUTINE | Fokus fullført | Fokuset {fokus} er fullført. {virkning}. |
| R09 | RUTINE | Formasjon klar | {enhet} er ferdig trent og venter ved {provins}. Bemanning {prosent} %, utstyr {prosent} %. |
| R10 | RUTINE | Skyttergrav ferdig | {enhet} har gravd ned til nivå {nivå} ved {provins}. |
| R11 | HASTER | General såret | {rolle} er såret etter et angrep på kommandoplassen ved {provins} og er ute i {dager} dager. Valg: Utnevn fungerende · Vent |
| R12 | RUTINE | Vær og årstid | Gjørmesesongen har begynt. Veiene utenfor asfalt er ufremkommelige for tunge kjøretøy i omtrent {dager} dager. |
| R13 | RUTINE | Etterretning | ({kilde}{informasjon}) {funn}. Vis på kart. |
| R14 | RUTINE | Diplomati | {aktør} har {endret holdning / vedtatt sanksjoner / lovet støtte}. Holdning nå {verdi}. |
| R15 | HASTER | Valg hos en aktør | Valget i {aktør} er avgjort. Ny regjering: {profil}. Ventet endring i holdning: {verdi}. |

### Telegrammer for de historiske hendelsene

Datoene er eksempler fra historien. I spillet settes datoen når hendelsen utløses. Linjen Tooltip viser hva valgene gjør, og vises ikke på blanketten.

```text
TELEGRAM                                   HASTER
FRA: HUR                           TIL: Presidenten
DATO: 10.11.2021  08:20            REF: ET-1110-031

VARSEL FRA AMERIKANSK ETTERRETNING  (H01)

Amerikanske partnere har delt etterretning om en russisk oppmarsj på over
100 bataljonsgrupper langs grensen og i Belarus. De mener et angrep kan
komme i løpet av vinteren. Vår egen etterretning ser oppmarsjen, men ingen
ordre om angrep. Full beredskap kan skremme investorer og skape panikk.

[ Full beredskap ]
[ Delvis beredskap ]
[ Avvent for å unngå panikk ] (standard)

Tooltip: Full: +20 % beredskap når krigen starter, −3 % BNP. Delvis: +10 %
beredskap, −1 % BNP. Avvent: ingen kostnad, tregere mobilisering de første 7 dagene.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: 24.02.2022  05:30            REF: GS-0224-001

INVASJONEN HAR BEGYNT  (H02, Ukraina)

Russiske styrker har krysset grensen fra nord, øst og sør, også fra Belarus
og Krim. Missiler har truffet flyplasser og kommandoplasser over hele landet.
Luftbårne styrker er meldt nær Kyiv. Partnere tilbyr å evakuere presidenten
og regjeringen.

[ Presidenten blir i Kyiv ]
[ Regjeringen flytter vestover ]

Tooltip: Blir: +20 krigsstøtte, +10 Vestlig vilje, risiko for angrep på
regjeringskvartalet. Flytter: tryggere ledelse, −10 krigsstøtte, −5 Vestlig vilje.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Moskva         TIL: Presidenten
DATO: 24.02.2022  05:40            REF: GS-0224-002

OPERASJONEN HAR BEGYNT  (H02, Russland)

Styrkene har krysset grensen på alle akser. Luftbårne styrker er på vei mot
Hostomel. Ukrainsk luftvern er svekket, men ikke slått ut. Planen forutsetter
at Kyiv faller innen få dager. Hvis motstanden er sterkere enn ventet, må vi
velge mellom fart og forsyning.

[ Hold tempoet ]
[ Stopp og sikre forsyningslinjene ]

Tooltip: Tempo: +20 % fart de første 10 dagene, større risiko for
forsyningsbrudd. Sikre: tregere fremrykking, færre tap av kjøretøy.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: 24.02.2022  11:15            REF: GS-0224-009

LUFTLANDSETTING VED HOSTOMEL  (H03)

Russiske helikoptre har landet soldater på flyplassen ved Hostomel, 25 km
fra Kyiv. Holder de rullebanen, kan transportfly lande forsterkninger.
Nasjonalgarden kjemper på flyplassen, men er i undertall.

[ Motangrep med reservene ]
[ Ødelegg rullebanen ]
[ Hold linjen ved Irpin ]

Tooltip: Motangrep: 55 % sjanse for å ta flyplassen tilbake, bruker reserven
ved Kyiv. Rullebanen: ingen russiske fly kan lande, flyplassen kan ikke brukes
senere. Irpin: +forsvar ved Irpin, russerne beholder flyplassen.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: 02.03.2022  07:00            REF: GS-0302-022

MARIUPOL OMRINGET  (H06, Ukraina)

Mariupol er omringet. Byen holdes av marineinfanteri, Nasjonalgarden og
politiet, og forsyningen rekker i omtrent {dager} dager. Hver uke byen holder,
binder den russiske formasjoner som ellers kunne angrepet andre steder. Sivile
kommer bare ut hvis det blir avtalt en korridor.

[ Hold ut i Azovstal ]
[ Forsøk å bryte ut ]
[ Be om humanitær korridor ]

Tooltip: Hold: binder 4–6 russiske formasjoner, garnisonen går tapt når
forsyningen er slutt. Bryt ut: 20 % sjanse, store tap. Korridor: sivile kommer
ut hvis Russland sier ja.
```

```text
TELEGRAM                                   HASTER
FRA: Generalstaben, Moskva         TIL: Presidenten
DATO: 22.03.2022  09:00            REF: GS-0322-140

OFFENSIVEN MOT KYIV HAR STOPPET  (H07)

Angrepet nord for Kyiv har stått stille i to uker. Forsyningslinjene gjennom
Belarus er lange og utsatt for droner og bakhold. Avdelingene har store tap av
kjøretøy. Generalstaben foreslår å trekke styrkene tilbake og sette dem inn i
Donbas. Svar innen 7 dager.

[ Trekk tilbake til Donbas ]
[ Fortsett angrepet ] (standard)

Tooltip: Trekk: formasjonene er klare i Donbas etter 30 dager, −5 krigsstøtte.
Fortsett: offensiv kraft synker videre, risiko for omringing ved Kyiv.
```

```text
TELEGRAM                                   HASTER
FRA: Forsvarsdepartementet         TIL: Presidenten
DATO: 13.04.2022  19:40            REF: FD-0413-077

KRYSSEREN MOSKVA INNEN REKKEVIDDE  (H09)

Flaggskipet i Svartehavsflåten seiler omtrent 100 km sør for Odesa. To
Neptun-missiler er klare. Været gir dårlig sikt, og skipet har sterkt
luftvern. Et treff vil være et stort slag for fienden. En bom avslører
batteriet. Svar innen 1 dag.

[ Angrip ]
[ Vent på bedre mulighet ] (standard)

Tooltip: 40 % sjanse for å senke skipet: +10 krigsstøtte, svakere russisk
luftvern til sjøs i 60 dager. Ved bom blir batteriet utsatt for motangrep.
```

```text
TELEGRAM                                   HASTER
FRA: HUR                           TIL: Generalstaben
DATO: 20.08.2022  23:10            REF: ET-0820-118

SVAK RUSSISK FRONT VED KHARKIV  (H11, kilde B, informasjon 2)

Russland har flyttet mange formasjoner sørover til Kherson. Fronten øst for
Kharkiv holdes nå av få og svake avdelinger, delvis fra Rosgvardija og
styrkene i Luhansk. Et angrep her kan gå langt før Russland rekker å flytte
reserver. Svar innen 10 dager.

[ Planlegg offensiv ved Kharkiv ]
[ Prioriter Kherson ] (standard)

Tooltip: Kharkiv: planleggingsbonus bygges 30 % raskere for formasjoner i
Kharkiv oblast. Kherson: reservene blir i sør.
```

```text
TELEGRAM                                   HASTER
FRA: Presidentadministrasjonen     TIL: Presidenten
DATO: 20.09.2022  10:00            REF: PK-0920-044

ANNEKTERING AV OKKUPERTE OBLASTER  (H13)

Vi kontrollerer deler av Donetsk, Luhansk, Zaporizjzja og Kherson oblast.
Administrasjonen kan holde folkeavstemninger innen to uker og innlemme
områdene i Russland. Det gjør en tilbaketrekning politisk umulig og gir
grunnlag for mobilisering. Vesten vil svare med nye sanksjoner.

[ Annekter ]
[ Vent ] (standard)

Tooltip: Annekter: +10 krigsstøtte, mobilisering koster mindre stabilitet,
−15 holdning i Vesten, forhandlinger om områdene blir vanskeligere.
```

```text
TELEGRAM                                   LYN
FRA: FSB                           TIL: Presidenten
DATO: 08.10.2022  06:15            REF: SI-1008-003

KRIM-BROEN ANGREPET  (H14, Russland)

En eksplosjon har skadet veibroen over Kertsjstredet. To spenn har falt ned,
og jernbanen er stengt inntil videre. Forsyningen til Krim og sørfronten må
gå over landkorridoren og med ferjer. Folket venter et svar.

[ Gjengjeldelse mot strømnettet ]
[ Prioriter reparasjon ]

Tooltip: Gjengjeldelse: masseangrep mot ukrainsk energi, eskalering +1,
+5 krigsstøtte. Reparasjon: broen åpner 50 % raskere, missilene spares.
```

```text
TELEGRAM                                   HASTER
FRA: Ukrenergo                     TIL: Presidenten
DATO: 10.10.2022  09:30            REF: EN-1010-012

ANGREP PÅ STRØMNETTET  (H15)

Russland har sendt over 80 missiler og droner mot kraftverk og
transformatorstasjoner i natt. Flere byer har planlagte strømbrudd.
Luftvernet kan ikke beskytte både energien og fronten med det vi har.
Svar innen 3 dager.

[ Luftvern til energien ]
[ Luftvern til fronten ] (standard)
[ Be Vesten om generatorer ]

Tooltip: Energi: −40 % skade på strømnettet, svakere luftvern ved fronten.
Front: industrien taper 15 % i 30 dager. Generatorer: 15 politisk kapital,
−20 % strømmangel etter 3 uker.
```

```text
TELEGRAM                                   HASTER
FRA: Sjefen for de forente styrkene  TIL: Presidenten
DATO: 18.10.2022  21:00            REF: KR-1018-090

KHERSON VEST FOR DNIPRO  (H16)

Antonivskyj-broen er ødelagt, og forsyningen over elven går med lektere og
pongtonger under ild. Styrkene vest for Dnipro har under halvparten av
forsyningen de trenger. Angriper Ukraina nå, kan vi miste mange
formasjoner. Svar innen 7 dager.

[ Trekk tilbake over Dnipro ]
[ Hold byen ] (standard)

Tooltip: Trekk: ordnet tilbaketrekning på 10 dager, −8 krigsstøtte, sterkere
forsvar langs Dnipro. Hold: by-bonus, risiko for omringing under 30 % forsyning.
```

```text
TELEGRAM                                   HASTER
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: 01.03.2023  08:00            REF: GS-0301-061

SLAGET OM BAKHMUT  (H17, Ukraina)

Kampene i Bakhmut har vart i over to måneder. Fienden bruker stormgrupper og
tar store tap. Våre tap øker også, og byen er nesten omringet fra tre sider.
Ledelsen er delt mellom å holde og å trekke ut. Svar innen 7 dager.

[ Hold for enhver pris ]
[ Trekk ut til nye linjer ] (standard)

Tooltip: Hold: fienden taper tre ganger så mye som oss per uke, men vi bruker
reserver som var tenkt til sommeroffensiven. Trekk: +forsvar på høydene vest for byen.
```

```text
TELEGRAM                                   HASTER
FRA: Wagner, ledelsen              TIL: Presidenten
DATO: 05.05.2023  14:30            REF: KR-0505-112

WAGNER KREVER AMMUNISJON  (H17, Russland)

Lederen for Wagner krever mer artilleriammunisjon og truer åpent med å trekke
styrkene ut av Bakhmut. Han angriper forsvarsministeren og
generalstabssjefen offentlig. Uten Wagner står angrepet på byen stille.
Svar innen 5 dager.

[ Gi Wagner ammunisjon ]
[ Nekt ] (standard)

Tooltip: Gi: Bakhmut faller raskere, Wagners makt +10. Nekt: Wagners
tilfredshet −15, risikoen for oprør øker.
```

```text
TELEGRAM                                   LYN
FRA: FSB                           TIL: Presidenten
DATO: 24.06.2023  07:50            REF: SI-0624-001

WAGNER MARSJERER  (H19)

Wagner har tatt kontroll over hovedkvarteret for Det sørlige
militærdistriktet i Rostov, og en kolonne er på vei nordover mot Moskva. Få
avdelinger står mellom kolonnen og byen. Presidenten i Belarus tilbyr å
megle.

[ Forhandle via Belarus ]
[ Slå ned oprøret ]
[ Gi etter for kravene ]

Tooltip: Forhandle: oprøret slutter, Wagner flytter til Belarus, −10 stabilitet.
Slå ned: 60 % sjanse, kamper i Russland, store tap. Gi etter: ny
forsvarsminister, Wagners makt +30.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Moskva         TIL: Presidenten
DATO: 05.06.2023  23:00            REF: GS-0605-201

DEMNINGEN VED NOVA KAKHOVKA  (H20)

Ukrainske styrker forbereder trolig en kryssing av Dnipro i Kherson oblast.
Brister demningen ved Nova Kakhovka, oversvømmes områdene nedstrøms og en
kryssing blir umulig i flere måneder. Det tømmer også magasinet som gir
Krim vann og kjøler kjernekraftverket i Zaporizjzja.

[ Spreng demningen ]
[ La være ]

Tooltip: Spreng: ingen kryssing av nedre Dnipro i 120 dager, oversvømmelse i
over 40 provinser, humanitær krise, −25 holdning hos nesten alle aktører.
La være: ingen endring.
```

```text
TELEGRAM                                   HASTER
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: 01.06.2023  06:00            REF: GS-0601-150

SOMMEROFFENSIVEN  (H21)

De nye brigadene med vestlig utstyr er ferdig trent. Etterretningen viser tre
forsvarsbelter med dype minefelt i sør. Partnerne venter resultater. Vi kan
angripe mot Melitopol for å kutte landkorridoren, mot Bakhmut der fienden er
slitt, eller vente til høsten og bygge flere brigader. Svar innen 14 dager.

[ Mot Melitopol ]
[ Mot Bakhmut ]
[ Vent til høsten ] (standard)

Tooltip: Melitopol: størst gevinst, minefeltene gir +40 % tap første uke.
Bakhmut: lettere terreng, mindre strategisk verdi. Vent: +3 brigader, −5 Vestlig vilje.
```

```text
TELEGRAM                                   HASTER
FRA: Sjefen for Svartehavsflåten   TIL: Forsvarsministeren
DATO: {dato}                       REF: KR-{mmdd}-{nr}

FLÅTEN UNDER ANGREP  (H22)

Maritime droner har senket eller skadet {antall} skip siden nyttår.
Sevastopol er ikke trygt lenger, ikke engang i havnen. Flåten kan flyttes til
Novorossijsk, men da mister vi kontrollen over den vestlige delen av
Svartehavet. Svar innen 10 dager.

[ Flytt flåten til Novorossijsk ]
[ Bli i Sevastopol ] (standard)

Tooltip: Flytt: −70 % tap til sjødroner, Ukraina får fri skipsfart fra
Odesa. Bli: flåten holder blokaden, men taper ett skip i måneden i snitt.
```

```text
TELEGRAM                                   HASTER
FRA: Sjefen for {korps}            TIL: Generalstaben
DATO: 10.02.2024  04:20            REF: KR-0210-033

AVDIIVKA NESTEN OMRINGET  (H24)

Det er bare én vei inn til Avdiivka, og den ligger under ild. Fienden angriper
fra nord og sør og tar store tap, men kommer nærmere hver dag. Garnisonen har
ammunisjon i omtrent {dager} dager. Svar innen 3 dager.

[ Trekk ut garnisonen ]
[ Hold byen ] (standard)

Tooltip: Trekk ut: 70 % av styrkene kommer ut, byen går tapt. Hold: by-bonus,
men risiko for at hele garnisonen blir omringet.
```

```text
TELEGRAM                                   LYN
FRA: Utenriksdepartementet         TIL: Presidenten
DATO: 05.01.2024  12:00            REF: UD-0105-004

AMERIKANSK STØTTE STOPPER OPP  (H25)

Kongressen har ikke vedtatt ny støtte, og det kommer ingen nye amerikanske
pakker før det er løst. Lagrene av artilleriammunisjon og luftvernmissiler
går tomme i løpet av noen måneder med dagens forbruk.

[ Be Europa om mer ]
[ Spar ammunisjon ]
[ Kjøp granater via tredjeland ]

Tooltip: Europa: 20 politisk kapital, +30 % europeiske leveranser etter 60 dager.
Spar: −40 % artilleriild, lagrene varer dobbelt så lenge. Tredjeland:
ammunisjonsinitiativet starter, koster penger fra budsjettet.
```

```text
TELEGRAM                                   HASTER
FRA: HUR                           TIL: Generalstaben
DATO: 01.08.2024  22:00            REF: ET-0801-141

SVAK RUSSISK GRENSE  (H27, kilde B, informasjon 2)

Grensen mot Kursk oblast er tynt bemannet, mest av vernepliktige og
grensevakter. Et raskt angrep kan ta områder inne i Russland og tvinge
fienden til å flytte reserver fra Donbas. Det kan også gi et kort i
forhandlinger. Risikoen er at de beste brigadene blir bundet langt fra der
fronten er hardest. Svar innen 7 dager.

[ Angrip inn i Kursk ]
[ La være ] (standard)

Tooltip: Angrip: +krigspoeng og +moral, Russland flytter 3–6 formasjoner fra
Donbas etter 20 dager. Risiko for omringing hvis angrepet stopper.
```

```text
TELEGRAM                                   HASTER
FRA: Forsvarsdepartementet         TIL: Presidenten
DATO: {dato}                       REF: FD-{mmdd}-{nr}

NORDKOREANSKE SOLDATER  (H28)

Etter pakten med Nord-Korea er de første {antall} soldatene på vei. De har
lite erfaring med droner og moderne krig, men kan lære raskt. Å sette dem
inn i Ukraina gir større reaksjoner enn å bruke dem på russisk jord.
Svar innen 10 dager.

[ Sett inn ved Kursk ]
[ Sett inn i Ukraina ]
[ Bare ammunisjon ] (standard)

Tooltip: Kursk: frigjør russiske formasjoner. Ukraina: eskalering +1, Sør-Korea
+20 holdning til Ukraina. Ammunisjon: +500 000 granater over 6 måneder.
```

```text
TELEGRAM                                   HASTER
FRA: Utenriksdepartementet         TIL: Generalstaben
DATO: 18.11.2024  16:00            REF: UD-1118-210

TILLATELSE TIL LANGTREKKENDE VÅPEN  (H29)

Partnerne har løftet restriksjonen på bruk av langtrekkende missiler mot mål
i Russland, men bare nær grensen. Vi har et begrenset antall missiler.
Etterretningen har funnet både flybaser for glidebomber og store depoter.
Svar innen 5 dager.

[ Bruk mot flybaser ]
[ Bruk mot depoter ]
[ Spar dem ] (standard)

Tooltip: Flybaser: −25 % glidebomber i 30 dager. Depoter: −15 % russisk
forsyning ved grensen i 20 dager. Begge gir Russland hendelsen H30.
```

```text
TELEGRAM                                   LYN
FRA: Presidentens kontor           TIL: Presidenten
DATO: 04.03.2025  07:00            REF: PK-0304-009

PAUSE I AMERIKANSK STØTTE  (H31)

Washington har satt leveranser og deling av etterretning på pause etter et
vanskelig møte. De vil ha en avtale om mineraler og fremgang i samtalene før
støtten kommer tilbake. Uten amerikansk etterretning blir langtrekkende angrep
og varsling av luftangrep dårligere.

[ Signer mineralavtalen ]
[ Be Europa dekke hullet ]
[ Vent ]

Tooltip: Signer: støtten tilbake etter 7 dager, +10 holdning i USA. Europa:
20 politisk kapital, dekker halve etterretningen etter 30 dager. Vent: −30 %
treff med langtrekkende våpen til pausen er over.
```

```text
TELEGRAM                                   HASTER
FRA: SBU                           TIL: Presidenten
DATO: 30.05.2025  20:00            REF: SI-0530-077

ANGREP PÅ FLYBASER DYPT I RUSSLAND  (H32)

Et spesialteam har smuglet droner inn i Russland, skjult i lastebiler nær
fire flybaser med strategiske bombefly. Operasjonen har tatt over et år å
forberede og kan bare gjennomføres én gang. Svar innen 2 dager.

[ Gjennomfør ]
[ Avstå ] (standard)

Tooltip: Gjennomfør: 10–40 % av de strategiske bombeflyene ødelagt,
eskalering +1, +10 krigsstøtte. Avstå: teamet kan brukes senere, men risikoen
for avsløring øker hver uke.
```

```text
TELEGRAM                                   HASTER
FRA: Utenriksdepartementet         TIL: Presidenten
DATO: {dato}                       REF: UD-{mmdd}-{nr}

FANGEUTVEKSLING  (H33)

Emiratene tilbyr å megle en utveksling av {antall} fanger mot {antall}.
Motparten krever å få med noen som er dømt for alvorlige forhold. Pårørende
til fanger demonstrerer utenfor regjeringsbygget. Svar innen 7 dager.

[ Godta ]
[ Avslå ] (standard)

Tooltip: Godta: {antall} soldater tilbake, +3 krigsstøtte, +5 holdning hos
megleren. Avslå: −5 krigsstøtte.
```

### Telegrammer for alternative og tilfeldige hendelser

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

KYIV OMRINGET  (A01)

Russiske styrker har kuttet de siste veiene inn til Kyiv fra vest. Byen har
forsyning i omtrent {dager} dager, og luftvernet holder fortsatt. Regjeringen
kan flys ut i natt, men kanskje ikke i morgen.

[ Presidenten blir ]
[ Regjeringen til Lviv ]

Tooltip: Blir: +25 krigsstøtte, +15 Vestlig vilje, risiko for at ledelsen
blir tatt. Lviv: regjeringen er trygg, −15 krigsstøtte.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Moskva         TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

KYIV ER TATT  (A02, Russland)

Styrkene kontrollerer regjeringskvartalet i Kyiv. Den ukrainske regjeringen
har flyttet til Lviv, og motstanden fortsetter i byene vest for Dnipro. Vi kan
kreve kapitulasjon eller sette inn en ny regjering i Kyiv.

[ Krev kapitulasjon ]
[ Innsett ny regjering ]

Tooltip: Kapitulasjon: forhandlingsskjermen åpnes med store krav, Ukraina
kan si nei. Ny regjering: kontroll over Kyiv oblast, partisaner i alle
okkuperte områder, −30 holdning i Vesten.
```

```text
TELEGRAM                                   LYN
FRA: HUR                           TIL: Generalstaben
DATO: {dato}                       REF: ET-{mmdd}-{nr}

BELARUS GÅR INN I KRIGEN  (A04)

Den hviterussiske hæren har krysset grensen ved {provins} og rykker mot
Kovel. Fronten i nordvest er tynn. Polen har satt sine styrker i høy
beredskap og spør hva vi trenger.

[ Flytt reserver nordvest ]
[ Be Polen om hjelp ]

Tooltip: Reserver: 4–6 formasjoner fra øst er klare om 10 dager. Polen:
+luftvern og forsyning langs grensen, Russland får +1 eskalering.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

KRIM ER ISOLERT  (A07, Ukraina)

Krim-broen er stengt, og landkorridoren er kuttet ved Melitopol. Fiendens
styrker på halvøya har forsyning i rundt {dager} dager. Moskva har satt
atomstyrkene i høyere beredskap, og partnerne ber oss tenke oss godt om.

[ Angrip Krim ]
[ Tilby forhandlinger ]

Tooltip: Angrip: stor gevinst, eskalering +2, Vestlig vilje deler seg.
Forhandlinger: sterk posisjon ved bordet, +10 hos alle europeiske aktører.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben, Moskva         TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

KRIM ER ISOLERT  (A07, Russland)

Broen over Kertsjstredet er stengt, og fienden har kuttet landkorridoren.
Ferjene kan bare dekke en tredjedel av behovet til styrkene på Krim. Uten
forsyning må de gi opp halvøya i løpet av noen måneder.

[ Forsyn med ferjer og fly ]
[ Send et atomsignal ]

Tooltip: Ferjer: 35 % forsyning, Svartehavsflåten må beskytte ruten. Signal:
eskalering +2, Kina −15, sjanse for at Vesten presser Ukraina til å stoppe.
```

```text
TELEGRAM                                   HASTER
FRA: Sentralbanken                 TIL: Presidenten
DATO: {dato}                       REF: EN-{mmdd}-{nr}

RUBELKRISE  (A09)

Rubelen har falt 30 % på en måned, og inflasjonen er over 20 %.
Oljeinntektene faller med prisen. Sentralbanken anbefaler en kraftig
renteheving. Industrien sier at det vil stanse investeringene i
våpenproduksjon. Svar innen 5 dager.

[ Kraftig renteheving ]
[ Kapitalkontroll ]
[ Trykk penger ] (standard)

Tooltip: Rente: inflasjonen halveres på 3 måneder, −10 % produksjon.
Kapitalkontroll: −10 elitesamhold. Trykk: produksjonen holdes, inflasjonen øker.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben                 TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

ULYKKE VED ZAPORIZJZJA KJERNEKRAFTVERK  (A11)

Granater har truffet nær kjølesystemet. Kraftverket har mistet strøm utenfra
og går på dieselgeneratorer, som rekker i {dager} dager. IAEA ber om en sone
uten kamp rundt verket.

[ Be om IAEA-misjon ]
[ Lokal våpenhvile ]
[ Fortsett kampene ]

Tooltip: IAEA: +5 holdning hos alle, ingen kamp i provinsen i 30 dager.
Våpenhvile: samme, men motparten kan si nei. Fortsett: 5 % sjanse per uke for
en alvorlig ulykke.
```

```text
TELEGRAM                                   LYN
FRA: Generalstaben                 TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

VÅPENHVILEN ER BRUTT  (A12)

Artilleri har åpnet ild mot våre stillinger ved {provins}. Det er uklart hvem
som skjøt først. Megleren ber begge sider holde igjen i 24 timer.

[ Gjengjeld ]
[ Be megleren gripe inn ]

Tooltip: Gjengjeld: kampene kan blusse opp langs hele fronten, risiko for at
våpenhvilen faller. Megler: −5 krigsstøtte, +10 holdning hos megleren.
```

```text
TELEGRAM                                   HASTER
FRA: Forsvarsdepartementet         TIL: Generalstaben
DATO: {dato}                       REF: FD-{mmdd}-{nr}

AMMUNISJONSLAGER EKSPLODERT  (T02)

Et ammunisjonslager ved {provins} har eksplodert. Omtrent {antall} granater er
tapt. Det er ikke kjent om det var en ulykke, en drone eller sabotasje.
Svar innen 5 dager.

[ Undersøk sabotasje ]
[ Godta tapet ] (standard)

Tooltip: Undersøk: 10 politisk kapital, sjanse for å avsløre en agent.
Godta: ingen kostnad.
```

```text
TELEGRAM                                   HASTER
FRA: Presidentens kontor           TIL: Presidenten
DATO: {dato}                       REF: PK-{mmdd}-{nr}

KORRUPSJON I INNKJØP  (T03)

Journalister har avslørt at et firma har fått betalt for {antall} {vare} som
aldri ble levert. Pengene er sporet til kontoer i utlandet. Partnerne følger
saken. Svar innen 7 dager.

[ Avskjedig de ansvarlige ]
[ Dekk over ] (standard)

Tooltip: Avskjedig: −10 korrupsjon, −5 stabilitet nå. Dekk over: ingen
kostnad nå, 40 % sjanse for større skandale senere (−10 Vestlig vilje).
```

```text
TELEGRAM                                   HASTER
FRA: Utenriksdepartementet         TIL: Presidenten
DATO: {dato}                       REF: UD-{mmdd}-{nr}

KALD VINTER I EUROPA  (T07)

En kuldeperiode har presset gassprisene i Europa opp. Regjeringene er under
press hjemme, og flere vil la ny støtte vente til våren. Svar innen 10 dager.

[ Be om mer energihjelp ]
[ Ikke gjør noe ] (standard)

Tooltip: Energihjelp: 15 politisk kapital, +generatorer og transformatorer.
Ikke gjør noe: −3 holdning hos de mest avhengige aktørene.
```

```text
TELEGRAM                                   HASTER
FRA: Utenriksdepartementet         TIL: Presidenten
DATO: {dato}                       REF: UD-{mmdd}-{nr}

NATO-TOPPMØTE  (T08)

Toppmøtet i {by} begynner om tre dager. Erfaringen viser at vi bare får
gjennomslag for én stor sak.

[ Be om invitasjon ]
[ Be om luftvern ]
[ Be om penger ] (standard)

Tooltip: Invitasjon: sjanse etter holdning hos USA og Tyskland, eskalering +1
ved ja. Luftvern: 2–4 nye batterier lovet. Penger: +budsjettstøtte i 6 måneder.
```

### Epiloger

Når kampanjen ender, viser sluttskjermen forsiden av en avis med overskriften, og deretter epilogen som en arkivtekst (kapittel 36). Epilogen bygges av tre deler:

1. **Hovedteksten** for slutten.
2. **3–6 tillegg** som velges ut fra tilstanden i spillet.
3. **En siste linje** for den siden spilleren spilte.

Tekstene er nøkterne og sier hva som skjedde. Navn på ledere etter november 2026 er fiktive.

```json
{
  "id": "end_ceasefire",
  "headline": "end_ceasefire.headline",
  "body": "end_ceasefire.body",
  "addons": { "max": 6, "pool": ["crimea", "kerch", "assets", "eu", "guarantee", "losses"] },
  "lastLine": { "UA": "end_ceasefire.ua", "RU": "end_ceasefire.ru" }
}
```

#### Full ukrainsk seier

- **Overskrift:** UKRAINSKE STYRKER TILBAKE VED GRENSEN FRA 1991
- **Tekst:** Krigen endte {dato}, da de siste russiske styrkene forlot {område}. Ukraina kontrollerer igjen hele sitt territorium, også Krim, for første gang siden 2014. Gjenoppbyggingen vil ta en generasjon, og store områder må ryddes for miner. Russland har ikke erkjent nederlaget, og grensen er den mest bevoktede i Europa.
- **Ukraina:** I Kyiv ringer kirkeklokkene, men mange familier venter fortsatt på noen som ikke kommer hjem.
- **Russland:** I Moskva snakkes det om forræderi i generalstaben, og de første navnene er allerede nevnt.

#### Grensene fra 2022

- **Overskrift:** FRONTEN TILBAKE DER DEN STO FØR INVASJONEN
- **Tekst:** Etter {varighet} med krig står frontlinjen omtrent der den gikk før 24. februar 2022. Russland beholder Krim og deler av Donetsk og Luhansk, men har mistet alt det tok etter invasjonen. Ingen av sidene har anerkjent linjen som grense.
- **Ukraina:** Mange kaller det en seier. Andre spør hva de neste årene vil koste.
- **Russland:** Statlig fjernsyn kaller målene nådd. Få tror på det.

#### Forhandlet våpenhvile

- **Overskrift:** VÅPENHVILE UNDERTEGNET I {BY}
- **Tekst:** Våpenhvilen ble undertegnet {dato} etter forhandlinger med {megler} som megler. Fronten fryses der den står, med en demilitarisert sone på {km} km. Spørsmålet om de okkuperte områdene er utsatt, og begge sider beholder hærene sine.
- **Ukraina:** Soldatene kan dra hjem på perm for første gang på lenge. Ingen vet hvor lenge freden holder.
- **Russland:** Seiersparaden er avlyst. Det offisielle ordet er at målene er nådd.
- **Kald fred:** holder våpenhvilen i over 12 måneder uten fredsavtale, vises utfallet som kald fred, med tillegget: Grensen er stengt, handelen er null, og begge land bruker mer på forsvar enn noen gang.

#### Frosset konflikt

- **Overskrift:** SKUDDENE STILNER, MEN INGEN AVTALE
- **Tekst:** Det ble aldri undertegnet noen avtale. Etter {varighet} var begge sider for slitne til nye offensiver, og kampene gikk over i spredt artilleri og droner. Fronten er blitt en linje av skyttergraver og minefelt tvers gjennom landet. Begge sider bruker pausen til å bygge seg opp igjen.
- **Ukraina:** Fabrikkene går for fullt. Alle vet at krigen kan komme tilbake.
- **Russland:** Mobiliseringen er avsluttet, men de mobiliserte er ikke sendt hjem.

#### Russisk kontroll over Donbas og landkorridoren

- **Overskrift:** RUSSLAND HOLDER DONBAS OG KYSTEN TIL KRIM
- **Tekst:** Krigen endte med at Russland kontrollerer hele Donetsk og Luhansk oblast og landkorridoren langs Azovhavet til Krim. Ukraina har ikke anerkjent tapet, men har gått med på en våpenhvile langs den nye linjen. Millioner av mennesker har flyttet vestover siden 2022.
- **Ukraina:** Kyiv lover at områdene aldri skal glemmes. Det nye forsvarsbeltet bygges allerede.
- **Russland:** Seieren feires med konserter. Prisen er ikke offentlig.

#### Ny grense ved Dnipro

- **Overskrift:** DNIPRO ER BLITT EN FRONTLINJE
- **Tekst:** Russland kontrollerer alt øst og sør for Dnipro i de sørlige oblastene, og elven er blitt en grense av broruiner og skyttergraver. Zaporizjzja og Dnipro by ligger ved fronten, og store deler av industrien er tapt eller må flyttes vestover.
- **Ukraina:** Regjeringen flytter fabrikker vestover og bygger ny industri med europeisk hjelp.
- **Russland:** Moskva krever at den nye grensen anerkjennes før sanksjonene kan forhandles.

#### Regimeskifte i Kyiv

- **Overskrift:** NY REGJERING I KYIV BER OM VÅPENHVILE
- **Tekst:** Etter {årsak} tok en ny regjering over i Kyiv. Den har gått med på nøytralitet og en grense langs fronten. Deler av hæren og mange frivillige godtar ikke avtalen, og det er uro i vest. Europa har frosset støtten i påvente av hva som skjer.
- **Ukraina:** Mange som kjempet, sier at krigen ikke er over for dem.
- **Russland:** Kreml kaller det en historisk seier og sender de første avdelingene hjem.

#### Kollaps i Russland

- **Overskrift:** URO I MOSKVA, STYRKER TREKKES HJEM FRA FRONTEN
- **Tekst:** Krigen endte ikke ved fronten, men i Moskva. Etter {årsak} mistet ledelsen kontrollen, og formasjonene ble trukket hjem for å sikre byene. Ukrainske styrker rykket inn i områdene som ble forlatt. Hvem som kontrollerer atomvåpnene, er det viktigste spørsmålet i verden akkurat nå.
- **Ukraina:** Ukraina tar tilbake områder, men stopper ved grensen.
- **Russland:** Et midlertidig råd har tatt over i Kreml og har lovet valg og fred, i den rekkefølgen.

#### NATO-krig

- **Overskrift:** NATO-STYRKER I KAMP, EUROPA I BEREDSKAP
- **Tekst:** Krigen sluttet å være en krig mellom to land da {utløser}. NATO-fly og styrker gikk inn i kampene i vest-Ukraina, og Russland svarte med angrep mot {mål}. Det som skjer videre, avgjøres ikke lenger i Kyiv eller Moskva alene. Kampanjen slutter her, fordi spillet ikke modellerer en storkrig i Europa.
- **Ukraina:** Ukraina står ikke lenger alene, men hele kontinentet er i fare.
- **Russland:** Generalstaben har lagt fram planer ingen ønsket å se.

#### Atomkatastrofe

- **Overskrift:** ATOMVÅPEN BRUKT, VERDEN KREVER STANS
- **Tekst:** {dato} ble et atomvåpen brukt i krigen, for første gang siden 1945. Alle store land krevde stans i kampene med en gang, og flere tidligere støttespillere brøt med den som brukte våpenet. Kampanjen slutter her. Spillet viser ikke følgene i detalj.
- **Siste linje for begge sider:** Ingen vant denne krigen.

### Tillegg til epilogene

| Tillegg | Når | Tekst |
| --- | --- | --- |
| crimea\_ua | Krim under ukrainsk kontroll | Krim er tilbake under Kyiv. Framtiden for Sevastopol er fortsatt uavklart. |
| crimea\_isolated | Krim russisk, men avskjåret over land | Krim er avskjåret fra Russland over land. Ferjene går hver dag, men halvøya er dyr å holde. |
| kerch | Kertsj-brua ødelagt | Ruinene av Kertsj-brua står igjen i stredet. Gjenoppbyggingen er utsatt på ubestemt tid. |
| kakhovka | Demningen sprengt | Der magasinet ved Kakhovka lå, vokser det nå skog. |
| assets | Frosne midler til gjenoppbygging | De frosne russiske midlene er overført til et fond for gjenoppbygging av Ukraina. |
| eu | Ukraina har startet EU-forhandlinger | Ukraina forhandler om EU-medlemskap. Det første kapitlet er åpnet. |
| nato | Ukraina invitert i NATO | Ukraina er invitert inn i NATO. Moskva kaller det en provokasjon. |
| guarantee | Europeisk sikringsstyrke | En europeisk sikringsstyrke står i vest-Ukraina for å avskrekke et nytt angrep. |
| dprk | Nordkoreanske soldater brukt | De nordkoreanske soldatene er sendt hjem. Pyongyang har fått teknologi som bekymrer hele Asia. |
| belarus | Belarus gikk inn i krigen | Belarus er svekket etter krigen, og regimet i Minsk står svakere enn noen gang. |
| wagner | Wagner-oprøret skjedde | Oprøret i 2023 blir fortsatt nevnt som bevis på at makten i Moskva kan vakle. |
| losses | Høye tap på begge sider | Tapene har endret begge land for generasjoner. I mange byer og landsbyer er det færre unge menn. |
| ruble | Rubelkrisen skjedde | Rubelkrisen har gjort hverdagen dyrere for millioner av russere. |
| znpp | Ulykke eller kamp ved kjernekraftverket | Kjernekraftverket i Zaporizjzja er stengt og under internasjonal kontroll. |
| election\_ua | Nytt valg i Ukraina | Etter valget leder {fiktivt navn} landet. Krigen var den eneste saken i valgkampen. |
| president\_ru | Samme president i Russland | Den russiske presidenten sitter fortsatt ved makten. |

Tilleggene velges etter hvor viktige de var i kampanjen, med de som påvirket flest provinser eller størst endring i holdning først.

## 38. Startverdier i balance.json

Startpunktet er 1. november 2021 (scenariet Opptakt). Det skal være så nær virkeligheten som åpne kilder gir. Etter det er det spilleren som bygger: hæren, industrien, økonomien og alliansene vokser bare fordi spilleren velger det og betaler for det. Tallene ligger i `src/data/balance.json` og `src/data/scenarios/opptakt-2021.json`. Tall merket **anslag** er usikre og bør sjekkes før de legges inn.

### Regler: spilleren bygger selv

- **Ingen automatisk vekst.** Produksjon, hærstørrelse, budsjett og lagre står stille hvis spilleren ikke gjør noe. Det eneste som endrer seg av seg selv, er slitasje, inflasjon, befolkning og det motparten gjør.
- **Hver økning har tre kostnader:** penger, tid og en pris et annet sted (arbeidere, stabilitet, sivil økonomi eller eskalering).
- **Historiske hendelser gir valg, ikke ressurser** (kapittel 23). Delvis mobilisering eller våpenpakker kommer bare hvis noen velger dem.
- **Støtte utenfra** kommer bare gjennom diplomati og holdning (kapittel 17 og 35).
- **AI-en følger samme regler** og får ingen skjulte bonuser, utenom vanskelighetsgraden (kapittel 29).

### Militært utgangspunkt

| Verdi | Ukraina | Russland | Merknad |
| --- | --- | --- | --- |
| Aktive soldater | 196 600 | 900 000 | IISS Military Balance 2022 |
| Av dem landstyrker | 125 600 | 280 000 i hæren og 45 000 luftbårne | IISS |
| Reservister | 900 000 | 2 000 000 | Trente reservister i mannskapsreserven |
| Andre væpnede styrker | Rundt 100 000 (Nasjonalgarden, grensevakt) | Over 500 000 (Rosgvardija, grensevakt og andre) | IISS |
| Russisk-ledede styrker i okkuperte Donbas | – | Rundt 35 000 i to armékorps (anslag) | Egen gruppe med lav kvalitet |
| Stridsvogner i avdelingene | Rundt 900 (anslag) | 2 840 | Russland hadde over tre ganger så mange |
| Stridsvogner på lager | Rundt 1 100 (anslag) | 7 342 | Satellittanalyse av 22 lagerbaser. Bare 50–60 % kan settes i stand |
| Artilleri i avdelingene | 1 960 | Rundt 4 700 | Over 100 mm, med rakettartilleri |
| Artilleri på lager | Rundt 600 (anslag) | 23 602 | Russisk tall med bombekastere og luftvernkanoner |
| Pansrede kjøretøy | 2 870 | Rundt 11 300 | Infanteristridsvogner og pansrede personellkjøretøy |
| Kampfly | Rundt 120 (anslag) | Rundt 1 100 (anslag) |  |
| Bayraktar TB2 | Rundt 12 (anslag) | 0 |  |
| Artilleriammunisjon på lager | Rundt 1,2 millioner (anslag) | Rundt 15 millioner (anslag) | Russland arvet store sovjetiske lagre |
| Skyttergraver langs kontaktlinjen | Nivå 3 | Nivå 3 | Rundt 420 km linje i Donbas, bygget siden 2015 |

Tallene per system og per scenario står under **Lager ved start** i fanen Data og lister. Summene der stemmer med denne tabellen.

Ammunisjon og droner per scenario, med forbruk, produksjon, leveranser og dager med lager, står under **Ammunisjon og droner ved start** i fanen Data og lister.

### Økonomi og industri

| Verdi | Ukraina | Russland | Merknad |
| --- | --- | --- | --- |
| BNP | Rundt 200 mrd USD | Rundt 1 800 mrd USD (anslag) |  |
| Forsvarsbudsjett | 5,9 mrd USD (3,2 % av BNP) | 65,9 mrd USD (4,1 % av BNP) | SIPRI, hele 2021 |
| Valutareserver | Rundt 30 mrd USD (anslag) | 630 mrd USD | Russlands frosne del bestemmes av sanksjonene |
| Inflasjon | Rundt 10 % | 8,4 % | Ved slutten av 2021 |
| Styringsrente | 8,5 % | 7,5 % | 1. november 2021 |
| Befolkning | Rundt 41 millioner uten Krim (anslag) | Rundt 146 millioner | Grunnlag for mannskapsreserven |
| Ny og overhalt artilleriammunisjon per år | Rundt 30 000 (anslag) | Rundt 400 000 |  |
| Nye og moderniserte stridsvogner per år | Rundt 20 (anslag) | Rundt 200, mest modernisering (anslag) |  |
| Selskaper som lager droner | 7 | Rundt 10 (anslag) | Ukraina har i dag over 450 |
| Kontraktsrekruttering i fredstid | 1 500 per måned (anslag) | 6 000 per måned (anslag) | Kan økes med lønn og bonuser |
| Treningsplasser (brigader samtidig) | 6 (anslag) | 15 (anslag) | Kan bygges ut |

### Politiske startverdier

Dette er spillverdier, ikke statistikk.

| Verdi | Ukraina | Russland |
| --- | --- | --- |
| Krigsstøtte | 50 | 40 |
| Stabilitet | 50 | 70 |
| Politisk kapital | 100 | 150 |
| Korrupsjon | 55 | 65 |
| Elitesamhold | 50 | 70 |
| Vestlig vilje (Ukraina) | 35 | – |
| Krigstretthet | 5 (Donbas siden 2014) | 0 |
| Eskalering | 0 | 0 |
| Krigslov og mobilisering | Nei | Nei |

Økonomi, sanksjoner, politiske verdier, maktgrupper og diplomati for de andre scenariene står under **Økonomi og politikk ved start** i fanen Data og lister.

### Hva spilleren kan bygge, og hva det koster

| Tiltak | Penger | Tid | Pris ellers |
| --- | --- | --- | --- |
| Nytt skift på en fabrikk (opptil 3) | +20 % driftskostnad per skift | 30 dager | 500 arbeidere fra mannskapsreserven per fabrikk |
| Gjøre om sivil fabrikk til militær | 40 mill. USD | 120 dager | Sivil økonomi −0,1 % BNP per fabrikk |
| Ny militær fabrikk | 150 mill. USD | 360 dager | Kan angripes med missiler og droner |
| Ny fabrikk for artilleriammunisjon | 400 mill. USD | 540 dager | Krever krutt fra egen fabrikk eller import |
| Kruttfabrikk | 300 mill. USD | 450 dager |  |
| Droneverksted | 5 mill. USD | 30 dager | Elektronikk fra import, sårbart for sanksjoner |
| Overhale lagret stridsvogn | 30 % av ny | 30–90 dager | Bare 50–60 % av lageret kan brukes |
| Ny treningsplass | 50 mill. USD | 90 dager | Trenger instruktører fra fronten eller partnere |
| Opplæring av ny brigade | Lønn og utstyr | 90 dager, 60 med erfarne instruktører | En treningsplass |
| Høyere vervebonuser | +10 % lønn gir +15 % rekruttering | 30 dager | Større budsjett |
| Mobiliseringsbølge | – | 30 dager | Stabilitet −5 til −15, industri −1 % per 100 000 mobiliserte |
| Øke forsvarsbudsjettet | +1 % av BNP per steg | Med en gang | +inflasjon, lavere sivil vekst |

### Nye systemer

**Krigstretthet (0–100 per side)**

```text
krigstretthet per måned +=
    (1 − krigstretthet / 100) × (
        0,5 × √(egne drepte og sårede per 10 000 innbyggere den måneden)
      + 0,5 ved aktiv mobilisering
      + 0,03 × (inflasjon i prosent − 5), bare når inflasjonen er over 5
      + 0,1 × (antall år krigen har vart − 1), fra år to
      + 1,5 de første seks månedene av krigen (krigssjokk)
    )
  − 0,4 mens fienden holder deler av eget internasjonalt anerkjent territorium
  + 3 ved et stort nederlag eller en mislykket offensiv
  − 2 ved en stor seier
  − 2 per måned med våpenhvile

kalibrering (november 2026): regnet fra februar 2022 med omtrentlige tap,
  befolkning og inflasjon gir formelen Ukraina rundt 22 / 30 / 36 / 57 og
  Russland rundt 13 / 19 / 23 / 47 i september 2022, juni 2023, januar 2024
  og november 2026. Målene i docs/data.md er 15 / 25 / 40 / 60 og
  15 / 25 / 30 / 45. Avviket er under 8 poeng, og hendelsene (+3 og −2)
  tar resten. Startverdiene i scenariene er fortsatt satt, ikke regnet.

virkning: øvre grense for krigsstøtte = 100 − krigstretthet × 0,5
          rekruttering × (1 − krigstretthet / 200)
          over 70: press for forhandlinger, over 90: krisehendelser
```

**Kald fred** (starter når en våpenhvile har holdt i 30 dager)

| Verdi | Start | Endring |
| --- | --- | --- |
| Spenningsnivå | 30 | +5 per brudd, +10 for avslørt sabotasje, +5 ved valg hos en av sidene, +10 ved økonomisk krise, −2 per måned uten hendelser. Over 80 kommer krisehendelser |
| Opprustning | +10 % produksjon | Ingen tap ved fronten, fabrikker nær fronten kan gjenåpnes |
| Demobilisering | Valgfritt | −50 % lønnskostnad for de dimitterte, −30 % beredskap i reserven |
| Gjenoppbygging i Ukraina | 0 | +1 % BNP per kvartal med investeringer, 2 % av flyktningene kommer hjem per kvartal hvis spenningen er under 50 |
| Veteraner hjem i Russland | 0 | Stabilitet −1 per 100 000 dimitterte de første 6 månedene |

**Høydefordel**

| Verdi | Tall |
| --- | --- |
| Forsvar for den som holder høyden | +10 % (kapittel 27) |
| Treff for artilleri med observatør på høyden | +10 % |
| Angrep oppover | −10 % for angriperen |
| Når en provins har høydefordel | Snitthøyden er minst 50 m over nabo-provinsen (fra høydedataene) |

### Formatet i balance.json

```json
{
  "version": 1,
  "growth": { "automatic": false },
  "industry": {
    "shift": { "max": 3, "costPerShift": 0.2, "days": 30, "workersPerFactory": 500 },
    "convertCivilian": { "costMUsd": 40, "days": 120 },
    "newFactory": { "costMUsd": 150, "days": 360 },
    "newShellFactory": { "costMUsd": 400, "days": 540, "needs": "powder" },
    "refurbish": { "costShare": 0.3, "daysMin": 30, "daysMax": 90, "usableShare": { "UA": 0.5, "RU": 0.6 } }
  },
  "manpower": {
    "contractsPerMonth": { "UA": 1500, "RU": 6000 },
    "bonusElasticity": 1.5,
    "industryLossPer100k": 0.01
  },
  "warWeariness": { "perCasualty10k": 0.6, "mobilization": 2, "inflationFactor": 0.1, "perYear": 1, "start": { "UA": 5, "RU": 0 } },
  "coldPeace": { "tensionStart": 30, "breach": 5, "sabotage": 10, "election": 5, "crisis": 10, "decayPerMonth": 2, "crisisAt": 80 },
  "terrain": { "highGround": { "defense": 0.1, "artilleryHit": 0.1, "uphillAttack": -0.1, "minDiffM": 50 } }
}
```

Startverdiene for hver side, med utstyr, avdelinger og lagre, ligger i scenariofilen og ikke i balance.json. Andre scenarier bruker egne øyeblikksbilder (kapittel 6).

### Kilder

- [SIPRI: militærutgifter i 2021](https://sipri.org/media/press-release/2022/world-military-expenditure-passes-2-trillion-first-time)
- [IISS Military Balance 2022, gjengitt av Forces News](https://www.forcesnews.com/news/numbers-how-does-ukraines-military-stack-against-russias)
- [IISS-tall for Ukraina, gjengitt av NationalWorld](https://www.nationalworld.com/news/world/russia-ukraine-war-how-big-is-the-ukraine-army-size-of-armed-forces-compared-to-russia-uk-us-nato-3581362)
- [Estisk etterretning: russisk militærindustri](https://raport.valisluureamet.ee/2024/en/1-russian-armed-forces-and-the-war-in-ukraine/1-3-russian-military-industry/)
- [Satellittanalyse av russiske lagre](https://euromaidanpress.com/2025/10/09/only-35-of-russias-strategic-tank-reserves-remain-after-three-years-of-war/)
- [Russlands reserver ved utgangen av 2021](https://www.intellinews.com/russia-s-reserves-ended-2021-at-an-all-time-high-of-630-5bn-230680/)
- [Ukrainas BNP i 2021](https://kyivindependent.com/national/deputy-economy-minister-ukraines-gdp-hit-200-billion-for-first-time-in-30-years)

## 39. Flerspiller

Flerspiller kommer ikke i første versjon (beslutning i hovedfanen). Kapitlet beskriver reglene allerede nå, så valgene i fase 1 ikke stenger døra senere: simuleringen er deterministisk, alle ordre går gjennom én ordrekø med tick, og all tilfeldighet er seedet. Prompten står som fase 11 i hovedfanen.

### Moduser

| Modus | Spillere | Slik virker det |
| --- | --- | --- |
| Én mot én | 2 | Ukraina mot Russland. Alle andre land styres av AI |
| Samarbeid mot AI | 2–4 på én side | Spillerne deler en side og har hver sin rolle. Motparten er AI |
| Lag mot lag | 2–8 | Begge sider har flere spillere med roller |
| Stormakter (senere) | +1–3 | Spillere styrer USA, EU eller Kina med egne mål, gjennom diplomati, våpenpakker og sanksjoner |

### Roller på en side

Når flere spiller samme side, får hver spiller en rolle. Er det færre spillere enn roller, slås rollene sammen, og presidenten tar resten.

| Rolle | Styrer | Kan ikke |
| --- | --- | --- |
| Presidenten (lagleder) | Fokustre, politikk, diplomati, mobilisering, forhandlinger og LYN-telegrammer. Deler fronten mellom frontsjefene | – |
| Frontsjef (1–2 stykker) | Formasjonene på sin del av fronten, kampplaner, skyttergraver og reserver i sitt område | Produksjon, diplomati, flytte enheter ut av sin front uten godkjenning |
| Industri og logistikk | Produksjon, forsyning, lagre, divisjonsmaler og hvor nytt utstyr og nye formasjoner sendes | Gi ordre til formasjoner ved fronten |
| Luft, sjø og spesialoperasjoner (fra 4 spillere) | Luftkrig, sjøkrig, etterretning og operasjoner (kapittel 32, 33 og 20) | Bakkeformasjoner |

- **Deling av ressurser:** politisk kapital tilhører presidenten. Industrien fordeler nytt utstyr og nye formasjoner mellom frontene i prosent, og frontsjefene kan be om mer med en forespørsel.
- **Flytting mellom fronter:** en frontsjef kan gi en formasjon til en annen front. Den andre må godta, eller presidenten kan bestemme.
- **Presidenten kan overstyre** alle valg på sin side, men det koster 5 politisk kapital hver gang, så det ikke blir mikrostyring.

### Tid og pause

- **Sanntid med pause,** som i HoI4. Farten er 1–4 i flerspiller (fart 5 er for rask når flere skal følge med).
- **Verten** setter høyeste fart. Alle kan be om lavere fart, og spillet går i den laveste farten noen har bedt om de siste 30 sekundene.
- **Pause:** hver spiller har 3 pauser på inntil 60 sekunder per time i én mot én og lag mot lag. I samarbeid mot AI er pause fri.
- **LYN-telegrammer pauser ikke spillet** i flerspiller. Spillet går ned til fart 1 mens telegrammet er åpent, og spilleren har 2 minutter på å svare før standardvalget gjelder. Motparten ser bare at farten er senket, ikke hvorfor.
- **Lagring:** automatisk hver uke i spilltid. Alle spillere kan fortsette fra samme lagring senere.

### Telegrammer i lag

- LYN går til presidenten. HASTER går til rollen det gjelder, for eksempel mangel på granater til industrien eller en omringing til frontsjefen.
- Rollen som får telegrammet, velger. Presidenten kan overstyre innen fristen.
- Alle på siden ser alle telegrammer i arkivet (F8).

### Tåke av krig, chat og forhandlinger

- Hver side ser bare det etterretningen gir (kapittel 10). Spillere på samme side deler alt de ser.
- **Tilskuere** ser hele kartet med 5 minutters forsinkelse.
- **Chat:** lagchat, felles chat mellom sidene og privat chat. Markører på kartet (piler, sirkler) kan bare sees av eget lag.
- **Forhandlinger mellom mennesker** bruker forhandlingsskjermen (kapittel 17) direkte. Begge presidenter må trykke ja. Aksept-formelen gjelder bare for AI, men godtar en spiller vilkår som folket ikke ville godtatt (aksept under 50), får siden −stabilitet og −krigsstøtte etter hvor langt under 50 det er.

### Balanse og seier

Krigen er skjev fra start, og det skal den være i historisk modus. For spill mellom mennesker kan verten velge:

| Innstilling | Valg |
| --- | --- |
| Balanse | Historisk (ingen justering) eller Balansert |
| Balansert gir | Ukraina +15 Vestlig vilje ved start, Russland 75 % av de sovjetiske lagrene. Justeres etter statistikk fra spill |
| Anbefalt scenario | Utmattelseskrigen (2024) eller Forhandlinger under ild (2026) er jevnest. Invasjonen (2022) er skjevest, men mest dramatisk |
| Eskalering | Full, eller tak på trinn 5 (ingen atomvåpen og ingen NATO-krig). Tak på trinn 5 er standard i flerspiller |
| Hendelser | Alle, eller uten tilfeldige hendelser |
| Sluttdato | 6 måneder, 1 år, 2 år eller ingen |

- **Seier** avgjøres av seierspoeng ved sluttdatoen: territorium, viktige byer, økonomi, Vestlig vilje (Ukraina) eller oljeinntekter (Russland), og tap. Spillet slutter tidligere hvis en side når en av sluttene i kapittel 37, eller hvis begge sider godtar en fredsavtale.
- **Overgivelse** krever at alle spillere på siden stemmer ja.

### Frakobling og AI som tar over

- Mister en spiller forbindelsen, pauser spillet i 60 sekunder. Deretter tar AI-en over rollen med profilen **Hold linjen** til spilleren er tilbake.
- En spiller kan komme inn igjen når som helst. Klienten henter siste lagring og ordrene etter den, og spiller dem av raskt.
- Går verten ut, blir neste spiller vert fra siste lagring. Hvis det ikke går, lagres spillet og alle får beskjed.

### Teknisk løsning

| Del | Løsning |
| --- | --- |
| Synkronisering | Deterministisk lockstep: alle klienter kjører samme simulering, og bare ordre sendes, merket med tick. En ordre gjelder fra fire tick etter at den ble gitt, så alle rekker å få den |
| Kontroll av synk | Hver klient lager en sjekksum av spilltilstanden hvert spilldøgn (24 tick). Er sjekksummene ulike, laster alle inn tilstanden til verten |
| Nettverk | WebRTC mellom spillerne med en liten server for oppkobling og et relé når direkte forbindelse ikke går. På Steam brukes Steams eget nettverk |
| Deterministisk regning | Simuleringen bruker heltall eller fastpunkt for alle verdier som påvirker spillet, aldri Math.random og ingen trigonometri fra Math i src/sim. Dette gjelder fra fase 1 |
| Versjon | Alle må ha samme versjon av spillet og samme sjekksum på datafilene. Mods må være like hos alle |
| Juks | Med lockstep har hver klient hele tilstanden, så en jukser kan se gjennom tåken. Det er greit blant venner. Rangerte spill får senere en server som kjører simuleringen og bare sender hver spiller det han skal se |

### Lobby

Verten velger scenario, modus, sider, roller og innstillingene over. Spillerne velger rolle og trykker Klar. Spillet starter når alle er klare, og lobbyen viser ping og versjon for hver spiller.

### Senere

- Rangering per side, siden Ukraina og Russland spilles ulikt.
- Stormakter som egen rolle (USA, EU, Kina).
- Opptak av hele spill, siden alle ordre lagres med tick (kapittel 28).

## 40. Økonomi og penger i dybden

Kapittel 13 gir oversikten. Her er hele modellen: hvor pengene kommer fra, hvor de går, hva som skjer når de ikke strekker til, og hvordan spilleren styrer det fra **Statskassen (F10)**. Startverdiene er fra 2021 (kapittel 38). Etter det bestemmer spilleren.

### Grunnregler

- **Alt koster penger:** lønn og vedlikehold for hver formasjon, produksjon, fabrikker, forskning, reparasjon, etterretning og diplomati.
- **Budsjettet settes hver måned.** Penger flyter daglig, men spilleren endrer fordelingen én gang i måneden (eller med en krisebevilgning midt i måneden, som koster politisk kapital).
- **Alt regnes i USD internt** og vises også i hryvnia eller rubler etter valutakursen, som endrer seg.
- **Spilleren styrer fire ting:** skatter, fordelingen av utgiftene, hvordan underskuddet dekkes, og krigsøkonomiske tiltak. Sentralbanken er delvis selvstendig.

### Økonomien som sektorer

BNP bygges av seks sektorer. Hver provins har en andel av hver sektor, hentet fra regionale tall for oblastene.

| Sektor | Andel av BNP, Ukraina (anslag) | Andel av BNP, Russland (anslag) | Påvirkes av |
| --- | --- | --- | --- |
| Landbruk og mat | 10 % | 4 % | Vær, okkupert jord, miner, havner |
| Industri og gruver | 20 % | 25 % | Strøm, arbeidere, angrep, sanksjoner |
| Energi (olje, gass, kraft) | 5 % | 15 % | Angrep på raffinerier og kraftverk, oljepris |
| Forsvarsindustri | 1 % | 3 % | Fabrikkene i F2 |
| Tjenester og handel | 55 % | 45 % | Stabilitet, flyktninger, strømbrudd |
| Bygg og transport | 9 % | 8 % | Jernbane, broer, gjenoppbygging |

```text
BNP per måned = sum over provinser og sektorer(
    grunnverdi × arbeidskraft × strøm × (1 − krigsskade) × sanksjonsfaktor
  ) × tillit

arbeidskraft = tilgjengelige arbeidere / arbeidere før krigen (maks 1)
strøm        = levert strøm / behov (kapittel 44)
tillit       = 0,9 + stabilitet / 500
```

En okkupert provins gir ingenting til den opprinnelige eieren. Okkupanten får 20 % av verdien etter 6 måneder med integrering, og mer med investeringer (kapittel 43). En frigjort provins må ryddes for miner og bygges opp før den gir full verdi igjen.

### Inntekter

| Inntekt | Formel | Merknad |
| --- | --- | --- |
| Skatt på arbeid, overskudd og forbruk | BNP × skattegrad × (1 − korrupsjon / 200) | Skattegraden velges som lav, normal, høy eller krigsskatt |
| Toll og moms på import | import × sats | Stor post i Ukraina før krigen |
| Olje og gass (Russland) | volum × Urals-pris × skatteandel | Urals-pris = Brent − rabatt. Rabatten styres av sanksjoner, pristak og skyggeflåten (kapittel 13) |
| Budsjettstøtte (Ukraina) | Etter holdning hos giverne | Kommer i store utbetalinger med krav om reformer |
| Lån | Se under | Innenlands, utenlands og fond |
| Folkeinnsamling (Ukraina) | Vestlig opinion × synlige seire | Virale dronevideoer gir mer (T06) |
| Ekstraskatter | Valgfritt | Krigsskatt på inntekt, ekstraskatt på selskaper med store overskudd |

### Utgifter

| Post | Inneholder | Kutt gir |
| --- | --- | --- |
| Lønn til soldater | Fredslønn, fronttillegg, vervebonuser | Lavere rekruttering og moral |
| Erstatning og veteraner | Utbetalinger ved død og skade | −krigsstøtte |
| Produksjon | Hver linje i F2 koster per enhet | Mindre utstyr |
| Innkjøp fra utlandet | Våpen, deler, krutt, drivstoff | Mindre utstyr, men bedre valuta |
| Vedlikehold | Per kjøretøy, fly og skip | Lavere pålitelighet |
| Forskning | Forskningsbudsjett (kapittel 41) | Tregere forskning |
| Etterretning og spesialoperasjoner | F7 | Færre operasjoner |
| Sosialt | Pensjoner, helse, skole | −stabilitet |
| Infrastruktur og energi | Reparasjon av strøm, broer og jernbane | Tregere reparasjon |
| Sikkerhet | Politi, SBU, Rosgvardija | Mer motstand og uro |
| Okkuperte områder (Russland) | Administrasjon og gjenoppbygging | Mer motstand, mindre integrering |
| Renter | Gjeld | Kan ikke kuttes uten mislighold |

Korrupsjon gjør at en andel av alle utgifter forsvinner: `tap = korrupsjon / 4 %` av hver post.

| Kostnad per person (spillverdier, anslag) | Ukraina | Russland |
| --- | --- | --- |
| Lønn per soldat i fred, per måned | 600 USD | 900 USD |
| Lønn per soldat ved fronten, per måned | 2 700 USD | 2 500 USD |
| Vervebonus per kontrakt | Ingen ved start | 2 000 USD ved start, stiger med etterspørselen |
| Erstatning ved død | 400 000 USD | 130 000 USD |

### Underskudd: fire måter å betale

| Måte | Virkning | Grense |
| --- | --- | --- |
| Innenlandske lån (krigsobligasjoner) | Renter etter styringsrenten, mindre kreditt til næringslivet | Hvor mye bankene og folk kan låne ut |
| Utenlandske lån og støtte | Lav rente, krav om reformer | Holdningen hos giverne |
| Fond og reserver | Ingen inflasjon | Russlands velferdsfond og reserver som ikke er frosset |
| Seddelpress | Ingen renter | Gir inflasjon |

```text
gjeldsgrad = gjeld / BNP
rente på ny innenlandsk gjeld = styringsrente + 0,02 × gjeldsgrad × 100
over 90 % gjeldsgrad: lån innenlands blir dyrere for hver måned
over 120 % gjeldsgrad (uten utenlandsk støtte): hendelsen Gjeldskrise
```

### Inflasjon, rente og valuta

```text
inflasjon (årlig, %) =
    forventet inflasjon
  + 1,5 × seddelpress i % av BNP
  + 0,5 × (forsvarsutgifter i % av BNP − 5), bare over 5
  + varemangel (sanksjoner, okkupasjon, strømbrudd), 0–10
  + 0,3 × svekkelse av valutaen siste 3 måneder i %
  − 0,6 × realrente, bare når realrenten er positiv

forventet inflasjon flytter seg 20 % mot faktisk inflasjon hver måned
```

- **Styringsrenten** settes hver sjette uke. I Russland velger spilleren gjennom en hendelse fra sentralbanken. I Ukraina er sentralbanken uavhengig, og spilleren kan bare be den om lavere eller høyere rente (koster 10 politisk kapital, 50 % sjanse).
- **Høy rente** demper inflasjonen, men gir −1 % industri per prosentpoeng over 10 %.
- **Valutakursen** følger handelsbalansen, kapitalflukt, reserver og sanksjoner. Sentralbanken kan bruke reserver for å holde kursen, eller låse den (fast kurs) så lenge reservene varer. Kapitalkontroll stopper kapitalflukt, men koster elitesamhold i Russland og Vestlig vilje i Ukraina.

### Arbeidskraft og lønnspress

```text
arbeidere = befolkning 15–64 × deltakelse − mobiliserte − flyktninger − drepte − befolkning i okkuperte provinser
mangel = 1 − arbeidere / behov
lønnspress = mangel × 20 (prosent lønnsvekst per år) → inflasjon og dyrere fabrikkdrift
```

Ukraina kan reservere kritiske arbeidere fra mobilisering (beslutning). Det beskytter industrien, men gir færre soldater og skaper misnøye hvis det misbrukes (korrupsjon over 50).

### Handel, sanksjoner og omgåelse

- **Import som trengs:** elektronikk, maskiner, råvarer til krutt og drivstoff. Hver vare har en kilde og en pris.
- **Omgåelse** (Russland): import gjennom tredjeland (Kasakhstan, Armenia, Emiratene, Tyrkia, Kina) gir 20–40 % høyere pris og tar 60–120 dager å bygge opp. Sanksjoner mot banker i tredjeland gjør det dyrere igjen.
- **Eksportveier for Ukraina:** havnene ved Odesa (krever sjøkontroll), Donau og jernbane til EU. Hver vei har en kapasitet i tonn per måned, og kornet må fram for at landbruket skal gi inntekter.
- **Russisk olje:** droneangrep på raffinerier gir mindre eksport av ferdige produkter og mer råoljeeksport til lavere pris. Oljeprisen i verden flytter seg med hendelser (kapittel 35, verdenshendelser).

### Krigsøkonomiske tiltak

| Tiltak | Virkning | Pris |
| --- | --- | --- |
| Krigsskatt på inntekt | +8 % skatteinntekter | −3 krigsstøtte |
| Krigsobligasjoner til folket | Billige lån etter krigsstøtten | Gjær som må betales etter krigen |
| Ekstraskatt på store selskaper | +5 % inntekter | −elitesamhold (Russland), −investeringer |
| Prisregulering på mat og drivstoff | −2 prosentpoeng inflasjon | Varemangel etter 3 måneder |
| Kapitalkontroll | Stopper kapitalflukt | −elitesamhold eller −Vestlig vilje |
| Nasjonalisering av bedrifter (Russland) | +produksjon i forsvarsindustrien | −elitesamhold, −effektivitet |
| Skattefri sone for forsvarsindustri (Ukraina) | Nye bedrifter etableres raskere, −30 % tid for droneverksteder | −1 % skatteinntekter |
| Forskuddsbetaling til fabrikker | Nye linjer starter på 20 % effektivitet i stedet for 10 % | Penger må betales med en gang |
| Rasjonering av drivstoff | +forsyning til hæren | −stabilitet |

### Statskassen (F10)

I stabsstilen er Statskassen en regnskapsprotokoll med linjerte kolonner (kapittel 36). Faner:

1. **Budsjett:** inntekter og utgifter for måneden, med glidebrytere for hver post og forventet over- eller underskudd.
2. **Gjeld og fond:** gjeld, renter, reserver, velferdsfond og hva som er frosset.
3. **Rente og valuta:** inflasjon, styringsrente, valutakurs og forventet utvikling.
4. **Handel og sanksjoner:** import, eksport, eksportveier, sanksjonspakker og omgåelse.
5. **Regioner:** BNP per oblast og hva krigen har kostet hver av dem.

### Startverdier 2021

| Verdi | Ukraina | Russland |
| --- | --- | --- |
| Statsbudsjett, inntekter | 1 084 mrd hryvnia (rundt 40 mrd USD) | Rundt 25 000 mrd rubler (anslag) |
| Statsbudsjett, utgifter | 1 320 mrd hryvnia i budsjettloven | Rundt 24 800 mrd rubler (anslag) |
| Underskudd eller overskudd | Underskudd på 168 mrd hryvnia | Lite overskudd takket være oljen |
| Olje og gass i offentlige inntekter | – | 19,4 % |
| Valutakurs | Rundt 26,5 hryvnia per USD (anslag) | Rundt 72 rubler per USD |
| Brent | 80 USD per fat (kapittel 13) | Samme |
| Gjeldsgrad | Rundt 50 % (anslag) | Rundt 17 % (anslag) |

### Formatet i balance.json

```json
{
  "economy": {
    "taxLevels": { "low": 0.16, "normal": 0.2, "high": 0.24, "war": 0.28 },
    "corruptionLeak": 0.25,
    "printingInflation": 1.5,
    "defenseOverheat": { "thresholdGdp": 0.05, "factor": 0.5 },
    "realRateEffect": 0.6,
    "expectationAdjust": 0.2,
    "rateReviewDays": 42,
    "highRateIndustryPenalty": 0.01,
    "debtCrisisAt": 1.2,
    "occupiedIntegration": { "months": 6, "share": 0.2 },
    "sanctionEvasion": { "priceMarkup": [0.2, 0.4], "setupDays": [60, 120] }
  }
}
```

## 41. Forskning i dybden

Kapittel 19 gir oversikten og tilpasningssyklusen. Her er hele forskningssystemet. Det åpnes med **F9** og ser ut som en slitt teknisk håndbok (kapittel 36).

### Boka

- **Omslaget** er en gammel innbundet håndbok med stempel for siden. Kapitlene er faner av stoff langs kanten.
- **Hver teknologi er et oppslag:** teknisk tegning til venstre, tekst, krav, tid og virkning til høyre. Ingeniørene har skrevet korte notater i margen.
- **Stempler:** UNDER ARBEID med dato, GODKJENT når den er ferdig, og HEMMELIG på teknologier fra fanget utstyr eller spionasje.
- **Bokmerker** av silkesnor viser køen. Hver forskningsplass har sitt bokmerke.
- **Løse ark** stukket inn mellom sidene er etterretningsrapporter om nye fiendtlige våpen. Et slikt ark åpner forskning på motmiddelet.

### Forskningsplasser og konstruksjonsbyråer

- Hver side starter med 3 plasser (kapittel 19). Nye plasser fås gjennom fokus eller ved å bygge et konstruksjonsbyrå (200 mill. USD, 180 dager), opptil 7.
- **Hver plass er et byrå med et felt:** missiler, droner, panser, elektronikk, luftfart, sjø eller en gründerhub. Byrået forsker 20 % raskere i sitt eget felt.
- Byråene har generiske navn i spillet. Ingen ekte selskapsnavn eller logoer.

### Formler

```text
fremdrift per dag = 1
  × (1 + 0,1 × forskningsbudsjett i % av forsvarsbudsjettet), maks 1,6
  × byråbonus (1,2 i eget felt)
  × (1 + frontrapporter), maks 1,3
  × samarbeidsbonus (1,0–1,5)

tid = kostnad i dager × tidlighetsfaktor
tidlighetsfaktor = 1 + 0,5 per år før det historiske året
                   − 0,1 per år etter det historiske året, maks −0,3
```

- **Historisk modus:** man kan ikke forske mer enn ett år før det historiske året.
- **Fri modus:** alt kan forskes tidlig, men det koster mye tid.

### Hvordan forskningen blir raskere

| Kilde | Virkning |
| --- | --- |
| Forskningsbudsjett | +10 % per prosent av forsvarsbudsjettet, opptil +60 % |
| Frontrapporter | Bruk av beslektet utstyr i kamp gir opptil +30 %. Massiv bruk av FPV gjør fiberoptiske FPV raskere |
| Fiendens mottrekk | Når fienden bruker EK mot deg, går forskning på frekvenshopping raskere |
| Fanget utstyr | Prosjektet Studer fanget utstyr gir motmiddelet og 30 % kortere tid på egen tilsvarende teknologi |
| Spionasje | Operasjonen Stjel tegninger i F7 gir +20 % i 90 dager |
| Samarbeid, Ukraina | Teknologioverføring i våpenpakker og fellesproduksjon med vestlige selskaper |
| Samarbeid, Russland | Lisenser og deler fra Iran, Kina og Nord-Korea |

### Fra prototype til serie

1. **Forskning ferdig:** prototype. Kan lages i små mengder til tre ganger prisen.
2. **Feltprøving:** 30 dager med prototypen ved fronten. Påliteligheten stiger fra 60 % til 90 %, og feil rettes.
3. **Serieproduksjon:** vanlig pris i F2. Hoppes feltprøvingen over, beholder utstyret 70 % pålitelighet til en senere oppdatering.

### Kapitlene i boka

| Kapittel | Teknologi | Hvem har den ved start (2021) | Historisk år | Dager | Virkning |
| --- | --- | --- | --- | --- | --- |
| Droner | Kommersielle droner til ildledning | Ingen | 2022 | 60 | +15 % artilleritreff |
| Droner | FPV i stor skala | Ingen | 2023 | 120 | Dronebataljoner med FPV |
| Droner | Relédroner | Ingen | 2024 | 90 | Rekkevidde for FPV fra 10 til 20 km |
| Droner | Fiberoptiske FPV | Ingen | 2024 | 120 | Upåvirket av EK |
| Droner | Lokal produksjon av Shahed-typen | Ingen | 2023 (Russland) | 240 | −60 % pris, krever samarbeid med Iran |
| Droner | Langtrekkende angrepsdroner | Ingen | 2023 (Ukraina) | 180 | Angrep på raffinerier og flybaser |
| Droner | Avskjæringsdroner | Ingen | 2025 | 150 | Billig forsvar mot Shahed |
| Droner | KI-styrt sluttfase | Ingen | 2025 | 180 | +20 % treff under EK |
| Droner | Ubemannede bakkekjøretøy | Ingen | 2025 | 180 | Forsyning og angrep uten folk i dronesonen |
| EK | GPS-forstyrrelse | Russland | 2022 (Ukraina) | 60 | −20 % treff for GPS-styrte våpen |
| EK | Lokale dronejammere | Ingen | 2022 | 60 | −30 % FPV-treff hos motstanderen |
| EK | Dronevarslere for infanteriet | Ingen | 2023 | 60 | −15 % tap til droner |
| EK | Falske signaler mot Shahed | Ingen | 2023 | 120 | 20 % av Shahed bommer |
| EK | Frekvenshoppende droner | Ingen | 2024 | 120 | Halverer effekten av jammere |
| Artilleri | Digital ildledning | Ukraina | 2022 (Russland) | 90 | Raskere ild, mindre kontrabatteri |
| Artilleri | Presisjonsgranater | Russland | 2022 (Ukraina, import) | 120 | Færre granater per treff |
| Artilleri | Egen selvdrevet haubits i serie | Ingen | 2023 (Ukraina) | 180 | Bohdana-linjen i F2 |
| Artilleri | Egen produksjon av 155 mm | Ingen | 2024 (Ukraina) | 240 | Krever kruttfabrikk |
| Missiler | Neptun mot landmål | Ingen | 2023 | 150 | Langtrekkende angrep for Ukraina |
| Missiler | Droner med missilfart | Ingen | 2024 | 180 | Billigere langtrekkende angrep |
| Missiler | Eget kryssermissil med lang rekkevidde | Ingen | 2025 (Ukraina) | 360 | Angrep langt inn i Russland |
| Missiler | Eget ballistisk missil | Ingen | 2027 (diktet) | 420 | Rask respons mot flybaser |
| Missiler | Glidesett for flybomber | Ingen | 2023 | 120 | Gliderbomber (Russland), vestlige glidesett (Ukraina) |
| Luftvern | Mobile brannlag | Ingen | 2022 | 60 | Billig forsvar mot droner |
| Luftvern | Vestlige missiler på sovjetiske utskytere | Ingen | 2023 (Ukraina) | 120 | Mer luftvern av samme lager |
| Luftvern | Integrert luftvernnett | Russland | 2023 (Ukraina) | 150 | +10 % treff for alt luftvern |
| Luftvern | Laser mot droner | Ingen | 2027 (diktet) | 360 | Nesten gratis forsvar mot droner nær fronten |
| Panser | Bur mot droner | Ingen | 2022 | 30 | −15 % dronetap for kjøretøy |
| Panser | EK på hvert kjøretøy | Ingen | 2024 | 90 | −20 % dronetap |
| Panser | Skilpaddevogner | Ingen | 2024 (Russland) | 60 | −40 % dronetap, −50 % angrep |
| Panser | Aktiv beskyttelse | Ingen | 2027 (diktet) | 300 | Skyter ned innkommende droner og raketter |
| Infanteri | Termiske kapper | Ingen | 2023 | 60 | Vanskeligere å oppdage om natten |
| Infanteri | Stormgruppetaktikk | Ingen | 2023 | 90 | +15 % infiltrasjon |
| Infanteri | Evakuering med droner og roboter | Ingen | 2024 | 90 | +20 % sårede kommer tilbake |
| Luft | Vestlige våpen på sovjetiske fly | Ingen | 2022 (Ukraina) | 120 | HARM og Storm Shadow kan brukes |
| Luft | Integrering av F-16 | Ingen | 2024 (Ukraina) | 180 | Krever pakke og opplæring |
| Sjø | Maritime droner | Ingen | 2022 (Ukraina) | 120 | Angrep på skip og havner |
| Sjø | Maritime droner med missiler | Ingen | 2024 (Ukraina) | 150 | Kan skyte ned helikoptre og fly |
| Sjø | Undervannsdroner | Ingen | 2026 (diktet) | 240 | Angrep under vann i havner |
| Industri | Dronefabrikker i stor skala | Ingen | 2023 | 120 | −30 % dronepris |
| Industri | Spredt produksjon | Ingen | 2023 (Ukraina) | 90 | −50 % skade når fabrikker angripes |
| Industri | Erstatning av vestlig elektronikk | Ingen | 2024 (Russland) | 240 | Sanksjonene på elektronikk virker halvt |
| Industri | Underjordiske fabrikker | Ingen | 2025 | 300 | Fabrikker kan nesten ikke treffes |
| Logistikk | Spredte depoter | Ingen | 2022 | 30 | −40 % skade fra langtrekkende angrep |
| Logistikk | Ubemannede forsyningskjøretøy | Ingen | 2025 | 150 | Færre tapte lastebiler i dronesonen |
| Kommando | Satellittsamband | Ingen | 2022 | 30 | Krever avtale med leverandør. Kan slås av for motparten (beslutning) |
| Kommando | Felles situasjonsbilde | Ingen | 2022 (Ukraina) | 120 | +10 % koordinering for alle formasjoner |
| Kommando | Dronelinje som doktrine | Ingen | 2025 | 150 | Dronesonen 25 % bredere for forsvareren |
| Cyber | Forsvar av strømnettet | Ingen | 2022 | 90 | −50 % virkning av cyberangrep på energi |

Flere teknologier fra 2027 står i kapittel 31. Ukraina får noen av teknologiene gjennom våpenpakker i stedet for forskning, for eksempel presisjonsgranater og vestlige glidesett.

### Formatet i technologies.json

```json
{
  "id": "fpv_fiber",
  "chapter": "drones",
  "name": { "no": "Fiberoptiske FPV", "en": "Fiber-optic FPV" },
  "historicalYear": 2024,
  "costDays": 120,
  "requires": ["fpv_mass"],
  "startOwned": [],
  "bureau": "drones",
  "frontReportFrom": ["fpv_mass"],
  "counteredBy": [],
  "effects": { "fpv.ewImmune": true },
  "prototype": { "costMultiplier": 3, "trialDays": 30 }
}
```

## 42. Logistikk og forsyning i dybden

Kapittel 9 gir oversikten: kilde, jernbane, knutepunkt, lastebiler og front. Her er hele modellen. Målet er det samme: en offensiv uten forsyning skal dø, og et kuttet jernbanespor eller et sprengt depot skal kunne avgjøre et slag. I stabsstilen er kartmodusen Forsyning et stabskart med knappenåler for depoter og røde tråder for rutene (kapittel 36).

### Grunnregler

- **Forsyning er vekt.** Alt regnes i tonn: granater, drivstoff, mat, deler og droner. Ett kapasitetspoeng i kapittel 5 er 100 tonn per dag.
- **Alt går gjennom et nettverk.** Kilder, stasjoner, knutepunkter, depoter og formasjoner er noder. Jernbane, vei, elv, sjø og rørledning er forbindelser med kapasitet. Det som ikke får plass, blir liggende.
- **Lagre er fysiske.** Et depot har et bestemt antall tonn på et bestemt sted. Det kan treffes, brenne og bli tatt.
- **Ingenting kommer av seg selv.** Lastebiler, lokomotiver, vogner og depoter må produseres, kjøpes eller bygges.
- **Flyten regnes hver sjette tick** (fire ganger i døgnet) med heltall og fast rekkefølge, så spillet er deterministisk.

### Forsyningsklasser

| Klasse | Inneholder | Mangel gir |
| --- | --- | --- |
| Ammunisjon | Granater per kaliber, raketter, missiler, bombekastere, håndvåpen, panservern | Artilleri og infanteri kan ikke skyte |
| Drivstoff | Diesel og flydrivstoff | Kjøretøy står stille, fly blir på bakken |
| Mat og generelt | Mat, vann, klær, materiell til skyttergraver | −moral, tregere graving |
| Reservedeler | Deler, kanonløp, belter, motorer | Tregere reparasjon, lavere pålitelighet |
| Droner og elektronikk | FPV, rekognoseringsdroner, batterier, radioer, EK | Dronebataljoner mister effekt |
| Sanitet | Medisin, blod, evakueringsmateriell | Flere sårede dør |

Hver klasse har eget lager i hvert depot og egen flyt. En formasjon kan ha nok mat og for lite drivstoff samtidig.

### Behov per formasjon

Tallene gjelder en full brigade og er spillverdier (anslag).

| Brigade | Hvile | Forsvar | Angrep | Storoffensiv eller massiv ild |
| --- | --- | --- | --- | --- |
| Mekanisert | 60 t | 150 t | 350 t | 500 t |
| Stridsvogn | 70 t | 160 t | 450 t | 600 t |
| Lett infanteri og territorialforsvar | 25 t | 60 t | 120 t | 180 t |
| Luftbåren og marineinfanteri | 35 t | 90 t | 200 t | 280 t |
| Artilleri | 40 t | 250 t | 500 t | 900 t |
| Dronebataljon | 3 t | 8 t | 12 t | 20 t |

| Tilstand | Ammunisjon | Drivstoff | Mat og generelt | Deler | Droner | Sanitet |
| --- | --- | --- | --- | --- | --- | --- |
| Hvile | 10 % | 35 % | 40 % | 10 % | 3 % | 2 % |
| Forsvar | 55 % | 15 % | 15 % | 7 % | 5 % | 3 % |
| Angrep | 50 % | 30 % | 8 % | 6 % | 3 % | 3 % |

Tommelfingerregler for vekt (anslag):

- En granat på 152 eller 155 mm med drivladning og emballasje veier rundt 60 kg. 1 000 granater er 60 tonn.
- En full salve fra én rakettkaster av Grad-typen veier rundt 3 tonn og fyller hele lasteplanet på en lastebil.
- En stridsvogn bruker 200–500 liter diesel i døgnet under angrep.

### Kalibrering mot virkeligheten

I historisk modus skal simuleringen gi omtrent dette granatforbruket for hele fronten (±30 %). En automatisk test sjekker det.

| Tidspunkt | Russland per dag | Ukraina per dag | Kilde |
| --- | --- | --- | --- |
| Juni 2022, Donbas | Opptil 60 000 granater og raketter | 5 000–6 000 | Ukrainske kilder i vestlig presse |
| Senhøsten 2022 | Rundt 20 000 | 4 000–7 000 | Amerikanske anslag |
| Våren 2024 | Rundt 10 000 | Rundt 2 000 | Europeisk etterretning |

20 000 granater per dag er rundt 1 200 tonn bare i artilleriammunisjon. Det er derfor jernbanen er ryggraden.

### Nettverket

| Node | Hva | Omlasting per dag | Bygges |
| --- | --- | --- | --- |
| Kilde | Arsenal, fabrikk, grenseovergang, havn | Etter type | Finnes eller produseres |
| Jernbanestasjon | Alle stasjoner på kartet | 2 000 t på sidelinje, 5 000 t på hovedlinje, 15 000 t i store knutepunkter | Kan utvides (30 dager) |
| Forsyningsknutepunkt | Der toget lastes om til lastebiler | 3 000 t | 14 dager (kapittel 9) |
| Depot | Lager | Se depoter | Se depoter |
| Formasjon | Mottaker | – | – |

| Forbindelse | Kapasitet per dag | Fart | Sårbar for |
| --- | --- | --- | --- |
| Jernbane, hovedlinje | 10 000 t (100 poeng i kapittel 5) | 400 km per døgn | Broer, knutepunkter, strøm, lokomotiver |
| Jernbane, sidelinje | 5 000 t (50 poeng) | 250 km per døgn | Samme |
| Hovedvei (asfalt) | 4 000 t | Lastebil 40 km/t | Broer, droner nær fronten |
| Mindre vei (grus) | 1 500 t | 25 km/t | Gjørme |
| Terreng | 300 t | 12 km/t, 6 i gjørme | Gjørme, miner |
| Pongtongbro | 1 000 t | – | Artilleri og droner |
| Feltrørledning | 1 500 t drivstoff | – | Lett å reparere, vanskelig å se |
| Sjø | Etter antall skip | 15 knop | Maritime droner, missiler |

Ett militærtog bærer rundt 1 000 tonn (anslag). En hovedlinje tar rundt 10 tog per døgn i hver retning.

### Flytalgoritmen

```text
hver 6. tick:
  1. Sorter alle behov etter prioritet (hovedinnsats, normal, sekundær), så etter node-id.
  2. For hvert behov: finn billigste vei fra nærmeste depot med lager.
     kost = reisetid × (1 + risiko). Dronesone gir risiko 0,5, vei under ild gir 2.
     Veiene lagres og regnes på nytt bare når nettet endres (bro brutt, provins tatt).
  3. Send så mye som restkapasiteten på hver forbindelse tillater (hele tonn).
  4. Det som ikke kom fram, blir underskudd for formasjonen i denne perioden.
  5. Depotene fylles bakover på samme måte, fra kilde til depot.
```

### Lastebiler i dybden

Denne formelen erstatter den enkle formelen i kapittel 9:

```text
turer per dag         = 16 driftstimer / (2 × avstand_km / fart + 2 timer lasting), rundet ned
tonn per bil per dag  = last × turer per dag
lastebiler som trengs = forsyningsbehov / tonn per bil per dag
```

Eksempel: en mekanisert brigade i angrep trenger 350 tonn. Med 50 km asfalt rekker en lastebil på 6 tonn 3 turer, og brigaden trenger rundt 20 lastebiler. Med 150 km rekker den 1 tur, og brigaden trenger rundt 60.

| Type | Last | Merknad |
| --- | --- | --- |
| Lett lastebil og pickup | 1,5 t | Siste kilometer, lite synlig |
| Standard lastebil | 6 t | Ryggraden |
| Tung lastebil | 12 t | Bare på vei |
| Tankbil | 10 t drivstoff | Prioritert mål for droner |
| Pansret lastebil | 5 t | +50 % overlevelse i dronesonen, dyr |
| Ubemannet bakkekjøretøy | 0,3 t | Krever teknologi (kapittel 41) |

- 80 % av lastebilene er i drift til enhver tid. Med lite reservedeler faller det til 60 %.
- **Russland** har egne MTO-brigader for logistikk med to lastebilbataljoner hver.
- **Begge sider** kan rekvirere sivile lastebiler: flere lastebiler med en gang, men transportsektoren i BNP faller (kapittel 40).

### Siste kilometer og dronesonen

Dronesonen er de siste 10–25 km før fronten. Her blir logistikk jakt.

```text
tap per tur = 1 % × dronetetthet (0–3) × (1 − beskyttelse)
beskyttelse: pansret bil 0,5 · nett over veien 0,5 · natt 0,5 · tåke eller regn 0,5 (ganges sammen)
kapasitet i dronesonen = 40 % av normalt, mer med lette kjøretøy, bærelag, droner og roboter
```

| Måte | Kapasitet | Virkning |
| --- | --- | --- |
| Nattkjøring | −30 % | Halverer tapene |
| Nett over veien | – | Halverer tapene på én vei. 14 dager per 10 km |
| Motorsykler og firhjulinger | Små mengder | Raske og vanskelige å treffe |
| Bærelag til fots | 20 kg per soldat | Tar soldater fra fronten |
| Tunge droner | 10–30 kg per tur | Krever droner fra lageret |
| Ubemannede bakkekjøretøy | 0,3 t per tur | Ingen tap av folk |

### Depoter

| Type | Kapasitet | Bygging | Signatur | Treff ødelegger |
| --- | --- | --- | --- | --- |
| Arsenal langt bak | 50 000–500 000 t | Finnes ved start | Kjent for fienden | 20–80 % gjennom brann over flere dager |
| Feltdepot ved jernbane | 5 000–20 000 t | 7 dager | Høy | 30–60 % (kapittel 19) |
| Spredt feltdepot | Samme, fordelt på 5–10 lagre | 10 dager | Lav | 10–20 % |
| Fremskutt depot | 500–2 000 t | 2 dager | Middels | 50 % |
| Herdet depot | 2 000–10 000 t | 30 dager, krever betong | Lav | 5–15 % |
| Lokkedepot | Tomt | 3 dager, 10 % av prisen | Høy | Trekker til seg angrep |

```text
ødelagt andel = treffkraft × (1 − spredning) × (1 − herding)
over 1 000 t ammunisjon: 30 % sjanse for sekundæreksplosjon som ødelegger 20 % til
```

- **Signaturen** avgjør hvor lett fienden finner depotet med etterretning (F7).
- **Depot i sivile bygg** gir lav signatur. Treffes det, blir det sivile tap og en reaksjon i verden.
- **Oppbygging før offensiv:** spilleren velger 7, 14 eller 30 dagers lager ved fronten. Oppbyggingen synes for fiendens etterretning som oppmarsj (se telegrammet om Orikhiv i kapittel 37).

### Jernbane i dybden

- **Lokomotiver og vogner** er egne beholdninger. Mangler det lokomotiver, faller kapasiteten selv om sporet er helt.
- **Elektriske linjer:** rundt halvparten av det ukrainske nettet går på strøm (anslag). Angrep på transformatorstasjoner stopper de elektriske togene til dieselreserven settes inn (kapittel 44).
- **Sporvidde:** Ukraina og Russland bruker 1 520 mm, mens EU bruker 1 435 mm. Russland kan bruke erobrede ukrainske linjer straks de er reparert. Alt fra Vesten må lastes om ved grensen (kapittel 9). Ukraina kan bygge europeisk sporvidde fram til Lviv som et stort prosjekt som fjerner omlastingen.
- **Jernbanetropper:** Russland har egne jernbanebrigader. I Ukraina gjør Statens spesialtjeneste for transport og jernbaneselskapets egne mannskaper jobben. Reparasjon: 2 km spor per dag per bataljon, liten bro 7 dager, stor bro 60–240 dager.
- **Store knutepunkter** som Kupiansk, Lyman, Pokrovsk, Koziatyn, Fastiv og Dzhankoi binder sammen flere linjer. Den som tar eller ødelegger et slikt knutepunkt, kutter flere linjer på en gang.
- **Russisk avhengighet:** russiske lagre ligger nesten alltid ved jernbanen. Kommer hæren langt fra sporet, må den klare seg med lastebiler, og det er der offensiven stopper. Det er hovedgrunnen til at angrepet mot Kyiv kan gå i stå i spillet.

### Vei, broer og årstider

| Bro | Tar | Merknad |
| --- | --- | --- |
| Liten | 20 t | Ingen stridsvogner |
| Middels | 40 t | Lette stridsvogner og pansrede kjøretøy |
| Stor | 60 t og mer | Alt |
| Pongtong | 60 t, 1 000 t per dag | Bygges på 1 døgn av ingeniører |
| Midlertidig fast bro | 40 t | 14 dager |

| Periode | Virkning |
| --- | --- |
| Gjørmesesong (vår og høst, styres av været) | Terreng −50 % kapasitet og halv fart (kapittel 9) |
| Sommer | Normalt |
| Frost | Frossen bakke gir +30 % i terreng, men +20 % drivstoff og flere motorfeil |
| Snø | Vei −20 % |

### Sjø, elv og luft

- **Russland** kan forsyne Krim sjøveien fra Novorossijsk og med ferjene over Kertsjstredet (kapittel 9).
- **Elver:** små brohoder over Dnipro forsynes med båter, maks 50 t per dag og store tap.
- **Helikopter:** 2–4 t per tur, bare bak linjene.
- **Luftbro til omringede:** maks 100 t per dag, og hver flyvning kan bli skutt ned av luftvern.

### Drivstoff i dybden

- **Ukraina** importerer det meste fra Polen, Romania, Moldova og Litauen. Kremenchuk-raffineriet er det viktigste innenlands og et mulig mål.
- **Russland** lager eget, men raffinerier og oljelagre kan treffes av langtrekkende droner (kapittel 40).
- **Mangel:** under 3 dagers drivstoff kjører kjøretøyene med halv fart. På 0 står de stille, som kolonnen nord for Kyiv i 2022.

### Reparasjon og berging

| Nivå | Hvor | Skader | Tid |
| --- | --- | --- | --- |
| Felt | Ved formasjonen | Lette | 1–3 dager |
| Brigadeverksted | Knutepunkt | Middels | 7–14 dager |
| Basverksted | Bak, i eget land | Tunge | 30–60 dager |
| Fabrikk | Fabrikk i F2 | Totalrenovering | 90 dager, eller blir til deler |

- **Berging:** skadede kjøretøy blir liggende på slagmarken. Den som holder provinsen etter slaget, får dem, også fiendens. Bergingsvogner gjør det raskere.
- **Fanget utstyr:** begge sider bruker sovjetiske typer, så fanget utstyr kan ofte brukes med en gang hvis det finnes deler (F3).
- **Kannibalisering:** et kjøretøy som ikke kan repareres, blir til reservedeler.
- **Kanonløp slites:** etter rundt 2 000–3 000 skudd med full ladning må løpet byttes (anslag). Løp er en egen del i lageret.
- **Vestlig utstyr** repareres i nabolandene med 50 % lengre tid (kapittel 9), til Ukraina får lisens for å reparere hjemme (diplomati).

### Personell og sanitet

- **Påfyll og rotasjon** reiser med tog og buss og bruker 2–5 dager fra treningssenter til front.
- **Evakuering av sårede:** andelen sårede som dør, er 10 % ved rask evakuering, 25 % ved treg og 40 % når enheten er omringet (anslag). Dronesonen gjør evakueringen tregere. Teknologien Evakuering med droner og roboter hjelper (kapittel 41).

### Status på forsyningsveien

| Status | Når | Virkning |
| --- | --- | --- |
| Fri | Ingen fiendtlig ild over veien | Full kapasitet |
| Under ild | Fiendens artilleri eller droner dekker den siste veien | −50 % kapasitet, tre ganger så store tap |
| Halvomringet | Bare én vei igjen, og den er under ild | −80 % kapasitet, LYN-telegram |
| Omringet | Ingen vei | Reglene i kapittel 8, luftbro mulig |

### Angrep på logistikk og mottiltak

| Angrep | Mål | Mottiltak |
| --- | --- | --- |
| Langtrekkende rakettartilleri | Depoter og knutepunkter | Spredning, avstand, luftvern |
| Langtrekkende droner | Raffinerier, oljelagre, lokomotiver | Luftvern, mobile brannlag |
| FPV og bomberdroner | Lastebiler i dronesonen | Nett, natt, pansrede biler, EK |
| Missiler mot strømnettet | Elektriske tog | Dieselreserve, reparasjon |
| Sabotasje og partisaner | Spor og signalanlegg | Vakthold, sikkerhetsbudsjett (kapittel 40) |
| Kryssermissiler og glidebomber | Broer og fremskutte depoter | Pongtonger i reserve, herding |

### Spillerens verktøy

- **Prioritet per front:** hovedinnsats, normal eller sekundær.
- **Oppbygging før offensiv:** se depoter.
- **Automatisk logistikk:** logistikksjefen i staben bygger knutepunkter og depoter etter doktrinen. Spilleren kan låse valg.
- **Rekvirering av sivile lastebiler:** se lastebiler.
- **Jernbaneprosjekter:** nye linjer, utvidede stasjoner og europeisk sporvidde.

### Stabskartet

Kartmodusen Forsyning ser ut som et stabskart (kapittel 36):

- Knappenåler for depoter, med farge etter hvor fulle de er.
- Tråder for rutene: sort når det går greit, rød ved flaskehals.
- Små papirlapper med tonn per dag på hver rute og lokomotivbrikker på jernbanen.
- Forsyningspanelet per front er en transportjournal med dager igjen per klasse.

### Telegrammer

| Kode | Utløses når |
| --- | --- |
| L01 | Depot ødelagt (over 1 000 t) |
| L02 | Under 3 dagers ammunisjon for en kaliber |
| L03 | Forsyningsvei under ild |
| L04 | Halvomringet |
| L05 | Jernbanebro brutt |
| L06 | Under 3 dagers drivstoff |
| L07 | Gjørmesesongen begynner |
| L08 | Under 70 % av lokomotivene som trengs |
| L09 | Oppbygging før offensiv er klar |
| L10 | Vestlig forsyning blokkert i over 7 dager (kapittel 9) |

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: Generalstaben, Kyiv           TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

FORSYNINGSVEIEN TIL {by} ER UNDER ILD  (L03)

Den siste veien inn til {by} ligger innen rekkevidde av
fiendens droner og artilleri. Vi får fram {prosent} % av
behovet. {antall} lastebiler er tapt siste døgn.

[ Legg nett over veien ] [ Kjør om natten ] [ Trekk ut ] [ Hold ]
```

```text
TELEGRAM                                   PRIORITET: LYN
FRA: Generalstaben, Moskva         TIL: Presidenten
DATO: {dato}                       REF: GS-{mmdd}-{nr}

DEPOT VED {sted} ØDELAGT  (L01)

Et feltdepot ved jernbanen er truffet av langtrekkende raketter.
{tonn} tonn ammunisjon er tapt, og det er fortsatt eksplosjoner.
Fronten ved {front} har {dager} dagers forbruk igjen.

[ Spre depotene ] [ Flytt bakover ] [ Krev mer luftvern ]
```

### Startverdier 1. november 2021

| Verdi | Ukraina | Russland |
| --- | --- | --- |
| Sporvidde | 1 520 mm | 1 520 mm |
| Jernbanens andel av godstransporten | Rundt 40 % | Høy (anslag) |
| Logistikkenheter | Logistikkbataljoner i brigadene | 10 MTO-brigader med rundt 800 kjøretøy hver, pluss distriktenes transportbrigader |
| Militære lastebiler | Rundt 8 000 (anslag) | Rundt 20 000 (anslag) |
| Artilleriammunisjon | Lite, etter depoteksplosjonene i 2017 og 2018 | Store sovjetiske lagre, usikre anslag fra 5 millioner granater og oppover |
| Drivstofflager | 30 dager (anslag) | 90 dager (anslag) |
| Jernbanetropper | Statens spesialtjeneste for transport | Egne jernbanebrigader |

### Formatet i balance.json

```json
{
  "logistics": {
    "tickInterval": 6,
    "capacityPointTons": 100,
    "trainTons": 1000,
    "shellTons": 0.06,
    "truck": { "standardTons": 6, "hoursPerDay": 16, "loadHours": 2, "availability": 0.8, "availabilityLowParts": 0.6 },
    "speedKmh": { "asphalt": 40, "gravel": 25, "terrain": 12, "terrainMud": 6 },
    "droneZone": { "depthKm": [10, 25], "lossPerTripPerDensity": 0.01, "capacity": 0.4 },
    "protection": { "armored": 0.5, "nets": 0.5, "night": 0.5, "weather": 0.5 },
    "routeStatus": { "underFire": { "capacity": 0.5, "lossMult": 3 }, "semiEncircled": { "capacity": 0.2 } },
    "depot": { "secondaryAtTons": 1000, "secondaryChance": 0.3, "secondaryShare": 0.2 },
    "airliftMaxTonsPerDay": 100,
    "woundedDeath": { "fast": 0.1, "slow": 0.25, "encircled": 0.4 }
  }
}
```

### Prompt til Claude Code

```text
Les kapittel 9 og 42 i designdokumentet. Bygg src/sim/logistics/ med:
- nettverk av noder og forbindelser fra kartdataene, kapasitet i tonn per dag
- flyt hver 6. tick etter algoritmen i kapittel 42, med heltall og fast rekkefølge
- depoter, lastebiler, tog, dronesonen og status på forsyningsveien
- tester: samme frø gir samme resultat, og historisk modus gir granatforbruk
  innenfor ±30 % av kalibreringstabellen
Ikke lag noe grensesnitt før simuleringen består testene.
```

## 43. Befolkning, flyktninger og okkuperte områder i dybden

Kapittel 14 (Mannskap og samfunn) og kapittel 21 (Humanitære følger) gir oversikten. Her er hele modellen: hvem som bor hvor, hvem som flykter og kommer hjem, og hvordan okkuperte og frigjorte områder styres. Linjen fra kapittel 21 gjelder: sivile er ikke spillbrikker, følgene vises nøkternt, og det finnes ingen mekanikker for overgrep mot sivile (Tone og grenser i hovedfanen). Okkupasjonspolitikk er administrasjon og sikkerhet, og konsekvensene kommer gjennom systemene.

### Grunnregler

- **Befolkningen bor i provinsene** (hromadaer) og telles i hele personer.
- **Folk flytter:** de flykter, blir evakuert, kommer hjem eller utvandrer. Hver person telles én gang.
- **Hver provins har en holdning** fra −100 (Moskva) til +100 (Kyiv). Holdningen styrer motstand, samarbeid og integrering.
- **Flukt regnes daglig, demografi månedlig.**
- **Ingenting er låst.** Startverdiene er fra 2021. Etter det bestemmer krigen og spillernes valg.

### Hva hver provins har

| Felt | Hva | Brukes til |
| --- | --- | --- |
| Befolkning | Antall innbyggere | Arbeidskraft, rekruttering, sivile tap |
| Aldersgrupper og kjønn | Som i kapittel 14 | Mobilisering, flukt |
| Holdning | −100 til +100 | Motstand, samarbeid, integrering |
| Tjenester | Strøm, vann, helse og skole, 0–100 | Flukt, retur, stabilitet |
| Boliger | Andel ødelagt | Retur, gjenoppbygging |
| Miner | 0–100 | Retur, landbruk (kapittel 40) |

### Holdning

Startverdiene per oblast hentes fra meningsmålinger fra 2021 (anslag) og ligger i src/data/population.json. Når en oblast blir angrepet, får den en samlingseffekt på +20 til forsvareren, og +30 i Sør, Øst og Donbas. Verdiene per oblast og kildene står i fanen Data og lister.

| Hendelse | Endring |
| --- | --- |
| Luft- eller artilleriangrep mot byen | +2 per uke til den som blir angrepet |
| Okkupasjon | −1 per måned til okkupanten, +0,2 per investeringspoeng |
| Høyt sikkerhetsnivå | −2 per måned til okkupanten |
| Mobilisering i provinsen | −2 til den som mobiliserer |
| Strømbrudd over 12 timer i døgnet | −1 per måned til egen regjering |
| Propaganda (kapittel 12) | ±1 per måned |
| Frigjøring | +10 til Kyiv |

### Flukt

```text
andel som flykter per dag = fare × (1 − tilknytning)
fare = 0,02 ved kamp i provinsen
     + 0,005 innen rekkevidde av artilleri
     + 0,003 ved luftangrep mot byen
     + 0,002 når tjenestene er under 30
tilknytning = 0,6 for eldre over 65, 0,3 for andre
andel til utlandet = 0,4 den første måneden av krigen, deretter 0,2
```

- **Krigsloven i Ukraina** stenger grensen for menn fra 18 til 60 år. De som flykter, blir internt fordrevne. Loven kan endres i kapittel 16.
- **Fra okkuperte områder** kan folk flykte videre til Russland, eller gjennom tredjeland til Ukraina eller EU.
- **Russiske grenseregioner** som Belgorod, Kursk og Brjansk følger de samme reglene når de beskytes.
- **Evakuering** (kapittel 21) flytter folk før faren kommer: færre sivile tap, men det koster transport (kapittel 42).

### Internt fordrevne

- Fordrevne drar til provinser lenger unna fronten. Hver provins har plass etter antall boliger.
- Over kapasitet gir −stabilitet og høyere sosiale utgifter (kapittel 40), men også flere arbeidere der de kommer.
- **Støtte til fordrevne** er en post i budsjettet. Høy støtte gir raskere integrering der de bor og færre som reiser videre til utlandet.
- De fordrevne husker hjemprovinsen og drar tilbake når den er trygg.

### Flyktninger i utlandet

- **Hvert vertsland** har et antall. Først gir flyktningene +opinion for Ukraina. Etter hvert kommer tretthet: `tretthet per måned = flyktninger per 1 000 innbyggere × 0,01`. Valgformelen i kapittel 35 bruker samme tall.
- **Ønsket om å reise hjem** starter på 80 % og synker med 0,6 prosentpoeng per måned. Barn som begynner på skole i vertslandet, gjør at det synker raskere.
- **Retur:** `hjemvendte per måned = flyktninger × hjemønske × trygghet × 1 %`. Trygghet krever stabil front, tjenester over 60, strøm og en bolig å komme hjem til.
- **Penger hjem:** flyktninger som jobber i utlandet, sender penger hjem og gir litt inntekt (kapittel 40).

| Valg for Ukraina | Virkning | Pris |
| --- | --- | --- |
| Hjemkomstprogram | +retur | Penger |
| Press på menn i utlandet (færre konsulære tjenester) | +mobiliserbare | −hjemønske, −opinion i vertslandene |
| Åpne grensen for menn | +opinion i Vesten, færre unndragelser i landet | Mange menn reiser ut og blir borte fra hær og arbeidsliv |

### Demografi over tid

- **Naturlig endring** er fødte minus døde. Ukraina gikk ned med rundt 421 000 innbyggere i 2021. Under krig faller fødselstallet mer (−0,15 % per måned, anslag). Russland: −0,05 % per måned (anslag).
- **Drepte og sårede soldater** trekkes fra riktig aldersgruppe og kjønn i hjemprovinsen.
- **I lange spill** (mot 2030) merkes dette: færre unge menn, færre arbeidere og en eldre befolkning.

### Okkuperte områder: status

| Status | Når | Virkning |
| --- | --- | --- |
| Frontsone | De første 30 dagene, eller innen 15 km fra fronten | Ingen integrering, høy flukt, ingen BNP |
| Militær administrasjon | Etter 30 dager | Integrering i halv fart, krever sikkerhetsstyrker |
| Sivil okkupasjonsadministrasjon | Beslutning, krever motstand under 40 | Full fart, kostnad i budsjettet (kapittel 40) |
| Annektert | Beslutning eller hendelse H13 | Raskere integrering (+20 %), atomdoktrinen dekker området (kapittel 18), −legitimitet, nye sanksjoner, vanskeligere forhandlinger (kapittel 17) |

De samme reglene gjelder for Ukraina i russiske områder (Kursk-operasjonen, kapittel 22), men Ukraina kan bare innføre militær administrasjon.

### Okkupasjonspolitikk

Okkupanten velger politikk per oblast under F5 (Fokustre og politikk).

| Politikk | Valg | Virkning |
| --- | --- | --- |
| Sikkerhetsnivå | Lavt, middels, høyt | Høyt gir mindre motstand på kort sikt, men −holdning, mer flukt, høyere sikkerhetsutgifter og risiko for internasjonale etterforskninger (kapittel 21) |
| Pass og statsborgerskap | Frivillig, press (tjenester krever pass), krav | +integrering, men press og krav gir +motstand og −legitimitet. Vesten anerkjenner ikke passene |
| Valuta | Behold hryvnia en periode, eller rubel | Rubel gir +integrering, men handelen stopper opp de første månedene |
| Skole og språk | Behold, blandet, russisk læreplan | Mer integrering mot mer motstand |
| Investeringer | 0–10 i budsjettet | +tjenester, +holdning, større andel av BNP |
| Rekruttering av innbyggere | Ingen, frivillig, mobilisering | +soldater (kapittel 14), men +motstand og flere menn som flykter |
| Innflytting fra Russland | Ingen, eller arbeidere og tjenestemenn | +administrasjon og integrering, −legitimitet, risiko for etterforskning |
| Lokal administrasjon | Importert eller lokale samarbeidspartnere | Lokale er billigere og kjenner området, men er mål for partisaner |

Tvangsforflytning, filtrering og overgrep finnes ikke som valg i spillet. Leksikonet (F1) kan omtale dem nøkternt som historie.

### Integrering

```text
integrering per måned (0–100) =
    3
  + 0,5 × investering (0–10)
  + 1 ved passpress, 2 ved passkrav
  + 0,5 ved rubel, 0,5 ved russisk læreplan
  − 0,05 × motstand
  − 2 hvis fronten er nærmere enn 30 km
annektert: × 1,2

okkupantens andel av provinsens BNP = 20 % ved integrering 30, stiger til 80 % ved 100
```

Med vanlig politikk tar det rundt 6 måneder å nå integrering 30, som stemmer med kapittel 40.

### Motstand og partisaner

```text
mål for motstand (0–100) =
    0,6 × holdning til Kyiv (når den er positiv)
  + 10 ved passkrav, 15 ved mobilisering av innbyggere
  + 10 innen 50 km fra fronten
  + 15 når Ukraina støtter partisaner (fokus eller spesialoperasjon, kapittel 20 og 22)
  − sikkerhet (lav 0, middels 15, høy 30)
  − 0,3 × integrering
motstanden flytter seg 10 % mot målet hver måned

sjanse for sabotasje per måned = motstand / 200
sikkerhetsbataljoner som trengs = befolkning / 100 000 × (1 + motstand / 25)
```

- **Sabotasje** rammer jernbane og depoter (kapittel 42) eller administrasjonen.
- **Partisaner gir etterretning** til Ukraina om depoter og jernbanetrafikk (kapittel 10).
- **For få sikkerhetsstyrker** gir +5 motstand per måned. Sikkerhetsstyrkene tas fra Rosgvardija eller fra hæren.

### Frigjorte områder

Når Ukraina tar tilbake en provins, starter reintegreringen:

1. **Stabilisering:** minerydding, strøm, vann, pensjoner og nye ID-papirer. Russiske pass utstedt i okkuperte områder anerkjennes ikke.
2. **Samarbeidssaker:** spilleren velger hvordan de som jobbet for okkupasjonen, skal behandles.
3. **Kontraetterretning:** agenter som er igjen, kan sabotere eller lekke informasjon til SBU har ryddet opp (kapittel 10).

| Samarbeidssaker | Virkning |
| --- | --- |
| Strengt (rettssak for alle som jobbet for okkupasjonen) | +krigsstøtte nasjonalt, men −holdning lokalt, tregere reintegrering og færre lærere og leger |
| Målrettet (bare ledere og væpnede) | Balansert. Standardvalget |
| Bred amnesti | Rask reintegrering, men −krigsstøtte nasjonalt og større fare for agenter som er igjen |

```text
reintegrering per måned (0–100) = 3 + tjenester / 20 − miner / 20
  + 2 ved amnesti, −2 ved strengt
```

### Gjenoppbygging

- **Boliger:** ødelagte boliger må bygges opp før folk kommer tilbake. Kostnaden betales av budsjettet eller av giverland og EU (kapittel 40).
- **Miner:** ryddelag fjerner miner provins for provins. Miner stopper landbruket og returen.
- **Etter krigen** bruker epilogene (kapittel 37) disse tallene: hvor mange som har kommet hjem, og hvor mye som er bygget opp.

### Russisk befolkning

- Tapsfølsomhet per region og utvandring etter mobilisering står i kapittel 14.
- Russiske grenseregioner som beskytes, får flukt, evakuering og −krigsstøtte lokalt.
- Innbyggere i annekterte områder regnes som russiske i statistikken etter annekteringen. Ukraina og de fleste andre land regner dem fortsatt som ukrainske.

### Folkeregisteret

I stabsstilen er befolkningsdelen et folkeregister (kapittel 36):

- En kartotekskuff med ett kort per oblast, stemplet OKKUPERT, FRIGJORT eller ANNEKTERT.
- På kortet står befolkning, fordrevne, holdning, motstand og integrering, ført med blekk.
- Nye kartmoduser: befolkningstetthet, holdning, motstand og piler for flyktningstrømmer.
- Statistikkskjermen (kapittel 21) får en befolkningspyramide per side.

### Telegrammer

| Kode | Utløses når |
| --- | --- |
| P01 | Over 100 000 flykter på en uke |
| P02 | Tretthet i et vertsland går over grensen |
| P03 | Partisanaksjon mot jernbanen i et okkupert område |
| P04 | Motstand over 60 i en oblast |
| P05 | En by er frigjort, og samarbeidssakene må avgjøres |
| P06 | Integrering over 70: okkupanten kan annektere |
| P07 | For mange fordrevne i en oblast |
| P08 | Første store hjemvending |

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: Presidentkontoret             TIL: Presidenten
DATO: {dato}                       REF: PK-{mmdd}-{nr}

{by} ER FRIGJORT  (P05)

Byen var okkupert i {måneder} måneder. Rundt {antall}
innbyggere er igjen. Mange har jobbet for okkupasjons-
administrasjonen, blant dem lærere og leger.
Hvordan skal sakene behandles?

[ Strengt ] [ Målrettet ] (standard) [ Bred amnesti ]
```

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: FSB                           TIL: Presidenten
DATO: {dato}                       REF: SI-{mmdd}-{nr}

ØKENDE MOTSTAND I {oblast}  (P04)

Sabotasje mot jernbanen og angrep på administrasjonen har
økt de siste ukene. Vi trenger flere sikkerhetsstyrker.

[ Flere sikkerhetsstyrker ] [ Mer investering ] [ Hold kursen ]
```

### Startverdier 1. november 2021

| Verdi | Ukraina | Russland |
| --- | --- | --- |
| Befolkning | Rundt 41,2 millioner (1. januar 2022, uten Krim) | Rundt 145 millioner med Krim (anslag) |
| Okkupert ved start | Krim og deler av Donetsk og Luhansk oblast | – |
| Befolkning i okkuperte områder | Krim rundt 2,4 millioner, folkerepublikkene rundt 3,6 millioner (anslag) | – |
| Russiske pass i folkerepublikkene | Rundt 600 000–700 000 (anslag) | – |
| Integrering | Krim 70, folkerepublikkene 50 (anslag) | – |
| Motstand | Krim 10, folkerepublikkene 15 (anslag) | – |
| Internt fordrevne fra 2014 | Rundt 1,5 millioner registrert (anslag) | – |
| Naturlig endring 2021 | Rundt −421 000 | Negativ (anslag) |

### Kalibrering

I historisk modus skal tallene ligge innenfor ±30 % av dette:

| Tidspunkt | I utlandet | Internt fordrevne | Kilde |
| --- | --- | --- | --- |
| Slutten av 2025 | Rundt 5,9 millioner | Rundt 3,7 millioner | FNs høykommissær for flyktninger |

Rundt halvparten av flyktningene og de fordrevne ønsker å reise hjem etter fire år. Det er grunnlaget for at hjemønsket synker fra 80 %.

Befolkning, flukt, holdning per landsdel og okkuperte områder for de andre scenariene står under **Befolkning og strømnett ved start** i fanen Data og lister.

### Formatet i balance.json

```json
{
  "population": {
    "flightPerDay": { "combat": 0.02, "artillery": 0.005, "airStrikes": 0.003, "lowServices": 0.002 },
    "attachment": { "elderly": 0.6, "other": 0.3 },
    "abroadShare": { "firstMonth": 0.4, "later": 0.2 },
    "menExitBan": true,
    "returnWishStart": 0.8,
    "returnWishDecayPerMonth": 0.006,
    "returnRatePerMonth": 0.01,
    "hostFatiguePer1000PerMonth": 0.01,
    "naturalChangePerMonth": { "UA": -0.0015, "RU": -0.0005 },
    "rallyEffect": { "default": 20, "southEastDonbas": 30 }
  },
  "occupation": {
    "frontZoneDays": 30,
    "integrationBase": 3,
    "integrationPerInvestment": 0.5,
    "passport": { "voluntary": 0, "pressure": 1, "required": 2 },
    "frontPenaltyKm": 30,
    "annexedMultiplier": 1.2,
    "gdpShare": { "at30": 0.2, "at100": 0.8 },
    "resistanceAdjust": 0.1,
    "security": { "low": 0, "medium": 15, "high": 30 },
    "sabotagePerResistance": 0.005,
    "securityBattalionsPer100k": 1
  },
  "liberation": {
    "reintegrationBase": 3,
    "collaborationPolicy": { "strict": -2, "targeted": 0, "amnesty": 2 }
  }
}
```

### Prompt til Claude Code

```text
Les kapittel 14, 21 og 43 i designdokumentet. Bygg src/sim/population/ med:
- befolkning, holdning, tjenester, boliger og miner per provins fra src/data/population.json
- flukt hver dag, demografi og retur hver måned, med heltall og fast rekkefølge
- okkupasjonsstatus, okkupasjonspolitikk, integrering og motstand etter formlene
- reintegrering av frigjorte provinser med valget for samarbeidssaker
- tester: samme frø gir samme resultat, og historisk modus gir flyktningtall
  innenfor ±30 % av kalibreringstabellen
Ikke lag noe grensesnitt før simuleringen består testene.
```

## 44. Energi og strømnettet i dybden

Kapittel 13 viser strømnettet som indekser. Her er hele modellen i gigawatt: kraftverk, linjer, transformatorstasjoner, varme, gass og russiske raffinerier. Energikrigen går begge veier. Russland angriper det ukrainske strømnettet (Energikampanjen, kapittel 22), og Ukraina angriper russiske raffinerier, oljelagre og eksporthavner (kapittel 33). Energien binder sammen økonomi (kapittel 40), logistikk (kapittel 42) og befolkning (kapittel 43).

### Grunnregler

- **Strøm regnes i GW** per kraftregion, fire ganger i døgnet (natt, morgen, dag og kveld), samme takt som logistikken.
- **Strøm kan ikke lagres i stor skala.** Det som ikke produseres eller importeres i øyeblikket, blir utkobling.
- **Kraftverk, linjer og transformatorstasjoner er fysiske mål** med egen skade og reparasjonstid.
- **Ingenting bygges av seg selv.** Ny kapasitet, vern og reservedeler må kjøpes, bygges eller gis av giverland.

### Kraftregioner

Ukraina deles i sju kraftregioner, inspirert av Ukrenergos regionale kraftsystemer (anslag): Vest, Sørvest, Sentrum med Kyiv, Nord, Dnipro, Donbas og Sør. Krim og andre okkuperte områder hører til det russiske nettet.

- Mye av atomkraften ligger i vest og sør, mens mye av varmekraften og den tunge industrien ligger i øst.
- Hovedlinjer på 750 og 330 kV frakter strøm mellom regionene. Hver forbindelse har en kapasitet i GW.
- Den som tar ut de store transformatorstasjonene, kan stenge strømmen fra atomkraften i vest ute av øst og Kyiv, selv om kraftverkene står urørt.

### Kraftverk

| Type | Egenskap | Sårbarhet |
| --- | --- | --- |
| Atomkraft | Stabil grunnlast, kan ikke reguleres raskt | Angripes ikke direkte uten stor eskalering (kapittel 18). Kobles ut når nettet rundt blir ustabilt |
| Varmekraft (kull og gass) | Fleksibel, dekker topper | Hovedmål. Store anlegg, lett å finne |
| Kraftvarme i byene | Strøm og fjernvarme | Om vinteren betyr treff også at byen mister varmen |
| Vannkraft og pumpekraft | Rask regulering, dekker kvelden | Demningene kan treffes. Kakhovka er hendelse H20 |
| Sol og vind | Bare når været tillater, lite om vinteren | Spredt og vanskelig å slå ut |
| Små gassmotorer og generatorer | Desentral, dyrere per MW | Nesten umulig å ramme alt |
| Import fra EU | Bare etter synkronisering med Europa | Begrenset av avtalt kapasitet og linjene i vest |

### Synkronisering med Europa

- **Ved start** er Ukraina koblet til det russiske og hviterussiske nettet. Synkronisering med det europeiske nettet (ENTSO-E) er planlagt med en prøve i øydrift.
- **Når krigen starter,** kobles forbindelsen mot Russland og Belarus ut. Ukraina går i øydrift uten import til synkroniseringen er gjennomført.
- **Synkronisering** er en hendelse med betingelser: stabil drift i øydrift og god holdning hos EU. Historisk skjedde det 16. mars 2022.
- **Importkapasiteten** øker gjennom avtaler i diplomatiet (kapittel 17). Historisk gikk grensen fra 0,7 GW til 2,1 GW i løpet av to år.
- **Eksport:** når Ukraina har overskudd, kan strømmen selges til EU og gi inntekter (kapittel 40).

### Balansen

```text
tilgjengelig effekt (region) = sum over kraftverk(kapasitet × (1 − skade) × tilgjengelighet)
                             + import inn i regionen − eksport ut av regionen
behov (region) = grunnbehov × døgnfaktor × årstidsfaktor × industrifaktor − sparetiltak
underskudd = behov − tilgjengelig effekt (minst 0)
timer uten strøm per døgn = 24 × underskudd / behov, fordelt etter utkoblingsprioritet

døgnfaktor:   natt 0,75 · morgen 1,0 · dag 0,95 · kveld 1,15
årstidsfaktor: vinter 1,25 · vår og høst 1,0 · sommer 0,9 · hetobølge 1,05
industrifaktor: følger industrien i kapittel 40
```

- **Atomkraft og ustabilt nett:** når over 30 % av overføringen i en region faller ut, kobles atomkraftverkene der ned i 1–3 døgn (anslag).
- **Flyt mellom regioner** regnes med samme algoritme som forsyningen i kapittel 42, men i GW i stedet for tonn.

### Utkoblingsprioritet

Spilleren velger hvem som kobles ut først når det er underskudd.

| Kobles ut først | Virkning |
| --- | --- |
| Husholdninger | Industrien holdes i gang, men −stabilitet, −holdning (kapittel 43) og mer flukt |
| Industri | Mindre misnøye, men −produksjon i F2 og −BNP |
| Jevnt fordelt | Middels av begge |

Kritisk infrastruktur (sykehus, vann, jernbane og forsvarsindustri) er skjermet som standard. Skjermingen koster: jo mer som er skjermet, jo lengre utkoblinger får resten.

### Skade og reparasjon

| Anlegg | Skade per treff (missil / Shahed) | Reparasjon | Krever |
| --- | --- | --- | --- |
| Varmekraftverk | 20–40 % / 5–10 % | 30–180 dager | Turbiner og deler. Etter mange treff kan verket være tapt for godt |
| Vannkraftverk | 15–30 % / 3–8 % | 60–365 dager | Generatorer og deler |
| Stor transformatorstasjon | 30–100 % / 10–20 % | 14–90 dager med reservetransformator | Uten reserve: leveringstid 6–12 måneder (anslag) |
| Gassproduksjon og kompressorer | 20–50 % / 5–15 % | 30–120 dager | Utstyr fra Vesten |
| Lokalt nett | Lett skade | 1–3 dager | Reparasjonsmannskaper |

- **Reparasjonsmannskaper** er en beholdning per region. Nær fronten går arbeidet tregere og koster folk.
- **Reservedeler og utstyr** kommer fra giverland som energipakker: generatorer, transformatorer og gassturbiner (kapittel 17 og 35). Rådgiveren med egenskapen Energileder gir 25 % raskere reparasjon (kapittel 34).

### Vern

| Tiltak | Virkning | Pris |
| --- | --- | --- |
| Luftvern til energien | Mindre skade, se prioriteringene i kapittel 33 | Mindre luftvern ved fronten og byene |
| Vern nivå 1 (sandsekker og gabioner) | −50 % skade fra droner | Billig, 14 dager per anlegg |
| Vern nivå 2 (betong rundt transformatorer) | −80 % fra droner, −30 % fra missiler | Dyrt, 90 dager per anlegg |
| Desentral energi (fokus) | −40 % skade fra angrep på nettet over 120 dager (kapittel 22) | Dyrere strøm |
| Reservegeneratorer | Sykehus, vann og kommunikasjon holdes i gang under utkoblinger | Diesel fra logistikken (kapittel 42) |
| Sparekampanje | −5 % behov | Litt −stabilitet |

### Varme om vinteren

- Store byer får varme fra kraftvarmeverk. Treffes de om vinteren, faller tjenestene i byen med 40 (kapittel 43).
- Lave tjenester gir mer flukt og −stabilitet. Med reservegeneratorer og mobile kjeler kan spilleren dempe dette.
- Vinteren får også behovet til å stige med 25 %. Hver vinter er derfor en egen prøve for begge sider.

### Gass

- **Ukraina** produserer det meste av gassen selv og har store gasslagre i vest. Angrep på gassproduksjon gjør at Ukraina må importere mer fra EU før vinteren (kapittel 40).
- **Transitt:** russisk gass til Europa går gjennom Ukraina ved start, etter en avtale som går ut 31. desember 2024. Når avtalen går ut, velger Ukraina om transitten skal stoppe eller fortsette.
- **Stopp** gir Russland og Ukraina mindre inntekter og gir −holdning hos land som er avhengige av gassen (Slovakia, Ungarn og Østerrike, kapittel 35).
- **Fortsett** gir Ukraina transittavgift, men −holdning hos land som vil ha strengere sanksjoner.
- **Russland** kan kutte gass til Europa (kapittel 13). Det gir høyere energipriser og svekker opinionen i Europa om vinteren.

### Russisk energi som mål

| Mål | Virkning av treff | Mottiltak |
| --- | --- | --- |
| Raffinerier | Mindre drivstoff, eksportforbud, mer råoljeeksport med rabatt (kapittel 40) | Luftvern, nett og vern over sårbare deler |
| Oljelagre og depoter | Drivstoff til hæren går tapt (kapittel 42) | Spredning, luftvern |
| Pumpestasjoner og rørledninger | Eksporten stopper midlertidig | Reparasjon, omkjøring |
| Eksporthavner (Novorossijsk, Primorsk, Ust-Luga) | Eksportinntektene faller | Luftvern og vern mot maritime droner |
| Kraftverk i grenseregionene | Strømbrudd i Belgorod og Kursk | Reparasjon fra det store russiske nettet |
| Strøm til Krim | Utkoblinger på Krim | Lokale kraftverk og kabelen over Kertsjstredet |

```text
ledig kapasitet ved start = 15 % av raffineriene (anslag)
fall i raffinering = maks(0, skadet kapasitet − ledig kapasitet)
under 90 % av normal raffinering: drivstoffmangel i regionene, −stabilitet
hæren får drivstoff først som standard, så mangelen rammer sivile først
```

Russiske raffinerier har mer kapasitet i første trinn enn i trinnene som lager ferdig drivstoff. Derfor gir små skader lite fall i produksjonen, mens store og gjentatte angrep gir mangel.

### Kraftsentralen

I stabsstilen ser energidelen ut som et gammelt sovjetisk kontrollrom (kapittel 36). Den ligger som fanen Kraftsentralen i F2 (Produksjon):

- Et oversiktspanel med malte linjer og lamper per region: grønt når alt virker, gult ved utkoblinger, rødt ved mørke.
- En analog viser for nettfrekvensen på 50 Hz som skjelver etter store angrep.
- Skrivere som skriver ut utkoblingsplanen for neste døgn.
- Kartmodusen Energi viser kraftverk, linjer og skade. Om natten blir byer uten strøm mørke på kartet (kapittel 27).

### Telegrammer

| Kode | Utløses når |
| --- | --- |
| E01 | Over 10 % av kapasiteten tapt i ett angrep |
| E02 | Underskudd over 20 % i en region |
| E03 | Et atomkraftverk er koblet ned |
| E04 | Vinteren begynner med underskudd |
| E05 | En storby mister fjernvarmen om vinteren |
| E06 | Et russisk raffineri er truffet |
| E07 | Drivstoffmangel i russiske regioner |
| E08 | Gasstransitten går ut |

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: Ukrenergo                     TIL: Presidenten
DATO: {dato}                       REF: EN-{mmdd}-{nr}

UNDERSKUDD I {region}  (E02)

Underskuddet er {prosent} %. Uten endringer blir det {timer}
timer uten strøm i døgnet fra i morgen. Vi må velge hvem
som kobles ut først.

[ Husholdninger ] [ Industri ] [ Jevnt fordelt ] (standard)
```

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: Energidepartementet, Moskva   TIL: Presidenten
DATO: {dato}                       REF: EN-{mmdd}-{nr}

DRIVSTOFFMANGEL I {regioner}  (E07)

Etter angrepene på raffineriene er det køer ved bensin-
stasjonene. Raffineringen er nede i {prosent} % av normalt.

[ Forby eksport av bensin ] [ Prioriter hæren ] (standard) [ Importer fra Belarus ]
```

### Startverdier 1. november 2021

| Verdi | Ukraina | Russland |
| --- | --- | --- |
| Installert kapasitet | Rundt 56 GW | Rundt 250 GW (anslag) |
| Tilgjengelig kapasitet | Rundt 36–38 GW | – |
| Forbruk | Rundt 17–18 GW i snitt | – |
| Atomkraft | 4 verk, 13,8 GW. Zaporizjzja alene 6 GW | Kursk og Novovoronezj nær grensen |
| Andel av produksjonen 2021 | Atomkraft 54 %, varmekraft 23,5 % | – |
| Nett | Koblet til Russland og Belarus | – |
| Importkapasitet fra EU | 0 | – |
| Gass | Egen produksjon rundt 20 mrd m³ per år, store lagre i vest (anslag) | Transitt gjennom Ukraina ut 2024 |
| Raffinering | Kremenchuk (kapittel 42) | Rundt 270 mill. tonn per år, 15 % ledig kapasitet (anslag) |

### Kalibrering

I historisk modus skal tallene ligge innenfor ±30 % av dette:

| Tidspunkt | Mål | Kilde |
| --- | --- | --- |
| Første krigsår | Rundt 19 GW tapt gjennom okkupasjon og skader | IEA |
| Mars–mai 2024 | Rundt 9 GW tapt til, ned mot en tredjedel av kapasiteten før krigen | IEA |
| Sommeren 2024 | Over 2 GW underskudd mot et toppbehov på 12 GW | IEA |
| August–oktober 2025 | 20 % av russisk raffinerikapasitet ute, men produksjonen ned bare 3–6 % | Reuters |

Kapasitet, import, gass og russisk raffinering for de andre scenariene står under **Befolkning og strømnett ved start** i fanen Data og lister.

### Formatet i balance.json

```json
{
  "energy": {
    "tickInterval": 6,
    "dayFactor": { "night": 0.75, "morning": 1.0, "day": 0.95, "evening": 1.15 },
    "seasonFactor": { "winter": 1.25, "springAutumn": 1.0, "summer": 0.9, "heatwave": 1.05 },
    "nuclearTripAtTransmissionLoss": 0.3,
    "nuclearTripDays": [1, 3],
    "damagePerHit": {
      "thermal": { "missile": [0.2, 0.4], "shahed": [0.05, 0.1] },
      "hydro": { "missile": [0.15, 0.3], "shahed": [0.03, 0.08] },
      "substation": { "missile": [0.3, 1.0], "shahed": [0.1, 0.2] }
    },
    "transformerLeadTimeMonths": [6, 12],
    "protection": { "level1Drone": 0.5, "level2Drone": 0.8, "level2Missile": 0.3 },
    "savingCampaign": 0.05,
    "winterHeatServicesLoss": 40,
    "refinery": { "spareCapacity": 0.15, "shortageBelow": 0.9 }
  }
}
```

### Prompt til Claude Code

```text
Les kapittel 13, 22, 33 og 44 i designdokumentet. Bygg src/sim/energy/ med:
- kraftregioner, kraftverk, linjer og transformatorstasjoner i GW fra kartdataene
- balanse hver 6. tick med døgn- og årstidsfaktor, utkoblingsprioritet og import
- skade, reparasjon, vern og reservedeler
- varme om vinteren, gass og transitt, og russiske raffinerier med ledig kapasitet
- tester: samme frø gir samme resultat, og historisk modus treffer
  kalibreringstabellen innenfor ±30 %
Ikke lag noe grensesnitt før simuleringen består testene.
```

## 45. Diplomati og forhandlinger i dybden

Kapittel 17 gir oversikten: aktørmodellen, organisasjonene, handlingene og forhandlingsvilkårene. Kapittel 35 har profilene for hver aktør og valgkalenderen. Her er hele maskineriet: hvor politisk kapital kommer fra, hvordan aktørene tar valg hver måned, hvordan våpenpakker, sanksjoner og frosne midler virker, og hvordan en forhandling går fra et forsiktig signal til en fredsavtale.

### Grunnregler

- **Aktørene handler selv.** Hver måned regner hver aktør ut hva den vil gjøre, ut fra holdning, interesser, trussel, avhengighet og innenrikspress (kapittel 17). Ingen aktør følger et manus.
- **Ingenting er gratis.** Diplomati koster politisk kapital, og hver aktør husker hva du har gjort mot den.
- **Aktørene ser det samme som spilleren ville sett:** åpne kilder, egen etterretning og det som lekker.
- **Alt er deterministisk** med seedet tilfeldighet, som resten av simuleringen.

### Politisk kapital

```text
politisk kapital per uke = 3 + stabilitet / 25 + krigsstøtte / 50 − 1 per aktiv krise
maks 200
```

- En utenriksminister med egenskapen Diplomat gir +10 % (kapittel 34). Kuleba, Sybiha og Lavrov har den. En leder som er ny i politikken, gir −10 % de første 60 dagene.
- Store seire gir engangsbonuser. Skandaler og avslørte løgner gir trekk.
- Kapitalen brukes på diplomatiske handlinger (kapittel 17), fokus (kapittel 22) og beslutninger i telegrammer.

### Hvordan aktørene bestemmer seg

```text
støttevilje til Ukraina =
    holdning til Ukraina − holdning til Russland / 2
  + 0,3 × trussel fra Russland
  − 0,3 × avhengighet av Russland
  − 0,5 × innenrikspress mot støtte
  + 10 for en dristig profil, −10 for en forsiktig

støttevilje til Russland regnes på samme måte med sidene byttet,
pluss interesser som handel, rabattert olje og våpen
```

| Handling | Krever støttevilje |
| --- | --- |
| Erklæringer og ja-stemme i FN | Over 10 |
| Humanitær hjelp | Over 20 |
| Budsjettstøtte | Over 30 |
| Lette våpen, ammunisjon og utstyr | Over 40 |
| Tunge våpen (stridsvogner, langtrekkende rakettartilleri, Patriot) | Over 60 |
| Kampfly og langtrekkende missiler uten begrensninger | Over 75 |
| Egne soldater i landet (bare Russlands partnere, eller en fredsstyrke etter avtale) | Over 85 og en pakt |

**Noen må gå først:** aktører med forsiktig profil gir ikke en ny kategori våpen før minst én stor aktør (USA eller Storbritannia) har gjort det. Når den første har gått, kommer flere etter innen 30–90 dager. Slik kan Ukraina bruke politisk kapital på å få én aktør til å gå først, og så få de andre gratis.

### Våpenpakker

Hver vestlig aktør har lager og produksjon per kategori, og en vilje. Pakken blir det minste av de to.

| Kategori | Fra lager | Fra ny produksjon |
| --- | --- | --- |
| Luftvern og missiler | 30–90 dager | 12–24 måneder |
| Artilleri og granater | 30–60 dager | 6–12 måneder |
| Panser og stridsvogner | 60–120 dager | 18–36 måneder |
| Langtrekkende våpen | 30–90 dager | 12–24 måneder |
| Kampfly | Krever opplæring, 6–12 måneder | – |
| Droner og EK | 30 dager | 3–6 måneder |
| Ingeniørutstyr og minerydding | 30–60 dager | 6 måneder |

Tallene er spillverdier (anslag).

- **Ramstein-møtet** kommer hver måned som et HASTER-telegram (kapittel 17). Ukraina fordeler prioriteringer mellom kategoriene.
- **Kjøpsordninger:** når lagrene er tomme, kan allierte betale for våpen fra USA eller kjøpe granater fra tredjeland. Det koster aktørene penger og krever høy støttevilje.
- **Lagrene tar slutt.** Hver pakke tapper aktørens lager. Lavt lager gir mindre vilje, fordi aktøren føler seg svakere selv.

### Bruksrestriksjoner

| Nivå | Tillatt bruk av vestlige våpen |
| --- | --- |
| 0 | Bare innenfor Ukrainas grenser fra 1991, okkuperte områder medregnet |
| 1 | Også mot styrker i Russland som angriper over grensen |
| 2 | Militære mål i Russland innen 300 km |
| 3 | Ingen begrensninger |

- Hver giver har sitt eget nivå. Nivået stiger med holdning over 70 og ved russisk eskalering, for eksempel en ny offensiv over grensen.
- **Ukraina kan bryte restriksjonene.** Det gir gevinsten nå, men har en sjanse per uke for å bli oppdaget: −15 holdning hos giveren og pause i leveransene i 30–90 dager.

### Sanksjoner

- **EU-pakker** foreslås av Kommisjonen etter russisk eskalering eller press fra medlemsland. De krever enstemmighet. Én stat kan stoppe en pakke. Da kan andre kjøpe den over med innrømmelser (kapittel 17).
- **Innholdet** velges fra kategorier: energi, banker, teknologi, skyggeflåten, metaller, flytende gass og enkeltpersoner.
- **USA** innfører sanksjoner etter presidentens profil, og Kongressen kan tvinge fram eller stoppe dem (kapittel 35). **Sekundærsanksjoner** mot banker i tredjeland gjør omgåelse dyrere (kapittel 40).

```text
virkning av en pakke = grunnvirkning × (1 − omgåelse)
omgåelse stiger 2 prosentpoeng per måned, opp til 60 %
sekundærsanksjoner setter omgåelse ned med 15 prosentpoeng
```

### Frosne midler

Når invasjonen kommer, fryser G7, EU og partnerne store deler av den russiske sentralbankens reserver. Hva som skjer videre, er et valg i flere trinn.

| Trinn | Krever | Virkning |
| --- | --- | --- |
| Holdes frosset | Standard | Russland mister tilgang. Kort i forhandlinger |
| Avkastningen brukes | Holdning over 50 i EU og G7 | Lån til Ukraina som betales med renter på midlene |
| Lån med midlene som sikkerhet | Holdning over 65, Belgia må si ja | Stor engangssum til Ukraina. Russland svarer med å ta vestlige eiendeler i Russland |
| Konfiskering | Holdning over 80 og en hendelse | Alt til gjenoppbygging. −tillit til euro, −holdning i det globale sør |

I forhandlinger kan midlene brukes til gjenoppbygging, frigis eller holdes frosset (kapittel 17).

### FN og legitimitet

- **Avstemninger i generalforsamlingen** kommer som hendelser. Hver stat stemmer ja hvis holdningen til Ukraina er mer enn 15 høyere enn holdningen til Russland, nei hvis det er motsatt, og avstår ellers.
- **Det globale sør** påvirkes av matpriser og kornkorridoren (kapittel 32 og 40), sivile tap (kapittel 21), propaganda (kapittel 12) og hvor mye Vesten bryr seg om andre kriger.
- **Sikkerhetsrådet:** Russland har vetorett. Et veto stopper vedtaket, men gir Russland litt −legitimitet og sender saken til generalforsamlingen.

### Russlands diplomati

| Partner | Kan gi | Pris |
| --- | --- | --- |
| Belarus | Oppmarsjområde, flyplasser, i ytterste fall soldater (kapittel 6) | Sanksjoner mot Belarus, uro i Minsk |
| Iran | Droner, missiler og hjelp til egen produksjon | Reaksjoner fra Israel, Gulf-statene og Europa |
| Nord-Korea | Granater, missiler og soldater ved pakt (kapittel 14) | Eskalering. Sør-Korea og Japan flytter seg mot Ukraina |
| Kina | Komponenter, oljekjøp og handel | Risiko for amerikanske sekundærsanksjoner. Kina krever rabatt |
| India | Oljekjøp | Krever stor rabatt |
| Tyrkia | Handel og megling. Styrer Bosporos | Spiller begge sider |
| Gulf-statene | Megling, fangeutvekslinger og handel | Nøytrale, men kjøper tjenester fra begge |
| Sentral-Asia og Kaukasus | Veier for omgåelse av sanksjoner (kapittel 40) | Sekundærsanksjoner |

| Russisk handling | Virkning | Pris |
| --- | --- | --- |
| Rabattert olje for støtte | +holdning hos kjøperen | Lavere oljeinntekter |
| Våpenavtale med partner | Ammunisjon, droner eller soldater | Eskalering og reaksjoner |
| Atomretorikk (kapittel 18) | Forsiktige aktører holder igjen | Polen, Baltikum og Norden får +trussel og gir mer |
| Hybridkampanje (kapittel 17) | Lavere vilje i noen land | Sjanse for avsløring som samler Europa |
| Valgpåvirkning (kapittel 35) | Kan endre regjeringer | Kan avsløres |

### Ukrainas diplomati

- **Bilaterale sikkerhetsavtaler** gir faste pakker over flere år og +holdning. De er ikke det samme som garantier.
- **EU-veien** går i trinn: søknad, kandidatstatus, forhandlinger åpnet, kapitler og medlemskap. Hvert trinn krever reformer (lavere korrupsjon, kapittel 40) og enstemmighet, så Ungarn kan stoppe den. Hvert trinn gir +investeringer og +Vestlig vilje, men Russland ser det som provokasjon (+eskalering).
- **NATO-veien** krever at alle medlemmer er enige. I praksis er medlemskap et vilkår i forhandlinger mer enn et mål man når under krigen.
- **Mineralavtaler og fellesproduksjon** binder aktører til Ukraina på lang sikt (kapittel 17 og 41).
- **Koalisjon av villige:** europeiske land kan love styrker etter en avtale. Det er et av garantivilkårene i forhandlingene.

### Forhandlinger fra signal til avtale

| Trinn | Hva skjer | Risiko |
| --- | --- | --- |
| 1. Signaler | En side sender et følehorn gjennom en megler. Ingen offentlig pris | Lekkasje: −krigsstøtte hjemme |
| 2. Samtaler | Begge har sagt ja, og en megler er valgt | Aktører som vil ha krigen videre, kan sabotere |
| 3. Våpenhvile | 30–90 dager, kan brytes | Brudd gir store tap i holdning for den som bryter |
| 4. Rammeavtale | Hovedvilkårene er enige | Hardlinere hjemme |
| 5. Fredsavtale | Plan for gjennomføring: tilbaketrekning, utveksling, sanksjonslettelser, garantier | Avtalen kan svikte i gjennomføringen |

| Megler | Meglerbonus | Kan garantere |
| --- | --- | --- |
| Tyrkia | +10 | Kornavtale og fangeutvekslinger |
| Saudi-Arabia og Emiratene | +8 | Fangeutvekslinger |
| USA (etter presidentens profil) | +5 til +20 | Sanksjoner og sikkerhetsgarantier |
| Kina | +5, mer for Russland | Økonomisk gjenoppbygging |
| Vatikanet og Sveits | +5 | Humanitære avtaler |

```text
aksept (per side) =
    krigspoeng (−50 til +50)
  + (egen krigsstøtte − motstanderens) / 2
  + press utenfra (støttespillere som vil ha avtale)
  + utmattelse (krigstretthet, kapittel 38)
  + meglerbonus
  + sum av vilkårene (positivt for det man får, negativt for det man gir fra seg)
  − hardlinerstraff (maktgrupper som er imot, kapittel 16)
avtale når aksept er 0 eller mer for begge

krigspoeng = 2 × endring i kontrollert territorium (prosentpoeng)
           + tapsforhold (−10 til +10)
           + økonomisk styrke (−10 til +10)
           + seierspoeng (−10 til +10)
```

- **Territorium og Ukrainas grunnlov:** endringer i Ukrainas territorium krever folkeavstemning. Godtar Ukraina å gi fra seg land, kommer en hendelse med folkeavstemning. Utfallet følger krigsstøtten og holdningen i landet (kapittel 43).
- **AI-en forhandler** ut fra sin faktiske situasjon og det den vet. Den kommer med motbud og kan gå fra bordet.
- **Våpenhvilen:** hver uke er det en sjanse for brudd, som stiger med spenning ved fronten og hardlinere hjemme. Observatører fra OSSE eller en fredsstyrke halverer sjansen.
- **Fangeutvekslinger** kan skje uten fredssamtaler, gjennom Gulf-statene eller Røde Kors. De gir erfarne soldater og moral tilbake til begge sider.

### Diplomatiets kartrom (F6)

I stabsstilen ser F6 ut som Utenriksdepartementets kartrom (kapittel 36):

- Et verdenskart på veggen med knappenåler for hver aktør, i farge etter holdning, og tråder mellom allierte.
- En mappe per aktør med tegnet portrett av lederen, profil, regjering, neste valg og hva den har gitt.
- Forhandlingsbordet er et bord med grønt filt, der vilkårene ligger som papirlapper som kan flyttes mellom sidene. Måleren for aksept står på bordet.

### Telegrammer

| Kode | Utløses når |
| --- | --- |
| D01 | En sanksjonspakke blir stoppet av et medlemsland |
| D02 | En aktør vil gi tunge våpen hvis noen andre går først |
| D03 | Brudd på bruksrestriksjoner er oppdaget |
| D04 | Avstemning i FN |
| D05 | En megler tilbyr samtaler |
| D06 | Hemmelige samtaler har lekket |
| D07 | Våpenhvilen er brutt |
| D08 | Forslag om å bruke de frosne midlene |
| D09 | En partner tilbyr soldater eller en våpenavtale |
| D10 | Folkeavstemning om territorium kreves |

```text
TELEGRAM                                   PRIORITET: HASTER
FRA: Utenriksdepartementet         TIL: Presidenten
DATO: {dato}                       REF: UD-{mmdd}-{nr}

SANKSJONSPAKKEN ER STOPPET  (D01)

{land} stemmer mot den nye sanksjonspakken. Regjeringen der
vil ha unntak for {vare} og lavere gasspris. Uten pakken
får Russland mer tid til å tilpasse seg.

[ Gi unntak ] [ Be Brussel presse ] (standard) [ La pakken falle ]
```

```text
TELEGRAM                                   PRIORITET: LYN
FRA: Presidentkontoret             TIL: Presidenten
DATO: {dato}                       REF: PK-{mmdd}-{nr}

FOLKEAVSTEMNING KREVES  (D10)

Rammeavtalen krever at vi gir fra oss {område}. Grunnloven
sier at endringer i territoriet må avgjøres i en folke-
avstemning. Målingene viser {prosent} % for avtalen.

[ Hold folkeavstemning ] [ Forhandle videre ] [ Trekk deg fra avtalen ]
```

### Startverdier

Profilene og holdningene per aktør står i kapittel 35. I tillegg:

| Verdi | Ukraina | Russland |
| --- | --- | --- |
| Politisk kapital ved start | 100 (kapittel 38) | 150 (kapittel 38) |
| Frosne midler | – | 0 før invasjonen. Etter invasjonen rundt 280 mrd USD |
| Bruksrestriksjoner | Nivå 0 hos alle givere | – |
| EU-veien | Ikke søkt | – |

### Kalibrering

| Hendelse | Mål i historisk modus | Historisk |
| --- | --- | --- |
| Første avstemning i FN etter invasjonen | Ja-stemmer innenfor ±10 av fasiten | 141 for, 5 mot, 35 avsto (2. mars 2022) |
| Ramstein-gruppen | Rundt 40 land i starten, over 50 etter et år | Rundt 40 i april 2022, over 50 senere |
| Bruk av frosne midler | Lån med avkastningen innen 2024–2025 | Lån på 50 mrd USD vedtatt i 2024 |

### Formatet i balance.json

```json
{
  "diplomacy": {
    "capitalPerWeek": { "base": 3, "stabilityDiv": 25, "warSupportDiv": 50, "crisisPenalty": 1, "max": 200 },
    "supportWill": { "threat": 0.3, "dependence": 0.3, "domesticPressure": 0.5, "bold": 10, "cautious": -10 },
    "thresholds": { "statements": 10, "humanitarian": 20, "budget": 30, "light": 40, "heavy": 60, "jetsLongRange": 75, "troops": 85 },
    "followFirstDays": [30, 90],
    "restrictionBreach": { "holdingPenalty": 15, "pauseDays": [30, 90] },
    "sanctions": { "evasionPerMonth": 0.02, "evasionMax": 0.6, "secondaryCut": 0.15 },
    "frozenAssets": { "amountUsdBn": 280, "proceeds": 50, "collateralLoan": 65, "confiscation": 80 },
    "unVoteMargin": 15,
    "ceasefire": { "daysMin": 30, "daysMax": 90, "observerFactor": 0.5 },
    "mediators": { "turkey": 10, "gulf": 8, "usa": [5, 20], "china": 5, "vatican": 5 }
  }
}
```

### Prompt til Claude Code

```text
Les kapittel 17, 35 og 45 i designdokumentet. Bygg src/sim/diplomacy/ med:
- politisk kapital og aktørenes månedlige valg etter støttevilje og terskler
- våpenpakker med lager, produksjon, leveringstid og regelen om at noen må gå først
- bruksrestriksjoner, sanksjonspakker med enstemmighet, frosne midler og FN-avstemninger
- forhandlinger i fem trinn med aksept, meglere, våpenhvile og folkeavstemning
- tester: samme frø gir samme resultat, og den første FN-avstemningen i historisk
  modus gir ja-stemmer innenfor ±10 av 141
Ikke lag noe grensesnitt før simuleringen består testene.
```

## 46. AI i dybden

Kapittel 24 gir grunnlaget: lagene, nytteformelen, personligheten, strategiprofilene, frontavsnittene og reglene mot dumme feil. Her er hele arkitekturen: hva AI-en vet, hvordan den planlegger operasjoner, hvilke menneskelige feil den gjør med vilje, hvordan den lærer, og hvordan den styrer økonomi, logistikk, energi, forskning, okkupasjon og diplomati fra kapittel 40–45. Målet er det samme: en motstander som føles som en stab av mennesker, ikke en maskin som jukser.

### Grunnregler

- **Samme ordrer som spilleren.** AI-en sender ordrer gjennom den samme ordrekøen og følger de samme reglene.
- **Samme informasjon som spilleren.** AI-en ser bare det etterretningen viser (kapittel 10). Den har aldri ekstra ressurser eller kunnskap.
- **Deterministisk.** Tilfeldigheten i hver beslutning kommer fra kampanjens frø, tick, side og beslutningens id. Samme frø gir samme ordrer, noe flerspiller og tester krever.
- **Forklarbar.** Hver beslutning lagrer en kort begrunnelse som kan vises i feilsøkingen og i stabsjournalen.

### Arkitektur

| Lag | Hvor ofte | Leser | Bestemmer |
| --- | --- | --- | --- |
| Persepsjon | Hvert tick | Etterretning | Trosbildet |
| Vurdering | Hver 6. tick | Trosbildet, egne styrker, lagre | Frontavsnitt, trusler og muligheter |
| Strategisk | Hver 24. time | Vurderingen og målene | Mål, operasjoner og reserver |
| Operativt | Hvert tick | Operasjonene | Flytting, rotasjon, graving, tetting av hull |
| Taktisk | Per kamp | Kampen | Fortsette eller stoppe, artilleri |
| Logistikk | Hver 6. tick | Kapittel 42 | Depoter, prioritet, oppbygging |
| Energi | Daglig | Kapittel 44 | Utkobling, luftvern, angrepsmål |
| Industri og forskning | Hver uke | Kapittel 41 og F2 | Produksjon, maler, forskningskø |
| Økonomi | Hver måned | Kapittel 40 | Budsjett, skatter, finansiering |
| Politikk og okkupasjon | Hver uke | Kapittel 16 og 43 | Fokus, lover, okkupasjonspolitikk |
| Diplomati | Hver måned | Kapittel 45 | Handlinger mot aktører, forhandlinger |
| Evaluering | Hver uke | Resultater | Læring og justering |

Lagene som ikke er militære, får hvert sitt tick i rotasjon, så de aldri regner samtidig.

### Trosbildet

AI-en har sitt eget bilde av fienden, med feil og hull, akkurat som spilleren.

```text
for hver kjent fiendtlig formasjon:
  posisjon, type, anslag på styrke (spenn), sist sett, pålitelighet (kapittel 10)
sikkerheten synker 2 % per time uten ny observasjon
under 20 %: formasjonen blir et spøkelse med ukjent posisjon
  innenfor radius = timer siden sist sett × marsjfart
```

- **AI-en kan lures.** Villedning fra spilleren (kapittel 10) havner i trosbildet som ekte informasjon til den eventuelt blir avslørt.
- **AI-en lurer tilbake.** På høyere grader bruker den falske oppmarsjer og avledningsangrep.
- **Beslaglagte dokumenter:** tar spilleren en fiendtlig kommandoplass, er det en sjanse for å få AI-ens planer for de neste 7 dagene som etterretning.

### Mål og operasjoner

AI-en tenker i operasjoner, ikke enkeltangrep. En operasjon har mål, akse, styrker, forberedelse, faser og kriterier for å avbryte.

| Operasjon | Når | Kjennetegn |
| --- | --- | --- |
| Gjennombrudd | Styrkeforhold over 1,5 og forberedt | Lang oppbygging, massivt artilleri, reserver bak |
| Kverning | Fienden har lite reserver | Mange små angrep og infiltrasjon |
| Omringing | Fronten har en bule | To akser mot samme punkt |
| Avledning | Fiendens reserver må flyttes | Angrep på en sekundær akse |
| Forsvar i dybden | Fienden bygger opp | Belter bak og reserver klare |
| Tilbaketrekning | Forsyning under 30 % eller halvomringet (kapittel 42) | Planlagt retrett til neste belte |
| Langtrekkende kampanje | Missiler og droner på lager | Energi, raffinerier og depoter (kapittel 33 og 44) |

**Faser:** forberedelse (oppbygging av lager og styrker), angrep, utnyttelse og konsolidering. Hver fase har mål, og operasjonen avbrytes hvis prognosen faller under grensen.

**Prognosemotoren** er en rask, forenklet utgave av kampformlene (kapittel 8). Den regner noen døgn fram for ett avsnitt og gir forventet gevinst, forventet tap og risiko til nytteformelen i kapittel 24.

### Menneskelige feil

AI-en gjør feil som en ekte stab ville gjort. Feilene er bygget inn med vilje og blir sjeldnere på høyere grader.

| Feil | Hvordan den virker | Rekrutt | Offiser | General | Feltmarskalk |
| --- | --- | --- | --- | --- | --- |
| Feil anslag | Støy på styrkeanslagene | ±30 % | ±20 % | ±10 % | ±5 % |
| Treg reaksjon | Forsinkelse før reserver sendes mot et gjennombrudd | 24 t | 12 t | 6 t | 2 t |
| Holder fast i planen | Dager et angrep fortsetter etter at det burde stoppe | 10 | 5 | 2 | 0 |
| Tunnelsyn | Fronter som koordineres samtidig | 1 | 2 | 3 | Alle |
| Prognose | Døgn prognosemotoren ser fram | 1 | 2 | 4 | 7 |
| Villedning | Bruker falske oppmarsjer | Aldri | Sjelden | Av og til | Ofte |

**Prestisje og politikk:** noen feil kommer fra personligheten og ikke fra graden.

- **Prestisjevekt** er en ny verdi i personligheten: AI-Zelenskyj 50, AI-Putin 70. Høy prestisjevekt gjør at symbolske byer får høyere verdi enn de har militært.
- **Lederen kan overstyre generalene.** Når det politiske presset er høyt (kapittel 16), kan lederen gi ordre om å holde en by lenger enn generalene vil, eller kreve et angrep før en viktig dato. Begge sider kan gjøre dette.

### Læring

**I løpet av en kampanje:**

```text
for hver taktikk spilleren bruker (for eksempel FPV mot kolonner, angrep på depoter):
  skade fra taktikken siste 30 dager → vekt for mottiltak
  når vekten går over terskelen: mottiltaket prioriteres
  (spre depoter, forske på motmidler, endre formasjoner, flytte luftvern)
```

- **AI-en lager en modell av spilleren:** når spilleren pleier å angripe, hvilke akser som er favoritter, og hvor sent reservene settes inn. Modellen bygger bare på det AI-en har sett.
- **Kartet over sannsynlige angrep** kombinerer oppmarsjer fra etterretningen med modellen av spilleren.

**Mellom kampanjer:** læringen nullstilles som standard, så hvert frø gir samme spill. Innstillingen **Lærende motstander** lagrer en liten profil av spillerens vaner lokalt og gir AI-en et forsprang neste gang. Den er av som standard og brukes aldri i flerspiller.

### AI for de andre systemene

| System | Hva AI-en gjør |
| --- | --- |
| Produksjon | Holder ammunisjonen over 30 dagers forbruk, følger forbruket ved fronten og bytter linjer sjelden (kapittel 2) |
| Logistikk | Legger depoter 30–80 km bak fronten, sprer dem etter tap og bygger lager før operasjoner (kapittel 42) |
| Energi, Ukraina | Fordeler utkoblinger jevnt, skjermer industrien når produksjonen er kritisk og flytter luftvern før vinteren (kapittel 44) |
| Energi, Russland | Velger mål som gir mest skade per missil, helst transformatorstasjoner, og legger bølgene til kalde perioder |
| Økonomi | Holder inflasjonen under 20 % og øker skattene når underskuddet blir for stort (kapittel 40) |
| Forskning | Forsker på motmidler når en fiendtlig teknologi virker godt, og følger ellers doktrinen (kapittel 41) |
| Okkupasjon | AI-Putin velger politikk etter profilen. AI-Zelenskyj velger Målrettet for samarbeidssaker (kapittel 43) |
| Diplomati | Bruker politisk kapital der den gir mest, for eksempel på å få én aktør til å gå først (kapittel 45) |
| Fokus | Velger fokus etter nytte og, i historisk modus, de historiske vektene (kapittel 22) |

### Forhandlings-AI

- **Åpner høyt:** første bud gir AI-en selv +15 i aksept (kapittel 45).
- **Gir seg gradvis:** 5 poeng per runde mot sin egen grense.
- **Går fra bordet** hvis aksept er under −20 i tre runder.
- **Røde linjer:** hver AI har uttalte og faktiske røde linjer. De uttalte er strengere enn de faktiske. Etterretning (kapittel 10) kan avsløre de faktiske. AI-en bryter en faktisk rød linje bare når krigspoengene er under −35.

### Historisk modus

```text
historisk vekt = grunnvekt × likhet
grunnvekt = 0,5 i historisk modus, 0 i fri modus
likhet = 1 − avvik mellom situasjonen nå og den historiske
         (territorium, styrker, dato), mellom 0 og 1
nytte for handlingen += historisk vekt × 100 hvis den stemmer med det historiske valget
```

De historiske valgene ligger i src/data/history-weights.json med datovindu, et fingeravtrykk av situasjonen og handlingen. Eksempler:

- angrepet mot Kyiv i februar 2022 og tilbaketrekningen fra nord i mars
- energikampanjen fra oktober 2022, delvis mobilisering i september 2022 og tilbaketrekningen fra Kherson i november 2022
- Kharkiv-offensiven i september 2022, sommeroffensiven i 2023 og Kursk-operasjonen i august 2024

Hele listen med 22 historiske valg, fingeravtrykk og formatet står i fanen Data og lister.

### Ytelse

- Strategisk lag har maks 50 ms og operativt lag maks 10 ms per tick (kapittel 24).
- Prognosemotoren har et tak på antall vurderinger per døgn.
- Analysen av frontavsnittene lagres og oppdateres bare der noe har endret seg.

### Testing

- **AI mot AI:** med realisme satt til Balansert skal hver side vinne 45–55 % (kapittel 29). 200 frø kjøres uten grafikk hver natt.
- **Faste scenarier:**
  - Hull i fronten: AI-en skal tette det innen 12 tick.
  - Omringing truer: AI-en skal trekke seg ut eller forsterke.
  - Depot truffet tre ganger: AI-en skal spre depotene.
  - Kyiv 2022 i historisk modus: AI-en skal angripe Kyiv og trekke seg ut når angrepet stopper.
- **Determinisme:** samme frø gir samme sjekksum på alle ordrer.
- **Reglene mot dumme feil** i kapittel 24 har egne enhetstester.

### Stabsjournalen

Hver beslutning skrives i en stabsjournal med en mal på norsk og engelsk, for eksempel: Angrep ved {avsnitt}: styrkeforhold 1,8, prognose 62 %, mål {by}.

- **I feilsøkingen** vises journalen ved siden av frontavsnittene (kapittel 24).
- **Etter krigen** kan spilleren lese fiendens stabsjournal i stabsstil, som beslaglagte, maskinskrevne ark med stempler og blyantnotater (kapittel 36 og 37).

### Formatet i ai-profiles.json

```json
{
  "id": "ai_putin",
  "personality": { "aggression": 60, "riskTaking": 60, "patience": 70, "escalation": 50, "lossSensitivity": 30, "prestige": 70 },
  "redLines": {
    "stated": ["nato_membership", "western_troops", "return_crimea"],
    "actual": ["nato_membership", "return_crimea"]
  },
  "leaderOverride": { "politicalPressureAbove": 60 },
  "historicalWeight": 0.5
}
```

### Formatet i balance.json

```json
{
  "ai": {
    "beliefDecayPerHour": 0.02,
    "ghostBelow": 0.2,
    "difficulty": {
      "recruit": { "estimateNoise": 0.3, "reactionHours": 24, "planStickDays": 10, "fronts": 1, "forecastDays": 1, "deception": 0 },
      "officer": { "estimateNoise": 0.2, "reactionHours": 12, "planStickDays": 5, "fronts": 2, "forecastDays": 2, "deception": 0.1 },
      "general": { "estimateNoise": 0.1, "reactionHours": 6, "planStickDays": 2, "fronts": 3, "forecastDays": 4, "deception": 0.3 },
      "fieldMarshal": { "estimateNoise": 0.05, "reactionHours": 2, "planStickDays": 0, "fronts": 99, "forecastDays": 7, "deception": 0.5 }
    },
    "counterLearnWindowDays": 30,
    "negotiation": { "openingBonus": 15, "concessionPerRound": 5, "walkAwayBelow": -20, "walkAwayRounds": 3, "breakRedLineBelow": -35 },
    "capturedPlansDays": 7
  }
}
```

### Prompt til Claude Code

```text
Les kapittel 24 og 46 i designdokumentet, og kapittel 40–45 for systemene AI-en styrer.
Bygg src/sim/ai/ med:
- trosbilde per side bygget bare på etterretningen, med spøkelser og villedning
- vurdering av frontavsnitt, operasjoner med faser og en prognosemotor
- menneskelige feil og vanskelighetsgrader etter tabellen
- læring av mottiltak, en modell av spilleren og forhandlings-AI med røde linjer
- AI for produksjon, logistikk, energi, økonomi, forskning, okkupasjon og diplomati
- stabsjournal med begrunnelse for hver beslutning
- tester: samme frø gir samme ordrer, de faste scenariene bestås, og AI mot AI
  gir 45–55 % seier for hver side over 200 frø
AI-en sender bare ordrer gjennom ordrekøen og leser aldri skjult informasjon.
```
