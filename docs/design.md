# Frontlinje: plan og prompts for strategispill om krigen i Ukraina

Nov 28, 2026 · @trym

Denne fanen er oversikten, planen og promptene. Hvert system beskrevet i detalj ligger i fanen Spilldesign i detalj.

## Konsept

Frontlinje (arbeidstittel) er et grand strategy-spill i sanntid med pause, i samme stil som Hearts of Iron IV, der du leder Ukraina eller Russland i krigen som startet 24. februar 2022. Du ser kartet ovenfra, flytter brigader, tegner frontlinjer og offensivpiler, og må balansere krigføringen mot økonomi, politikk og støtte utenfra. Spillet er laget for dybde: hvert våpensystem, hver produksjonslinje og hvert diplomatisk valg teller, og det tar tid å mestre.

Spillet bygges i nettleseren med Claude Code, først for PC. En desktop-versjon for Steam kan komme senere.

|  | Ukraina | Russland |
| --- | --- | --- |
| Leder | Volodymyr Zelenskyj | Vladimir Putin |
| Styrker | Moral, vestlige presisjonsvåpen, droner, etterretning | Antall soldater, artilleri, luftmakt, store reserver |
| Svakheter | Ammunisjon og våpen avhenger av andre land | Logistikk, sanksjoner, intern stabilitet |
| Unik ressurs | Vestlig vilje | Oljeinntekter og krigsøkonomi |
| Typiske mål | Holde Kyiv og byene, ta tilbake territorium | Ta Kyiv eller Donbas, landkorridor til Krim |

**Scenarier**

1. Opptakt: november 2021. Russland planlegger invasjonen (akser, tidspunkt, styrker, villedning), Ukraina bestemmer hvor mye de tror på etterretningen og hvordan de forbereder seg.
2. Invasjonen: 24. februar 2022, fullskala angrep fra nord, øst og sør.
3. Motoffensivene: september 2022, Kharkiv og Kherson.
4. Sommeroffensiven: juni 2023, ukrainsk angrep i Zaporizjzja.
5. Utmattelseskrigen: 2024, Avdiivka, Pokrovsk og Kursk-innfallet.
6. Forhandlinger under ild: november 2026, nesten stillestående front, angrep på raffinerier og forhandlinger uten gjennombrudd.
7. Sandkasse: velg startår, styrker og hvem som støtter hvem.

Uansett start følger ikke krigen historien etter de første dagene. Hvordan den kan utvikle seg, står under Forgreininger. Kampanjen kan vare til 2035, og alt etter 2026 er diktet, se kapittel 31 i fanen Spilldesign i detalj.

**Spillfølelse:** 1 tick er 1 time spilltid, med pause og 5 hastigheter. En full kampanje fra 2022 bør ta 15 til 30 timer, og spillet skal kunne spilles mange ganger fordi historien forgreiner seg.

## Spill-loopen

Spilleren jobber på fire tidsskalaer samtidig, og dybden kommer av at valgene på de lange skalaene bestemmer hva som er mulig på de korte.

| Tidsskala | Hva spilleren gjør | Eksempel |
| --- | --- | --- |
| Timer | Følger kamper, flytter reserver, tetter hull | Sender en mekanisert bataljon for å stoppe et gjennombrudd ved Izium |
| Dager | Tegner fronter og offensiver, velger angrepsmål, styrer langtrekkende angrep | Angriper depoter med HIMARS før en offensiv |
| Uker | Endrer produksjon, roterer brigader, bygger forsvarslinjer, driver diplomati | Flytter produksjon fra granater til FPV-droner |
| Måneder | Fokustre, mobilisering, nye våpentyper, store politiske valg | Velger delvis mobilisering, eller lobbyer for F-16 |

**Kjernespenningen:** Ukraina har kvalitet og vilje, men er avhengig av andre. Russland har masse og ressurser, men brenner dem fort hvis de brukes dårlig. Begge må hele tiden velge mellom å angripe nå og bygge seg opp til senere.

## Kjernemekanikker

Kjernen er den samme som i HoI4: provinser, enheter med organisasjon, kamp over tid og frontlinjer du tegner. Det som gjør spillet til denne krigen, er artilleri, droner, jernbanelogistikk og avhengigheten av støtte utenfra.

### Tid og årstider

- Sanntid med pause og 5 hastigheter, 1 tick = 1 time.
- Gjørmesesongen (rasputitsa) i mars–april og oktober–november gir stor straff for bevegelse utenfor vei.
- Vinter gir straff for utstyr og forsyning.

### Enheter

- Formasjoner bygges av bataljoner i divisjonsdesigneren. Ukraina bruker brigader, Russland bataljonsgrupper i 2022 og senere regimenter og divisjoner.
- Bataljonstyper: mekanisert, stridsvogn, infanteri, luftangrep, marineinfanteri, artilleri, luftvern, ingeniør, drone, EK, logistikk, territorialforsvar og spesialstyrker.
- Hver formasjon har mannskap, utstyr, organisasjon (0–100), moral, erfaring, utmattelse og forsyningsnivå.
- Organisasjon synker i kamp og kommer tilbake når enheten hviler. Det er organisasjon, ikke mannskap, som avgjør om en enhet holder linjen.
- Vises som animerte figurer (soldat, kjøretøy eller drone) i riktig uniform, med NATO-symboler som valgfri visning. Se kapittel 27 i fanen Spilldesign i detalj.

### Kamp

- En kamp varer i timer, dager eller måneder. Hver time skader sidene hverandres organisasjon og styrke, og angriperen vinner kontrollprosent i provinsen.
- Modifikatorer: terreng, elvekryssing (Dnipro er nesten uangripelig), byer, forsvarslinjer, minefelt, artilleri, luftvern, droner, EK, erfaring, forsyning, vær og utmattelse.
- Siden som går tom for organisasjon, trekker seg tilbake. Provinsen bytter eier når angriperen når 100 % kontroll.
- Formlene står under Formler og startverdier, og realismelaget under Moderne krigføring.

### Frontlinjer og kampplaner

- Tegn en frontlinje og tildel en gruppe enheter, som fordeler seg automatisk.
- Tegn en offensivpil som enhetene følger når du trykker Utfør.
- Du kan alltid ta over og styre enkeltenheter selv.

### Logistikk

- Forsyning går fra kilder via jernbane til depoter og videre på vei til enhetene, med tap for hvert steg.
- Broer kan ødelegges og repareres (Dnipro-broene, Kertsj-broen).
- Artilleriammunisjon er en egen ressurs med produksjon, lager og forbruk.
- Langtrekkende angrep (HIMARS, ATACMS / Iskander, Kalibr) kan treffe depoter, broer og kommandoposter.

### Luft, droner og luftvern

- Luftkrigen er abstrakt: soner med luftvern og en verdi for luftoverlegenhet.
- Droner: rekognosering avslører enheter i tåke av krig, FPV-droner skader enheter ved fronten, langtrekkende droner treffer raffinerier og depoter.
- Elektronisk krigføring svekker motstanderens droner.
- Enkel marine: Svartehavsflåten, blokaden av Odesa og kornkorridoren.

### Mannskap og mobilisering

- Begge sider har en mannskapsreserve. Nye enheter må trenes før de er nyttige.
- Russland velger mellom kontraktsrekruttering og delvis mobilisering, som gir mye mannskap men koster stabilitet.
- Ukraina har mobiliseringsbølger og kan senke mobiliseringsalderen, med politisk kostnad.

### Støtte utenfra og økonomi

- Vestlig støtte, sanksjoner, import og krigsøkonomi er beskrevet i detalj under Produksjon og industri og under Geopolitikk.

### Politikk og fokustrær

- Krigsstøtte og stabilitet for hver side, som i HoI4. Lav krigsstøtte stenger for mobilisering og store offensiver.
- Fokustrær med 30–40 fokus per side, for eksempel Forsvar Kyiv og Søk EU-medlemskap for Ukraina, Delvis mobilisering og Krigsøkonomi for Russland.
- Hendelser med valg, som kan gå annerledes enn i virkeligheten.

### Tåke av krig

- Du ser bare fiendtlige enheter nær egne styrker eller innenfor dronedekning.
- Ukraina får en bonus fra vestlig satellittetterretning.

### Seier og nederlag

- Kontroll over målprovinser, at motstanderens krigsstøtte faller under en terskel, eller forhandlet våpenhvile.
- Forhandlingsskjerm der sidene kan bli enige om vilkår for våpenhvile.

## Moderne krigføring

Det som skiller denne krigen fra HoI4, er at slagmarken er gjennomsiktig: droner ser nesten alt nær fronten, forsvar er sterkere enn angrep, og store gjennombrudd er sjeldne og dyre. Uten dette laget blir spillet et andre verdenskrig-spill med moderne navn.

### Gjennomsiktig slagmark

- **Dronesone:** et belte på hver side av fronten (startverdi 15 km) der kjøretøy i bevegelse blir oppdaget og angrepet av FPV-droner og artilleri. Styrken avhenger av dronetetthet og EK på begge sider.
- **Konsentrasjon blir oppdaget:** store opphopninger nær fronten avsløres og får straff fra artilleri og missiler, med mindre de er skjult av skog, by, natt, dårlig vær eller villedning.
- **Villedning:** lokkeduer, falske radiosignaler og maskering koster ressurser og gjør motstanderens etterretning mindre pålitelig.
- **Etterretning i tre nivåer:** ukjent, oppdaget og identifisert (type og størrelse). Bare identifiserte mål kan angripes presist med langtrekkende våpen.

### Forsvar er sterkere enn angrep

- **Forsvarslinjer i lag:** skyttergraver, minefelt og panserhindringer (0–5 hver). Ingeniører bygger dem over uker, også langt bak fronten på forhånd.
- **Minefelt** gjør mekaniserte angrep svært dyre uten minerydding (ingeniørbataljoner og mineryddingsutstyr).
- **Tre angrepstyper:** mekanisert angrep (raskt, dyrt, sårbart for droner og miner), infiltrasjon med små infanterigrupper (sakte, sparer utstyr, koster mannskap) og forberedt gjennombrudd (artilleri, EK, minerydding og reserver samtidig, krever planlegging).
- **Kontrollprosent:** en omstridt provins tas gradvis fra 0 til 100 %. Byer krever langt mer enn åpen slette, så slag som Bakhmut og Avdiivka kan vare i måneder.

### Ild og tap

- Artilleri og droner står for de fleste tapene. Artilleri som skyter, avslører seg og kan bli truffet av kontrabatteriild.
- Tap deles i drepte, sårede og savnede eller fanget. Sårede kan komme tilbake etter behandling, men evakuering gjennom dronesonen er vanskelig. Krigsfanger kan utveksles gjennom hendelser.
- **Utmattelse:** formasjoner som står lenge ved fronten uten rotasjon, mister effektivitet og moral. Rotasjon krever reserver.
- **Moral og desertering:** lav moral gir lavere kampkraft og over tid desertering.

### Luft og missiler

- **Luftvern med begrenset ammunisjon:** hvert avskjæringsmissil er en ressurs. Billige droner mot dyre avskjæringsmissiler gir en kostnadskrig.
- **Angrepsbølger:** Russland kan sende kombinerte bølger av droner og missiler mot energi og industri. Ukraina må fordele luftvernet mellom byer, energi og front.
- **Glidebomber:** når ukrainsk luftvern er presset bort fra fronten, kan Russland bruke tunge glidebomber mot forsvarslinjer, en stor fordel i angrep.
- **Undertrykkelse av luftvern:** å ødelegge eller presse tilbake luftvern åpner luftrommet for den andre siden.

### Vær, årstid og døgn

- Gjørmesesong, vinter, tåke og regn svekker droner og fly og gjør bevegelse utenfor vei vanskelig.
- **Løvverk:** om sommeren er det lettere å skjule seg i skogbelter, om vinteren er alt synlig.
- **Natt:** termiske sikter gir fordel til siden med bedre utstyr.

### Kommandører og kommandostruktur

- Formasjoner ligger under korps, og korps under operative grupper. For mange formasjoner under én kommandør gir straff.
- Generaler har egenskaper som Forsvarsekspert, Offensiv doktrine eller Logistiker, som påvirker kamp og planlegging. Ekte generaler kan brukes, som i HoI4.

### Okkuperte områder

- Okkupert territorium har befolkning, motstand og partisaner som saboterer jernbane og depoter.
- Russland kan rekruttere i okkuperte områder (gir mannskap, øker motstanden) og annektere via fokus (låser forhandlinger, gir krigsstøtte hjemme).
- Ukraina mister arbeidskraft og industri når områder går tapt, og flyktninger påvirker økonomien og opinionen i Europa.
- **Spesialprovinser:** Zaporizjzja kjernekraftverk (kamp der gir eskalering), Krim-broen, Slangeøya og Tsjernobyl-sonen.

## Våpen og utstyr

Utstyr er hjertet i spillet: hver enhet er bygget av konkrete våpensystemer, og det du har på lager, får levert og klarer å produsere, avgjør hva hæren faktisk kan gjøre.

### Slik fungerer utstyr

- **Stats per system:** angrep mot myke og pansrede mål, forsvar, panser, rekkevidde, mobilitet, pålitelighet, vedlikeholdsbehov, kostnad og ammunisjonstype.
- **Lager i tre tilstander:** aktivt, reserve og lagret. Lagret sovjetisk utstyr må overhales før bruk, og det tar tid og fabrikkapasitet. Russlands store lagre er en ressurs som tar slutt.
- **Varianter og oppgraderinger:** T-72A kan oppgraderes til T-72B3, som er billigere enn ny produksjon men svakere enn T-90M.
- **Divisjonsdesigner som i HoI4:** du setter sammen brigader av bataljoner (mekanisert, stridsvogn, artilleri, luftvern, ingeniør, drone, EK, logistikk). Malen bestemmer hvilket utstyr brigaden trenger.
- **Blandede flåter gir straff:** en brigade med Leopard, T-64 og Bradley trenger flere typer reservedeler og ammunisjon. Standardisering gir bonus.
- **Kaliber betyr noe:** 152 mm (sovjetisk) og 155 mm (NATO) er to ulike forsyningslinjer, og Ukraina må håndtere begge.
- **Opplæring og vedlikehold:** vestlig utstyr krever uker til måneder med opplæring og verksteder i nabolandene.
- **Tap og fangst:** tap registreres per system, og etterlatt utstyr kan tas i bruk av motstanderen.

### Våpentyper

| Kategori | Ukraina | Russland |
| --- | --- | --- |
| Stridsvogner | T-64BV, T-72, T-80BV, PT-91, Leopard 1A5, Leopard 2A4/A6, Challenger 2, M1A1 Abrams | T-55, T-62M, T-72B/B3, T-80BV/BVM, T-90A/M |
| Infanteri- og pansrede kjøretøy | BMP-1/2, BTR-3/4, M113, M2 Bradley, Marder, CV90, Stryker, MRAP | BMP-1/2/3, BMD-2/4, BTR-80/82A, MT-LB, Tigr |
| Rørartilleri | D-30, 2S1, 2S3, 2S19, M777, M109, PzH 2000, CAESAR, AS-90, Krab, 2S22 Bohdana | D-30, 2S1, 2S3, 2S19 Msta-S, 2S7 Pion, 2A65, 2A36 Giatsint |
| Rakettartilleri | BM-21 Grad, BM-27 Uragan, BM-30 Smerch, HIMARS, M270 | BM-21, BM-27, BM-30, Tornado-S, TOS-1A |
| Missiler | Tochka-U, Neptune, ATACMS, Storm Shadow/SCALP, GLSDB | Iskander-M/K, Kalibr, Kh-101, Kh-22/32, Kinzhal, KN-23 fra Nord-Korea |
| Luftvern | S-300P, Buk-M1, Osa, Gepard, IRIS-T, NASAMS, Patriot, SAMP/T, Stinger | S-400, S-300V4, Buk-M3, Tor-M2, Pantsir-S1, Igla, Verba |
| Kampfly | MiG-29, Su-27, Su-24, Su-25, F-16, Mirage 2000 | Su-25, Su-30SM, Su-34, Su-35, MiG-31K, Tu-22M3, Tu-95MS |
| Helikoptre | Mi-8, Mi-17, Mi-24 | Mi-8, Mi-24/35, Mi-28, Ka-52 |
| Droner | Bayraktar TB2, FPV, tunge bombedroner, langtrekkende angrepsdroner, maritime droner | Orlan-10, Lancet, Shahed/Geran-2, FPV, fiberoptiske FPV |
| Panservern | Javelin, NLAW, Stugna-P, AT4, Carl Gustaf | Kornet, Metis, RPG-7 |
| Elektronisk krigføring | Bukovel, lokale dronejammere | Krasukha-4, Pole-21, Zhitel, lokale dronejammere |
| Marine | Neptune og Harpoon fra land, maritime droner | Svartehavsflåten: krysseren Moskva, fregatter, landgangsskip, Kilo-ubåter med Kalibr |
| Ammunisjon | 152 og 155 mm granater, 122 mm raketter, 125 og 120 mm stridsvognammunisjon | 152 og 122 mm granater, 122 mm raketter, 125 mm stridsvognammunisjon |

**Startlagre** settes fra åpne kilder som IISS Military Balance 2022 og Oryx sine tapslister, og justeres for balanse. Alt ligger i `src/data/equipment.json`, så tallene kan rettes uten å røre koden.

```ts
interface EquipmentType {
  id: string;                // 'leopard_2a6'
  name: string;              // 'Leopard 2A6'
  category: 'tank' | 'ifv' | 'apc' | 'tube_artillery' | 'mlrs' | 'missile'
          | 'sam' | 'aircraft' | 'helicopter' | 'drone' | 'atgm' | 'ew' | 'naval';
  origin: 'soviet' | 'nato' | 'domestic' | 'other';
  softAttack: number;
  hardAttack: number;
  defense: number;
  armor: number;
  piercing: number;
  rangeKm: number;
  mobility: number;
  reliability: number;       // 0-1
  maintenance: number;       // reservedeler per dag
  ammo: '152mm' | '155mm' | '122mm' | '125mm' | '120mm' | '115mm' | '100mm' | 'missile' | 'none';
  cost: number;              // produksjonspoeng
  upgradesTo?: string[];
}

interface Stockpile {        // per side og utstyrstype
  active: number;
  reserve: number;
  storage: number;           // må overhales før bruk
  storageCondition: number;  // 0-1
}
```

## Produksjon og industri

Du bestemmer selv hva landet produserer, og hvert valg tar måneder å snu: en fabrikk som lager granater, lager ikke droner i morgen.

### Industri

- **Fabrikker per provins:** militærfabrikker, sivile fabrikker, raffinerier, kraftverk og verksteder. Fabrikker nær fronten eller innen rekkevidde av missiler og droner kan bli truffet.
- **Produksjonslinjer som i HoI4:** hver linje lager ett system. Effektiviteten bygges opp over tid og faller når du bytter produkt.
- **Overhaling fra lager:** egne linjer som gjør lagret utstyr klart. Raskere og billigere enn ny produksjon, men lageret tar slutt.
- **Skift og arbeidskraft:** flere skift gir mer produksjon, men tar arbeidskraft fra sivil økonomi og fra hæren.
- **Produksjonsskjerm:** alle linjer, effektivitet, mangler og forventede leveranser de neste 90 dagene.

### Råvarer og komponenter

- Stål, sprengstoff og krutt, elektronikk og mikrobrikker, drivstoff og sjeldne metaller.
- Mangel på én råvare stopper alle linjer som trenger den. Krutt er typisk flaskehalsen for granater.
- Russland mister vestlige komponenter gjennom sanksjoner og kan smugle via tredjeland (dyrt og ustabilt) eller kjøpe fra Kina.
- Ukraina har liten egen industri som er utsatt for angrep, men den kan vokse med vestlig kapital.

### Ukraina

- Egen produksjon av droner (FPV, langtrekkende, maritime), Bohdana, Neptune, Stugna-P og etter hvert ammunisjon.
- Vestlig industri er et eget delspill: du lobbyer for tildeling fra lagre og produksjonslinjer i USA og Europa. Leveransene kommer med forsinkelse og avhenger av Vestlig vilje.
- Fellesproduksjon med vestlige selskaper på ukrainsk jord gir mye, men fabrikkene blir mål.
- Produksjon kan flyttes vestover eller under jorden. Det beskytter den, men koster tid.

### Russland

- Stor sovjetisk industri som kan settes i krigsmodus, og store lagre av eldre kjøretøy som kan overhales.
- Import: Shahed-droner fra Iran (med mulighet for egen lisensproduksjon), granater og missiler fra Nord-Korea, komponenter fra Kina.
- Krigsøkonomi gir høyere produksjon, men inflasjon, høy rente og mangel på arbeidskraft over tid.

### Ammunisjon og angrep på industri

- Granater per dag er den viktigste flaskehalsen. Artilleri som skyter mer enn du produserer og får levert, tømmer lageret.
- Begge sider kan angripe motstanderens raffinerier, kraftverk, fabrikker og depoter. Effekten kommer i produksjonen, prisen kommer i diplomati og eskalering.

## Fokustrær

Hver side får et fokustre med 120–150 fokus i 8–10 grener, der store valg stenger andre veier for resten av kampanjen. To spillere med samme side skal ende opp med helt ulike land.

- Hvert fokus tar 35–70 dager og kan kreve krigsstøtte, provinskontroll, Vestlig vilje eller en dato.
- Gjensidig utelukkende valg låser deler av treet for godt.
- Nye grener låses opp av hendelser, for eksempel Eksilregjering hvis Kyiv faller, eller Kuppkrise hvis et opprør i Russland lykkes.
- AI-en følger strategiprofiler gjennom treet, så motstanderen oppfører seg ulikt fra spill til spill.

### Ukraina

| Gren | Eksempler på fokus | Valget som stenger andre veier |
| --- | --- | --- |
| Forsvar og hærreform | Territorialforsvaret, nye brigader, NATO-standard stab, mobiliseringsreform | Massehær med mange brigader eller kvalitetshær med færre og bedre trente |
| Våpenindustri | Drone-arméen, fellesproduksjon med Vesten, egen langtrekkende kapasitet | Satse på droner eller på artilleri og missiler |
| Diplomati vestover | Lend-lease, EU-kandidatstatus, Ramstein-gruppen, sikkerhetsgarantier | NATO-kurs eller nøytralitet med garantier |
| Global Sør og meglere | Kornkorridoren, Tyrkia som megler, fredstoppmøter | Åpne for megling eller nekte forhandlinger |
| Økonomi og energi | Krigsøkonomi, reparasjon av strømnettet, frosne russiske midler | Stram egen krigsøkonomi eller avhengighet av utenlandsk budsjettstøtte |
| Innenrikspolitikk | Krigslov, antikorrupsjonsreform, nasjonal enhet | Utsette valg under krigslov eller holde valg i krigstid |
| Etterretning og spesialoperasjoner | Sabotasje bak linjene, angrep på Krim-broen, partisaner i okkuperte områder | Dype angrep i Russland (eskalering) eller fokus på okkuperte områder |
| Sluttspill | Full frigjøring, grensene fra 2022, våpenhvile med garantier | Låses opp av situasjonen, bare ett kan velges |

### Russland

| Gren | Eksempler på fokus | Valget som stenger andre veier |
| --- | --- | --- |
| Mobilisering og krigens navn | Spesialoperasjon, delvis mobilisering, erklært krig, total mobilisering | Kontraktshær (stabilitet) eller mobilisering (masse) |
| Militærreform | Fra bataljonsgrupper til divisjoner, stormgrupper, glidebomber | Mekanisert manøverkrig eller utmattelseskrig med artilleri og infanteri |
| Krigsøkonomi | Forsvarsindustri i tre skift, overhaling fra lager, importsubstitusjon | Rask krigsøkonomi eller sivil stabilitet |
| Allianser | Integrasjon med Belarus, pakt med Nord-Korea, samarbeid med Iran og Kina | Belarus går inn i krigen eller holdes utenfor |
| Energi og sanksjoner | Gasskutt til Europa, skyggeflåten, olje til India og Kina | Energivåpen mot Europa nå eller stabile eksportinntekter |
| Eliter og innenriks | Siloviki, Wagner og andre private hærer, tsjetsjenske styrker, kontroll med opposisjonen | Gi Wagner mer makt (sterkere front, kupprisiko) eller tøyle Wagner |
| Informasjonskrig | Statlig mediekontroll, påvirkning i Vesten, splitte EU | Satse på å splitte Vesten eller lukke landet innover |
| Kjernefysisk avskrekking | Atomstyrker i beredskap, taktiske våpen til Belarus, ny doktrine | Bruke atomtrusler (Vesten nøler, men eskaleringen stiger) eller avstå |
| Sluttspill | Annektere oblaster, ny grense ved Dnipro, regimeskifte i Kyiv, frosset konflikt | Låses opp av situasjonen, bare ett kan velges |

## Geopolitikk

Krigen avgjøres like mye i Washington, Brussel, Beijing og Ankara som ved fronten. Rundt 15 aktører har egne interesser, egen innenrikspolitikk og en holdning til hver side som endrer seg med det som skjer.

### Aktørene

| Aktør | Kan gi eller ta | Påvirkes av |
| --- | --- | --- |
| USA | Våpenpakker, etterretning, sanksjoner, restriksjoner på våpenbruk | Presidentvalg og kongressen, eskaleringsfrykt |
| Tyskland og Frankrike | Stridsvogner, luftvern, penger, EU-sanksjoner | Energipriser, opinionen, eskaleringsfrykt |
| Polen og Baltikum | Transitt, verksteder, våpen, press på resten av NATO | Trusler mot egen sikkerhet, flyktninger, kornimport |
| Storbritannia | Tidlige våpenleveranser, langtrekkende missiler, trening | Høy vilje, lite avhengig av russisk energi |
| Ungarn | Kan blokkere EU-vedtak | Russisk energi, forhandlinger med EU |
| Tyrkia | Bosporus for krigsskip, droner, megling, kornkorridoren | Handel med begge sider, egen regional rolle |
| Kina | Komponenter, oljekjøp, diplomatisk dekning, megling | Sanksjonsrisiko, handel med Vesten |
| India | Oljekjøp, nøytral stemme i FN | Billig energi, forholdet til USA |
| Iran | Droner og missiler | Egne sanksjoner og konflikter i Midtøsten |
| Nord-Korea | Granater, missiler, soldater | Penger og teknologi fra Russland |
| Belarus | Oppmarsjområde, mulig deltakelse i krigen | Regimets stabilitet, russisk press |
| Finland og Sverige | NATO-medlemskap, støtte | Russisk aggresjon |
| Moldova og Transnistria | Mulig ny front ved Odesa | Russisk fremgang i sør |
| Det globale sør | Stemmer i FN, legitimitet | Matpriser og kornkorridoren |

### Mekanikker

- **Holdning og tillit:** hver aktør har en holdning fra −100 til +100 til hver side, som endres av seire, tap, hendelser, angrep og diplomati.
- **Diplomatiske handlinger:** lobbye, true, inngå handels- og energiavtaler, be om våpen, tilby innrømmelser eller be om megling.
- **Sanksjoner i pakker:** hver pakke treffer en del av russisk økonomi. Russland kan omgå dem via tredjeland, til en pris.
- **Energi:** gasspriser og vinter i Europa gir Russland et pressmiddel, men det svekker egne inntekter.
- **Valg og regjeringsskifter:** valg hos aktørene er hendelser der utfallet påvirkes av krigen, for eksempel presidentvalget i USA.
- **FN-avstemninger:** påvirker legitimiteten hos det globale sør.

### Eskaleringsstige

En felles eskaleringsverdi stiger med harde valg fra begge sider. Jo høyere den er, jo mer nøler noen aktører, mens andre blir mer villige til å gripe inn.

1. Konvensjonell krig innenfor Ukraina
2. Angrep på mål i Russland med vestlige våpen
3. Angrep på strategisk infrastruktur som strømnett, raffinerier og Krim-broen
4. Belarus eller andre land trekkes inn
5. Hendelser med NATO-land, som missiler over grensen eller sabotasje
6. Direkte NATO-involvering, som flyforbudssone eller styrker i Ukraina
7. Kjernefysisk bruk: kampanjen ender i katastrofe for alle parter

## Forgreininger

Historien gjelder bare som startpunkt. Etter de første dagene styres krigen av hva spillerne gjør, og verden reagerer etter egne regler.

- Hendelser utløses av betingelser, ikke datoer. Historiske hendelser kan skje, skje annerledes eller aldri skje.
- Hendelseskjeder kan strekke seg over måneder, med valg underveis som endrer utfallet.
- Målet er 200+ hendelser totalt, slik at to kampanjer sjelden blir like.

### Eksempler på forgreininger

| Forgreining | Kan utløses av | Hva som skjer |
| --- | --- | --- |
| Kyiv faller | Russisk gjennombrudd i nord før forsyningen svikter | Regjeringen flytter til Lviv, nytt fokustre for eksilregjering, partisaner i okkuperte områder |
| Tidlig forhandlingsvindu | Russland taper mye de første ukene | Forhandlinger med vilkår basert på fronten, begge kan si ja eller nei |
| Odesa-operasjonen | Russland holder Kherson og tar Mykolajiv | Landgang fra Svartehavet, ny front fra Transnistria, Moldova trekkes inn |
| Belarus går inn | Russisk fokus på Belarus pluss høyt press | Ny front mot Volyn og Rivne, Polen og NATO reagerer |
| Krim tas tilbake | Ukraina kutter landkorridoren og Krim-broen | Eskaleringen spretter, atomtrusler, Vesten deler seg |
| Kupp i Moskva | Wagner-hendelsen med høy elitemisnøye og store tap | Intern krise, enheter trekkes hjem fra fronten, sluttspillet åpnes |
| Vestlig støtte kollapser | Valgutfall i USA eller EU og lav Vestlig vilje | Ukraina må klare seg på egen produksjon og europeisk støtte |
| NATO griper inn | Eskaleringsnivå 5–6 | Flyforbudssone eller styrker i vest-Ukraina, Russland må velge mellom tilbaketrekning og videre eskalering |
| Rubelkrise | Sanksjoner, lav oljepris og lang krigsøkonomi | Mobiliseringen stopper opp, eliten presser på for forhandlinger |
| Regjeringskrise i Kyiv | Lav stabilitet, korrupsjonsskandaler, omstridt valg | Svakere mobilisering og lavere tillit hos støttespillerne |
| Frosset konflikt | Begge sider utmattet | Våpenhvile langs fronten, ny fase med opprustning og risiko for ny krig |

### Sluttilstander

Kampanjen kan ende på elleve måter (fullstendig liste i kapittel 47 i Spilldesign del 2), hver med sin egen epilog ut fra tilstanden i spillet: full ukrainsk seier, grensene fra 2022, forhandlet våpenhvile, frosset konflikt, russisk kontroll over Donbas og landkorridoren, ny grense ved Dnipro, regimeskifte i Kyiv, kollaps i Russland, NATO-krig og atomkatastrofe. Vilkårene, rekkefølgen og karakteren står i kapittel 47 i fanen Spilldesign del 2.

## Skjermer og kartmoduser

Spillet har ett hovedkart og ti skjermer som åpnes over det. Alle tall har tooltips som forklarer hvor tallet kommer fra, slik som i HoI4.

| Skjerm | Viser | Hurtigtast |
| --- | --- | --- |
| Hovedkart | Kart, enheter, fronter og toppfelt med dato, fart, mannskap, krigsstøtte, stabilitet, Vestlig vilje eller oljeinntekter og eskalering | Esc |
| Enhetspanel | Valgt formasjon: utstyr, mannskap, organisasjon, moral, utmattelse, forsyning og kommandør | Klikk på enhet |
| Provinspanel | Terreng, kontrollprosent, forsvarslinjer, befolkning og fabrikker | Klikk på provins |
| Leksikon | Våpensystemer, mekanikker og aktører | F1 |
| Produksjon | Linjer, effektivitet, råvarer og leveranser de neste 90 dagene | F2 |
| Lager og tap | Alle systemer: aktivt, reserve, lagret og tapt | F3 |
| Divisjonsdesigner | Maler, antall menn per bataljon og utstyrsbehov | F4 |
| Fokustre og politikk | Grener, krav, utelukkede valg, parlament og maktgrupper | F5 |
| Diplomati | Aktører, holdning, handlinger, sanksjoner og eskaleringsstigen | F6 |
| Etterretning og spesialoperasjoner | Kjente fiendtlige enheter, estimerte tap, dronedekning og spesialteam | F7 |
| Telegramarkiv | Alle telegrammer og valg i kampanjen | F8 |

| Skjerm | Viser | Hurtigtast |
| --- | --- | --- |
| Forskning | Den slitte håndboka: kapitler, forskningsplasser, kø og prototyper (kapittel 41 i fanen Spilldesign i detalj) | F9 |
| Statskassen | Budsjett, gjeld og fond, rente og valuta, handel og sanksjoner, regioner (kapittel 40) | F10 |

Ordrer og alle hurtigtaster står i kapittel 1 i fanen Spilldesign i detalj.

**Kartmoduser** (byttes med Q): kontroll, terreng, forsyning, luftvern og luftrom, dronesone, forsvarslinjer, etterretning, industri, sjø, energi, befolkning, holdning, motstand og partisaner, og flyktningstrømmer.

**Varsler** vises øverst til høyre og kan klikkes: formasjon omringet, fokus ferdig, leveranse kommet, ny hendelse, lager under kritisk nivå.

## Formler og startverdier

Dette er startmodellen Claude Code skal implementere, så koden ikke må gjette. Alle tall ligger i `src/data/balance.json` og justeres når spillet testes. Startverdiene for 2021 og kostnadene for alt spilleren kan bygge, står i kapittel 38 i fanen Spilldesign i detalj. Formlene for økonomi, forskning, logistikk, befolkning, energi, diplomati og AI står i kapittel 40–46.

### Bevegelse

```text
timer = avstand_km / (fart_km_per_dag × terreng × vei × årstid × vær) × 24

terreng:   slette 1.0 · skog 0.7 · by 0.6 · fjell 0.5 · myr 0.4
vei:       god vei 1.0 · dårlig vei 0.7 · utenfor vei 0.5
årstid:    normal 1.0 · vinter 0.8 · gjørmesesong 0.5 (bare utenfor vei)
elv:       +48 timer uten bro · +12 timer med pongtongbro · kryssing under ild gir org-tap
dronesone: kjøretøy i bevegelse mister 2 % av utstyret per dag uten egen EK-dekning
```

### Kamp (hvert tick)

```text
angrep  = sum over utstyr(myk_angrep × (1 − hardhet_mål) + hard_angrep × hardhet_mål)
          × erfaring × forsyning × (1 − utmattelse / 200) × modifikatorer
forsvar = sum over utstyr(forsvar) × forsvarslinjer × terreng

treff:    angrep opp til forsvar treffer med 10 % sjanse, angrep over forsvar med 40 %
per treff: −0.05 organisasjon og −0.015 styrke hos målet
kontroll: angriper får max(0, styrkeforhold − 1) × 2 prosentpoeng per tick,
          delt på byfaktor (by 5, ellers 1)

modifikatorer:
  elvekryssing (angriper)          −50 %
  by (forsvarer)                   +40 %
  skyttergraver (forsvarer)        +10 % per nivå
  minefelt uten minerydding        −15 % per nivå for angriper
  artilleri uten ammunisjon        −60 % på artilleriets bidrag
  luftoverlegenhet                 +20 %
  dronetetthet                     +0 til +30 %
  natt uten termiske sikter        −20 %
```

### Forsyning

```text
kapasitet: jernbane 100 per knutepunkt · vei 20 · tap 10 % per provins på vei, 3 % på jernbane
behov per formasjon per dag = mannskap / 1000 + kjøretøy × 0.05 + ammunisjonsforbruk
forsyning = levert / behov (0–1). Under 0.5 gir kampstraff og tap av organisasjon
omringet: −5 % forsyning per dag
```

### Produksjon

```text
effektivitet: starter på 10 %, øker 1 prosentpoeng per dag opp til 100 %
bytte av produkt: beholder 30 % av effektiviteten innen samme kategori, ellers 10 %
produksjon per dag = fabrikker × effektivitet × produksjonsfaktor / kostnad
råvaremangel: linjen går med (tilgjengelig / behov) av full fart
overhaling: 30 % av kostnaden for nytt, tar 30–90 dager etter lagertilstand
```

### Politikk og eskalering

```text
krigsstøtte: + seire og gjenerobrede byer · − tapte byer, egne tap per uke, mobilisering
stabilitet under 30 %: straff på produksjon og rekruttering
stabilitet under 15 %: krisehendelser kan utløses
Vestlig vilje: + seire og sterk motstand · − stillstand, korrupsjonsskandaler, eskaleringsfrykt
eskalering: hvert hardt valg gir +0.1 til +1.0 trinn, synker 0.1 per måned uten nye
```

## Kart og data

Kartet bygges av hromadaer (kommuner), som gir rundt 1 470 provinser i Ukraina. En hromada er i snitt rundt 400 km², omtrent 20 km på tvers, mot rundt 4 400 km² for en raion, så fronten flytter seg i realistiske steg. Grenseområdene i Russland (Belgorod, Kursk, Brjansk, Rostov, Voronezj) får raion-nivå, så et innfall som Kursk i 2024 kan spilles. Resten av Russland og Belarus er grove provinser på oblast-nivå. Hver provins vet hvilken raion og oblast den hører til, så AI-en og kartmodusene kan jobbe på grovere nivå når det trengs.

Et skript kjøres én gang og lager `map.json` med polygoner, naboskap, terreng, elvekryssinger og jernbane. Spillet leser bare den ferdige fila.

| Data | Kilde | Lisens (sjekk før utgivelse) | Brukes til |
| --- | --- | --- | --- |
| Grenser for oblaster, raioner og hromadaer | [OCHA COD-AB på HDX](https://data.humdata.org/dataset/d23f529f-31e4-4021-a65b-13987e5cfb42) (nivå 1–3) | CC BY-IGO | Provinser i Ukraina |
| Grenser i Russland og Belarus | [geoBoundaries](https://www.geoboundaries.org) (ADM1 og ADM2) | CC BY 4.0 | Grenseområder |
| Elver, kystlinje, innsjøer | [Natural Earth](https://www.naturalearthdata.com) | Fri bruk (public domain) | Dnipro, Siverskyj Donets, Svartehavet |
| Jernbane og hovedveier | [OpenStreetMap](https://www.openstreetmap.org) via [Geofabrik](https://download.geofabrik.de) | ODbL, krever kreditering | Forsyningsnett og veikvalitet |
| Byer og folketall | OpenStreetMap eller [GeoNames](https://www.geonames.org) | ODbL / CC BY 4.0 | Byer, befolkning og poengverdier |
| Arealdekke (skog, myr, by) | [ESA WorldCover](https://esa-worldcover.org) | CC BY 4.0 | Terrengtype per provins |
| Frontlinjer per dato | DeepStateMap og ISW | Bare referanse, ikke kopier data | Startkontroll i scenarier |
| Styrkeoppstilling og tap | Åpne oversikter over styrkeoppstilling og Oryx | Bare referanse | Startoppstilling og startlagre |

For 3D-terreng og byer brukes også høydedata (Copernicus DEM eller SRTM) og bygningsomriss fra OpenStreetMap. Se kapittel 27 i fanen Spilldesign i detalj.

**Terrengtyper:** slette (mesteparten av øst og sør), skog, myr (Polesia i nord), by og fjell (bare sørlige Krim).

**Viktige elver:** Dnipro, Desna, Pripjat, Siverskyj Donets, Oskil og Inhulets. Naboskap som krysser en av disse, får feltet river med elvenavnet, for eksempel `river: 'Dnipro'`.

**Stedsnavn:** bruk ukrainsk translitterasjon, altså Kyiv, Kharkiv, Odesa og Zaporizjzja.

## Teknisk stack og arkitektur

Anbefalingen er TypeScript med Three.js for kartet og React for menyene, fordi det kjører i nettleseren, Claude Code kan det godt, og Three.js gir 3D-terreng, byer i 3D og animerte enheter med jevn zoom.

- **TypeScript (strict) + Vite:** rask utvikling, typer fanger feil i spillogikken.
- **Three.js:** 3D-kart sett ovenfra med terreng, byer i 3D, animert vann og animerte enheter. Tåler 1 470 provinser.
- **React:** paneler, fokustre, produksjon og menyer over kartet.
- **Web Worker:** simuleringen kjører i egen tråd, så kartet er jevnt også på høyeste hastighet.
- **Vitest:** tester for kamp-, forsynings- og produksjonsformler.
- **IndexedDB:** lagring i nettleseren. På desktop lagres det som filer (kapittel 67 i Spilldesign del 2). Begge har saveVersion, så gamle lagringer kan oppgraderes.
- **Oversettelsesnøkler:** all tekst i spillet via nøkler, med norsk og engelsk fra start.
- **Tauri (senere):** pakker spillet som desktop-app for Steam.

Alternativ: Godot 4 hvis du heller vil lage et rent desktop-spill. Da mister du nettleser-versjonen, men får en ferdig spillmotor.

Det viktigste arkitekturvalget er at all spillogikk ligger i en ren simulering uten grafikk. Visningen leser bare tilstanden, og alt spilleren og AI-en gjør, går som ordre gjennom samme kø. Det gjør lagring, testing og AI mye enklere.

&#91;embedded content: arkitektur · simulering, tilstand, visning og ordrekø\]

Spilleren og AI-en sender ordre til samme kø, og bare simuleringen endrer spilltilstanden.

**Mappestruktur**

```text
src/
  sim/        ren spillogikk, ingen grafikk
    state.ts  tick.ts  movement.ts  combat.ts  production.ts  politics.ts  events.ts
    logistics/  energy/  economy/  research/  population/  diplomacy/  ai/
  render/     Three.js: kart, terreng, byer, enheter, effekter
  ui/         React-paneler
  data/       map.json, equipment.json, unit-templates.json,
              factories.json, balance.json, technologies.json,
              advisors.json, generals.json, population.json,
              ai-profiles.json, history-weights.json, actors/,
              scenarios/, events/, focus/
scripts/      bygger map.json fra rådata
data-raw/     nedlastede GeoJSON-filer (ikke i git)
```

**Datamodell (utgangspunkt)**

```ts
type Side = 'UA' | 'RU';
type Terrain = 'plains' | 'forest' | 'marsh' | 'urban' | 'mountain';

interface Province {
  id: string;                  // OCHA P-kode, f.eks. 'UA1408005'
  name: string;
  oblast: string;
  raion: string;
  terrain: Terrain;
  areaKm2: number;
  population: number;
  neighbors: { id: string; river?: string }[];  // elvenavn hvis grensen krysser en elv
  controller: Side;
  control: number;             // 0-100, under 100 = omstridt
  victoryPoints: number;
  hasRail: boolean;
  roadQuality: number;         // 0-1
  fortifications: { trenches: number; mines: number; obstacles: number };  // 0-5 hver
  factoryIds: string[];        // id-er i factories.json
  special?: 'nuclear_plant' | 'bridge' | 'capital' | 'port';
}

interface Unit {
  id: string;
  side: Side;
  name: string;                // '93. mekaniserte brigade'
  templateId: string;          // mal fra divisjonsdesigneren
  provinceId: string;
  commanderId: string | null;
  manpower: number;
  equipment: Record<string, number>;  // utstyrs-id -> antall
  organization: number;        // 0-100
  morale: number;              // 0-100
  fatigue: number;             // 0-100, stiger ved fronten, faller ved rotasjon
  experience: number;          // 0-1
  supply: number;              // 0-1
  detection: 'unknown' | 'detected' | 'identified';  // hva motstanderen vet
  order: Order | null;
}

interface GameState {
  saveVersion: number;         // for oppgradering av gamle lagringer
  date: string;                // '2022-02-24T04:00'
  tick: number;
  speed: 0 | 1 | 2 | 3 | 4 | 5;
  seed: number;
  playerSide: Side;
  provinces: Record<string, Province>;
  units: Record<string, Unit>;
  nations: Record<Side, Nation>;     // krigsstøtte, stabilitet, lagre, fokus, ressurser
  actors: Record<string, Actor>;     // geopolitiske aktører
  escalation: number;                // 0-7
  eventLog: EventEntry[];
}
```

## Tone og grenser

Spillet moraliserer ikke. Spilleren kan ta alle de harde valgene som finnes i en ekte krig, og konsekvensene kommer fra systemene i spillet, slik verden ville reagert, ikke fra pekefingre.

- **Alle strategiske valg er åpne:** full mobilisering, angrep på strømnett og raffinerier, angrep inn i Russland, atomtrusler, å ofre en by for å spare styrker. Hvert valg har en pris i sanksjoner, Vestlig vilje, krigsstøtte eller eskalering.
- **Alternativ historie med ekte ledere:** som i HoI4 kan Zelenskyj og Putin havne i situasjoner som aldri skjedde, og hendelsene beskriver hva de gjør.
- **Ingen pekefinger:** hendelser skrives nøkternt og direkte, uten å fortelle spilleren hva hen bør mene.
- **Starttekst:** én linje ved oppstart om at spillet er en modell av en ekte krig. Ikke mer.
- **Praktiske grenser:** spillet lages for aldersgrense 18. Blod, sårede, falne og krigssymboler vises som i andre realistiske krigsspill, etter seksjon 28 i fanen Kampsystem og animasjon. Barn vises aldri, i noen form. Tegnede portretter du har rettigheter til i stedet for pressebilder, og ingen egne mekanikker for massakrer på sivile, mishandling av fanger eller seksuell vold. Det gir ingen strategisk dybde og er den typen innhold som stenger spillet ute fra plattformer.
- **Plattform:** Steam og itch.io er realistiske. App Store og Google Play er strengere med spill om ekte konflikter.
- **Lett å oppdatere:** all scenariodata ligger i JSON.

## Utviklingsplan

Planen har ti hovedfaser, fase 3b, 3c og 3d for kamp og grafikk, og flerspiller som fase 11 etter lansering. De seks første gir en spillbar MVP, en 2022-kampanje mot AI med ekte utstyr og produksjon. Tidsanslaget står under Milepæler: 4 til 6 måneder til en spillbar strategiversjon, og 1,5 til 3 år til hele spillet med nivå 5 over hele fronten. Tidene er grove anslag for deltidsarbeid ved siden av studiet.

&#91;embedded content: utviklingsplan · 10 faser, MVP etter fase 6\]

Planen går som en slange: rad 1 og 2 bygger kjernen, og MVP-porten avgjør om du går videre til innhold og polering.

**Regler for planen**

- Én fase om gangen. Ikke start på politikk og fokustrær før kart, kamp og AI er gøy å spille.
- La et par venner teste MVP-en før du bygger videre. Det er billigere å endre kjernen nå enn senere.
- Commit i git etter hver fase, så du alltid kan gå tilbake.
- Hver fase har et «Ferdig når»-kriterium i prompten. Ikke gå videre før det er oppfylt.

**Med i MVP (fase 1–6)**

- Kart med hromadaer, terreng, elver, jernbane og veier
- Formasjoner, divisjonsdesigner og ekte utstyr med lagre
- Kamp med kontrollprosent, forsvarslinjer, dronesone, utmattelse og tåke av krig
- Forsyning i tonn, ammunisjon per kaliber, produksjon, strømnett, luftvern og langtrekkende angrep
- AI-motstander med kommandostruktur, trosbilde og operasjoner
- Ett scenario: Invasjonen 2022

**Ikke med i MVP**

- Fokustrær, mobiliseringsvalg, økonomi, forskning, befolkning og okkuperte områder (fase 7)
- Geopolitikk, diplomati, sanksjoner, forhandlinger og eskalering (fase 8)
- Hendelser, forgreininger og de andre scenariene (fase 9)
- Tutorial, leksikon og lyd (fase 10), og flerspiller etter lansering (fase 11)

## Prompts for Claude Code

Lagre CLAUDE.md i rotmappa og eksporter hovedfanen som Markdown til docs/design.md og fanen Spilldesign i detalj til docs/spilldesign.md, fanen Spilldesign del 2 til docs/spilldesign2.md, fanen Data og lister til docs/data.md og fanen Kampsystem og animasjon til docs/kamp.md og fanen Grensesnitt og menyer til docs/ui.md, før du starter. Promptene viser til seksjoner her, og Claude Code kan bare lese det som ligger i prosjektmappa. Deretter limer du inn én fase-prompt per økt.

- Bruk plan mode på store faser, så Claude lager en plan du kan godkjenne før den skriver kode.
- Start en ny økt for hver fase, så konteksten holder seg ren.
- Be Claude oppdatere CLAUDE.md når dere tar viktige valg underveis.

### CLAUDE.md

```text
# Frontlinje

Dypt grand strategy-spill i nettleseren, inspirert av Hearts of Iron IV, om krigen i
Ukraina fra 2022. Spilleren velger Ukraina (Zelenskyj) eller Russland (Putin) og
styrer krig, produksjon, politikk og diplomati på et kart sett ovenfra, i sanntid
med pause. Spillet skal være dypt og ta tid å mestre.

Designdokumentet er docs/design.md (oversikt), docs/spilldesign.md og docs/spilldesign2.md (detaljer),
docs/kamp.md (slag og animasjon), docs/ui.md (grensesnitt og menyer) og
docs/data.md (lange lister). Les de seksjonene fasen viser til før du
begynner. Formler og startverdier er fasiten for spillogikken, Ordliste og Navneregler i
docs/design.md for begreper, kodenavn og ID-er.
Hvis noe er uklart eller motsier seg selv, spør meg i stedet for å gjette.

## Stack
- TypeScript (strict), Vite, Three.js for kartet (3D ovenfra), React for UI-paneler
- Simuleringen kjører i en Web Worker
- Vitest for tester
- Ingen backend. Lagring som filer på desktop og i IndexedDB i nettleseren,
  med saveVersion (kapittel 67 i docs/spilldesign2.md).

## Arkitektur
- src/sim/: all spillogikk. Ren TypeScript, ingen import fra Three.js, React eller DOM.
- src/render/: Three.js. Leser GameState, endrer den aldri.
- src/ui/: React-paneler. Sender ordre til ordrekøen, endrer aldri state direkte.
- src/sim/ai/: AI-en leser GameState og sender ordre gjennom samme kø som spilleren.
- src/data/: JSON (kart, utstyr, enhetsmaler, fabrikker, aktører, scenarier,
  hendelser, fokustrær, teknologier, befolkning, AI-profiler, balanse, oversettelser).
  Innhold og tall ligger her, ikke i koden.
- scripts/: verktøy som bygger src/data/map.json fra filene i data-raw/.

## Regler
- Simuleringen er deterministisk: 1 tick = 1 time spilltid, seedet tilfeldighet.
  Bruk heltall eller fastpunkt for verdier som påvirker spillet, aldri Math.random
  og ingen trigonometri fra Math i src/sim, så flerspiller kan bygges senere.
- GameState skal være serialiserbar: rene objekter, ingen klasser med metoder.
- Provinser er hromadaer i Ukraina, med raion og oblast som felt.
- Alle formler for kamp, bevegelse, forsyning, produksjon, økonomi, energi, befolkning
  og diplomati skal ha enhetstester.
- Utstyr er ekte våpensystemer med egne stats i src/data/equipment.json.
  Enhetenes styrke regnes ut fra utstyret de faktisk har.
- Hendelser utløses av betingelser, ikke datoer. Historien er bare startpunktet.
- Kode og kommentarer på engelsk. All tekst i spillet via oversettelsesnøkler
  (no og en).
- Ukrainske stedsnavn: Kyiv, Kharkiv, Odesa, Zaporizjzja.
- Spillet moraliserer ikke: alle strategiske valg er åpne, og konsekvensene kommer
  fra systemene (sanksjoner, Vestlig vilje, krigsstøtte, eskalering). Hendelser
  skrives nøkternt og direkte. Aldersgrense 18: blod, sårede,
  falne og krigssymboler vises etter seksjon 28 i docs/kamp.md. Barn vises aldri.
- Kalibreringstabellene i docs/spilldesign.md er tester: historisk modus skal treffe
  dem innenfor toleransen som står der.
- Kjør npm run check før du sier at noe er ferdig, og følg reglene for egen
  sjekk i kapittel 66.6 i docs/spilldesign2.md. Slett eller svekk aldri en test.
- Anbefalt modell og innsats for hver fase, økt og prompt står i kapittel 71 i
  docs/spilldesign2.md. Skriv i øktrapporten hvilken som ble brukt.
```

### Faseplan og porter

Hver fase bygger på den forrige. En fase er ferdig først når porten er grønn: alle testene i kolonnen under passerer, og npm run validate-data gir ingen feil. Da starter du en ny økt med neste prompt.

| Fase | Leverer | Data fra docs/data.md | Port til neste fase |
| --- | --- | --- | --- |
| 1. Oppsett og kart | Prosjekt, kart, kontroll per hromada i alle sju scenarier, valideringsskript | Kontroll og frontlinje ved start, Holdning per oblast, Kontrolliste | Kartet laster under 3 s og holder 60 fps. K04, K05, K16 og K21 er grønne |
| 2. Enheter og tid | Klokke, enheter, bevegelse, A\* | Slagorden ved start (Invasjonen), Navnelister, Kommandører ved start | Tester for A\* og bevegelsestid. K03, K06, K07 og K08 er grønne |
| 3. Kamp og frontlinjer | Kampformel, forsvarslinjer, dronesone, tåke av krig | Ingen nye | Dnipro-, slette- og bytestene i prompten passerer |
| 4. Utstyr og maler | Utstyrsliste, 32 maler, lager, slagorden for alle scenarier | Lager ved start, Slagorden ved start | Enhetsstyrken følger utstyret. K01 og K02 er grønne |
| 5. Forsyning, industri, luft, sjø og energi | Jernbane, depoter, produksjon, luftvern, sjøkrig, strømnett | Ammunisjon og droner, Luftvernmissiler, Sjøstyrker, Befolkning og strømnett (strømdelen) | K09 til K12 og K18 er grønne. Testene i prompten passerer |
| 6. AI og kommandostruktur | AI på to nivåer, kommandostruktur | Kommandører ved start | En hel 2022-kampanje mot AI uten låsing, AI-tur under 50 ms |
| 7. Fokus, politikk, økonomi og befolkning | Fokustrær, mobilisering, økonomi, forskning, befolkning | Økonomi og politikk, Befolkning og strømnett | K13, K14, K16 og K17 er grønne. To kampanjer gir ulike land |
| 8. Geopolitikk og diplomati | Aktører, sanksjoner, eskalering, forhandlinger | Økonomi og politikk (sanksjoner, holdninger, diplomati) | K15 er grønn. Harde valg gir logiske reaksjoner |
| 9. Hendelser og scenarier | Hendelsesmotor, 80 hendelser, alle scenarier spillbare, lagring | Alle seksjonene | K19 og K20 er grønne. Alle scenarier kan spilles til slutt fra begge sider |
| 10. Polering og lansering | UI, leksikon, tutorial, balanse | Kalibreringstabellene | Hver side vinner 45–55 % over 200 frø. Historisk modus treffer kalibreringen |
| 11. Flerspiller | Lockstep, lobby, roller | Ingen nye | Like sjekksummer i en times spill |

Scenariofilene heter src/data/scenarios/opptakt-2021.json, invasjonen-2022.json, motoffensivene-2022.json, sommeroffensiven-2023.json, utmattelse-2024.json, forhandlinger-2026.json og sandkasse.json.

Mellom fase 3 og fase 4 kommer **Fase 3b: slag og animasjon**. Prompten står i fanen Kampsystem og animasjon. Den gir slagene fem faser, ankerpunkter inne i provinsene, kamphendelser og animasjonene som spiller dem av. Porten er testene i seksjon 11 der, og at et forberedt gjennombrudd mot tre linjer ser riktig ut på nær zoom.

Etter fase 3b kommer **Fase 3c: kartet fra oversikt til slagmark**, med fem zoomnivåer, kampmåleren og slagmarken der hver soldat vises. Prompten står i seksjon 15 i fanen Kampsystem og animasjon. Den kan deles i flere økter.

Deretter kommer **Fase 3d: grafisk kvalitet**, som gjør nivå 4 og 5 fotorealistiske etter stilguiden og bygger rørledningen for grafikk. Prompten står i seksjon 18 i fanen Kampsystem og animasjon. Grafikk og lyd lages av Claude Code eller hentes som ferdige modeller, teksturer og lyder med godkjent lisens (kapittel 72 i Spilldesign del 2). Godot 4 testes allerede i kampøkt 2, og senest etter fase 3d avgjøres det om nivå 4 og 5 blir i WebGPU eller flyttes til Godot, som også er gratis.

**Grensesnittet** lages i en egen økt rett etter fase 3, før panelene i fase 4 til 11 bygges, slik at alle paneler får samme stil fra starten. Prompten står i seksjon 13 i fanen Grensesnitt og menyer.

### Milepæler

Fasene samles i tre milepæler. Hver milepæl er et spill som kan spilles, og den dyreste delen (nivå 5 over hele fronten) kommer sist, når utsnittet har vist at den holder mål.

| Milepæl | Innhold | Omtrent tid ved 10 til 15 timer i uka |
| --- | --- | --- |
| 1. Spillbar strategiversjon | Fase 1 til 3, 3b, 3c, grensesnittet og fase 4 til 11 med zoomnivå 1 til 4, plater og kampmåler. Hele kartet, økonomi, politikk, diplomati og AI-motstander | 4 til 6 måneder |
| 2. Utsnittet ved Robotyne | Øktplanen i seksjon 24 i fanen Kampsystem og animasjon, med nivå 5 og Godot-beslutningen | 3 til 6 måneder |
| 3. Hele fronten i 3D | Terreng, bygninger, støttepunkter og modeller for alle provinser, flere kjøretøytyper, balansering og finpuss | 8 til 20 måneder |

Totalt anslås 140 til 270 Claude Code-økter, eller 1,5 til 3 år ved siden av studier. Bruksgrensene i Claude-abonnementet kan begrense tempoet i de tunge grafikkfasene. Hvis nivå 5 ikke holder mål etter milepæl 2, er milepæl 1 fortsatt et ferdig spill, og nivå 5 kan begrenses til noen utvalgte slag.

### Fase 1: Oppsett og kart

```text
Les CLAUDE.md og seksjonene Kart og data, Teknisk stack og Beslutninger i
docs/design.md. Vi starter på fase 1: oppsett og kart.

1. Sett opp prosjektet med Vite, TypeScript (strict), Three.js, React og Vitest, med
   mappestrukturen fra docs/design.md. Simuleringen skal kjøre i en Web Worker fra
   start, og all tekst i spillet skal gå via oversettelsesnøkler (no og en).
2. Lag scripts/build-map.ts som leser filene jeg har lagt i data-raw/:
   - OCHA COD-AB for Ukraina, nivå 1-3 (oblaster, raioner, hromadaer)
   - geoBoundaries ADM2 for Belgorod, Kursk, Brjansk, Rostov og Voronezj, og ADM1 for
     resten av Russland og Belarus som grove provinser
   - Natural Earth rivers og coastline
   Skriptet skal forenkle polygonene uten å lage hull mellom naboer, regne ut
   naboskap, sette river på naboskap som krysser Dnipro, Desna, Pripjat, Siverskyj
   Donets, Oskil eller Inhulets, regne ut areal, gi hver provins et terreng (plains,
   forest, marsh, urban, mountain) med en enkel regel jeg kan overstyre i
   data-raw/terrain-overrides.json, og skrive alt til src/data/map.json med feltene i
   Province-typen.
3. Tegn kartet med Three.js etter kapittel 27 i docs/spilldesign.md: provinser farget etter kontroll (Ukraina blå, Russland rød,
   omstridte provinser stripet etter kontrollprosent), tynne hromada-grenser som bare
   vises når man zoomer inn, tykkere raion- og oblast-grenser, elver, kystlinje og de
   30 største byene med navn.
4. Pan ved å dra, zoom med scroll mot musepekeren, hover som markerer provinsen, og et
   provinspanel med navn, raion, oblast, terreng og areal når jeg klikker.
5. Startkontroll for alle sju scenarier i src/data/scenarios/<id>.json etter Kontroll og
   frontlinje ved start i docs/data.md, og holdning per oblast i population.json.
   For Invasjonen gjelder: Krim og de delene av
   Donetsk og Luhansk oblast som var okkupert før invasjonen, satt per hromada.
6. scripts/validate-data.ts etter Kontrolliste for datafilene i docs/data.md. Lag
   rammeverket og alle reglene nå, men slå bare på K04, K05, K16 og K21 i denne fasen.
   De andre slås på i fasen der dataene kommer (se Faseplan og porter).

Ferdig når: kartet laster på under 3 sekunder, holder 60 fps ved zoom, og tester
bekrefter at alle provinser har minst én nabo, at naboskapet er symmetrisk og at
summen av arealene er omtrent lik Ukrainas areal.
```

### Fase 2: Enheter og tid

```text
Les CLAUDE.md og kapittel 1 og 3 i docs/spilldesign.md. Fase 2: enheter og tid.

1. Spillklokke i src/sim/tick.ts: 1 tick = 1 time, pause og 5 hastigheter, dato øverst
   på skjermen. Mellomrom = pause, + og − = hastighet, tallene 1-9 er kontrollgrupper.
2. Enhetstyper i src/data/unit-types.json (mech, tank, infantry, air_assault, marines,
   artillery, territorial, special) med fart, myk og hard angrep, forsvar, hardhet og
   forsyningsbehov.
3. Startoppstilling i scenarios/invasjonen-2022.json, plassert
   omtrent historisk: russiske styrker fra Belarus mot Kyiv, mot Kharkiv, i Donbas og
   fra Krim. Bruk formasjonene fra
   Slagorden ved start, navnene fra Navnelister og sjefene fra Kommandører ved start
   i docs/data.md. De andre scenariene får slagorden i fase 4.
4. Tegn enhetene som NATO-lignende symboler, blå for Ukraina og røde for Russland.
   Flere enheter i samme provins vises som en stabel med tall.
5. Venstreklikk velger, dra-boks velger flere, høyreklikk på en provins gir flytteordre.
6. A* over provinsgrafen. Bevegelsestid avhenger av avstand, terreng, enhetens fart,
   elvekryssing og årstid (gjørmesesong mars-april og oktober-november). Vis ruten
   som en pil med fremdrift.
7. Enheter kan foreløpig ikke gå inn i provinser motstanderen kontrollerer.

Ferdig når: jeg kan sende en gruppe enheter tvers over kartet, og de bruker merkbart
lengre tid gjennom myr og over Dnipro. Tester for A* og bevegelsestid.
```

### Fase 3: Kamp og frontlinjer

```text
Les CLAUDE.md og seksjonene Kjernemekanikker, Moderne krigføring og Formler og
startverdier i docs/design.md, og kapittel 4 og 8 i docs/spilldesign.md. Fase 3: kamp og frontlinjer.

1. src/sim/combat.ts etter kampformelen i Formler og startverdier: hvert tick skader
   sidene hverandres organisasjon og styrke, og angriperen vinner kontrollprosent.
   Provinsen bytter eier ved 100 %. Seedet tilfeldighet.
2. Siden som går tom for organisasjon trekker seg til en nabo-provins den kontrollerer.
3. Forsvarslinjer i tre lag (skyttergraver, minefelt, panserhindringer, 0-5 hver) som
   bygges over tid av enheter i forsvar, og raskere med ingeniører.
4. Tre angrepstyper: mekanisert angrep, infiltrasjon med små grupper og forberedt
   gjennombrudd, med ulike modifikatorer og tap som beskrevet i Moderne krigføring.
5. Dronesonen: kjøretøy i bevegelse innenfor 15 km fra fronten taper utstyr, og store
   opphopninger nær fronten blir oppdaget og får straff.
6. Tap fordelt på drepte, sårede og savnede. Sårede kommer tilbake etter en tid.
7. Utmattelse som stiger ved fronten og faller ved rotasjon, og moral som påvirker
   kampkraft.
8. Vær, årstid, løvverk og natt som modifikatorer, med en enkel værmodell per oblast.
9. Tåke av krig med tre etterretningsnivåer (ukjent, oppdaget, identifisert).
10. Frontlinjen tegnes automatisk. Kampplaner som i HoI4: jeg tegner en frontlinje og
    tildeler formasjoner, og kan tegne en offensivpil som følges når jeg trykker Utfør.
11. Kamppanel med styrkeforhold, kontrollprosent og alle modifikatorer.

Ferdig når: et angrep over Dnipro mot forskansede forsvarere nesten alltid feiler, en
overlegen styrke på slette vinner, og et byslag tar uker. Tester for alle tre.
```

### Fase 4: Utstyr og divisjonsmaler

```text
Les CLAUDE.md og kapittel 3 og 7 i docs/spilldesign.md. Fase 4: utstyr og divisjonsmaler.

1. Lag src/data/equipment.json med alle våpensystemene fra seksjonen Våpen og utstyr i
   designdokumentet (stridsvogner, pansrede kjøretøy, rør- og rakettartilleri, missiler,
   luftvern, fly, helikoptre, droner, panservern, EK og marine) med feltene i
   EquipmentType. Sett fornuftige relative stats som jeg kan justere.
2. Startlagre per side i scenarios/<id>.json: aktivt, reserve og lagret, omtrentlig ut
   fra Lager ved start i docs/data.md, for alle scenarier. Legg inn slagordenen for de
   andre scenariene fra Slagorden ved start. Merk usikre tall med source: 'estimate'.
3. Divisjonsdesigner: bataljonstyper (mekanisert, stridsvogn, infanteri, artilleri,
   luftvern, ingeniør, drone, EK, logistikk) som settes sammen til brigademaler i
   unit-templates.json. Malen sier hvilket utstyr og hvor mye.
4. Erstatt de faste enhetsstatsene fra fase 2: angrep, forsvar, panser og hardhet regnes
   nå ut fra utstyret enheten faktisk har. En brigade som mangler stridsvogner er svakere.
5. Straff for blandet utstyr (flere reservedelstyper og kalibre i samme brigade) og
   bonus for standardisering.
6. Ammunisjon per kaliber (152, 155, 122, 125 og 120 mm, missiler). Hvert system bruker
   riktig type.
7. Tap per utstyrstype i kamp, etterlatt utstyr som kan fanges av motstanderen, og en
   tapsliste-skjerm.
8. UI: utstyrsoversikt per side og en divisjonsdesigner der jeg kan lage og endre maler.

Ferdig når: en brigade med Leopard 2 og Bradley oppfører seg merkbart annerledes enn en
med T-64 og BMP-1, og tester bekrefter at enhetsstyrken følger utstyret.
```

### Fase 5: Forsyning, produksjon, luft og industri

```text
Les CLAUDE.md og seksjonene Produksjon og industri, Moderne krigføring og Formler og
startverdier i docs/design.md, og kapittel 32, 33, 42 og 44 i docs/spilldesign.md. Fase 5: forsyning, produksjon, luft og industri.

Forsyning
1. Jernbane fra OpenStreetMap-utdraget i data-raw/ inn i map.json: hvilke provinser
   har jernbane og hvordan de henger sammen, pluss veikvalitet.
2. Forsyningskilder: Ukraina fra vest, Russland fra Belgorod, Rostov og Krim via
   Kertsj-broen. Forsyning måles i tonn og går på jernbane til depoter og videre
   med lastebiler etter kapittel 42, med dronesone og status på forsyningsveien. Omringede enheter mister forsyning raskt.
3. Ammunisjon per kaliber flyter samme vei. Artilleri uten riktig ammunisjon er
   kraftig svekket.
4. Broer kan ødelegges og repareres, og ingeniører kan legge pongtongbroer.

Industri
5. src/data/factories.json: militærfabrikker, sivile fabrikker, raffinerier, kraftverk
   og verksteder per provins.
6. Produksjonslinjer etter produksjonsformelen: én linje per utstyrstype, effektivitet
   som bygges opp og faller ved bytte. Egne linjer for overhaling av lagret utstyr.
7. Råvarer: stål, krutt og sprengstoff, elektronikk og drivstoff. Mangel stopper
   linjene som trenger råvaren. Russland mister vestlige komponenter gjennom
   sanksjoner og kan smugle dyrt via tredjeland.
8. Leveranser: vestlige pakker til Ukraina og import fra Iran, Nord-Korea og Kina til
   Russland kommer med forsinkelse. Bruk faste verdier nå, diplomatiet kommer i fase 8.
9. Opplæringstid for nytt utstyr før det kan brukes ved fronten.

Luft og missiler
10. Luftvern med begrenset ammunisjon per system og dekningsområder på kartet.
    Startlagre fra Luftvernmissiler ved start og Ammunisjon og droner ved start i
    docs/data.md. Skip, sjødroner og sjøkontroll fra Sjøstyrker ved start.
11. Langtrekkende angrep og angrepsbølger med droner og missiler mot depoter, broer,
    energi og industri, der forsvareren fordeler luftvernet.
12. Luftoverlegenhet per område ut fra fly og luftvern. Russland kan bruke glidebomber
    når ukrainsk luftvern er presset tilbake fra fronten.

Energi
13. Strømnettet i GW etter kapittel 44: kraftregioner, kraftverk, transformatorstasjoner
    og utkoblinger. Skade på nettet senker produksjonen og stopper elektriske tog.

Skjermer
14. Produksjonsskjerm med linjer, effektivitet, mangler og leveranser de neste 90
    dagene, og kartmoduser for forsyning, luftvern, industri og energi.

Ferdig når: å kutte jernbanen bak en front svekker enhetene der i løpet av få dager,
luftvernet kan gå tomt etter store angrepsbølger, og det tar merkbart lang tid å snu
produksjonen fra granater til droner, og et stort angrep på strømnettet senker
produksjonen i regionene som mister strøm.
```

### Fase 6: AI-motstander og kommandostruktur

```text
Les CLAUDE.md og seksjonene Moderne krigføring, Beslutninger og risiko i
docs/design.md, og kapittel 24 og 46 i docs/spilldesign.md, og kapittel 47 og 48 i docs/spilldesign2.md. Fase 6: AI-motstander og kommandostruktur.

1. Kommandostruktur: formasjoner under korps, korps under operative grupper, med
   kommandører som har egenskaper (Kommandører ved start i docs/data.md). For mange formasjoner under én kommandør gir straff.
2. src/sim/ai/ styrer siden spilleren ikke har valgt. AI-en leser bare GameState og
   lager ordre gjennom samme ordrekø som spilleren.
3. Strategisk lag hver 24. time på frontavsnitt og oblaster, ikke enkeltprovinser:
   vurder egen og fiendtlig styrke, terreng, verdi og forsyning, velg 1-3 angrepsmål
   med høy verdi og godt styrkeforhold, og fordel resten til forsvar og rotasjon.
4. Operativt lag hver time på provinsnivå: flytt formasjoner til frontene, velg
   angrepstype, angrip når styrkeforholdet er godt nok, roter utmattede formasjoner og
   tett hull.
5. Industri-AI som velger produksjon ut fra mangler ved fronten (granater,
   stridsvogner, luftvern) og holder linjene stabile.
6. Strategiprofiler, for eksempel Lynkrig, Utmattelse og Forsiktig forsvar, som
   velges ved start, så AI-en oppfører seg ulikt fra spill til spill.
7. Fire vanskelighetsgrader (Rekrutt, Offiser, General, Feltmarskalk) som endrer
   beslutningskvaliteten etter tabellen i kapittel 46, uten ekstra ressurser.
8. Trosbilde bygget bare på etterretning, operasjoner med faser, prognosemotor og de
   menneskelige feilene fra kapittel 46.
9. Debug-visning som viser AI-ens planer, prioriteringer og stabsjournal på kartet.

Ferdig når: jeg kan spille en hel 2022-kampanje mot AI uten at den låser seg, lar
fronten stå åpen eller går tom for ammunisjon uten å reagere, og en AI-tur tar
under 50 ms.
```

### Fase 7: Fokustrær og innenrikspolitikk

```text
Les CLAUDE.md og seksjonene Fokustrær, Moderne krigføring (Okkuperte områder) og
Formler og startverdier i docs/design.md, og kapittel 40, 41 og 43 i
docs/spilldesign.md. Fase 7: fokustrær og innenrikspolitikk.

1. Nation-tilstand per side: krigsstøtte, stabilitet, mannskapsreserve, politisk
   kapital, korrupsjon og elitelojalitet.
2. Mobilisering: Ukraina har mobiliseringsbølger og kan senke mobiliseringsalderen.
   Russland velger kontraktsrekruttering, delvis eller total mobilisering. Hvert valg
   har en pris i stabilitet og krigsstøtte.
3. Okkuperte områder etter kapittel 43: befolkning, motstand og partisaner som saboterer jernbane og
   depoter. Russland kan rekruttere der og annektere via fokus. Ukraina mister
   arbeidskraft og industri når områder går tapt.
4. Fokustre-motor i src/sim/focus.ts: krav (verdier, provinser, datoer, andre fokus),
   gjensidig utelukkende fokus, effekter, og grener som låses opp av hendelser.
   Fokus kan også være operasjoner med sjanse og utfall, lederbytter, beslutninger
   og kjeder, som beskrevet i kapittel 22 i docs/spilldesign.md.
5. Fyll src/data/focus/ua.json og ru.json med fokusene fra kapittel 22 og de gjensidig utelukkende
   valgene fra seksjonen Fokustrær. Start med 40 fokus per side, så utvider vi mot
   120-150.
6. Fokustre-skjerm som i HoI4: zoombar graf, låste og utelukkede fokus vist tydelig,
   tooltip med krav og effekter.
7. AI-en følger fokustreet etter sin strategiprofil.
8. Økonomi etter kapittel 40: sektorer, budsjett, gjeld, inflasjon, rente, valuta og
   Statskassen (F10), med startverdier fra Økonomi og politikk ved start i docs/data.md.
9. Forskning etter kapittel 41: forskningsplasser, byråer, prototyper og boka (F9).
10. Befolkning, flukt, retur, integrering og frigjorte områder etter kapittel 43,
    med startverdier fra Befolkning og strømnett ved start i docs/data.md.

Ferdig når: to kampanjer med samme side gir merkbart ulike land etter seks måneder
spilltid, og en hard mobilisering uten skatter eller lån gir underskudd og inflasjon.
```

### Fase 8: Geopolitikk og diplomati

```text
Les CLAUDE.md og kapittel 17, 35 og 45 i docs/spilldesign.md. Fase 8: geopolitikk og
diplomati.

1. src/data/actors/ med én fil per aktør (USA, Tyskland, Frankrike, Polen, Baltikum,
   Storbritannia, Ungarn, Tyrkia, Kina, India, Iran, Nord-Korea, Belarus, Finland og
   Sverige, Moldova, Det globale sør, og resten fra kapittel 35 i spilldesign.md) med interesser, innenrikspolitikk og
   startholdning til hver side (kapittel 35 og Økonomi og politikk ved start i
   docs/data.md).
2. Holdning fra -100 til +100 per side, som endres av seire, tap, angrep, hendelser og
   diplomati.
3. Diplomatiske handlinger: lobbye, true, handels- og energiavtaler, be om våpen, tilby
   innrømmelser, be om megling. Hver handling koster politisk kapital.
4. Erstatt de faste leveransene fra fase 5: Vestlig vilje og aktørenes holdning styrer
   nå våpenpakker til Ukraina og import til Russland. Legg inn restriksjoner på bruk av
   vestlige våpen mot mål i Russland.
5. Sanksjonspakker som treffer deler av russisk økonomi, og omgåelse via tredjeland.
6. Energimodell: gasspriser og vinter i Europa, olje til India og Kina, skyggeflåten,
   gasstransitt og angrep på russiske raffinerier (kapittel 44).
7. Valg hos aktørene som hendelser der utfallet påvirkes av krigen.
8. Eskaleringsstigen med sju trinn fra designdokumentet. Trinn 5-6 kan utløse
   NATO-inngripen, trinn 7 avslutter kampanjen.
9. Støttevilje og terskler, regelen om at noen må gå først, bruksrestriksjoner, frosne
   midler, FN-avstemninger og forhandlinger i fem trinn etter kapittel 45.
10. Diplomatiskjerm (F6) med alle aktører, holdning, tilgjengelige handlinger og hva som
   påvirker dem.

Ferdig når: et hardt valg, for eksempel angrep på strømnettet eller atomtrusler, gir
synlige og logiske reaksjoner hos flere aktører.
```

### Fase 9: Hendelser, forgreininger og scenarier

```text
Les CLAUDE.md og kapittel 2, 6 og 23 i docs/spilldesign.md. Fase 9: hendelser, forgreininger og scenarier.

1. Hendelsesmotor i src/sim/events.ts: betingelser (verdier, provinskontroll,
   aktørholdning, eskaleringsnivå, tidligere hendelser), 1-3 valg med effekter,
   kjeder over tid og en hendelseslogg.
2. Skriv de første 80 hendelsene, nøkterne og direkte: historiske (konvoien nord for
   Kyiv, krysseren Moskva, Kherson, Wagner-opprøret, kornavtalen, Kursk-innfallet) og
   alternative (forgreiningene i designdokumentet). Historiske hendelser skal kunne
   gå annerledes eller ikke skje.
3. Sju startscenarier med egen kontroll, oppstilling, lagre og aktørholdninger:
   Opptakt (november 2021), Invasjonen, Motoffensivene, Sommeroffensiven,
   Utmattelseskrigen, Forhandlinger under ild (november 2026) og Sandkasse.
   Alle startverdier kommer fra docs/data.md, og alle nye enheter etter start bygges
   dynamisk etter kapittel 6.
4. Opptakt: Russland planlegger akser, tidspunkt og villedning. Ukraina velger hvor
   mye de tror på etterretningen og hvordan de forbereder seg.
5. Sluttilstandene i kapittel 47 i docs/spilldesign2.md med epilog ut fra tilstanden, og en forhandlingsskjerm
   der sidene kan bli enige om våpenhvile med vilkår.
6. Lagring og lasting etter kapittel 67 i docs/spilldesign2.md, med autosave hver
   spillmåned.

Ferdig når: alle scenarier kan spilles til en slutt fra begge sider, og tre kampanjer
fra samme start ender på ulike måter.
```

### Fase 10: Polering og lansering

```text
Les CLAUDE.md. Fase 10: polering og lansering.

1. Gjennomgang av hele UI-et: konsekvent stil fra kapittel 36 (et gammelt sovjetisk stabsrom), tooltips på alle tall som
   forklarer hvor tallet kommer fra, hurtigtaster for alle skjermer.
2. Leksikon i spillet med alle våpensystemer, mekanikker og aktører.
3. Den første timen etter kapittel 51 i docs/spilldesign2.md: opp-
   læring for begge sider, Staben styrer, hint og øvingsfelt.
4. Balansering: kjør AI mot AI i hurtigmodus over 200 frø og rapporter utfallene.
   Hver side skal vinne 45–55 % (kapittel 29 og 46). Juster koeffisientene for
   krigstretthet i kapittel 38 til de treffer målingene i Økonomi og politikk ved start.
5. Ytelse: 60 fps med alle enheter synlige, og rask simulering på høyeste hastighet.
6. Startskjerm med valg av side og scenario, og én linje om at spillet er en modell av
   en ekte krig.
7. Bygg for itch.io som statisk nettside, og en desktop-versjon med Tauri for Steam.

Ferdig når: en venn som liker HoI4 kan spille to timer uten hjelp og vil spille igjen.
```

### Fase 11: Flerspiller (etter lansering)

```text
Les CLAUDE.md og kapittel 39 i docs/spilldesign.md. Fase 11: flerspiller.

1. Lockstep-nettverk i src/net/: ordre sendes med tick og gjelder fire tick senere.
   Simuleringen i src/sim/ skal ikke endres, bare få ordrene fra nettet i stedet for
   bare fra egen klient.
2. Sjekksum av GameState hvert spilldøgn. Ved ulik sjekksum laster alle inn vertens
   tilstand.
3. WebRTC med en liten server for oppkobling (Node, WebSocket) og relé når direkte
   forbindelse ikke går.
4. Lobby med scenario, modus, sider, roller og innstillingene fra kapittel 39.
5. Roller på samme side: president, frontsjef, industri og logistikk, luft og sjø.
   Hver rolle får bare sine ordre og sine telegrammer.
6. Fart, pause og LYN-regler for flerspiller.
7. Frakobling: AI tar over rollen, spilleren kan komme inn igjen fra siste lagring.
8. Chat og kartmarkører for laget.

Ferdig når: to spillere kan spille en time én mot én på hver sin maskin uten at
sjekksummene skiller seg, og en spiller kan koble fra og komme inn igjen.
```

## Beslutninger, åpne spørsmål og risiko

Disse valgene er tatt og skal ikke diskuteres på nytt under kodingen. De åpne spørsmålene stopper ikke fase 1.

### Bestemt

| Beslutning | Valg | Hvorfor |
| --- | --- | --- |
| Plattform | Nettleser først, Tauri for Steam senere | Raskt å bygge og teste |
| Stack | TypeScript, Vite, Three.js, React, Vitest | Claude Code kan det godt, god ytelse |
| Kartnivå | Hromadaer, rundt 1 470 provinser | Fronten flytter seg i realistiske steg |
| Tid | 1 tick = 1 time, sanntid med pause | Som HoI4 |
| Enhetsnivå | Bataljoner som bygger formasjoner | Detaljert nok uten mikrostyring av kompanier |
| Utstyr | Ekte systemer med egne stats | Kjernen i dybden |
| Språk | Norsk og engelsk via oversettelsesnøkler fra start | Det meste av Steam-publikummet leser engelsk |
| Simulering | Kjører i en Web Worker, deterministisk | Jevnt UI, og flerspiller blir mulig senere |
| Flerspiller | Ikke i første versjon | Holder omfanget nede |
| Grafikk på nivå 5 | Three.js med WebGPU, Godot som gratis reserve. Avgjøres etter fase 3d | WebGPU er raskest å bygge videre på, Godot hvis målet ikke nås |
| Ressurser | Claude Code skriver all kode og lager det som mangler. Modeller, teksturer, animasjoner og lyd kan hentes ferdige med CC0, CC-BY (med kreditering) eller kjøpt lisens for spill (kapittel 72 i Spilldesign del 2). Kjøp er valgfritt. Menymusikken Tactical Pause er fra Suno (Pro) | Bare kode ga en død slagmark i referansescenen. Ferdige ressurser gir et mye mer levende bilde ovenfra, til prisen av kreditering og eventuelle kjøp |
| Aldersgrense | 18, etter seksjon 28 i fanen Kampsystem og animasjon. Barn vises aldri | Innlevelse som i andre realistiske krigsspill |
| Grafisk stil | Stabens saksmappe i menyene (docs/ui.md), stabskart på nivå 1 til 3, fotorealisme på nivå 4 og 5 | Oversikt når du zoomer ut, realisme når du zoomer inn |

### Åpne spørsmål

- [ ] Endelig navn på spillet
- [ ] Grafisk stil: bestemt, se tabellen over
- [ ] Pris og forretningsmodell på Steam
- [ ] Om flere land skal bli spillbare senere, for eksempel Belarus

### Risiko

| Risiko | Konsekvens | Tiltak |
| --- | --- | --- |
| Omfanget blir for stort | Spillet blir aldri ferdig | MVP-porten etter fase 6. Kutt innhold heller enn å utsette |
| AI-en sliter med 1 470 provinser | Kjedelig motstander | Strategisk lag på frontavsnitt og oblaster, operativt lag på provinser |
| Ytelse | Tregt kart eller simulering | Profiler fra fase 1, simulering i Web Worker |
| Balanse | Én strategi dominerer | AI mot AI i hurtigmodus, mange runder |
| Datakvalitet | Feil lagre eller fronter | Merk estimater, juster mot åpne kilder |
| Nivå 5 når ikke målet | Mye tid på grafikk som ikke holder AAA | Utsnittet ved Robotyne først. Milepæl 1 er et ferdig spill uten nivå 5 |
| Bruksgrenser i Claude | Tregere fremdrift i de tunge grafikkøktene | Små økter med én prompt hver, docs/status.md mellom øktene |

### Gjenstående arbeid i dokumentet

Dette mangler før dokumentet er komplett. Ingenting her stopper fase 1, men alt bør være på plass før fasen det hører til.

- [x] Eget kapittel om sjøkrig: sjøsoner, skip, maritime droner, miner, blokade og landgang (før fase 5)
- [x] Eget kapittel om luftkrig: luftområder, oppdrag, flybaser, tap av fly og luftbåren radar (før fase 5)
- [x] Styrkeoppstilling for 2023, 2024 og 2026, og for Belarus, Transnistria, NATO-styrker i nabolandene og nordkoreanske enheter (før fase 9)
- [ ] Fulle lister: rundt 300 utstyrssystemer, over 200 hendelser, 120–150 fokus per side og alle provinser (løpende)
- [x] Generaler og rådgivere: navn og egenskaper for rundt 100 per side (før fase 6)
- [x] Én profil per aktør med interesser, startholdning og valgsyklus (før fase 8)
- [x] Skisser av alle skjermer (før fase 2)
- [x] Telegramtekster og epiloger for alle sluttilstander (før fase 9)
- [x] Startverdier i balance.json for de nye systemene: krigstretthet, kald fred, spenningsnivå og høydefordel (før fase 7)
- [x] Regler for flerspiller (senere)
- [x] Dype kapitler for økonomi, forskning, logistikk, befolkning, energi, diplomati og AI (kapittel 40–46)
- [x] Egenskapen Diplomat i rådgiverlisten i kapittel 34 (før fase 8)
- [x] Data for kraftregioner, kraftverk og hovedlinjer i Ukraina (før fase 5)
- [x] Holdning per oblast i population.json fra meningsmålinger fra 2021 (før fase 7)
- [x] history-weights.json med de historiske valgene for AI-en (før fase 6)
- [ ] Skisser i stabsstil av F9 Forskning, F10 Statskassen, Kraftsentralen og kartrommet i F6 (før fase 7)

## Ordliste

Disse begrepene brukes likt i dokumentet, koden og spillet. Kolonnen I koden er navnet Claude Code skal bruke i TypeScript og JSON. Et ord som ikke står her, brukes slik kapitlet som definerer det bruker det, og legges til her.

| Begrep | Betydning | Verdi | I koden |
| --- | --- | --- | --- |
| Tick | Minste tidssteg i simuleringen | 1 time spilltid | tick |
| Side | Ukraina eller Russland. Andre land er aktører, ikke sider | "UA" og "RU" som verdi, ua\_ og ru\_ som prefiks i ID-er | side |
| Provins | Minste kartenhet: en hromada i Ukraina, en raion eller oblast utenfor | Rundt 1 470 | province |
| Frontavsnitt | En del av fronten som en korpsstab eller gruppering har ansvar for | – | frontSector |
| Frontlinje | Grensen mellom provinser som eies av hver side | – | frontLine |
| Kontrollprosent | Hvor stor del av en omstridt provins angriperen har tatt. Lik andelen støttepunkter angriperen holder | 0–100 | controlPct |
| Forsvarslinje | Ett av opptil tre lag med forsvar inne i en provins. Antallet følger skyttergravsnivået (se Ord med flere betydninger) | 0–3 | defenseLines, linesTaken |
| Skyttergravsnivå | Hvor godt provinsen er gravd ned. Tilhører provinsen, ikke enheten | 0–5 | trenchLevel |
| Festningsverk | Skyttergraver, minefelt og panserhindringer samlet | 0–5 hver | fortifications |
| Gravepoeng | Poeng enhetene samler per dag mot neste skyttergravsnivå | Terskler 20–600 | digPoints |
| Bataljon | Minste enhet simuleringen regner med | – | battalion |
| Formasjon | Brigade, regiment eller divisjon bygget av bataljoner | – | formation |
| Enhetsmal | Oppskriften på en bataljon eller formasjon, for eksempel MEK22 | 32 ved start | template |
| Frontbredde | Hvor mange bataljonsplasser en provins har mot en nabo | Etter terreng | frontWidth |
| Organisasjon | Hvor godt en formasjon holder sammen i kamp. Går den tom, trekker formasjonen seg | 0–100 | organization |
| Utmattelse | Slitasje på en formasjon ved fronten, faller ved rotasjon | 0–100 | fatigue |
| Offensiv kraft | Hvor lenge et angrep kan holde på før det kulminerer | – | offensivePower |
| Forsyning | Hvor stor del av behovet som blir levert | 0–1 | supply |
| Dronesone | Beltet ved fronten der bevegelse oppdages og angripes | Startverdi 15 km | droneZone |
| Slag | Kampen om én provins, med egen tilstand | – | Battle |
| Slagfase | Fasen et slag er i: 0 Oppmarsj, 1 Forberedende ild, 2 Framrykking, 3 Kamp om stillingene, 4 Avgjørelse | 0–4 | battlePhase |
| Kamphendelse | Noe som skjer i et slag og som visningen spiller av | 24 typer | CombatEvent |
| Ankerpunkt | Fast punkt i en provins der bataljoner, artilleri og forsyning plasseres | – | ProvinceAnchors |
| Frontplass | En bataljonsplass mot en nabo, ett ankerpunkt per plass | – | BattalionSlot |
| Støttepunkt | En stilling inne i provinsen (skogbelte, grav, landsby) som kan holdes eller tas | – | strongpoint |
| Slagmarksslitasje | Hvor nedslitt en provins er etter kamp: kratre, tynnere skog, ruiner | 0–100 | battlefieldWear |
| Zoomnivå | 1 Oversikt, 2 Operativ, 3 Taktisk, 4 Nært, 5 Slagmark | 1–5 | zoomLevel |
| Plate | Merket for en formasjon på zoomnivå 2 og 3, med kampmåler. «Brikke» i eldre tekst betyr det samme | – | plate |
| Kampmåler | Tallet på platen som viser hvem som vinner, sett fra spilleren | 0–100 | battleMeter |
| Figur | En soldat eller et kjøretøy på zoomnivå 4 og 5 | – | figure |
| Koreografi | Det som styrer figurene på nivå 4 og 5 ut fra kamphendelsene. Endrer aldri simuleringen | – | choreography |
| Må-skje-hendelse | Kamphendelse som skal vises på riktig sted innen ±10 minutter | – | mustEvent |
| Undertrykking | Hvor mye ild en figur er under | 0–100 | suppression |
| Etterretningsnivå | Hva motstanderen vet om en enhet | Ukjent, oppdaget, identifisert | intelLevel |
| Produksjonslinje | Fabrikker som lager ett system | Effektivitet 10–100 % | productionLine |
| Overhaling | Å gjøre lagret utstyr klart til bruk | 30–90 dager | overhaul |
| Krigsstøtte | Befolkningens vilje til å fortsette krigen | 0–100 % | warSupport |
| Krigstretthet | Hvor lei befolkningen er av krigen. Setter tak på krigsstøtten | 0–100 | warWeariness |
| Stabilitet | Hvor stabilt styret og samfunnet er | 0–100 % | stability |
| Politisk kapital | Ressurs som brukes på fokus og diplomati | Tall | politicalCapital |
| Vestlig vilje | Hvor villige vestlige land er til å støtte Ukraina | 0–100 | westernWill |
| Holdning | En aktørs syn på hver side | −100 til +100 | attitude |
| Eskalering | Trinn på eskaleringsstigen | 0–7 | escalation |
| Telegram | Melding til spilleren med prioritet LYN, HASTER eller RUTINE | – | telegram |
| Hendelse | Noe som skjer i kampanjen og kan gi valg, med kode som H20 eller F01 | – | event |
| Fokus | Et valg i fokustreet | 120–150 per side | focus |
| Utstyrssett | Hvordan en soldat ser ut for side, periode og type, for eksempel ua\_mech\_2023 | – | soldierKit |
| Slitasjetrinn | Hvor skitten og slitt en soldat ser ut | 0–3 | kitWear |
| Lydmerke | Peker fra en animasjon til en lyd | – | soundTag |
| Kampbrus | Samlet lyd fra slag langt unna | – | battleAmbience |
| Utsnittet | Det vertikale utsnittet ved Robotyne i juni 2023 (seksjon 24 i docs/kamp.md) | 10 x 10 km | slice |
| Prioritet A, B, C | A trengs i utsnittet, B for hele fronten, C senere | – | priority |

Flere begreper, som frontbredde, offensiv kraft, gravepoeng og telegramprioriteter (LYN, HASTER, RUTINE), er definert i fanen Spilldesign i detalj. Det samme gjelder begrepene fra kapittel 40–46, som sektor, kraftregion, utkobling, integrering, motstand, støttevilje, trosbilde og prognosemotor.

### Ord med flere betydninger

Disse ordene brukes om flere ting i dokumentet. Skriv alltid hvilken betydning som menes.

| Ord | Betydninger | Regel |
| --- | --- | --- |
| Nivå | Zoomnivå 1–5, grafikknivå (Lav, Middels, Høy), skyttergravsnivå 0–5, etterretningsnivå, slitasjetrinn 0–3, vanskelighetsgrad (Rekrutt, Offiser, General, Feltmarskalk) | Skriv alltid hvilket nivå. «Nivå 5» alene i docs/kamp.md betyr zoomnivå 5 |
| Fase | Utviklingsfase (1–11 og 3b, 3c, 3d) og slagfase (0–4) | «Fase 3b» betyr utviklingsfase. Slagfaser skrives som slagfase 2 eller med navnet, Framrykking |
| Økt | En Claude Code-økt, og de nummererte øktene 1–11 i øktplanen i seksjon 24 i docs/kamp.md | Skriv «Claude Code-økt» eller «økt 8 i seksjon 24» |
| Linje | Forsvarslinje inne i en provins, frontlinje mellom sidene, produksjonslinje | Bruk alltid det sammensatte ordet |
| Slitasje | Slagmarksslitasje (provins), slitasjetrinn (soldatens utstyr), papirslitasje i grensesnittet | Utmattelse er noe annet: slitasje på en formasjon |
| Sektor | Økonomisk sektor (kapittel 40) og frontavsnitt | «Sektor» betyr økonomisk sektor. I kommandørtabellene og ved bytte av tape betyr «sektor» frontavsnitt |
| Kontroll | Kontrollprosent i en omstridt provins, og hvilken side som eier provinsen | Eier skrives owner i koden, kontrollprosent controlPct |
| Tap | Menn: drepte, sårede, savnede eller fanget. Utstyr: ødelagt, skadet, etterlatt | Bruk disse ordene og ingen andre |
| Hendelse | Hendelse i kampanjen (events/) og kamphendelse i et slag (CombatEvent) | Skriv «kamphendelse» om det siste |
| Mal og sett | Enhetsmal (hva en bataljon består av) og utstyrssett (hvordan soldaten ser ut) | Aldri bytt om |

**Forsvarslinjer og skyttergravsnivå.** Antallet forsvarslinjer i en provins følger skyttergravsnivået: nivå 0 gir ingen linjer, nivå 1–2 gir én, nivå 3–4 gir to, og nivå 5 gir tre. Minefelt og panserhindringer ligger foran den første linjen. Kontrollprosenten fordeles på linjene som i seksjon 4 i docs/kamp.md.

### Navneregler

**Prefikser fra kapittel 61–72 i Spilldesign del 2.** lm\_ landemerker, inf\_ infrastruktur, ac\_ fly, hc\_ helikoptre, dr\_ droner, ms\_ missiler, sh\_ skip, sd\_ sjødroner, ILL- tegninger, AIR- og SEA- animasjoner, SND-S lyd fra skip, TM- testmaskiner, PS- referansescener for ytelse. Testtypene har bindestrek og tre bokstaver (T-ENH, T-FAS, T-LIS) og må ikke forveksles med de tilfeldige hendelsene T01–T46.

**Språk**

- Kode, kommentarer, typer, felter og filnavn i src/ er på engelsk.
- All tekst i spillet går via oversettelsesnøkler, med norsk og engelsk fra start.
- Unntak som er bestemt: scenariofilene har norske navn (opptakt-2021.json, invasjonen-2022.json og så videre).

**ID-er i dataene**

- Små bokstaver, engelsk, bare a–z, 0–9 og understrek (snake\_case). Unike innen sin type.
- Sideprefiks der ID-en tilhører en side: ua\_, ru\_. Andre aktører får landkode: by\_ (Belarus), kp\_ (Nord-Korea) og så videre.
- Våpensystemer får modellnavnet uten bindestrek og mellomrom: T-72B3 blir t72b3, Leopard 2A6 blir leopard\_2a6, M777 blir m777.
- Formasjoner: side, nummer og type, for eksempel ua\_92\_mech.
- Frontavsnitt og steder: engelsk translitterasjon, for eksempel kharkiv\_balakliia\_izium og zaporizhzhia\_npp.
- Fokus og hendelser: side og kort beskrivelse, for eksempel ru\_kherson\_withdrawal og ua\_op\_kerch\_bridge.

**Koder i tabellene**

| Kode | Brukes til | I dataene |
| --- | --- | --- |
| MEK22, BTGM | Enhetsmaler, store bokstaver og årstall | Som koden |
| H01–H99 | Historiske hendelser | h01 |
| F01–F99 | Framtidige hendelser i kapittel 31. Har ingenting med F-tastene å gjøre | f01 |
| K01–K21 | Regler i scripts/validate-data.ts | k01 |
| INF-, CRW-, VEH-, AIR-, AD-, DRN-, MSL-, FX-, ENV-, MAP- | Animasjoner i seksjon 25 i docs/kamp.md | Som koden |
| SND- | Lyder i seksjon 26 | Som koden |
| CAM- | Kamuflasjemønstre i seksjon 27 | Som koden |

**Filer**

- Filnavn i data-raw/ og scenarios/ med bindestrek (kebab-case). Kildekode i camelCase etter vanlig TypeScript-stil.
- JSON-felter i camelCase, likt feltene i TypeScript-typene.
- Ressurser i assets/ ordnet etter type, med ID-en som filnavn: assets/audio/snd\_w01\_near\_1.ogg.

**Stedsnavn og personnavn**

- Norsk tekst bruker norsk translitterasjon fra ukrainsk: Kyiv, Kharkiv, Odesa, Zaporizjzja, Mykolajiv. Russiske stedsnavn i Russland med norsk translitterasjon fra russisk: Belgorod, Kursk.
- Engelsk tekst og ID-er bruker engelsk translitterasjon: Zaporizhzhia, zaporizhzhia.
- Personnavn på norsk: Zelenskyj, Gerasimov, Prigozjin. På engelsk: Zelensky, Gerasimov, Prigozhin.

**Tall, tid og enheter**

- Metriske enheter: m, km, tonn, GW. Penger i USD, som i kapittel 40.
- I spillteksten: desimalkomma, mellomrom som tusenskille og foran prosent (1 470, 45 %). I kode og JSON: desimalpunktum og ingen tusenskille.
- Datoer i spillet som 14.06.2023 og klokkeslett som 05:40. I dataene som 2023-06-14 og 2023-06-14T05:40.
- Prosentverdier lagres som tall fra 0 til 100 der tabellen sier 0–100 %, og som 0 til 1 der den sier 0–1.

## Neste steg

- [ ] Lag prosjektmappa og lagre CLAUDE.md i roten
- [ ] Eksporter hovedfanen til docs/design.md, fanen Spilldesign i detalj til docs/spilldesign.md, fanen Spilldesign del 2 til docs/spilldesign2.md og fanen Data og lister til docs/data.md og fanen Kampsystem og animasjon til docs/kamp.md og fanen Grensesnitt og menyer til docs/ui.md
- [ ] Last ned OCHA COD-AB for Ukraina (nivå 1–3), geoBoundaries for Russland og Belarus, og Natural Earth elver og kystlinje til data-raw/
- [ ] Kjør Fase 1-prompten i Claude Code
- [ ] Svar på de åpne spørsmålene underveis, de stopper ikke fase 1
