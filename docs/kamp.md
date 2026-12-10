# Kampsystem og animasjon

Denne fanen beskriver hvordan et slag faktisk foregår i spillet: hvordan troppene står og beveger seg inne i en provins, hvordan simuleringen regner kampen time for time, og hvordan hver eneste ting som skjer i kampen blir til en animasjon på kartet. Reglene for kamp står i kapittel 8, utseendet i kapittel 27 og tallene i Formler og startverdier i hovedfanen. Denne fanen binder dem sammen og går dypere. Den eksporteres til docs/kamp.md.

Spillet lages for aldersgrense 18 (seksjon 28): kampene skal se intense og ekte ut, med blod, sårede og falne på nivå 4 og 5, som i andre realistiske krigsspill. Barn vises aldri. På nivå 1 til 3 vises tap som tall, figurer som blir færre og kjøretøy som blir til vrak.

## 1. Grunntanken: tre lag som aldri blandes

| Lag | Hva det gjør | Hva det aldri gjør |
| --- | --- | --- |
| Simuleringen (src/sim) | Regner kampen hvert tick (1 time spilltid) med seedet tilfeldighet. Skriver ned alt som skjer som kamphendelser | Vet ingenting om grafikk, kamera eller animasjoner |
| Hendelsesstrømmen | En liste med kamphendelser per tick: hvem skjøt på hvem, nedslag, droneangrep, tap, stillinger tatt, gjennombrudd | Påvirker ikke utfallet. Den er en logg, ikke en regel |
| Visningen (src/render) | Spiller av hendelsene fra forrige tick jevnt fordelt over neste tick, med figurer, effekter og lyd | Endrer aldri GameState. En animasjon kan ikke gi bedre eller dårligere resultat |

Det betyr at spillet alltid gir samme resultat med samme frø, uansett om grafikken står på Full, Lav eller Av, og uansett om spilleren ser på slaget eller er et annet sted på kartet. Det er også det som gjør flerspiller mulig senere (kapittel 39).

Visningen ligger alltid ett tick bak simuleringen. Mens simuleringen regner time 14, viser kartet det som skjedde i time 13. Spilleren merker ikke forsinkelsen, men alle animasjoner får en hel time spilltid å fordele hendelsene på.

## 2. Troppene: fra formasjon til figur

### Hierarkiet

| Nivå | Eksempel | Finnes i simuleringen | Vises som |
| --- | --- | --- | --- |
| Operativ gruppe | Gruppering Jug, OSG Khortytsia | Ja, som kommando | Ett merke på strategisk zoom |
| Korps eller armé | 8. gardearmé, 9. armékorps | Ja, som kommando | Merke på operativ zoom |
| Formasjon | Brigade, regiment, divisjon, bataljonsstridsgruppe | Ja, med mal, utstyr og kommandør | Én figur på operativ zoom |
| Bataljon | 1. mekaniserte bataljon i 47. brigade | Ja. Den minste enheten som kjemper | Én figur på taktisk zoom |
| Kompani og tropp | 2. kompani | Nei, bare i grafikken | 2 til 4 figurer per bataljon på nær zoom |

Bataljonen er den minste enheten simuleringen regner med. Frontbredden i kapittel 8 teller bataljonsplasser, og tap, forsyning, moral og utmattelse ligger på bataljonen. Kompaniene finnes bare for at slaget skal se riktig ut på nær zoom: en mekanisert bataljon vises som tre kompanifigurer med kjøretøy og ett lite stabsmerke.

### Hvor mange figurer som vises

| Zoom | En figur er | Typisk antall figurer på skjermen |
| --- | --- | --- |
| 1 Strategisk | En operativ gruppe | 5 til 10 per side |
| 2 Operativ | En formasjon (brigade eller tilsvarende) | 40 til 120 |
| 3 Taktisk | En bataljon | 50 til 200 |
| 4 Nært | Et kompani, eller et enkelt kjøretøy for stridsvogner | 50 til 300 |

Tabellen over viser de fire nivåene fra kapittel 27. Den endelige inndelingen har fem nivåer, med et eget nivå der hver soldat og hvert kjøretøy vises. Den står i seksjon 14 og gjelder foran denne tabellen og kapittel 27.

Overgangene mellom nivåene skjer med en kort animasjon: når spilleren zoomer inn, deler formasjonsfiguren seg opp i bataljonsfigurer som glir ut til plassene sine. Når spilleren zoomer ut, glir de sammen igjen.

### Hvor troppene står inne i en provins

Provinsene er hromadaer, ofte 10 til 40 km på tvers. Det er for grovt til å vise et slag hvis alle figurene står midt i provinsen. Derfor får hver provins ankerpunkter, laget av scripts/build-map.ts:

| Ankerpunkt | Hvor | Brukes til |
| --- | --- | --- |
| Frontplasser | En rekke punkter langs grensen mot hver nabo, med jevn avstand. Antallet er frontbredden for terrenget | Bataljoner som forsvarer eller angriper mot den naboen |
| Bakre plasser | 3 til 6 punkter i den bakre halvdelen av provinsen, gjerne i skog eller landsbyer | Reserver, artilleri, hvile |
| Artilleriplasser | Punkter 5 til 15 km bak frontplassene, ved veier | Rør- og rakettartilleri |
| Byer og landsbyer | Midtpunktet i hvert tettsted | Infanteri i by, kommandoplasser, depoter |
| Veikryss og broer | Fra veinettet i OpenStreetMap | Marsjruter, flaskehalser, mål for droner |
| Høyder og skogkanter | Fra høydedata og arealdekke | Gode forsvarsplasser. AI og automatisk plassering foretrekker dem |

Når en formasjon får en ordre, fordeler spillet bataljonene på ankerpunktene etter oppstillingen:

| Oppstilling | Slik står bataljonene | Når |
| --- | --- | --- |
| Forsvar i linje | Spredt på frontplassene mot trusselen, én bataljon per plass, resten på bakre plasser | Standard i forsvar |
| Dybdeforsvar | Halvparten på frontplassene, halvparten i en andre linje 3 til 5 km bak | Ordren Forsvar i dybden. Tregere gjennombrudd for fienden, men tynnere første linje |
| Angrep | Samlet på frontplassene mot målprovinsen, med reserve rett bak | Når en angrepsordre er gitt |
| Reserve | Samlet på bakre plasser | Reserve og Motangrep |
| Marsj | I kolonne langs veien | Under flytting |
| Hvile | I landsbyer og skog bak fronten | Rotasjon og påfyll |

Spilleren kan dra en enkelt bataljon til et annet ankerpunkt i samme provins på taktisk zoom. Det har en liten virkning i simuleringen: en bataljon på en høyde eller i en skogkant får terrengbonusen for det punktet i stedet for snittet for provinsen. Det gir den som vil detaljstyre noe å gjøre, uten at spillet krever det.

## 3. Bevegelse

### Hva simuleringen regner

Simuleringen flytter formasjoner fra provins til provins med en fremdrift fra 0 til 100 %, som i fase 2. Farten følger utstyret, terrenget, veien, årstiden og om enheten er i dronesonen.

Hvordan farten regnes ut fra veier, jord, vegetasjon, årstid og type kjøretøy, står i seksjon 21. Den gjelder foran den enkle farten i fase 2.

### Hva kartet viser

- Figurene følger en rute mellom ankerpunktene: langs veien når det finnes en vei, ellers i rett linje gjennom terrenget.
- Hvor langt figuren har kommet, følger fremdriften i simuleringen nøyaktig. Figuren er aldri foran simuleringen, og den hopper aldri.
- På vei vises enheten som en kolonne. Lengden følger antall kjøretøy: en mekanisert brigade på marsj blir en lang rekke som synes godt.
- Inne i dronesonen (15 km fra fronten) sprer kolonnen seg automatisk ut i små grupper med avstand. Det koster fart i simuleringen og vises på kartet.
- Om natten kjører kjøretøyene uten lys. I gjørmesesongen spruter gjørme bak dem, og sporene blir liggende en stund.
- Figurer som går i samme rute, holder litt avstand til hverandre så de ikke ligger oppå hverandre. Det er bare grafikk.

### Elver og broer

| Situasjon | Animasjon |
| --- | --- |
| Kryssing på bro | Kolonnen går over broen i rekke |
| Ingeniører legger pongtongbro | Pongtongseksjoner legges ut én etter én over elven, med fremdriftsring |
| Kryssing på pongtong under ild | Nedslag i vannet rundt broen, røyk legges ut som skjul |
| Bro ødelegges | Ett spenn faller ned med en røyksky. Broen vises som brutt til den er reparert |
| Båter (infiltrasjon over Dnipro) | Små båter krysser i mørket i grupper |

## 4. Et slag steg for steg

Et slag starter når en angrepsordre treffer en provins med fiender. Simuleringen gir slaget en egen tilstand med fem faser. Fasen styrer hva som regnes og hva som vises.

| Fase | Typisk varighet | Hva simuleringen regner | Hva spilleren ser |
| --- | --- | --- | --- |
| 0 Oppmarsj | 6 til 48 timer | Angriperen samles på frontplassene. Fienden kan oppdage oppmarsjen med droner og etterretning, og da får forsvareren +10 % forsvar i slaget (de visste det kom) | Kolonner som kjører fram, figurer som samles. Hos forsvareren dukker et varsel opp hvis oppmarsjen er oppdaget |
| 1 Forberedende ild | 0 til 24 timer | Artilleri, rakettartilleri, droner og glidebomber skyter mot forsvarernes stillinger. Forsvarerne taper organisasjon, og skyttergraver og minefelt kan bli svekket | Nedslag langs forsvarslinjen, røyk som driver med vinden, rakettspor. Ved forberedt gjennombrudd er denne fasen lang og tung |
| 2 Framrykking | 2 til 24 timer | Angriperne må gjennom dronesonen og minefeltene før de når første linje. Her tapes mest utstyr i mekaniserte angrep | Kjøretøy som rykker fram i spredte grupper, ingeniørkjøretøy som rydder spor gjennom minefeltene, droner som stuper, røykteppe |
| 3 Kamp om stillingene | Timer til uker | Kampformelen regnes hvert tick. Kontrollprosenten styrer hvilke linjer som er tatt (se under) | Skyting mellom figurene, lysspor, stillinger som skifter farge når de tas |
| 4 Avgjørelse | Ett tick | Forsvareren trekker seg eller flykter, angriperen stopper fordi offensiv kraft er brukt opp, eller angriperen tar provinsen | Tilbaketrekning, flukt, hvitt flagg, eller angriperens farge som fyller provinsen |

Etter slaget kommer konsolidering: angriperen graver seg inn, roterer ut slitne bataljoner og venter på forsyning. Telegrammet med kamprapporten kommer da.

Fasene kan hoppes over. Et infiltrasjonsangrep har nesten ingen forberedende ild og en kort framrykking, mens et mekanisert angrep mot en fiende på flukt går rett til fase 3. Et angrep som feiler i fase 2, når aldri fase 3: kjøretøyene stopper i minefeltet, og angrepet avblåses.

### Kontrollprosenten og de tre linjene

Forsvaret i en provins har opptil tre lag med skyttergraver, minefelt og panserhindringer (kapittel 4). Antallet linjer følger skyttergravsnivået: nivå 0 gir ingen, nivå 1–2 gir én, nivå 3–4 gir to og nivå 5 gir tre (Ordliste i docs/design.md). Kontrollprosenten viser hvor langt angriperen har kommet gjennom dem:

| Kontroll | Hva det betyr | Hva som vises |
| --- | --- | --- |
| 0 til 33 % | Kamp om første linje | Angriperens farge glir inn langs grensen. Første linje med skyttergraver skifter farge del for del når den tas |
| 33 til 66 % | Første linje er tatt, kamp om andre linje | Forsvarerne trekker seg til andre linje. Fargen dekker en tredjedel av provinsen |
| 66 til 100 % | Kamp om tredje linje og tettstedene | Kampen flytter inn i landsbyene og byen. Ved 100 % bytter provinsen eier |

Hvis provinsen har færre enn tre linjer, går angriperen raskere gjennom de tomme lagene (dobbel kontroll per tick der det ikke finnes noen linje). Det er derfor en provins uten forsvarsverk faller raskt, mens en provins med tre fulle lag kan holde i uker.

## 5. Kampen time for time

Selve tallene står i Formler og startverdier i hovedfanen. Her er rekkefølgen simuleringen følger hvert tick for hvert slag:

1. **Velg hvem som kjemper.** Bataljoner på frontplassene kjemper, opptil frontbredden. Bataljoner med lav organisasjon roteres ut automatisk hvis det finnes en reserve.
2. **Regn ilden fra hver bataljon.** Myk og hard angrep fra utstyret bataljonen faktisk har, ganget med ildnivået (Full, Begrenset eller Rasjonert), samvirke, terreng, vær, natt, kommandør og offensiv kraft.
3. **Legg til støtte fra utsiden.** Artilleri innen rekkevidde, droner fra dronebataljoner innen 20 km og fly kan skyte inn i slaget fra andre provinser (se under).
4. **Fordel treffene.** Treffene fordeles på fiendens bataljoner på frontplassene. Myk ild går mest mot infanteri, hard ild mest mot pansrede bataljoner, etter hvor stor andel av fienden som er pansret.
5. **Trekk fra forsvaret.** Skyttergraver, terreng og forsvarsverdi fra utstyret tar bort en del av treffene.
6. **Gjør treff om til tap.** Hvert treff tar organisasjon og styrke. Tapt styrke blir til tap av menn (drepte, sårede og savnede) og utstyr (ødelagt, skadet eller etterlatt).
7. **Flytt kontrollen.** Angriperen vinner kontrollprosent etter styrkeforholdet og angrepstypen.
8. **Oppdater moral og utmattelse.** Store tap, en tapt linje og omringning senker moralen. Seier hever den.
9. **Skriv kamphendelsene.** Alt som skjedde i punkt 2 til 8, skrives til hendelsesstrømmen.

### Hvem som kan skyte inn i et slag

| Våpen | Rekkevidde | Kan skyte fra | Merknad |
| --- | --- | --- | --- |
| Infanteri, stridsvogner, infanteristridsvogner | Direkte ild | Bare fra frontplassene i slaget | Kjemper bare i fase 3, og i fase 2 mot fiender som rykker fram |
| Morter | 5 til 7 km | Provinsen selv | Del av bataljonene. Bruker egen ammunisjon |
| Rørartilleri | 20 til 40 km | Egen provins og naboprovinser innen rekkevidde | Kan velge Støtte, Motbatteri eller Interdiksjon (se under) |
| Rakettartilleri | 20 til 80 km | Innen rekkevidde | Stor ild på kort tid. Avslører seg, og får motild |
| FPV-droner | 10 til 20 km | Dronebataljoner innen rekkevidde | Best mot kjøretøy i bevegelse og artilleri. Svekkes av EK |
| Slipp- og bomberdroner | 5 til 15 km | Innen rekkevidde | Mest mot infanteri i stillinger, særlig om natten |
| Glidebomber | 40 til 70 km fra flyet | Fly bak fronten | Bare når fiendens luftvern er presset tilbake (kapittel 33). Svært sterke mot bygninger og skyttergraver |
| Kampfly og helikoptre | Varierer | Flybaser | Bare med luftkontroll. Høy risiko for tap |

Artilleriet har tre oppdrag som spilleren velger for hver artilleribataljon:

| Oppdrag | Virkning |
| --- | --- |
| Støtte | Skyter inn i slagene innen rekkevidde. Standard |
| Motbatteri | Jakter fiendtlig artilleri som har skutt i løpet av de siste timene. Vinner hvis det har bedre rekkevidde, droner til å finne målet og nok ammunisjon |
| Interdiksjon | Skyter mot veier, broer og depoter bak fronten. Senker fiendens forsyning og fart |

### Dronesonen i detalj

Dronesonen er det som gjør at krigen etter 2023 ser annerledes ut enn i 2022, og den må merkes i hvert slag.

- Hver dronebataljon har et antall tokter per døgn, begrenset av droner på lager, operatører og batterier.
- Toktene går mot mål innen rekkevidde etter prioritet: kjøretøy i bevegelse, artilleri som nettopp har skutt, kjøretøy som står stille, infanteri i det åpne, infanteri i stillinger.
- Sjansen for treff faller med EK hos målet, med skog om sommeren, med regn og sterk vind, og med røykteppe.
- Om natten flyr bare droner med nattkamera, og det gir et eget mønster: infanteri rykker fram i mørket, droner jakter med varmekamera.
- Simuleringen teller tokter, treff og bom. Kartet viser dem.

### Tap: hvordan de fordeles

- **Menn:** rundt en firedel drepte, rundt to tredeler sårede og resten savnede (anslag, justeres i fase 10). Sårede går til sanitetskjeden i kapittel 8.
- **Utstyr:** treff på kjøretøy gir ødelagt, skadet eller etterlatt. Skadede kjøretøy kan repareres av verksteder (kapittel 42). Etterlatte kjøretøy blir liggende i provinsen og kan tas av den som kontrollerer den etterpå.
- **Hvem som taper hva:** i mekaniserte angrep taper angriperen mest kjøretøy. I infiltrasjon taper angriperen mest menn. Under forberedende ild taper forsvareren mest organisasjon. Det følger tabellen over angrepstyper i kapittel 8.

## 6. Fra kamphendelse til animasjon

Hver kamphendelse har en type, et tidspunkt innen tick-et, hvem som gjorde det, hvem det traff, hvor (ankerpunkt eller koordinat) og en styrke. Visningen slår opp typen i tabellen under og spiller av animasjonen.

| Hendelse | Animasjon | Lyd (på nær zoom) |
| --- | --- | --- |
| Artilleri skyter | Munningsflamme og røykdott ved artilleriplassen, skyts med rekyl | Dumpe smell i det fjerne |
| Artillerinedslag | Små nedslag med jordsprut og røyk ved målet. Flere nedslag ved stor ild | Nedslag |
| Rakettsalve | Rakettspor i en bue fra utskyteren, nedslag spredt over et område | Brølende salve |
| Klaseammunisjon | Mange små gnister over et område | Knitring |
| Direkte ild | Munningsflammer og lysspor mellom figurene. Stridsvogner med rekyl og tårn som dreier | Skudd og maskingevær |
| FPV-drone treffer | Liten drone stuper mot målet, et glimt og litt røyk | Summing som stiger, kort smell |
| Drone skutt ned eller forstyrret | Dronen vingler og faller, eller snur og flyr ut av kurs ved EK | Summing som stopper |
| Kjøretøy ødelagt | Figuren stopper, blir mørk og ryker. Den blir liggende som et vrak | Smell |
| Kjøretøy skadet | Figuren stopper, røyker svakt og trekkes bakover | Metallisk smell |
| Mine utløst | Jordsprut under kjøretøyet, figuren stopper | Dump smell |
| Infanteri får tap | Antallet på figuren synker, figuren blir litt blekere | Ingen |
| Stilling tatt | Et stykke av skyttergraven skifter farge, figuren flytter inn | Kort signal |
| Linje tapt | Forsvarerne trekker seg til neste linje, fargen glir fram | Kort signal |
| Glidebombe | Lang, svak skygge av en bombe, stort nedslag og støvsky | Kraftig smell |
| Røykteppe | Grå sky som driver med vinden og skjuler figurene bak | Ingen |
| EK slått på | Pulserende bølger fra antennene. Droner i området blir ustødige | Radiostøy |
| Gjennombrudd | En pil glimter i angrepsretningen, og angriperens figurer setter fart | Signal |
| Tilbaketrekning | Figurene går bakover i ordnet rekke | Ingen |
| Flukt | Figurene løper bakover og blinker. Noen kjøretøy blir stående igjen | Ingen |
| Overgivelse | Hvitt flagg over figuren, som går mot angriperens linjer | Ingen |
| Omringning | Rød pulserende ring rundt figurene, og en rød linje rundt lommen | Varsel |
| Forsyning kommer fram | Lastebilkolonne kjører fram til figurene | Ingen |
| Sanitetsevakuering | En ambulanse kjører fra fronten bakover | Ingen |
| Rotasjon | Nye figurer kjører inn, slitne figurer kjører ut | Ingen |

### Regler for avspillingen

- Hendelsene fra ett tick spres utover den tiden et tick tar å spille av, med litt tilfeldig tidsforskyvning så det ikke ser ut som et taktfast trommeslag. Tilfeldigheten i grafikken bruker et eget frø fra hendelsens nummer, så den aldri rører simuleringens frø.
- Hvor mange effekter som vises, følger kampens styrke og effektnivået. Et lite slag gir noen nedslag i minuttet. Et stort slag gir et kontinuerlig lysspill.
- På hastighet 1 og 2 vises hver hendelse. På hastighet 3 slås like hendelser sammen. På hastighet 4 og 5 vises bare pulsen i fronten, ikoner for viktige hendelser og fargen som flytter seg.
- Effekter tegnes alltid bak enhetsmerkene, og tall og ikoner kan alltid leses (kapittel 27).
- Slag utenfor skjermen spilles ikke av. Simuleringen regner dem likevel. En liten markør i kanten av skjermen viser at det kjempes der.

## 7. Slagmarkens hukommelse

Kartet husker hvor det har vært kamp. Simuleringen har en verdi per provins for **slitasje** fra 0 til 100, som stiger med artilleri, kamp og tid. Verdien har virkning i spillet og synes på kartet:

| Slitasje | Hva som vises | Virkning i spillet |
| --- | --- | --- |
| 0 til 20 | Noen kratre og spor | Ingen |
| 20 til 50 | Kraterfelt langs fronten, skogbeltene tynnes ut, landsbyene får skader | Skogbeltene gir halv forsvarsbonus |
| 50 til 80 | Store kraterfelt, skogen blir til stubber, landsbyene er ruiner | Ingen skjul mot droner fra skog. Tettsteder gir fortsatt forsvar som ruiner |
| 80 til 100 | Landskapet er pløyd opp, alt er grått og brunt | Fart −20 % for alle, gjørme varer lenger, gjenoppbygging tar lengre tid (kapittel 43) |

I tillegg blir vrak stående som små mørke markører i seks spilltimer, og minefelt som er kjent, vises som prikkete områder. Når krigen har vart et år, skal man kunne se på kartet hvor de harde slagene har vært.

## 8. Spillerens kontroll under et slag

### Ordre

| Ordre | Hva den gjør |
| --- | --- |
| Angrep (velg type) | Mekanisert, infiltrasjon eller forberedt gjennombrudd (kapittel 8) |
| Hold | Kjemp om hver linje og trekk deg ikke uten ordre. Høyere tap, men provinsen holder lenger |
| Elastisk forsvar | Gi fra deg første linje og slå tilbake fra andre. Færre tap under forberedende ild |
| Trekk tilbake (R) | Planlagt tilbaketrekning til en valgt provins |
| Sett inn reserve | En bataljon fra reserven tar en frontplass med en gang |
| Artilleri: oppdrag og prioritet | Støtte, Motbatteri eller Interdiksjon, og hvilket slag som får ilden først |
| Droner: prioritet | Kjøretøy, artilleri eller infanteri |
| Røyk | Legger røykteppe i 2 timer. Koster ammunisjon |
| Ildnivå | Full, Begrenset eller Rasjonert (Ammunisjon og droner ved start i Data og lister) |
| Bryt ut | Samler omringede enheter mot det svakeste punktet (kapittel 8) |

### Kampplaner

Kampplanene fra fase 3 fungerer som i HoI4: spilleren tegner en frontlinje, gir den formasjoner og tegner en offensivpil. Når spilleren trykker Utfør, kjører planen selv gjennom fasene i hvert slag langs pilen. Spilleren kan pause når som helst og endre ordre i ett enkelt slag uten at resten av planen stopper.

### Følg slaget

En knapp i kamppanelet zoomer inn til nær zoom over slaget og holder kameraet der mens det pågår. I enspiller kan spilleren slå på langsom visning ved viktige hendelser (gjennombrudd, omringning, overgivelse). Det endrer ingenting i simuleringen, bare hvor raskt avspillingen går.

### Kamppanelet, utvidet

Kamppanelet i kapittel 8 får fire nye deler:

- **Tidslinje** med fasene og hvor lenge hver har vart.
- **Graf** over styrkeforhold og organisasjon for begge sider time for time.
- **De tre linjene** med hvor mye av hver som er tatt.
- **Hendelseslogg** med de viktigste hendelsene, for eksempel «03:40 Stridsvogn T-72B3 ødelagt av FPV-drone» eller «05:10 Første linje tatt ved Robotyne».

## 9. Hva du ser av fienden

Fienden vises etter etterretningsnivået i provinsen (kapittel 10):

| Nivå | Hva som vises |
| --- | --- |
| Ukjent | Ingen figurer. Bare nedslag og munningsflammer der fienden skyter, så spilleren ser at noen er der |
| Oppdaget | En generisk figur med et anslag, for eksempel «2 til 4 bataljoner» |
| Identifisert | Riktig figur, navn på formasjonen, utstyr og omtrentlig styrke |

Villedning (kapittel 10) kan legge ut falske figurer og skjule ekte. Fiendens tap i kamprapporten vises som et spenn med usikkerhet, aldri som et nøyaktig tall, med mindre provinsen er identifisert og slaget er over.

## 10. Fire eksempler

Eksemplene viser hvordan systemene virker sammen. De er ikke manus: i spillet kan alle fire gå helt annerledes.

### Hostomel, 24. februar 2022 (luftlandsetting)

- **Simuleringen:** luftlandsetting krever helikoptre innen rekkevidde og 50 % luftkontroll (kapittel 8). Russisk luftkontroll er under kravet de første timene, så helikoptrene får tap på veien inn. Landingsstyrken starter slaget med −60 % angrep og uten tunge våpen.
- **Kartet:** helikoptre flyr lavt inn langs Dnipro med luftvern som skyter opp. Figurene lander på flyplassen og spres ut. Ukrainsk artilleri og en hurtig reaksjonsstyrke rykker inn.
- **Utfallet** avhenger av om bakkestyrken fra Belarus når fram før landingsstyrken går tom for organisasjon.

### Kharkiv, september 2022 (gjennombrudd og utnyttelse)

- **Simuleringen:** russisk forsvar er tynt med få linjer og lav moral. Ukraina angriper mekanisert med kort forberedende ild. Første provins faller på under et døgn, og angriperen får +30 % fart og +10 % angrep i 72 timer.
- **Kartet:** lange kolonner kjører gjennom provinsene. Blått fyller provins etter provins. Russiske figurer trekker seg tilbake eller flykter, og vrak og etterlatte kjøretøy blir liggende langs veiene.
- **Utfallet:** et raskt fremstøt helt til forsvareren får tettet hullet med reserver, eller angriperen når kulminasjon.

### Robotyne, juni 2023 (mekanisert angrep mot dypt forsvar)

- **Simuleringen:** tre fulle lag med forsvarsverk, tette minefelt og sterk dronesone. Et mekanisert angrep taper mange kjøretøy i fase 2 og når så vidt fase 3. Bytter Ukraina til infiltrasjon, går tapene av kjøretøy ned, men framgangen blir langsom.
- **Kartet:** ingeniørkjøretøy rydder spor, kjøretøy stopper i minefeltet, droner stuper, røyk dekker framrykkingen. Fronten flytter seg noen få kilometer over uker.
- **Utfallet** avhenger av om angriperen har nok ingeniører, artilleri og tålmodighet til å bryte gjennom før den offensive kraften er brukt opp.

### Avdiivka, høsten 2023 til februar 2024 (by og omringningsforsøk)

- **Simuleringen:** byslag med fem ganger saktere kontroll og +40 % forsvar. Russland angriper fra to sider for å true forsyningsveien, og bruker glidebomber når ukrainsk luftvern er presset tilbake. Forsvaret svekkes når forsyningsveien kommer under ild.
- **Kartet:** bygningene blir gradvis til ruiner, glidebomber slår ned i byen, den røde fargen kryper inn fra to sider og forsyningsveien blir smalere. Omringningsvarselet dukker opp når veien er nesten kuttet.
- **Utfallet:** forsvareren må velge mellom å holde og risikere omringning, eller å trekke seg i tide.

## 11. Teknisk

### Datastrukturer

```ts
// src/sim/battle.ts
export type BattlePhase = 'buildup' | 'preparation' | 'approach' | 'assault' | 'decision';

export interface Battle {
  id: number;
  provinceId: number;
  attackerSide: Side;
  attackType: 'mechanized' | 'infiltration' | 'prepared';
  phase: BattlePhase;
  phaseStartTick: number;
  control: number;          // 0-10000 (fastpunkt, 100 = 1 %)
  linesTaken: 0 | 1 | 2 | 3;
  attackers: BattalionSlot[];
  defenders: BattalionSlot[];
  reserves: { attacker: number[]; defender: number[] }; // bataljon-id-er
  supportFire: SupportAssignment[];                      // artilleri, droner og fly fra andre provinser
  log: CombatEventId[];                                  // de viktigste hendelsene, til kamppanelet
}

export interface BattalionSlot {
  battalionId: number;
  anchorId: number;         // frontplassen bataljonen står på
  rotatingOut: boolean;
}

// src/sim/events/combat.ts
export interface CombatEvent {
  id: number;               // løpenummer, brukes som frø for grafikken
  tick: number;
  subTick: number;          // 0-59, når i timen det skjedde
  battleId: number | null;
  type: CombatEventType;    // 'arty_fire' | 'arty_impact' | 'drone_hit' | 'vehicle_destroyed' | ...
  sourceId: number | null;  // bataljonen som gjorde det
  targetId: number | null;
  pos: { anchorId: number } | { x: number; y: number };
  magnitude: number;        // hvor stort, styrer antall effekter
  equipmentId?: string;     // for eksempel 't72b3', til riktig figur og logg
}

// src/data/map.json, per provins
export interface ProvinceAnchors {
  front: Record<number, { x: number; y: number }[]>; // per nabo
  rear: { x: number; y: number }[];
  artillery: { x: number; y: number }[];
  towns: { x: number; y: number; name: string }[];
  junctions: { x: number; y: number; bridge: boolean }[];
  strongpoints: { x: number; y: number; kind: 'height' | 'forest_edge' }[];
}
```

### Flyten hvert tick

1. Web Workeren kjører tick-et og samler kamphendelsene i en buffer.
2. Etter tick-et sendes en kompakt endring av GameState og hendelsesbufferen til hovedtråden.
3. Visningen legger hendelsene i en kø og spiller dem av over neste tick, sortert etter subTick.
4. Hendelser utenfor kameraets utsnitt kastes, unntatt de som skal i loggen.
5. Lyd spilles bare for hendelser innenfor utsnittet på taktisk og nær zoom, med et tak på samtidige lyder.

### Ytelse

| Budsjett | Grense |
| --- | --- |
| Synlige figurer | 300 på nivå 1 til 4 (kapittel 27). 1 000 soldater og 100 kjøretøy på nivå 5 (seksjon 14 og 23) |
| Partikler samtidig | 2 000 på Full, 500 på Lav |
| Kamphendelser per tick | Ubegrenset i simuleringen. Visningen spiller høyst 400 per tick og slår sammen resten |
| Hendelsesbuffer fra workeren | Overføres som typed array, ikke JSON, når det er over 1 000 hendelser |
| Ankerpunkter | Lages én gang av build-map.ts og ligger i map.json |

### Tester

- Samme frø gir samme kamphendelser og samme resultat med grafikken på Full og Av.
- Visningen kan ikke endre GameState: en test fryser objektet og kjører visningen mot det.
- Hvert slag går gjennom fasene i riktig rekkefølge, og et angrep som stopper i fase 2, når aldri fase 3.
- Kontroll mellom 33 og 66 % gir linesTaken = 1, og så videre.
- Bataljoner står bare på ankerpunkter som finnes i provinsen.
- Slitasje over 50 fjerner skjul mot droner i skog.

## 12. Kalibrering for kamp

Alle tallene er anslag og sjekkes mot åpne kilder før fase 10. De brukes som tester i historisk modus.

| Situasjon | Mål |
| --- | --- |
| Mekanisert angrep mot svakt forsvar uten linjer (Kharkiv 2022) | 30 til 70 km på en uke |
| Mekanisert angrep mot tre fulle linjer og minefelt (Zaporizjzja 2023) | 5 til 20 km på tre måneder, med høye tap av kjøretøy for angriperen |
| Infiltrasjon mot linjer i 2024 og 2025 | 1 til 5 km i måneden per frontavsnitt, med høye tap av menn for angriperen |
| By med over 20 000 innbyggere før krigen, forsvart av en brigade | 2 til 6 måneder hvis forsyningen holder |
| Angrep over Dnipro mot forskansede forsvarere | Mislykkes nesten alltid, eller gir et lite brohode |
| Andel av kjøretøytapene som skyldes droner etter 2023 | Over halvparten nær fronten |

## 13. Prompt til Claude Code: Fase 3b, slag og animasjon

Kjøres etter fase 3 og før fase 4. Porten er testene i seksjon 11 og at et forberedt gjennombrudd mot tre linjer ser riktig ut på nær zoom.

```text
Les CLAUDE.md, kapittel 4, 8 og 27 i docs/spilldesign.md og hele docs/kamp.md.
Fase 3b: slag og animasjon.

1. Utvid scripts/build-map.ts med ankerpunkter per provins etter ProvinceAnchors i
   docs/kamp.md: frontplasser mot hver nabo (antall = frontbredden for terrenget),
   bakre plasser, artilleriplasser, tettsteder, veikryss med broer og sterke punkter
   (høyder og skogkanter). Skriv dem til map.json.
2. Lag Battle-tilstanden i src/sim/battle.ts med de fem fasene og overgangene mellom
   dem fra seksjon 4. Koble kontrollprosenten til linesTaken.
3. Del kampen i src/sim/combat.ts opp i de ni stegene i seksjon 5, med støtteild fra
   artilleri, droner og fly fra andre provinser, artillerioppdragene Støtte,
   Motbatteri og Interdiksjon, og dronesonen med tokter, prioriteter, EK, vær og natt.
4. Skriv alle kamphendelser til en buffer etter CombatEvent i seksjon 11, og send dem
   til hovedtråden etter hvert tick som typed array.
5. Bataljonene fordeles på ankerpunktene etter oppstillingene i seksjon 2. Spilleren
   kan dra en bataljon til et annet ankerpunkt i samme provins.
6. I src/render: spill av hendelsene over neste tick etter tabellen i seksjon 6, med
   eget frø fra hendelsens id. Følg reglene for avspilling (hastighet, sammenslåing,
   effekter bak merkene, ingen avspilling utenfor skjermen).
7. Figurene deler seg fra formasjon til bataljoner til kompanier når man zoomer inn,
   og bevegelse følger fremdriften i simuleringen langs veier mellom ankerpunktene,
   med kolonner som sprer seg i dronesonen.
8. Slitasje per provins etter seksjon 7, med kratre, tynnere skog og ruiner, og
   virkningene i spillet.
9. Kamppanelet med tidslinje, graf, de tre linjene og hendelseslogg, og knappen
   Følg slaget.
10. Bruk plassholdergrafikk (enkle former og fargede firkanter) der figurene og
    effektene fra kapittel 27 ikke er laget ennå.

Vold og tap vises etter seksjon 28 (PEGI 18). Barn vises aldri.

Ferdig når: testene i seksjon 11 passerer, et forberedt gjennombrudd mot tre linjer
går synlig gjennom alle fasene på nær zoom, og 300 figurer og et stort slag holder
60 fps på en vanlig bærbar PC.
```

## 14. Kartet: fra stabskart til slagmark

Kartet er det som skal gjøre spillet annerledes enn alt annet i sjangeren. Målet er én uavbrutt zoom: helt ute ser spilleren hele krigen som et rent og lettlest stabskart. Helt inne står spilleren over en skyttergrav og ser soldater i dekning, stridsvogner som skyter, droner som stuper og røyk som driver over åkrene. Det er det samme kartet og det samme slaget hele veien, uten lasteskjerm og uten at spillet bytter til en egen kampmodus.

### Fem zoomnivåer

| Nivå | Utsnitt | Utseende | Enheter vises som |
| --- | --- | --- | --- |
| 1 Oversikt | Hele Ukraina og Russland vest for Volga | Trykt stabskart på gulnet papir. Fronten tegnet med fettstift, piler for offensiver, byer som prikker | Ett merke per operativ gruppe. Bare fronten og pilene beveger seg |
| 2 Operativ | En frontseksjon på 200 til 400 km | Papiret blir til et relieffkart med terreng, elver og jernbane | Brikker for hver formasjon, med kampmåleren fra 0 til 100 der det kjempes |
| 3 Taktisk | 30 til 80 km | 3D-terreng med åkre, skogbelter, veier, landsbyer og skyttergraver | Bataljonsbrikker som står på terrenget, med små figurer og kampmåler |
| 4 Nært | 5 til 15 km | Bygninger, trær og skyttergraver i full detalj, kratre og røyk | Kompanier som grupper med kjøretøy og soldater, munningsflammer og lysspor |
| 5 Slagmark | 0,5 til 3 km | Som en egen kampscene: hver skyttergrav, hver sandsekk, hvert vrak | Hver soldat og hvert kjøretøy for seg, som skyter, tar dekning, rykker fram og trekker seg |

Overgangene er glidende. Papirteksturen tones ut mellom nivå 1 og 3, og fettstiftstrekene på papiret blir til ekte skyttergraver i terrenget. Brikkene deler seg i mindre brikker og så i figurer etter hvert som spilleren zoomer inn.

### Kampmåleren fra 0 til 100

På nivå 2 og 3 får hvert slag en tydelig måler ved brikkene som kjemper: en rund plate med et tall fra 0 til 100 og en ring rundt.

- **Tallet** viser hvor godt slaget går for spillerens side. 100 betyr at spilleren vinner klart, 0 at spilleren taper klart, og 50 er jevnt.
- **Fargen** følger tallet: grønn over 55, gul fra 45 til 55 og rød under 45. Grønt betyr alltid at det går bra for deg, uansett om du spiller Ukraina eller Russland. Fargen kolliderer derfor ikke med blått og rødt for territoriet.
- **Ringen** fylles med tallet, så man kan lese måleren uten å se sifrene.
- **En liten pil** ved tallet viser om slaget har gått bedre eller verre de siste seks timene.
- **Når slaget snur**, pulserer måleren og bytter farge med en kort animasjon. Det er signalet til spilleren om å zoome inn eller sette inn reserver.

Tallet regnes slik, sett fra spillerens side:

```text
kampmåler = 50
          + 25 × styrke   (egen kampkraft mot fiendens, fra −1 til +1)
          + 15 × kontroll (endring i kontrollprosent siste 6 timer, fra −1 til +1)
          + 10 × organisasjon (egen mot fiendens, fra −1 til +1)
rundes av til hele tall, begrenses til 0–100
```

Måleren bygger bare på det spilleren vet. Er fienden ikke identifisert, vises tallet med en tilde («\~60»), og ringen får en uskarp kant. Med villedning kan måleren ta feil, akkurat som en stab kan ta feil. Måleren er bare grafikk og påvirker ikke simuleringen.

For fargeblinde byttes grønt og rødt til blått og oransje, og ringen får i tillegg et mønster: hel for seier, stiplet for tap.

På nivå 1 vises ikke måleren for hvert slag. I stedet får hver frontseksjon en liten samlet måler, og på nivå 4 og 5 er den borte, fordi spilleren da ser slaget selv.

### Brikkene på nivå 2 og 3

Brikkene er laget som små metallplater med preget symbol, i stilen fra stabsrommet (kapittel 36):

| Del | Hva den viser |
| --- | --- |
| Symbol | Typen (mekanisert, stridsvogn, infanteri, artilleri, luftvern, drone, ingeniør) som et NATO-lignende tegn |
| Størrelse | Streker og kryss over symbolet (II bataljon, III regiment, X brigade, XX divisjon, XXX korps, som i APP-6 og kapittel 49) |
| Farge | Sidens farge på kanten |
| Styrkestolpe | Grønn stolpe under symbolet for styrke |
| Organisasjonsstolpe | Gul stolpe for organisasjon |
| Små ikoner | Lite forsyning, omringet, graver, i reserve, utmattet |
| Kampmåler | Ved siden av brikken når den er i kamp |

På nivå 3 står brikkene på terrenget med en liten gruppe figurer foran seg, så man ser hvem som er hvor. Holder man musen over en brikke, vises en ramme med navn, kommandør, styrke, utstyr og ordre.

### Nivå 5: slagmarken

Nivå 5 er det spilleren skal huske. Her skal en enkelt landsby eller et skogbelte se ut som en scene fra et moderne krigsspill, men sett ovenfra og med kontroll over hele krigen ett klikk unna.

**Hva som vises:**

- **Soldater** i riktig uniform og utrustning (kapittel 27), i lag på 4 til 10. De ligger i skyttergraver og hull, løper mellom dekning, kneler og skyter, lader, kaster seg ned når det kommer nedslag, og trekker seg når stillingen faller.
- **Kjøretøy** av riktig modell etter utstyret i bataljonen: stridsvogner som dreier tårnet og skyter med rekyl, infanteristridsvogner som slipper ut soldater bak, artilleri som skyter fra stillinger lenger bak, lastebiler og ambulanser på veiene.
- **Droner** som sirkler, stuper eller blir skutt ned, og operatører i dekning med skjermen sin.
- **Ild:** lysspor mellom stillingene, munningsflammer, nedslag med jord og røyk, røykteppe som driver med vinden, glimt fra stridsvogner, rakettspor over himmelen.
- **Terreng i full detalj:** skyttergraver med sandsekker og stokketak, minefelt, panserhindringer, kratre, vrak, åkre med gjørme og spor, skogbelter med knuste trær, hus med skader og ruiner.
- **Vær og lys:** solen står riktig for tid og sted, skygger, regn, snø, tåke og natt med lysspor og munningsflammer som lyser opp omgivelsene.

**Hvordan det henger sammen med simuleringen.** Simuleringen regner fortsatt bare bataljoner. Nivå 5 lager soldatene og kjøretøyene fra bataljonene i utsnittet:

1. Hver bataljon i utsnittet får figurer etter hvor mange menn og hvilket utstyr den faktisk har. Er bataljonen på 60 % styrke, er det 60 % av figurene. En bataljon som har mistet stridsvognene sine, har ingen stridsvogner på kartet.
2. Figurene plasseres i stillinger rundt bataljonens ankerpunkt: soldatene i skyttergraver og hus, kjøretøyene i dekning bak.
3. En **kampkoreografi** i visningen styrer hver figur: hvem som skyter mot hvem, hvem som løper til neste dekning, hvem som lader. Koreografien følger kamphendelsene fra simuleringen. Når simuleringen sier at et kjøretøy ble ødelagt av en drone, ser spilleren akkurat den dronen treffe akkurat det kjøretøyet. Når en linje faller, ser spilleren forsvarerne trekke seg og angriperne gå inn i skyttergraven.
4. Alt annet (hvor en soldat løper, når han lader, hvilken vei et skudd går når det bommer) fylles inn av koreografien med et eget frø. Det påvirker aldri simuleringen.

**Tap på nivå 5.** Visningen følger seksjon 28 (PEGI 18). Når en bataljon får tap, blir soldater truffet og faller. Sårede roper på sanitet, blir dratt i dekning, får førstehjelp og evakueres mot sanitetspunktet, og falne blir liggende en stund. Ødelagte kjøretøy blir vrak som brenner og ryker.

**Kamera på nivå 5.** Kameraet kan vippes høyst 45 grader, går ikke lavere enn rundt 40 meter over bakken (seksjon 17) og kan dreies rundt, med kompass og en knapp som setter nord opp igjen. Spilleren kan låse kameraet på en enhet og følge den. Alle ordre fra nivå 2 til 4 kan gis herfra også, og spillet går i samme tempo som ellers. Spillet pauser aldri av seg selv fordi noen zoomer inn.

**Fotomodus.** Spilleren kan pause og flytte kameraet fritt i utsnittet, skjule grensesnittet og ta bilde. Det er gratis reklame for spillet.

### Lyd som følger zoomen

| Nivå | Lyd |
| --- | --- |
| 1 og 2 | Stabsrommet: fjernskriver, telefoner, dempet radio. Fronten høres som en svak rumling |
| 3 | Fjernt artilleri og droner som summer |
| 4 | Skyting, motorer og nedslag, plassert der de skjer |
| 5 | Full lyd med retning: geværild, maskingevær, stridsvogner, droner rett over hodet, radiosamband på ukrainsk og russisk |

Lyden glir mellom nivåene som bildet gjør.

### Teknisk løsning

| Del | Løsning |
| --- | --- |
| Grafikkmotor | Three.js med WebGPU der nettleseren støtter det, og WebGL 2 som reserve. Desktop-versjonen (Tauri) bruker WebGPU |
| Terreng | Fliser med flere detaljnivåer (quadtree) som lastes etter behov. Høydedata fra Copernicus DEM, med prosedyrisk detalj på nivå 4 og 5 (åkerkanter, grøfter, små høydeforskjeller) |
| Overflate | Arealdekke og åkermønster fra åpne satellittdata og OpenStreetMap, gjort om til dempede farger i stilen fra kapittel 36, ikke fotografier |
| Bygninger | Omriss fra OpenStreetMap, gjort om til 3D-blokker med tak og vinduer etter byggestil. Skade og ruiner byttes inn etter slitasje |
| Vegetasjon | Instanserte trær og busker på nivå 4 og 5, med knuste trær der slitasjen er høy |
| Soldater | 3D-modeller med animasjoner bakt til teksturer (vertex animation textures), tegnet med instansiering. Det gjør at tusenvis av soldater kan animeres samtidig med lav kostnad |
| Kjøretøy | 3D-modeller med separate deler for tårn og kanon, instansiert per modell |
| Effekter | Partikler på skjermkortet for røyk, støv, nedslag, lysspor og munningsflammer |
| Lys og etterbehandling | Skygger på nivå 4 og 5, myk skyggelegging i krokene (SSAO), glød fra munningsflammer og brann, og en svak miniatyreffekt (tilt-shift) på nivå 4 og 5 |
| Skyttergraver og kratre | Tegnet inn i terrenget som dekaler og høydeendringer fra forsvarsverk og slitasje i simuleringen |
| Lasting | Detaljene for nivå 5 lastes i bakgrunnen når spilleren zoomer forbi nivå 3, så overgangen ikke stopper opp |

### Ytelse og grafikknivåer

|  | Lav | Middels | Høy |
| --- | --- | --- | --- |
| Mål | Eldre bærbar, 30 bilder i sekundet | Vanlig bærbar, 60 bilder i sekundet | Spill-PC, 60 bilder i sekundet eller mer |
| Nivå 5 | Figurer som 2D-bilder (sprites) i stedet for 3D | 3D med forenklede modeller | 3D i full detalj |
| Soldater synlige på nivå 5 | 300 | 1 000 | 3 000 |
| Kjøretøy synlige på nivå 5 | 40 | 100 | 250 |
| Skygger | Av | Nivå 5 | Nivå 4 og 5 |
| Partikler | 500 | 2 000 | 8 000 |
| Etterbehandling | Av | Glød | Alt |

Spillet velger nivå automatisk ved første start og senker detaljene selv hvis bildefrekvensen faller. Simuleringen er den samme på alle nivåer.

### Grafikk som må lages for nivå 5

| Type | Antall | Merknad |
| --- | --- | --- |
| Soldatmodeller | 4 per side (to uniformer, vinter og særegne enheter som territorialforsvar og Wagner) | Med utrustning som kan byttes: hjelm, vest, gevær, maskingevær, panservern, droneskjerm |
| Soldatanimasjoner | Rundt 30 | Stå, gå, løpe, krype, knele, ligge, skyte stående, knelende og liggende, skyte maskingevær, skyte panservern, lade, kaste seg ned, ta dekning, styre drone, grave, bære kasser, hjelpe en kamerat bakover, gi seg (hender opp), sitte i ro, vinke andre fram |
| Kjøretøymodeller | De 32 fra kapittel 27, med egne deler for tårn og kanon | Vrakversjon av hver |
| Stillinger | 15 | Skyttergrav i tre nivåer, hull, sandsekker, stokketak, piggtråd, panserhindringer, minefelt, dekket kjøretøystilling |
| Effekter | 30 | Effektene fra kapittel 27, pluss lysspor i flere farger, røykgranat, lysgranat om natten, støv fra kjøretøy, gjørmesprut, glidebombe |
| Lyd | Rundt 120 lydfiler | Våpen, motorer, droner, nedslag og radio, fra CC0-biblioteker og lydsyntese i kode (seksjon 17) |

Animasjonene lages i Blender og bakes til teksturer med et skript, så en ny uniform eller et nytt våpen kan legges til uten å lage alt på nytt.

### Hva som gjør dette nytt i sjangeren

- **Én zoom fra krig til skyttergrav.** Store strategispill viser brikker. Taktiske spill viser soldater, men bare ett slag. Her er det samme slaget på begge nivåer samtidig.
- **Det du ser, er det som skjer.** Hver stridsvogn på nivå 5 finnes i bataljonens utstyr, og hvert treff du ser, er et treff i simuleringen. Det er ingen kulisser.
- **Kampmåleren gjør oversikten rask.** Med ett blikk på nivå 2 ser spilleren hvor det går galt, og med ett klikk er man nede i slaget.
- **Slagmarken husker.** Kratre, ruiner og knuste skogbelter blir liggende, så kartet forteller historien om krigen.

## 15. Prompt til Claude Code: Fase 3c, kartet fra oversikt til slagmark

Kjøres etter fase 3b. Fase 3c kan deles i flere økter. Begynn med nivå 1 til 3 og kampmåleren, og ta nivå 4 og 5 etterpå.

```text
Les CLAUDE.md, kapittel 27 og 36 i docs/spilldesign.md og seksjon 2, 6, 7 og 14 i
docs/kamp.md. Fase 3c: kartet fra oversikt til slagmark.

1. Fem zoomnivåer etter tabellen i seksjon 14, med glidende overganger: papirkartet
   tones ut mellom nivå 1 og 3, og brikker deler seg i mindre brikker og figurer.
2. Kampmåleren fra 0 til 100 etter formelen i seksjon 14, sett fra spillerens side,
   med farge, ring, trendpil, puls når slaget snur, tilde ved usikker etterretning og
   fargeblindmodus. Den skal bare lese GameState, aldri endre den.
3. Brikkene for nivå 2 og 3 med symbol, størrelse, stolper for styrke og
   organisasjon, statusikoner og hover-ramme.
4. Terreng i fliser med detaljnivåer og prosedyrisk detalj på nivå 4 og 5,
   bygninger fra OpenStreetMap og instanserte trær.
5. Bytt til WebGPU der det finnes, med WebGL 2 som reserve.
6. Nivå 5: lag soldater og kjøretøy fra bataljonene i utsnittet etter styrke og
   utstyr, plasser dem i stillinger rundt ankerpunktene, og styr dem med en
   kampkoreografi som følger kamphendelsene. Bruk et eget frø for alt som ikke kommer
   fra simuleringen.
7. Soldater med animasjoner bakt til teksturer og tegnet med instansiering. Bruk
   plassholdermodeller til de ekte modellene er laget.
8. Tap på nivå 5 følger seksjon 28: treff, sårede, falne og vrak.
   Barn vises aldri.
9. Kamera på nivå 5 med vipp til høyst 45 grader og minst 40 m (seksjon 17), dreiing med kompass, lås på enhet og
   fotomodus.
10. Lyd som følger zoomen etter tabellen i seksjon 14.
11. Tre grafikknivåer med automatisk valg og automatisk senking av detaljer.

Ferdig når: man kan zoome uten stopp fra hele Ukraina til en skyttergrav, kampmåleren
følger slagene og snur når slaget snur, hvert kjøretøy på nivå 5 finnes i
bataljonens utstyr, og nivå 5 med 1 000 soldater holder 60 bilder i sekundet på
Middels. En test bekrefter at simuleringen gir samme resultat med nivå 5 åpent og
lukket.
```

## 16. Visuell stilguide for nivå 4 og 5

Målet er at nivå 4 og 5 skal se ut som virkeligheten, på nivå med de beste moderne spillene. Fasiten er ekte bilder fra krigen: dronevideoer, satellittbilder og fotografier fra fronten. De brukes bare som referanse under utvikling og sendes aldri med spillet. All grafikk lages av Claude Code eller hentes gratis (seksjon 17). Det er ikke filmer, og det er ikke andre spill.

De dempede fargene og stabsrom-stilen fra kapittel 27 og 36 gjelder nivå 1 til 3. Fra nivå 4 glir bildet over i fotorealisme. Det er overgangen fra kart til virkelighet som skal gjøre inntrykk.

### Fem prinsipper

1. **Virkeligheten først.** Alle elementer lages etter fotografier av det samme i Ukraina. Hvis noe ikke finnes på et ekte bilde, skal det ikke være i spillet.
2. **Tidsriktig.** Slagmarken ser forskjellig ut i 2022 og 2026. Utseendet følger datoen og teknologien i spillet (se under).
3. **Skitt og slitasje.** Ingenting er rent. Kjøretøy har gjørme, støv og rust, uniformer er falmet, og veier har hull.
4. **Nøkternt.** Ingen heltepositurer, ingen saktefilm med eksplosjoner som i actionfilmer. Krigen skal se slitsom og farlig ut.
5. **Lesbart.** Selv i full realisme skal spilleren alltid se hvem som er hvem. Sidens farge vises som en tynn kant rundt figurene når spilleren holder Alt, og ved valg.

### Landskapet

| Element | Slik er det i virkeligheten | Slik lages det |
| --- | --- | --- |
| Jord | Svart, fet jord (tsjernosjom) som blir dyp gjørme vår og høst | Terrengmateriale som blander svart jord, gjørme og støv etter fuktighet og årstid |
| Åkre | Store, flate åkre med hvete, solsikke og mais, ofte flere kilometer lange | Åkerkanter fra OpenStreetMap og satellittdata, avling etter årstid. Uståtte åkre der det har vært kamp |
| Skogbelter | Smale vindskjermbelter av poppel, akasie og eik mellom åkrene. Det er her mange av stillingene ligger | Instanserte trær i rader, med knuste og brente trær etter slitasje |
| Landsbyer | Eneboliger i mur med hager, gjerder, uthus og gule gassrør over bakken. Hvitkalkede trestammer langs veien | Hustyper etter region. Gassrør, gjerder og hager som egne objekter |
| Byer | Sovjetiske boligblokker på 5 og 9 etasjer, høyblokker, fabrikker, kirker med gullkupler | Bygningsstiler fra kapittel 27, i full realisme med vinduer, balkonger og skader |
| Donbas | Slagghauger etter gruvedrift, gruvetårn, industribyer som vokser sammen | Slagghaugene som egne høydepunkter. De er viktige utsiktspunkter i kamp |
| Elver | Brede elver med siv og flomsletter. Krittklipper langs Siverskyj Donets | Vann med strøm og refleks, sivbelter, kritthvite skråninger der de finnes |
| Veier | Asfalt med hull, grusveier som blir gjørme, betongveier av plater | Veitype fra OpenStreetMap, slitasje etter trafikk og kamp |

### Årstider og vær

| Tid | Utseende |
| --- | --- |
| Gjørmesesong (mars til april, oktober til november) | Dyp svart gjørme, vannfylte kratre, kjøretøy som graver seg ned, grå himmel |
| Sommer | Støvskyer bak alle kjøretøy, høye avlinger, tørt gress som tar fyr av nedslag, varmedis i horisonten |
| Høst | Brente og høstede åkre, gule og brune skogbelter, tåke om morgenen |
| Vinter | Snø med svarte flekker fra nedslag, frosne elver, hvite kapper og kamuflasje, kort dag og lange netter |

### Lys

- Fysisk basert lys: solen står riktig for breddegrad, dato og klokkeslett.
- Tonemapping som i film (ACES eller AgX) og fargejustering per årstid, ikke per stemning.
- Dis i lufta som gjør avstand synlig. Røyk fra branner legger seg over landskapet og farger lyset.
- Om natten: månelys, lysgranater, branner, munningsflammer og lysspor. Byer uten strøm er helt mørke.
- Lysspor synes mest om natten og i skumringen, slik som i virkeligheten. Om dagen ser man mest munningsflammer, støv og røyk.

### Krigens spor: tidsriktig utseende

Slagmarken endrer seg gjennom krigen. Utseendet følger datoen og hvilke teknologier sidene har forsket fram (kapittel 19 og 41), så en kampanje som går annerledes enn historien også ser annerledes ut.

| Periode | Typisk utseende |
| --- | --- |
| 2022 | Lange kolonner på veiene, hele landsbyer, få skyttergraver, kjøretøy med hvite taktiske merker, tape på uniformene |
| 2023 | Sammenhengende skyttergraver og minefelt, betongpyramider mot stridsvogner, de første sveisede skjermene mot droner på kjøretøyene |
| 2024 | Skjermer mot droner på de fleste kjøretøy, russiske stridsvogner med store skjold som dekker hele tårnet, antenner for støysendere, byer i ruiner etter glidebomber |
| 2025 til 2026 | Glinsende tråder fra fiberoptiske droner over åkrer og skog, tunneler av nett over veiene, motorsykler og terrengkjøretøy i stedet for pansrede kjøretøy, ubemannede bakkekjøretøy |

Noen av detaljene som gjør 2025 og 2026 gjenkjennelig:

- Fiberoptiske droner etterlater kablene sine på bakken. Langs fronten er et område på dusinvis av kvadratkilometer nesten helt dekket av kabel (Meduza, juli 2026), med sølvglinsende tråder i tretoppene. I spillet blir det et lag som vokser med antall fiberoptiske tokter i provinsen, og som glinser i lavt sollys.
- Veiene bak fronten får nett over seg. Ukraina planlegger rundt 4 000 km med dronenett over veier nær fronten innen utgangen av 2026 (NPR, mars 2026). I spillet er det et forsvarsverk som kan bygges på veier, og som vises som lange tunneler av nett.
- Skjermene mot droner har gått fra improviserte grill-lignende rammer til fabrikkbygde løsninger. Russiske styrker har også brukt stridsvogner med store skjold som ser ut som et skur over hele tanken (Business Insider). I spillet får hver kjøretøymodell varianter uten skjerm, med improvisert skjerm og med fabrikkskjerm.

### Soldatene

- Uniform, hjelm, vest og våpen etter side, enhetstype og år (kapittel 27). Kjennetegnet med tape på armer og bein følger perioden.
- Bevegelser laget prosedyrisk og fra gratis motion capture-data (seksjon 17): tunge, forsiktige og lave. Ingen løping i åpent terreng uten grunn.
- Utrustningen henger og beveger seg: sekker, radioer, droneskjermer, ekstra ammunisjon.
- Variasjon: ingen to soldater i samme lag ser like ut. Ansikt, høyde, utrustning og slitasje varieres med frøet.

### Kjøretøyene

- Riktig modell og variant etter utstyret, med reaktiv panser, skjermer, kamuflasjenett, stokker og sandsekker slik feltet har bygget dem om.
- Gjørme og støv som bygger seg opp etter hvor kjøretøyet har kjørt, og rust og falmet maling etter alder.
- Kjøretøy i stilling står gravd ned under nett. Kjøretøy på marsj kjører med avstand og høy fart i dronesonen.

### Effekter

- Røyksøyler som stiger, flater ut og driver med vinden, med riktig farge: svart fra drivstoff, grå fra bygninger, brun fra jord.
- Nedslag med svart jord som spruter, og kratre som blir liggende.
- Munningsflammer som er korte og skarpe, ikke store ildkuler.
- Støv som henger i lufta etter kjøretøy om sommeren.
- Blod, sårede og falne vises etter seksjon 28 (PEGI 18), nøkternt og uten å dvele ved det. Realismen kommer like mye fra ruiner, vrak, kratre og røyk.

### Dronevisning

På nivå 4 og 5 kan spilleren bytte til **dronevisning**: bildet blir som fra et dronekamera, med varmekamera om natten, svak bildestøy og et enkelt sikte. Visningen viser bare det dine droner faktisk ser i provinsen (kapittel 10), så den er også et verktøy for etterretning. Den viser aldri treff på personer.

### Fire referansescener

Hver scene skal kunne settes ved siden av ekte bilder fra samme type sted og tid. Ser scenen kunstig ut ved siden av bildene, er den ikke ferdig.

| Scene | Hva den skal vise |
| --- | --- |
| Skyttergrav i et skogbelte, vinter 2024 | Sikksakkgrav langs et skogbelte med knuste trær, stokketak og sandsekker, snø med svarte nedslagsflekker, en droneoperatør under nett, en åpen åker foran med kratre og et vrak |
| Landsby under angrep, sommer 2023 | Eneboliger med hager, noen hele og noen i ruiner, støv fra en angrepskolonne på grusveien, røyk fra et brennende hus, artilleri som slår ned i utkanten |
| Angrepskolonne i gjørme, høst 2023 | Kjøretøy med skjermer som kjører gjennom et minefelt i dyp gjørme, et ingeniørkjøretøy foran, røykteppe, droner over |
| Frontby med dronenett, 2026 | Boligblokker med skader, en hovedvei under en tunnel av nett, glinsende fiberkabler over parker og takene, mennesker som evakueres i biler |

## 17. Veien til AAA-kvalitet: kode, åpne data og ferdige ressurser

All kode lages av Claude Code. Grafikk og lyd lages av Claude Code eller hentes ferdige som modeller, teksturer, animasjoner og lyder med godkjent lisens: CC0, CC-BY med kreditering eller kjøpt lisens for spill. Hvordan ressursene hentes og tilpasses, står i kapittel 72 i docs/spilldesign2.md.

### Det ærlige utgangspunktet

Claude Code skriver kode. Det kan ikke tegne for hånd, ta motion capture eller fotoskanne kjøretøy. AAA-følelsen må derfor komme fra det kode er god til:

- **Lys og atmosfære:** sol, dis, røyk, tåke, natt og årstider. Det er det som gjør mest for realismen, og det er ren kode.
- **Ekte data:** høydedata, bygninger, veier, åkre og elver fra åpne kilder gjør at landskapet stemmer med virkeligheten ned til hver landsby.
- **Mengde og bevegelse:** tusenvis av soldater, kjøretøy, droner og nedslag på en gang, styrt av simuleringen.
- **Prosedyrisk detalj:** generatorer som lager hus, trær, skyttergraver, kratre og ruiner i uendelig variasjon.

En referansescene laget bare med kode viste at bakken, gresset, trærne og kjøretøyene ser døde ut uten ferdige ressurser. Med fotoskannede teksturer, ferdige modeller og gress tegnet av skjermkortet kan nivå 4 og 5 komme nær moderne taktiske strategispill sett ovenfra. Kameraet holdes likevel slik at det ser best mulig ut:

- Kameraet går ikke nærmere enn rundt 40 meter over bakken, og vippes høyst 60 grader (trym, 10. desember 2026: skrått mot horisonten som i referansebildene). Sett ovenfra er form, farge, lys og bevegelse viktigere enn detaljer.
- En svak miniatyreffekt (tilt-shift), røyk og støv skjuler kanter på avstand.
- Fotomodus får de samme grensene.

Målet for nivå 5 er derfor et levende, troverdig slag sett ovenfra, der landskapet, lyset og hendelsene er ekte. Ikke nærbilder av ansikter og våpen.

### Motor og plattform

- Three.js med WebGPU, og WebGL 2 som reserve, hele veien. Én motor gjør det enklest for Claude Code å holde alt i samme kodebase.
- Desktop-versjonen lages med Tauri, som er gratis og åpen kildekode.
- Godot 4 testes på utsnittet allerede i kampøkt 2 (72.7 i docs/spilldesign2.md), fordi tett gress, trær og detaljer er tungt i en nettleser. Viser testen eller fase 3d at nettleseren ikke klarer nivå 4 og 5, flyttes visningen for desktop til Godot, som er gratis og åpen kildekode uten avgifter. Simuleringen i TypeScript blir da stående som den er.

### Hvor alt kommer fra

| Type | Kilde | Hvordan |
| --- | --- | --- |
| Terreng | Copernicus DEM (åpne høydedata) | Lastes ned og bygges om av scripts/build-map.ts |
| Arealdekke og åkre | ESA WorldCover og OpenStreetMap (åpne data) | Gjøres om til terrengmaterialer og åkerkanter |
| Bygninger, veier, jernbane, elver | OpenStreetMap | Bygningsgenerator som lager hus, blokker, fabrikker og kirker fra omrisset og byggestilen |
| Materialer (jord, gress, asfalt, betong, metall, tre) | CC0-biblioteker som Poly Haven og ambientCG, og egne prosedyriske materialer i shadere | Lastes ned med et skript som også skriver kilde og lisens til assets/LICENSES.md |
| Himmel og lys | CC0-himmelbilder (HDRI) fra Poly Haven og en egen himmelmodell i kode | Brukes som omgivelseslys |
| Trær og busker | Egen generator for poppel, akasie, eik, bjørk, furu og busker | Lager modeller med flere detaljnivåer og vinter- og høstvarianter |
| Kjøretøy | Blender-skript skrevet av Claude Code som bygger hver modell fra mål og hoveddeler (skrog, tårn, kanon, belter, hjul, reaktiv panser, skjermer) | Eksporteres til glTF med detaljnivåer. Varianter med og uten skjermer lages av det samme skriptet |
| Soldater | Blender-skript som bygger en enkel kropp og utrustning av deler (hjelm, vest, sekk, gevær, maskingevær, panservern) | Variasjon i høyde, utrustning og farge med frø |
| Animasjoner for soldater | Prosedyrisk animasjon i Blender-skript (gå, løpe, knele, ligge, skyte, lade) og gratis motion capture-data fra åpne forskningsdatabaser der lisensen tillater bruk i spill | Bakes til teksturer (vertex animation textures) av samme skript |
| Effekter | Partikkelsystem og shadere i kode | Røyk, støv, ild, nedslag, lysspor og munningsflammer uten bilder |
| Ikoner og brikker | SVG skrevet av Claude Code | NATO-lignende symboler og statusikoner |
| Lyd | CC0-lyder fra åpne lydbiblioteker og lydsyntese i kode (Web Audio) for motorer, droner, radiostøy og fjernskriver | Skriptet fører kilde og lisens |
| Musikk | Generert i kode eller CC0-musikk. Unntak: menymusikken Tactical Pause fra Suno (26.11) | Rolig og nøktern, som i kapittel 27 |
| Portretter | Ingen fotografier. Personalkort i stabsrom-stil med navn, grad, stilling, flagg og en nøytral silhuett | SVG-mal fylt ut fra datafilene |

Kildene i tabellen er utgangspunktet. Ferdige modeller, teksturer og animasjoner som utvikleren henter, brukes der de gir bedre resultat, særlig for bakken, gress, trær, kjøretøy, soldater og detaljer (kapittel 72 i docs/spilldesign2.md). Regelen er: hver fil i assets/ har en linje i assets/LICENSES.md med kilde og lisens, og filer uten linje stopper bygget. Godkjent er CC0, offentlig eiendom, CC-BY med kreditering og kjøpte lisenser som tillater bruk i et spill som selges (72.2).

### Krav til modellene

| Krav | Nivå 5 | Nivå 4 | Lenger unna |
| --- | --- | --- | --- |
| Polygoner per stridsvogn | 8 000 til 20 000 | 3 000 | 500 og så et bilde (impostor) |
| Polygoner per soldat | 1 500 til 4 000 | 800 | 200 og så et bilde |
| Teksturer | 1024 til 2048 piksler, fysisk basert (farge, normal, ruhet, metall), mest prosedyriske | 512 | 128 |
| Detaljnivåer | 3 til 4 per modell, laget av skriptet |  |  |
| Filformat | glTF med komprimerte teksturer (KTX2) og komprimert geometri |  |  |

Tallene er lavere enn for kjøpt AAA-grafikk, men passer til kameragrensen på nivå 5 og gjør at mange flere enheter kan vises samtidig.

### Kvalitetsporter for grafikken

1. **Referansebilder.** Du legger egne referansebilder i assets/reference/ til bruk under utvikling. De sendes aldri med spillet.
2. **Side om side.** Hver referansescene vises ved siden av referansebildet i et verktøy i spillet. Målet er at landskap, lys, farger og målestokk stemmer.
3. **Ytelse.** Scenen holder målene i seksjon 14.
4. **Tone og grenser.** Vold og tap etter seksjon 28, og ingenting som moraliserer.
5. **Lisens.** Lisensskriptet er grønt.

## 18. Prompt til Claude Code: Fase 3d, grafisk kvalitet

Kjøres etter fase 3c. Den gjør om plassholdergrafikken til den realistiske stilen, og Claude Code lager generatorene og skriptene for all grafikk og lyd. Ingenting kjøpes.

```text
Les CLAUDE.md og seksjon 14, 16 og 17 i docs/kamp.md. Fase 3d: grafisk kvalitet.
Alt lages i kode eller hentes ferdig med lisens som er godkjent i 72.2 i docs/spilldesign2.md. Ferdige ressurser hentes og tilpasses etter kapittel 72.

1. Fysisk basert lys: sol etter breddegrad, dato og klokkeslett, himmel og dis,
   ACES- eller AgX-tonemapping og fargejustering per årstid.
2. Skygger i flere lag på nivå 4 og 5, SSAO, temporal kantutjevning, glød fra
   lyskilder og volumetrisk røyk og tåke på Høy.
3. Terrengmaterialer i shadere som blander svart jord, gjørme, støv, gress og snø
   etter fuktighet, årstid og slitasje. Kratre og spor som dekaler.
4. scripts/fetch-assets.ts som laster ned CC0-materialer og himmelbilder (Poly Haven,
   ambientCG) og skriver kilde og lisens til assets/LICENSES.md.
5. Generatorer: bygninger fra OpenStreetMap etter byggestil, trær og busker,
   skyttergraver, kratre, ruiner, dronenett over veier og fiberkabler som lag.
6. Blender-skript (kjøres med blender --background --python) som bygger
   kjøretøyene fra mål og deler, med varianter med og uten skjermer, og soldater av
   deler med prosedyriske animasjoner. Skriptene lager detaljnivåer, eksporterer
   glTF og baker animasjonene til teksturer.
7. Lyd: CC0-lyder via fetch-assets.ts og lydsyntese i Web Audio for motorer, droner,
   radiostøy og fjernskriver.
8. Portretter som personalkort i SVG uten fotografier.
9. Tidsriktig utseende etter tabellen i seksjon 16, valgt etter dato og teknologi i
   GameState.
10. Dronevisning med varmekamera om natten, som bare viser det egne droner ser.
11. Kameragrensene på nivå 5 fra seksjon 17 (minst 40 meter, høyst 60 grader).
12. Et skript som sjekker kravene til modellene i seksjon 17 og at hver fil i assets/
    har en linje i LICENSES.md. Bygget stopper ved feil.
13. De fire referansescenene fra seksjon 16 som lagrede kamerautsnitt med fast frø,
    og et verktøy i utviklermodus som viser dem side om side med et bilde fra
    assets/reference/.

Vold og tap etter seksjon 28 (PEGI 18). Barn vises aldri.

Ferdig når: de fire referansescenene ser troverdige ut sett ovenfra, holder
ytelsesmålene på Middels og Høy, alle filer i assets/ har gyldig lisens, og
skriptene kan bygge alle kjøretøy og soldater på nytt med én kommando. Skriv en
kort rapport om WebGPU når målet for nivå 5, eller om desktop bør flyttes til Godot.
```

## 19. Modellbyggeren i Blender

Alle kjøretøy og soldater lages av skript som Claude Code skriver og kjører i Blender uten skjerm (blender --background --python). Ingen modeller tegnes for hånd. Hver modell beskrives som en JSON-fil med mål og deler, og byggeren gjør den om til en ferdig modell med materialer, detaljnivåer og varianter. Modellbyggeren lages og kjøres før punkt 6 i fase 3d.

### Hvorfor JSON og deler

- **Én bygger, mange modeller.** T-62, T-64, T-72, T-80, T-90, PT-91, Leopard 1 og 2, Abrams og Challenger er alle stridsvogner med skrog, tårn, kanon, belter og hjul. De bygges av samme skript med ulike tall.
- **Varianter gratis.** Med og uten skjerm mot droner, med reaktiv panser, med kamuflasjenett, vinterfarge og vrak er bare flagg i JSON-filen.
- **Claude Code kan rette sin egen modell.** Byggeren lager bilder av modellen fra fire vinkler. Claude Code kan se på bildene, sammenligne med referansebilder du har lagt i assets/reference/, og justere tallene.
- **Ikonene kommer på kjøpet.** De rundt 300 utstyrsikonene i kapittel 27 lages som bilder av de samme modellene, sett fra siden.

### Mappene

```text
assets-src/
  vehicles/t72b3.json        mål, deler og varianter for én modell
  soldiers/ua_2024.json      kropp, uniform og utrustning for én soldattype
  materials/camo.json        kamuflasjemønstre som fargepaletter og regler
scripts/blender/
  lib/shapes.py              grunnformer: kasse med avrundede kanter, sylinder, kjegle, rør
  lib/parts.py               deler: hjul, belte, kanon, luke, reaktiv panser, skjerm, nett
  lib/materials.py           prosedyriske materialer: maling, kamuflasje, gjørme, rust, slitasje
  lib/bake.py                baking av materialer og skygge (AO) til teksturer
  lib/lod.py                 detaljnivåer og bilder for avstand
  lib/rig.py                 skjelett og prosedyriske animasjoner for soldater
  build_vehicle.py           bygger ett kjøretøy fra JSON
  build_soldier.py           bygger én soldattype fra JSON
  build_all.py               bygger alt og lager forhåndsvisninger
assets/models/               ferdige glTF-filer
assets/preview/              bilder fra fire vinkler, til kontroll
```

### Slik bygges et kjøretøy

1. **Les JSON-filen** og sjekk den mot skjemaet.
2. **Skrog:** bygges av kasser med skrå plater etter målene, med avrundede kanter (bevel) så lyset fanges på kantene.
3. **Understell:** veihjul, drivhjul, ledehjul og støtteruller plasseres etter avstandene. Beltet lages som en bane rundt hjulene med ett ledd som gjentas.
4. **Tårn:** støpte tårn lages som en avrundet kuppel som deformeres etter målene. Sveisede tårn lages av plater.
5. **Kanon og utstyr:** kanonrør med røykavsuger og munningsrør, kommandørluke, sikter, antenner, røykkastere.
6. **Påbygg:** reaktiv panser som blokker i rader, skjørt, drivstofftønner, snorkel, stokker, skjerm mot droner og kamuflasjenett etter variant.
7. **Navngi deler:** hull, turret, gun, track\_l, track\_r, wheels\_l, wheels\_r. Spillet bruker navnene til å dreie tårnet, heve kanonen og rulle beltene.
8. **Materialer:** grunnfarge, kamuflasje, kjennetegn, slitasje på kanter, gjørme nederst, rust og sot, alt prosedyrisk i Blender og bakt til teksturer.
9. **Detaljnivåer:** 3 til 4 nivåer ved å fjerne små deler og forenkle formene, og et bilde for lang avstand.
10. **Varianter:** én fil per variant (for eksempel t72b3\_cage\_winter).
11. **Vrak:** mørkere materialer med sot, tårnet vridd, noen deler borte, ingen mennesker.
12. **Eksport:** glTF med komprimerte teksturer og geometri.
13. **Kontroll:** sjekk mål (±2 %), polygoner og navn, og lag bilder fra fire vinkler og ovenfra med 45 grader, som i spillet.

### Eksempel: T-72B3

Målene er omtrentlige fra åpne kilder og sjekkes mot åpne tegninger før modellen godkjennes.

| Del | Verdi |
| --- | --- |
| Lengde, skrog | 6,9 m |
| Lengde med kanon forover | 9,5 m |
| Bredde | 3,6 m |
| Høyde til tårntaket | 2,2 m |
| Veihjul | 6 per side, rundt 0,75 m i diameter |
| Beltebredde | Rundt 0,58 m |
| Tårn | Støpt kuppel, lavt og rundt, med reaktiv panser foran |
| Kanon | 125 mm, rør rundt 6 m med røykavsuger |
| Påbygg | Reaktiv panser på front og skjørt, to drivstofftønner bak, snorkel bak på tårnet, sikteboks på tårnet |
| Varianter | Grunnmodell, med improvisert skjerm (2023), med fabrikkskjerm (2024), med fullt skjold over tårnet (2024), vinter, vrak |

```json
{
  "id": "t72b3",
  "family": "mbt",
  "side": "RU",
  "source": "estimate",
  "hull": { "length": 6.9, "width": 3.6, "height": 1.6, "glacis_angle": 68, "plates": "soviet_mbt" },
  "running_gear": { "road_wheels": 6, "wheel_d": 0.75, "track_width": 0.58, "drive": "rear", "return_rollers": 3 },
  "turret": { "type": "cast_dome", "length": 3.1, "width": 2.9, "height": 0.75, "offset_x": 0.3 },
  "gun": { "caliber_mm": 125, "length": 6.0, "evacuator_at": 0.55 },
  "fittings": ["era_front", "era_skirts", "drums_rear_2", "snorkel", "sight_box", "smoke_launchers_8", "cupola"],
  "camo": "ru_green",
  "markings": "ru_white_tactical",
  "variants": ["base", "cage_improvised", "cage_factory", "turtle", "winter", "wreck"],
  "lod_tris": [16000, 3000, 600]
}
```

### Slik bygges en soldat

1. **Kropp:** en enkel menneskekropp lages av skriptet fra proporsjoner (høyde, skuldre, hofter, lemmer), med rundt 1 500 til 3 000 polygoner. Ingen ansiktsdetaljer, fordi de ikke synes fra 40 meter.
2. **Skjelett:** rundt 20 ben, laget av skriptet.
3. **Utrustning som deler:** hjelm, vest med lommer, sekk, radio, knebeskyttere, våpen og eventuelt droneskjerm eller panservern. Delene festes til skjelettet.
4. **Uniform:** kamuflasjemønsteret lages prosedyrisk som en tekstur fra fargepalett og mønsterregler, for eksempel ukrainsk pikselmønster eller russisk digitalt mønster. Tape på armer og bein i riktig farge for siden og perioden.
5. **Animasjoner:** prosedyriske sykluser regnet ut i skriptet (gå, løpe, krype, knele, ligge, skyte, lade, kaste seg ned, grave, styre drone, hjelpe en kamerat bakover, hender opp). Der det trengs mer naturlige bevegelser, brukes gratis motion capture-data fra åpne forskningsdatabaser, men bare når lisensen tillater bruk i spill. Lisensen sjekkes og føres i assets/LICENSES.md.
6. **Baking:** alle animasjonene bakes til teksturer, så spillet kan tegne tusenvis av soldater med instansiering.
7. **Variasjon:** høyde fra 1,65 til 1,90 m, ulik utrustning, ulik slitasje og farge på uniformen, valgt med frø i spillet.

### Eksempel: ukrainsk infanterist, 2024

```json
{
  "id": "ua_inf_2024",
  "side": "UA",
  "period": ["2023-01", "2026-12"],
  "body": { "height": [1.65, 1.90], "build": ["slim", "medium", "heavy"] },
  "uniform": { "camo": "ua_mm14", "alt_camo": "multicam", "alt_share": 0.3, "tape": "yellow" },
  "kit": {
    "helmet": ["ach_cover", "ach_bare"],
    "vest": "plate_carrier",
    "pack": ["assault_pack", "none"],
    "weapon": { "ak74": 0.75, "pkm": 0.1, "rpg7": 0.05, "drone_kit": 0.1 }
  },
  "animations": ["idle", "walk", "run", "crawl", "kneel", "prone", "fire_stand", "fire_kneel", "fire_prone",
                 "reload", "dive", "dig", "drone_operate", "help_back", "surrender"],
  "lod_tris": [3000, 800, 200]
}
```

Russiske soldater, territorialforsvaret, Wagner og vinterutgavene lages som egne JSON-filer med samme bygger.

### Rekkefølge

| Runde | Modeller | Hvorfor |
| --- | --- | --- |
| 1 | T-72B3, BMP-2, ukrainsk og russisk infanterist | Dekker de vanligste figurene på slagmarken og tester hele byggeren |
| 2 | Resten av stridsvognfamilien og infanteristridsvognene | Samme bygger med nye tall |
| 3 | Pansrede hjulkjøretøy, lastebiler, MRAP, motorsykler og terrengkjøretøy | Ny familie med hjul |
| 4 | Rør- og rakettartilleri, luftvern | Ny familie med kanoner og utskytere |
| 5 | Droner, helikoptre, fly og skip | Vises mest på avstand, kan være enklere |

### Prompt til Claude Code: modellbyggeren

```text
Les CLAUDE.md og seksjon 16, 17 og 19 i docs/kamp.md, og kapittel 27 i
docs/spilldesign.md. Lag modellbyggeren i Blender.

1. Lag mappene og filene i seksjon 19. Skriptene kjøres med
   blender --background --python og skal ikke trenge noe som må kjøpes.
2. Lag JSON-skjemaer for kjøretøy og soldater og sjekk hver fil mot skjemaet.
3. Lag lib/shapes.py og lib/parts.py med grunnformer og deler, og build_vehicle.py
   som følger de 13 stegene i seksjon 19.
4. Lag lib/materials.py med prosedyriske materialer (maling, kamuflasje, kjennetegn,
   slitasje, gjørme, rust, sot) og lib/bake.py som baker dem til teksturer.
5. Lag build_soldier.py med kropp, skjelett, utrustning, prosedyriske animasjoner og
   baking til teksturer etter seksjon 19.
6. Bygg runde 1: T-72B3 med alle variantene, BMP-2, ukrainsk infanterist 2024 og
   russisk infanterist 2024.
7. Lag bilder av hver modell fra fire vinkler og ovenfra med 45 grader i
   assets/preview/. Se på bildene selv, og sammenlign med referansebilder i
   assets/reference/ hvis de finnes. Juster målene og byggeren til modellene ser
   riktige ut, og skriv hva du endret.
8. Lag utstyrsikonene for runde 1 som bilder fra siden.
9. build_all.py bygger alt på nytt med én kommando. Skriptet som sjekker modellene
   (mål ±2 %, polygoner, navn på deler, lisens) kjøres etter byggingen.

Ingen mennesker i vrakene, ingen skader på soldatene.

Ferdig når: build_all.py bygger runde 1 fra bunnen, alle sjekkene er grønne,
modellene lastes i spillet med tårn som dreier og belter som ruller, og
soldatene animeres med instansiering på nivå 5.
```

## 20. Byggeren for bygninger og landsbyer

Bygningene er det spilleren ser mest av på nivå 4 og 5. Det finnes hundretusener av dem langs fronten, så de kan ikke lages én og én. Løsningen er en byggeklosser-metode i to deler:

- **Moduler i Blender.** Modellbyggeren fra seksjon 19 lager et bibliotek av små deler: veggfelt med vinduer, balkonger, inngangsparti, takflater, gesims, piper, gjerder, porter, garasjer og gassrør. Hver del har ruinversjoner.
- **Montering i spillet.** En generator i TypeScript leser omrisset av hvert hus fra kartdataene, velger byggestil og setter sammen modulene langs veggene. Alle like moduler tegnes med instansiering, så en hel by koster lite.

### Hvor omrissene kommer fra

| Kilde | Hva den gir | Lisens |
| --- | --- | --- |
| OpenStreetMap | Omriss, type (bolig, garasje, kirke, skole, industri), noen ganger etasjer, høyde og takform | ODbL, gratis med kreditering |
| Microsofts åpne bygningsomriss | Omriss fra satellittbilder der OpenStreetMap mangler hus, særlig i landsbyer | ODbL, gratis med kreditering |
| Egen utfylling | Der begge mangler: hus plasseres langs landsbyveier etter vanlig tomtestørrelse | Laget i kode |

Omrissene behandles én gang av scripts/build-map.ts og lagres per kartflis. Krediteringen for OpenStreetMap og Microsoft står på kredittsiden i spillet og i assets/LICENSES.md.

### Byggestiler

Generatoren velger stil fra type, størrelse, etasjer og hvor huset ligger:

| Stil | Kjennetegn | Velges når |
| --- | --- | --- |
| Enebolig i landsby | Én etasje i hvit eller gul mur, valmtak eller saltak av bølgeblikk eller skifer, tre eller fire vinduer mot gaten, uthus og hage bak | Bolig under 150 m² utenfor byene |
| Nyere enebolig | To etasjer, rød eller lys tegl, metalltak | Bolig over 150 m², i forsteder |
| Gruvebyhus i Donbas | Lave rekkehus i murstein for to eller fire familier | Bolig i Donbas, lang og smal |
| Femetasjers blokk (khrusjtsjovka) | Fem etasjer, flatt tak, panel eller murstein, små balkonger, oppganger på langsiden | Bolig på 600 til 1 200 m² i byer, uten etasjetall eller med 4 til 5 |
| Nietasjers blokk | Ni etasjer, panel, lange rader med balkonger, ofte innglasset | Bolig med 8 til 10 etasjer eller stort omriss |
| Høyblokk | 12 til 16 etasjer, punkthus | Høyde eller etasjer over 11 |
| Skole og barnehage | To til tre etasjer, sovjetisk standardtegning i form av H, T eller E | Skole eller barnehage i kartdataene |
| Industri | Store haller med sagtak, piper, siloer, kraner | Industri eller store omriss over 3 000 m² |
| Kirke | Hvit kirke med én til fem kupler i gull, blått eller grønt | Kirke i kartdataene |
| Garasjerekker | Lange rader med lave garasjer i betong og metallporter | Garasjer i kartdataene |
| Jernbanestasjon | Pusset bygning med søyler og tårn i større byer | Stasjon i kartdataene |

To hus i samme stil skal ikke se like ut. Farge på puss og tak, vinduer, gjerde, innglassede balkonger, parabol og hagens form varieres med frø fra husets id.

### Detaljer som gjør det ekte

- Gule gassrør over bakken langs husveggene og over innkjørsler.
- Gjerder i alle former: bølgeblikk, tre, metallstenger og murstein.
- Hager med frukttrær, grønnsaksbed og drivhus av plast.
- Hvitkalkede trestammer langs veiene.
- Strømstolper av betong med ledninger mellom husene.
- Lekeplasser i sovjetisk stil og benker ved oppgangene i blokkområdene.
- Kiosker, busstopp i betong og små butikker langs hovedgaten.

### Skade i fem trinn

Skaden følger slitasjen i provinsen og treff i simuleringen (seksjon 7):

| Trinn | Utseende |
| --- | --- |
| 0 Hel | Som før krigen |
| 1 Lett | Knuste vinduer, plast eller plater for vinduene, sotmerker, hull i taket |
| 2 Middels | Deler av taket borte, hull i veggene, sot over vinduene, brent bil i gaten |
| 3 Tung | Taket borte, øverste etasjer delvis falt sammen, bare vegger igjen på enkelte hus |
| 4 Ruin | Haug av murstein og betong, et hjørne eller en trapp som står igjen |

Hvert trinn er egne moduler. Generatoren bytter modul for modul, så ett hus kan være skadet på én side og helt på den andre. Overgangen skjer med støv og en kort animasjon når et hus blir truffet. Ingen mennesker vises i ruinene.

### Gjenoppbygging

Når et område er frigjort og gjenoppbygd (kapittel 43), går husene tilbake til trinn 0 med nye tak og lysere puss. Det gjør det mulig å se på kartet hvor livet har kommet tilbake.

### Eksempel: femetasjers blokk

```json
{
  "style": "khrushchyovka",
  "floors": 5,
  "floor_height": 2.7,
  "roof": "flat",
  "wall": { "material": ["panel_grey", "brick_white", "brick_red"], "weathering": [0.3, 0.8] },
  "bay_width": 3.2,
  "modules": {
    "window": ["window_2pane", "window_3pane", "window_plastic"],
    "balcony": { "share": 0.6, "types": ["open_rail", "glazed_wood", "glazed_plastic"] },
    "entrance": { "every_m": 15, "type": "canopy_concrete" },
    "roof_items": ["antenna", "vent", "exit_hut"]
  },
  "surroundings": ["playground", "benches", "parking_lot", "trees_poplar"],
  "damage_sets": ["d0", "d1", "d2", "d3", "d4"]
}
```

### Eksempel: enebolig i landsby

```json
{
  "style": "village_house",
  "floors": 1,
  "wall": { "material": ["plaster_white", "plaster_yellow", "plaster_blue", "brick_red"] },
  "roof": { "shape": ["hipped", "gable"], "material": ["corrugated_grey", "slate", "metal_green", "metal_red"] },
  "windows_front": [3, 4],
  "plot": {
    "fence": ["corrugated", "wood", "metal_bars", "brick"],
    "outbuildings": [1, 3],
    "garden": ["fruit_trees", "vegetable_beds", "greenhouse"],
    "gas_pipe": 0.8
  },
  "damage_sets": ["d0", "d1", "d2", "d3", "d4"]
}
```

### Ytelse

- Husene settes sammen per kartflis i en bakgrunnstråd og lagres i minnet mens flisen er synlig.
- Nivå 4 bruker enklere moduler uten balkonger og gjerder. Nivå 3 og lenger ut bruker enkle blokker med fargen og takformen fra stilen.
- Ruiner og skader endrer bare modulene som er truffet, ikke hele flisen.
- Mål: en by på størrelse med Bakhmut før krigen, rundt 15 000 bygninger, tegnes på nivå 4 med 60 bilder i sekundet på Middels.

### Prompt til Claude Code: byggeren for bygninger

```text
Les CLAUDE.md og seksjon 7, 16, 17, 19 og 20 i docs/kamp.md. Lag byggeren for
bygninger og landsbyer. Alt lages i kode eller hentes fra åpne data. Ferdige
modeller for detaljer kan brukes etter kapittel 72 i docs/spilldesign2.md.

1. Utvid scripts/build-map.ts med bygningsomriss fra OpenStreetMap og Microsofts åpne
   bygningsomriss der OpenStreetMap mangler hus. Fyll ut landsbyer uten data med hus
   langs veiene. Lagre omrissene per kartflis med type, etasjer, høyde og takform.
2. Utvid modellbyggeren i Blender med et modulbibliotek: veggfelt med vinduer,
   balkonger, inngangsparti, takflater, gesims, piper, gjerder, porter, garasjer,
   gassrør, strømstolper og lekeplasser, hver med skadetrinn 0 til 4.
3. Lag generatoren i src/render/buildings/ som velger stil etter tabellen i seksjon
   20 og setter sammen modulene langs omrisset, med variasjon fra frø per hus.
4. Tegn like moduler med instansiering, og sett sammen husene per flis i en
   bakgrunnstråd.
5. Skade per modul etter slitasje og treff i simuleringen, med støv og en kort
   animasjon når et hus blir truffet. Gjenoppbygging tilbake til trinn 0.
6. Detaljene i seksjon 20: gassrør, gjerder, hager, hvitkalkede trær, strømstolper,
   kiosker og busstopp.
7. Krediter OpenStreetMap og Microsoft på kredittsiden og i assets/LICENSES.md.

Ingen mennesker i ruinene.

Ferdig når: en landsby og en by vises med riktige stiler fra kartdataene, to
nabohus ser aldri like ut, skadene følger slitasjen modul for modul, og en by med
15 000 bygninger holder 60 bilder i sekundet på nivå 4 på Middels.
```

## 21. Terreng, vegetasjon og bevegelse i terrenget

Terrenget er ikke bakgrunn. Det avgjør hvor fort en enhet kommer fram, hvor den kan gjemme seg og hvor den setter seg fast. Kravet er at alt som beveger seg, oppfører seg som i virkeligheten: lastebiler holder seg på veien, stridsvogner kan kjøre over åkeren men sliter i gjørme og tett skog, og infanteri går langs skogbeltene for å ha dekning. Og det spilleren ser, er det samme som simuleringen regner med.

### Hvordan terrenget lages

| Lag | Kilde | Oppløsning |
| --- | --- | --- |
| Høyde | Copernicus DEM | 30 m, med prosedyrisk detalj ned til 1 m på nivå 5 (grøfter, åkerkanter, små forhøyninger) |
| Arealdekke | ESA WorldCover (åpne data) | 10 m: åker, gress, skog, busker, bebyggelse, vann, våtmark |
| Veier, jernbane, skogbelter, elver, grøfter | OpenStreetMap | Linjer og flater, med veitype og dekke (asfalt, grus, jord) |
| Åkre | OpenStreetMap og WorldCover | Åkerkanter og avling etter region og årstid |
| Jordtype og fuktighet | Regnet i kode fra region, høyde, nærhet til vann og været i spillet | Per 10 m |
| Forsvarsverk, kratre, spor | Simuleringen | Skrives inn som endringer i terrenget mens spillet går |

Alt samles i et **mobilitetskart** per kartflis: et rutenett på 10 x 10 m der hver rute har overflate, vegetasjon, helning, fuktighet og om det finnes vei, grøft, minefelt eller krater. Kartet bygges av scripts/build-map.ts og oppdateres av simuleringen når vær, årstid og kamp endrer det.

### Fire typer framkommelighet

Alle enheter har én av fire typer. Den styrer hvor fort de kommer fram og hvor de kan kjøre:

| Type | Eksempler | Styrke | Svakhet |
| --- | --- | --- | --- |
| Beltekjøretøy, tunge | Stridsvogner, selvdrevet artilleri | Kjører gjennom åker, busker og unge trær | Tunge. Synker i gjørme og myr, kan ikke krysse svake broer |
| Beltekjøretøy, lette | BMP, MT-LB, Bradley, CV90 | God i terrenget, noen kan svømme over rolige elver | Mindre kraft til å bryte gjennom skog |
| Hjulkjøretøy | Lastebiler, BTR, Stryker, MRAP, terrengbiler, motorsykler | Raske på vei | Sliter utenfor vei, setter seg fast i gjørme, kan ikke kjøre gjennom skog |
| Til fots | Infanteri, spesialstyrker, droneoperatører | Kommer fram nesten overalt og kan bruke dekning | Langsomme, sliter i dyp snø og gjørme |

### Fart etter underlag

Farten er snittfart for en enhet på marsj, ikke toppfart. Alle tall er anslag og justeres i fase 10.

| Underlag (km/t) | Tunge belter | Lette belter | Hjul | Til fots |
| --- | --- | --- | --- | --- |
| Asfaltvei | 30 | 35 | 45 | 4,5 |
| Grusvei | 25 | 30 | 30 | 4 |
| Jordvei, tørr | 20 | 25 | 20 | 4 |
| Jordvei, gjørme | 8 | 10 | 5, ofte fast | 2,5 |
| Åker, tørr | 18 | 22 | 12 | 3,5 |
| Åker, gjørme | 6 | 8 | Nesten umulig | 2 |
| Høye avlinger (solsikke, mais) | 15 | 18 | 8 | 2,5 |
| Skogbelte (kryssing) | Bryter gjennom på 1 til 3 minutter | Bryter gjennom på 2 til 5 minutter | Må finne en åpning | Uten problem |
| Tett skog | 3, brøyter seg vei | 2 | Umulig utenfor vei | 2 |
| Myr og våtmark | Umulig utenfor vei | 2, risiko for å sette seg fast | Umulig | 1,5 |
| Snø under 30 cm | 15 | 18 | 15 på vei, 6 utenfor | 3 |
| Dyp snø over 50 cm | 8 | 8 | Bare på brøytet vei | 1,5 |
| By med ruiner | 5 | 5 | 5 | 2 |

I tillegg:

- **Helning** senker farten. Over 25 grader kommer ingen kjøretøy opp, og over 15 grader sliter hjulkjøretøy.
- **Kratre** tar ned farten på åkre og veier etter tettheten. Et pløyd landskap med slitasje over 80 er nesten som gjørme hele året.
- **Grøfter og panserhindringer** må krysses på bestemte steder eller fylles av ingeniører.
- **Veier ødelegges** av trafikk og nedslag. En jordvei som brukes av en hel brigade i gjørmesesongen, blir til en grøft.
- **Natt** gir 70 % fart uten nattkikkert, 90 % med.
- **Dronenett over veien** gir ingen fartsstraff, men vogner med høye antenner må kjøre saktere.

### Sette seg fast

I gjørme, myr og dyp snø kan kjøretøy sette seg fast:

| Type | Sjanse per km i gjørme | Sjanse per km i dyp snø |
| --- | --- | --- |
| Tunge belter | 3 % | 2 % |
| Lette belter | 2 % | 2 % |
| Hjul | 15 % | 10 % |

- Et kjøretøy som sitter fast, står stille til det blir trukket løs. Med et bergingskjøretøy tar det 1 til 3 timer, med et annet kjøretøy av samme type 2 til 6 timer.
- Et kjøretøy som sitter fast i dronesonen, er et lett mål. Mange av vrakene i gjørmesesongen kommer herfra.
- Kjøretøy som kjører i sporene etter det forreste, har halv sjanse for å sette seg fast. I minefelt er det enda viktigere å kjøre i sporene (seksjon 4).

### Hvordan simuleringen bruker dette

Simuleringen flytter fortsatt formasjoner fra provins til provins (seksjon 3), men farten regnes nå fra mobilitetskartet:

1. For hver forbindelse mellom to provinser lager build-map.ts en **mobilitetsprofil**: hvor mange kilometer som går på asfalt, grus, jordvei, åker, skog og myr på den beste ruten for hver av de fire typene.
2. Simuleringen regner tiden som summen av lengde delt på fart for hvert underlag, med årstid, vær, natt, kratre og veiskade.
3. En formasjon går i farten til den tregeste delen. Spilleren kan dele den opp, så stridsvognene kan ta åkeren mens lastebilene tar veien.
4. Sjansen for å sette seg fast trekkes med simuleringens frø per kjøretøygruppe, ikke per kjøretøy, så det ikke koster for mye regnetid.
5. Profilene regnes på nytt når årstiden skifter, når det kommer mye regn eller snø, og når en vei eller bro blir ødelagt.

Det gjør at gjørmesesongen, en ødelagt bro eller en vei full av kratre faktisk bremser en offensiv i spillet, ikke bare på skjermen.

### Veimarsj eller terrengmarsj

Spilleren velger hvordan en formasjon skal flytte seg:

| Ordre | Hva skjer | Pris |
| --- | --- | --- |
| Veimarsj | Alle følger veiene. Raskest | Lang kolonne som er lett å oppdage, sårbar for droner og artilleri på veien |
| Terrengmarsj | Beltekjøretøy og infanteri går over åkrene og langs skogbeltene. Hjulkjøretøy tar veien bak | Tregere, mer slitasje på kjøretøyene, mer drivstoff, men vanskeligere å oppdage |
| Skjult marsj | Bare om natten og i dårlig vær, langs skogbelter og gjennom landsbyer | Mye tregere, men oppdages nesten ikke |

Uten ordre velger spillet selv: veimarsj bak fronten, terrengmarsj i dronesonen.

### Hvordan enhetene beveger seg på kartet

På nivå 4 og 5 finner hver gruppe veien sin i mobilitetskartet. Det er bare grafikk, men det følger de samme reglene som simuleringen.

**Kjøretøy**

- Lastebiler og andre hjulkjøretøy holder seg på veiene og kjører bare ut på åkeren for å snø eller gjemme seg ved et skogbelte.
- Stridsvogner og andre beltekjøretøy kjører på vei når det er trygt og over åkerne når de angriper eller er i dronesonen. De går i kile eller linje over åpne åkre og i kolonne på vei og gjennom åpninger i skogbeltene.
- Når en stridsvogn kjører gjennom et skogbelte, bøyer og knekker de unge trærne seg, og et hull blir stående i skogbeltet. Store trær kjører den rundt.
- I gjørme sakker kjøretøyene ned, slurer med beltene, kaster gjørme bakover og vugger. Et kjøretøy som sitter fast, graver seg ned med beltene til det blir trukket løs med vaier av et bergingskjøretøy.
- I bakker sakker de ned og får mer motorlyd.
- I minefelt kjører de i nøyaktig samme spor som det forreste kjøretøyet eller ingeniørkjøretøyet.

**Soldater**

- Soldater går langs skogbeltene og gjennom landsbyene, og krysser åpne åkre bare når de må, raskt og spredt.
- I dronesonen går de i små grupper på to til fire med avstand, og stopper under trær når en drone høres.
- I gjørme går de tungt og sakte, og i dyp snø i rekke i sporene til den forreste.
- I skyttergraver beveger de seg i graven, ikke over bakken.

**Veivalget**

- Hvert rutenett på 10 m har en kostnad for hver av de fire typene: tid fra fartstabellen, pluss en straff for å være synlig når enheten er i dronesonen eller på skjult marsj.
- Grupper bruker felles veivalg (flow fields), så hundre soldater ikke regner hver sin rute.
- Kjøretøy holder avstand til hverandre, og soldater går i formasjon etter terrenget.

### Spor som blir liggende

| Spor | Hvor | Hvor lenge |
| --- | --- | --- |
| Beltespor | I gjørme, snø og på åkre | Dager i gjørme, til neste snøfall i snø, til innhøsting på åkre |
| Hull i skogbelter | Der stridsvogner har kjørt gjennom | Resten av krigen |
| Ødelagt vei | Der mange kjøretøy har kjørt i gjørme | Til den repareres |
| Støv i lufta | Bak kjøretøy på tørre veier om sommeren | Noen minutter, og det synes langt unna |

Sporene har også en virkning: en fiendtlig drone som ser ferske beltespor, øker sjansen for å oppdage enheten i nærheten (kapittel 10). Om sommeren avslører støvskyer kolonner på lang avstand.

### Vegetasjon gjennom året

| Tid | Åkre | Skogbelter og skog | Virkning |
| --- | --- | --- | --- |
| Vår | Svart jord, sådd | Nakne, så lysegrønne | Lite skjul, mye gjørme |
| Sommer | Høye avlinger, solsikke og mais opptil 2 m | Tett løv | Mest skjul mot droner, høye avlinger skjuler infanteri |
| Høst | Høstet eller brent | Gule og brune, løvet faller | Skjulet forsvinner gradvis |
| Vinter | Snø eller frossen jord | Nakne | Minst skjul. Frossen jord gjør det lettere å kjøre, men vanskeligere å grave |

Skjulet fra vegetasjonen er det samme tallet som brukes i dronesonen (seksjon 5) og i etterretningen (kapittel 10).

### Prompt til Claude Code: terreng og bevegelse

```text
Les CLAUDE.md og seksjon 3, 5, 7, 16, 17 og 21 i docs/kamp.md. Lag terrenget,
vegetasjonen og bevegelsen i terrenget. Alt lages i kode eller fra åpne data.

1. Utvid scripts/build-map.ts med mobilitetskartet: 10 x 10 m per rute med
   overflate, vegetasjon, helning, fuktighet, veitype og dekke, fra Copernicus DEM,
   ESA WorldCover og OpenStreetMap.
2. Mobilitetsprofil for hver forbindelse mellom provinser og hver av de fire typene
   framkommelighet: kilometer per underlag på beste rute.
3. I src/sim: farten regnes fra profilen og fartstabellen i seksjon 21, med årstid,
   vær, natt, kratre og veiskade. Formasjonen går i farten til den tregeste delen,
   og kan deles. Sjansen for å sette seg fast trekkes per kjøretøygruppe med
   simuleringens frø, med berging som tar tid.
4. Ordrene Veimarsj, Terrengmarsj og Skjult marsj med prisene i seksjon 21.
5. Profilene regnes på nytt ved ny årstid, mye regn eller snø, og ødelagte veier og
   broer.
6. I src/render: veivalg i mobilitetskartet med felles veivalg for grupper, der
   hjulkjøretøy holder seg på vei, beltekjøretøy tar åkeren i dronesonen og
   infanteri går langs skogbeltene. Formasjoner etter terrenget.
7. Animasjoner for gjørme (sakke ned, slure, kaste gjørme, vugge), å sitte fast og
   bli trukket løs, bakker, kjøring i sporene i minefelt, og trær som knekker når en
   stridsvogn kjører gjennom et skogbelte.
8. Spor som blir liggende (beltespor, hull i skogbelter, ødelagte veier, støv), og
   at ferske spor gjør det lettere for fienden å oppdage enheten.
9. Vegetasjon gjennom året etter tabellen i seksjon 21, med samme tall for skjul som
   dronesonen og etterretningen bruker.

Ferdig når: en lastebil og en stridsvogn sendt samme vei i gjørmesesongen bruker
merkbart ulik tid og rute, en offensiv i gjørme går tregere i simuleringen enn om
sommeren, et kjøretøy kan sette seg fast og bli trukket løs, og tester bekrefter at
farten i simuleringen er den samme med grafikken av og på.
```

## 22. Det som mangler for full realisme

Målet er at spilleren kan zoome inn hvor som helst langs en front på over 1 000 km, når som helst, og se en ekte kamp i 3D der soldater og kjøretøy beveger seg og kjemper som i virkeligheten. Seksjon 1 til 21 legger grunnmuren. Listen under er alt som må til i tillegg.

Prioritet: **A** må være på plass for at realismen skal holde, **B** bør være med i første utgivelse, **C** kan komme etter utgivelse.

### De tre viktigste punktene

Tre ting avgjør om resten virker. De må løses først.

**1. En taktisk frontlinje inne i provinsene.** I dag eies en provins av én side, med en kontrollprosent. I virkeligheten går fronten langs skogbelter, gjennom landsbyer og over åkre, og den flytter seg noen hundre meter av gangen. Løsningen er et nett av **støttepunkter** i hver provins: stillinger i skogbelter, landsbyer, høyder og veikryss, laget fra mobilitetskartet. Hvert støttepunkt eies av én side. Kontrollprosenten i simuleringen er andelen støttepunkter angriperen har tatt, og de tre linjene i seksjon 4 er tre rekker med støttepunkter. Fronten tegnes mellom støttepunktene og følger terrenget, med en gråsone imellom. Uten dette kan ikke nivå 5 vise hvor kampen faktisk står.

**2. Scenen må kunne bygges opp på et øyeblikk hvor som helst.** Spilleren kan zoome inn på et sted visningen ikke har spilt av før. Da må scenen lages fra tilstanden i simuleringen på under ett sekund: hvilke støttepunkter som eies av hvem, hvilke bataljoner som står hvor, styrke, utstyr, forsvarsverk, slitasje og de siste kamphendelsene. Simuleringen holder derfor en **hendelseshistorikk** per provins for de siste 24 timene, så nye kratre, vrak, branner og røyk er der fra første bilde. En kamp skal se ut som den har pågått en stund, ikke som om den starter når spilleren kommer.

**3. Atferden til soldater og kjøretøy.** Det er bevegelsene som avslører om noe er ekte. Hver gruppe trenger en egen atferd i visningen: dekning, undertrykkende ild, ild og bevegelse, evakuering av sårede, forsyning til fots og rotasjon. Atferden følger kamphendelsene, men fyller inn alt imellom. Det er beskrevet under Soldater og Kjøretøy.

### Simulering og kobling

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Nett av støttepunkter per provins, laget fra skogbelter, landsbyer, høyder og veikryss | Fronten følger terrenget som i virkeligheten, og nivå 5 viser hvor kampen står | A |
| Kontrollprosent = andel støttepunkter tatt, og linjene som rekker av støttepunkter | Simuleringen og bildet sier det samme | A |
| Hendelseshistorikk per provins for 24 timer | Scenen kan bygges opp med spor av kampen som har vært | A |
| Gjenoppbygging av scenen fra tilstanden på under ett sekund | Spilleren kan zoome inn hvor som helst | A |
| Gråsone mellom støttepunktene, med bredde etter dronesonen | Ingenmannsland ser ut og fungerer som i dag | A |
| Fordeling av bataljonene på støttepunkter i stedet for bare ankerpunkter | Soldatene står der stillingene er | A |
| Små angrep på enkeltstøttepunkter med få soldater, slik krigen ofte føres fra 2024 | Infiltrasjon blir synlig som mange små kamper, ikke én stor | A |
| Daglig rytme: mer aktivitet ved daggry og skumring, droner om natten, forsyning om natten | Fronten lever selv når det ikke er store offensiver | B |

### Soldater

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Dekningssystem: punkter i skyttergraver, bak murer, i hull og i ruiner, som soldatene velger | Soldater står aldri ute i det åpne uten grunn | A |
| Undertrykking: soldater under ild ligger lavere, skyter mindre presist og flytter seg ikke | Ild har virkning også når den ikke treffer | A |
| Evakuering av sårede: kamerat hjelper bakover, så båre, kjøretøy eller bakkerobot til sanitetspunktet | Tap vises ekte, med sårede og førstehjelp (seksjon 28) | A |
| Ild og bevegelse: halve laget skyter mens den andre halvdelen flytter seg | Slik angriper infanteri i virkeligheten | A |
| Forsyning til fots: soldater bærer ammunisjon, vann og batterier fram om natten | Det meste av forsyningen nær fronten går slik i dag | B |
| Graving: soldater graver stillinger som vokser over tid, med stokker og nett | Forsvarsverkene i simuleringen blir synlige mens de bygges | B |
| Liv i stillingen: vakt, hvile, radio, droneoperatører under nett, rotasjon om natten | Fronten ser bemannet ut også mellom kampene | B |
| Fanger som føres bakover med hendene bundet foran | Overgivelser får en fortsettelse | B |
| Kroppsspråk etter moral og utmattelse: tunge skritt, hode ned, lengre pauser | Slitne enheter ser slitne ut | B |
| Lyd og lys som atferd: stopp og bli stille når en drone høres, ingen lys om natten | Dronetrusselen synes i hver bevegelse | B |

### Kjøretøy

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Fysikk for kjøretøy: fjæring, helning, vekt som flytter seg ved brems og fart, belter som følger bakken | Kjøretøy ser tunge ut og ligger på terrenget, ikke oppå | A |
| Stillinger med bare tårnet over bakken, og skyt og flytt for artilleri og stridsvogner | Slik brukes stridsvogner og artilleri i dag | A |
| Synlige skader: belte av, brann i motorrommet, tårn som står fast, røyk | Skadede kjøretøy ser skadet ut før de blir vrak | A |
| Røykgranater fra kjøretøyene når de blir truffet eller sikter mot dem | Ekte forsvarsrefleks | B |
| Berging og slep av skadede kjøretøy | Seksjon 21 krever det, og det skjer hele tiden ved fronten | A |
| Lastebiler som losser ved depoter og stillinger | Forsyningen i simuleringen blir synlig | B |
| Infanteristridsvogner som slipper ut soldater bak en dekning og trekker seg | Samvirke mellom kjøretøy og infanteri | A |
| Kjøretøy som gjemmer seg i landsbyer, under nett og i skogbelter når de står stille | Ingen står på åpen åker | A |

### Våpen og ild

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Ekte flytid: artillerigranater bruker 20 til 90 sekunder, raketter få sekunder, glidebomber minutter | Spilleren ser utskytingen lenge før nedslaget, som i virkeligheten | A |
| Lyd som kommer etter lyset, med lydens fart (rundt 340 m i sekundet) | Et nedslag 3 km unna høres 9 sekunder etter at det synes. Det er det som får det til å føles stort | A |
| Riktige baner for hvert våpen: panservernmissiler som stuper ovenfra, FPV-droner som kommer lavt, kastedroner som slipper fra høyden | Hvert våpen kjennes igjen på hvordan det kommer | A |
| Spredning: artilleri treffer i et område, ikke et punkt. Ekte andel bom | Nedslag ser ekte ut, og de fleste skudd treffer ikke | A |
| Luftvern som skyter ned droner og missiler med synlige baner og glimt | Kampen om lufta synes også på nivå 5 | B |
| Helikoptre som stiger opp, skyter raketter i bue og drar | Slik brukes helikoptre ved fronten | B |
| Branner på tørre åkre og i skog etter nedslag om sommeren, som sprer seg med vinden | Store branner er vanlige langs fronten om sommeren | B |

### Droner og elektronisk krigføring

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Riktig antall droner i lufta etter toktene i simuleringen | Lufta over fronten er full av droner fra 2024 | A |
| Rekognoseringsdroner som henger høyt og stille over stillingene | De er alltid der, og spilleren skal kjenne dem igjen | A |
| Store bombedroner om natten med lavt brummende lyd | Et kjennetegn på fronten etter 2024 | B |
| Reledroner og antenner som forlenger rekkevidden | Forklarer hvorfor dronene når så langt | C |
| Støysendere som kupler over kjøretøy og stillinger, med droner som mister kursen | EK blir synlig (seksjon 6) | B |
| Avskjæringsdroner som jakter fiendens droner | Ny type fra 2025 og 2026 | B |
| Bakkeroboter som frakter forsyninger og sårede | Brukes mye fra 2025 | B |
| Soldater som skyter mot droner med hagle og gevær | Det siste forsvaret mot FPV | B |

### Miljø

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Vind som styrer røyk, støv, branner og droner | Alt i lufta beveger seg samme vei | A |
| Bakke som deformeres: kratre, beltespor og gjørmegroper som blir liggende | Slagmarken husker hver kamp (seksjon 7) | A |
| Lys fra branner, lysgranater og munningsflammer som lyser opp omgivelsene om natten | Natt ved fronten er mørk, med sterke punkter av lys | A |
| Snø som legger seg, smelter og blir skitten der det kjøres og skytes | Vinteren ser ekte ut | B |
| Vann i kratre og grøfter etter regn, is om vinteren | Gjørmesesongen ser ut som den er | B |
| Røyksøyler fra byer og branner som synes på lang avstand, også fra nivå 2 og 3 | Spilleren ser hvor det brenner før han zoomer inn | B |
| Sivile spor: forlatte biler, hjemmeløse hunder, vasketøy på snorer i landsbyene nær fronten | Det gjør at det ser ut som et sted der folk har bodd | C |

### Lyd

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Forsinkelse med avstand og demping med terreng, skog og bygninger | Lyden kommer fra riktig sted til riktig tid | A |
| Ekko i byer og mellom høyder | Byslag høres annerledes enn kamp på åpen åker | B |
| Mange lag: fjern rumling, nær skyting, droner, motorer, vind, regn | Lydbildet blir tett uten å bli støy | A |
| Radiosamband med korte meldinger på ukrainsk og russisk, laget med åpen talesyntese der lisensen tillater bruk i spill | Gir liv uten å spille inn stemmer | C |

### Kamera og presentasjon

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Strømming av terreng, bygninger og vegetasjon med lasting i forkant når spilleren zoomer | Uavbrutt zoom fra nivå 1 til 5 hvor som helst | A |
| Knapp for å hoppe til den hardeste kampen nå, og et kart over aktivitet langs fronten | Spilleren finner de beste kampene på sekunder | A |
| Slagkamera som selv velger gode vinkler og følger viktige hendelser | Gir film-følelse uten at spilleren må styre kameraet | B |
| Reprise av de siste ti minuttene av et slag fra hendelseshistorikken | Spilleren kan se et gjennombrudd han gikk glipp av | B |
| Fotomodus med kamerafilter (vanlig, drone, varmekamera) | Spillerne deler bilder | B |

### Ytelse og teknikk

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Tegning styrt av skjermkortet: utvalg av synlige objekter og detaljnivå regnes på skjermkortet | Nødvendig for tusenvis av soldater, trær og hus samtidig | A |
| Terreng med clipmaps og virtuelle teksturer | Detaljert bakke uten å bruke alt minnet | A |
| Veivalg og atferd i WebAssembly i egne tråder | Tusenvis av soldater kan finne vei uten å bremse bildet | A |
| Minnebudsjett og forhåndsbygde fliser for fronten | Dataene for fronten i full detalj blir store. De må lastes del for del | A |
| Ytelsestester i CI med faste referansescener | Ytelsen faller ikke uten at noen merker det | A |

### Innhold

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Alle kjøretøymodeller fra kapittel 27 med varianter per år | Det spilleren ser, er utstyret enheten faktisk har | A |
| Uniformer og utrustning per side og år | Soldatene endrer seg gjennom krigen | A |
| Skilt, butikknavn og veiskilt med kyrillisk tekst laget i kode | Byene ser ukrainske ut, ikke generiske | B |
| Vrak fordelt langs veiene der det har vært harde kamper tidligere i krigen | Scenariene fra 2023 og senere starter med en slagmark som allerede har historie | B |

### Kvalitet og grenser

| Hva | Hvorfor | Pri |
| --- | --- | --- |
| Bildetester: referansescener med fast frø sammenlignes med forrige versjon etter hver endring | Grafikken blir ikke dårligere uten at noen merker det | A |
| Sjekkliste for seksjon 28 på nivå 5: blod og tap som beskrevet, ingen barn, ingen mål mot sivile, symboler etter periode og innstilling | Jo mer realistisk, jo viktigere er grensene | A |
| Testspillere som sier hva som ser falskt ut | Det man selv har laget, ser man ikke feilene i | B |

### Vertikalt utsnitt først

Alt over på hele fronten på én gang er for mye. Den sikreste veien er et **vertikalt utsnitt**: ett område på rundt 10 x 10 km bygges ferdig med alt, før resten av fronten.

- **Forslag:** området rundt Robotyne i juni 2023. Det har skogbelter, minefelt, en landsby, tre forsvarslinjer, mekaniserte angrep og infiltrasjon, så nesten alle systemene blir testet.
- **Mål:** en spiller som ikke vet hva spillet er, ser et opptak fra utsnittet og tror det er et nytt, stort spill.
- **Når utsnittet holder,** bruker resten av fronten de samme generatorene og systemene. Det er dataene som er forskjellige, ikke koden.

### Prompt til Claude Code: støttepunkter og scenegjenoppbygging

De to første av de tre viktigste punktene kan gjøres nå. Det tredje (atferden) bygger på dem.

```text
Les CLAUDE.md og seksjon 1, 4, 7, 14, 21 og 22 i docs/kamp.md.

1. Utvid scripts/build-map.ts med et nett av støttepunkter per provins, laget fra
   mobilitetskartet: stillinger i skogbelter, landsbyer, høyder og veikryss. Ordne
   dem i tre rekker mot hver nabo, som de tre linjene i seksjon 4.
2. I src/sim: hvert støttepunkt eies av én side. Kontrollprosenten blir andelen
   støttepunkter angriperen har tatt, og linesTaken følger rekkene. Bataljonene
   fordeles på støttepunktene. Små angrep på enkeltstøttepunkter skal være mulig.
3. Frontlinjen tegnes mellom støttepunktene og følger terrenget, med en gråsone
   etter bredden på dronesonen.
4. Hendelseshistorikk per provins for de siste 24 timene, i en ringbuffer.
5. I src/render: bygg opp scenen på nivå 5 fra tilstanden og historikken på under
   ett sekund, med kratre, vrak, branner og røyk fra de siste timene, så kampen ser
   ut som den har pågått en stund.
6. Knapp for å hoppe til den hardeste kampen nå, og en kartmodus med aktivitet
   langs fronten.

Ferdig når: man kan zoome inn på et tilfeldig sted langs fronten og se en scene som
stemmer med simuleringen på under ett sekund, fronten følger skogbelter og
landsbyer, og tester bekrefter at kontrollprosenten er lik andelen tatte
støttepunkter.
```

## 23. Atferd: hvordan soldater og kjøretøy tenker

Denne seksjonen beskriver kampkoreografien fra seksjon 14 i detalj. Den styrer hver figur på nivå 4 og 5. Koreografien er bare grafikk og endrer aldri simuleringen, men den skal se ut som om hver soldat og hvert mannskap tar egne, fornuftige valg.

### To typer handlinger

| Type | Hva | Eksempel |
| --- | --- | --- |
| Må skje | Kamphendelser fra simuleringen. De skal skje på riktig sted, med riktig enhet og innenfor tidsvinduet | En FPV-drone ødelegger en Bradley kl. 05:12. Støttepunkt 3 tas kl. 05:40 |
| Fyll | Alt annet koreografien finner på for å få det til å se ekte ut | Hvor laget går, hvem som skyter, hvem som lader, når noen tar dekning |

Hendelsene har et tidsvindu på ±10 minutter spilltid. Koreografien planlegger baklengs: skal støttepunktet tas kl. 05:40, må angriperne starte framrykkingen tidsnok til å nå graven innen vinduet. Hvis det ikke rekker (for eksempel fordi spilleren zoomet inn sent), skjules det som ikke rekker, bak røyk, i en skyttergrav eller utenfor bildet. Figurer hopper aldri.

### Hierarkiet i koreografien

| Nivå | Hvem | Bestemmer |
| --- | --- | --- |
| Tropp | En tropp på 3 til 4 lag, eller 3 til 4 kjøretøy | Mål, retning og tidsplan ut fra kamphendelsene. Hvem som angriper og hvem som dekker |
| Lag | 4 til 10 soldater, eller ett kjøretøy med mannskap | Neste dekning, ild og bevegelse, når laget går og når det stopper |
| Soldat | Én figur | Hvilken dekning, hvilken stilling (stå, knele, ligge), når han skyter, lader eller dukker |

Troppen tenker hvert 10. spillminutt, laget hvert minutt og soldaten flere ganger i sekundet. Det holder regnetiden nede.

### Hvordan et lag velger

Hvert lag velger handling ved å gi poeng til alle mulighetene og ta den beste (utility AI). Poengene bygger på:

| Faktor | Virkning |
| --- | --- |
| Oppdrag fra troppen | Angrip, hold, dekk, trekk tilbake, forsyn, hvil |
| Tid til neste må-skje-hendelse | Jo nærmere, jo viktigere er det å være på plass |
| Dekning | Avstand til nærmeste gode dekning og hvor god den er mot fienden |
| Undertrykking | Hvor mye ild laget er under. Høy undertrykking gir dekning og liten bevegelse |
| Dronetrussel | Droner hørt eller sett. Gir stopp under trær, spredning eller skyting mot dronen |
| Moral og utmattelse | Fra bataljonen i simuleringen. Lav moral gir forsiktigere valg og kortere byks |
| Synlighet | Åpent terreng, dagslys, støv og spor. Laget vil helst bevege seg der det ikke synes |

### Hvordan en soldat oppfører seg

**Dekning.** Kartet har dekningspunkter i skyttergraver, bak murer, i kratre, ved skogkanter og i ruiner, laget fra mobilitetskartet og bygningene. Hvert punkt har retningen det gir dekning mot. Soldaten velger det nærmeste punktet som gir dekning mot der fienden er, og som ikke allerede er tatt.

**Undertrykking.** Hver soldat har en verdi fra 0 til 100. Kuler og nedslag i nærheten øker den, og den faller sakte når det blir roligere.

| Undertrykking | Oppførsel |
| --- | --- |
| 0 til 30 | Normal. Skyter presist, beveger seg mellom dekninger |
| 30 til 60 | Lavere. Kneler eller ligger, skyter i korte salver, beveger seg bare når laget bykser |
| 60 til 90 | Ligger flatt i dekning, skyter sjelden og uten å sikte |
| Over 90 | Beveger seg ikke. Venter til ilden letter eller laget trekker seg |

**Ild og bevegelse.** Når laget angriper, deler det seg i to. Den ene halvdelen skyter mot fienden mens den andre bykser 20 til 50 meter fram til neste dekning. Så bytter de. Maskingeværet holder seg bak og skyter hele tiden.

**Skyting.** Soldaten skyter bare når han har noe å skyte mot: en fiende han ser, en stilling laget har fått melding om, eller undertrykkende ild mot en kjent stilling. Han lader når magasinet er tomt, helst i dekning. Mesteparten av skuddene bommer, som i virkeligheten.

**Tap.** Når simuleringen gir tap til bataljonen, velger koreografien soldater i laget som er utsatt (i det åpne, nær et nedslag). Noen blir truffet og faller. Sårede roper på sanitet, kamerater drar dem i dekning og gir førstehjelp, og de evakueres bakover. Falne blir liggende etter reglene i seksjon 28. Antallet i laget synker med én.

### Hvordan kjøretøy oppfører seg

| Kjøretøy | Oppførsel |
| --- | --- |
| Stridsvogn | Står i en stilling med bare tårnet over bakken, eller bak et skogbelte. Skyter 2 til 3 skudd og flytter seg 100 til 300 meter før neste. Kjører fram bare sammen med infanteri. Ved dronealarm rygger den inn under trær eller i en bygning. Slipper røyk når den blir siktet på eller truffet |
| Infanteristridsvogn | Kjører soldatene fram til siste dekning før stillingen, ofte et skogbelte 200 til 400 meter unna. Slipper dem ut bak og bruker maskinkanonen mot stillingen mens laget angriper. Trekker seg når laget er inne |
| Artilleri | Kjører inn i en stilling, skyter et oppdrag og kjører ut igjen før motbatteriilden kommer. Rørartilleri innen 5 til 10 minutter, rakettartilleri innen 2 til 5 minutter |
| Lastebil | Kjører på vei til et depot eller en losseplass bak fronten, losser og kjører tilbake. Om natten nærmere fronten, uten lys |
| Bergingskjøretøy | Kjører til kjøretøy som sitter fast eller er skadet, fester vaier og trekker dem bakover |
| Ambulanse og bakkerobot | Kjører fra et sanitetspunkt fram til et møtepunkt bak fronten, og tilbake |

### Hvordan droneteam oppfører seg

- Operatøren sitter i en kjeller, et hull med tak eller under nett, 2 til 10 km bak fronten.
- Dronen letter fra et annet sted enn operatøren, flyr langs skogbelter og stuper mot målet.
- Rekognoseringsdronen henger høyt over fiendens stillinger i lang tid og flyr hjem når batteriet er lavt.
- Etter mange tokter fra samme sted flytter teamet seg, fordi fienden leter etter det.

### Hvordan forsvarere oppfører seg

- Forsvarerne er i stillingene sine med vakter som ser utover og resten i dekning.
- Når artilleriet kommer, går alle i dekning under stokketak og i bunkere.
- Når ilden flytter seg bakover, kommer de opp og skyter mot angriperne som rykker fram.
- Når stillingen er i ferd med å falle (kontrollen nærmer seg grensen for neste linje), trekker de seg langs graven eller skogbeltet til neste stilling, med noen som dekker.
- De styrer droner mot angriperne og ber om artilleri mot kjente framrykkingsruter.

### Eksempel: angrep på et støttepunkt ved Robotyne

Simuleringen har et slag i en provins sør for Orikhiv. Ukrainsk side angriper med en mekanisert bataljon. Russisk side forsvarer støttepunkt 3, et skogbelte med skyttergrav, med en infanteripeleton. Kamphendelsene for timen 05:00 til 06:00 gir blant annet: artilleri mot støttepunkt 3, en Bradley skadet av FPV kl. 05:12, ukrainsk tap av to soldater, russisk tap av tre soldater, støttepunkt 3 tatt kl. 05:40.

| Tid | Hva spilleren ser |
| --- | --- |
| 04:30 | En ukrainsk rekognoseringsdrone henger høyt over skogbeltet. Russiske vakter ser utover fra graven. Resten ligger i dekning |
| 04:50 | Ukrainsk artilleri slår ned langs skogbeltet. Røyk og jord. Forsvarerne går under stokketaket |
| 05:00 | To Bradley-er kjører fra et skogbelte 1,5 km unna over åkeren, i sporene fra et ingeniørkjøretøy gjennom minefeltet. Støv bak dem |
| 05:05 | Artilleriet flytter seg bakover. Forsvarerne kommer opp og skyter mot kjøretøyene. Lysspor i morgenlyset |
| 05:08 | Bradley-ene stopper bak en dekning 300 m fra skogbeltet. Soldatene går ut bak og legger seg. Maskinkanonene skyter mot graven |
| 05:12 | En russisk FPV-drone kommer lavt over åkeren og treffer den ene Bradley-en. Glimt og røyk. Den slipper røyk, mannskapet går ut bak og kjøretøyet trekker seg sakte bakover (skadet, ikke ødelagt) |
| 05:15 til 05:35 | To ukrainske lag angriper med ild og bevegelse. Den ene halvdelen skyter, den andre bykser fram til et krater eller en gammel grøft. Maskingeværet ligger bak og skyter mot graven. To soldater blir truffet. Kamerater drar dem i dekning, gir førstehjelp og får dem bakover mot Bradley-en |
| 05:30 | Russiske forsvarere i den ene enden av graven trekker seg langs skogbeltet mot neste stilling. Tre blir truffet. To blir dratt bakover av kamerater, én blir liggende i graven |
| 05:40 | Første lag er inne i graven. Det skifter farge. De sjekker graven og legger seg i dekning mot neste skogbelte |
| 05:50 | Russisk artilleri slår ned rundt det tapte skogbeltet. De ukrainske soldatene er nede i graven. En evakueringsrobot kjører fram til Bradley-en |

Alle må-skje-hendelsene skjer innenfor vinduet. Alt annet er fyll, men det følger reglene over. Neste gang samme slag spilles med et annet frø, går lagene andre veier og bruker andre dekninger.

### Tall for atferden

Alle er anslag og justeres i fase 10 etter hvordan det ser ut.

| Verdi | Tall |
| --- | --- |
| Lengde på byks for infanteri | 20 til 50 m |
| Tid i åpent terreng per byks | Under 10 sekunder |
| Avstand der infanteri går ut av kjøretøyet | 200 til 400 m fra målet |
| Skudd før en stridsvogn flytter seg | 2 til 3 |
| Tid før artilleriet kjører ut etter et oppdrag | 5 til 10 min (rør), 2 til 5 min (rakett) |
| Undertrykking fra et nedslag innen 30 m | +40 |
| Undertrykking fra en maskingeværsalve innen 5 m | +15 |
| Fall i undertrykking per sekund uten ild | −2 |
| Hvor mange skudd som treffer | Under 1 % for gevær på over 200 m (anslag) |

### Tester

- Alle må-skje-hendelser skjer innenfor vinduet i 1 000 tilfeldige slag.
- Ingen figur hopper eller flytter seg fortere enn typen sin kan.
- Ingen soldat står i det åpne i mer enn 10 sekunder når en drone er hørt i nærheten.
- Antallet figurer i et lag er alltid lik styrken i simuleringen, rundet av.
- Koreografien endrer ikke GameState (samme test som i seksjon 11).
- Ytelse: 1 000 soldater og 100 kjøretøy med full atferd på nivå 5 holder 60 bilder i sekundet på Middels.

### Prompt til Claude Code: atferd

```text
Les CLAUDE.md og seksjon 1, 6, 14, 21, 22 og 23 i docs/kamp.md. Lag atferden i
kampkoreografien på nivå 4 og 5.

1. Hierarki for tropp, lag og soldat, der troppen tenker hvert 10. spillminutt,
   laget hvert minutt og soldaten flere ganger i sekundet.
2. Må-skje-hendelser fra simuleringen med tidsvindu på ±10 minutter og
   baklengs planlegging. Det som ikke rekker, skjules bak røyk, i en grav eller
   utenfor bildet. Figurer hopper aldri.
3. Utility AI for lagene med faktorene i seksjon 23.
4. Dekningspunkter fra mobilitetskartet og bygningene, med retning, og valg av
   dekning for hver soldat.
5. Undertrykking per soldat med tabellen og tallene i seksjon 23.
6. Ild og bevegelse, skyting, lading og tap etter seksjon 28: treff, sårede, førstehjelp,
   evakuering og falne.
7. Atferd for stridsvogner, infanteristridsvogner, artilleri, lastebiler,
   bergingskjøretøy, ambulanser, bakkeroboter, droneteam og forsvarere etter seksjon
   23.
8. Kjør veivalg og atferd i WebAssembly i egne tråder.
9. Lag eksempelet ved Robotyne som en fast testscene med fast frø, og testene i
   seksjon 23.

Ferdig når: eksempelet ved Robotyne kan spilles av og ser ut som tabellen i seksjon
23, alle testene passerer, og 1 000 soldater og 100 kjøretøy med full atferd holder
60 bilder i sekundet på Middels.
```

## 24. Øktplan: fra prompt til vertikalt utsnitt ved Robotyne

Denne seksjonen setter alle promptene for kamp og grafikk (seksjon 13, 15, 18, 19, 20, 21, 22, 23, 25 og 26) i riktig rekkefølge. Målet er ett lite område som ser ferdig ut før resten av fronten bygges. Alt lages av Claude Code og er gratis, som i seksjon 17.

### Utsnittet

| Hva | Verdi |
| --- | --- |
| Område | Omtrent 10 x 10 km sør for Orikhiv, med Robotyne, skogbeltene rundt og veien mot Tokmak |
| Tid | Juni 2023, sommer, tørr åker, morgenlys |
| Sider | En ukrainsk mekanisert bataljon angriper, en russisk forsvarsstilling med støttepunkter, minefelt og artilleri bak |
| Kjøretøy | Bradley, Leopard 2A6, minerydder og ingeniørkjøretøy på ukrainsk side. T-72B3, BMP-2 og artilleri på russisk side. Listen kan justeres |
| Soldater | Én ukrainsk og én russisk soldatmodell med utstyr fra 2023 |
| Bygninger | Landsbyhus, gårdsbygg og noen murbygg i Robotyne |
| Fil | scenarios/slice\_robotyne.json, med fast frø |

Resten av kartet kan være enkelt mens utsnittet bygges. Det er bare utsnittet som må holde nivå 5.

### Rekkefølgen

| Økt | Hva | Seksjon | Bygger på | Omtrent antall Claude Code-økter |
| --- | --- | --- | --- | --- |
| 1 | Kampsimuleringen (fase 3b) | 13 | Fase 1 til 3 | 2 til 4 |
| 2 | Terreng og mobilitet for utsnittet, og testen av Godot 4 mot Three.js med teksturer, gress og trær (72.7 i docs/spilldesign2.md) | 21 | Økt 1 | 2 til 3 |
| 3 | Zoomnivå 1 til 4, plater og kampmåler (fase 3c), med kartanimasjonene i 25.14 | 15 og 25 | Økt 1 og 2 | 2 til 3 |
| 4 | Støttepunkter og scenerekonstruksjon | 22 | Økt 1 til 3 | 2 til 3 |
| 5 | Grafikkmotoren for nivå 5 (fase 3d): landskap, vegetasjon, lys, miljøanimasjonene i 25.13 | 18 og 25 | Økt 2 og 3 | 3 til 5 |
| 6 | Modellbyggeren: kjøretøy og soldater for utsnittet, med felles skjelett | 19 | Økt 5 | 3 til 5 |
| 7 | Bygningene i Robotyne | 20 | Økt 5 | 1 til 2 |
| 8 | Animasjoner: alle A-klipp for infanteri og mannskaper, prosedyrene for kjøretøy, droner og effekter | 25 | Økt 6 | 3 til 6 |
| 9 | Atferd | 23 | Økt 4, 7 og 8 | 3 til 5 |
| 10 | Lyd: alle A-lyder, lydmotoren, blanding etter zoomnivå og stemmer | 26 | Økt 8 og 9 | 2 til 4 |
| 11 | Finpuss, ytelse og Godot-beslutningen | 14, 16 og 17 | Alle | 2 til 3 |

Til sammen 25 til 43 Claude Code-økter for utsnittet.

Økt 6 og 7 kan gjøres i hvilken som helst rekkefølge. Antall økter er anslag og avhenger av hvor mye som må rettes.

### Hva du ser etter etter hver økt

| Økt | Sjekk selv | Ferdig når |
| --- | --- | --- |
| 1 | Kjør slaget ved Robotyne i simuleringen uten grafikk. Ser tapene og tempoet rimelige ut sammenlignet med kalibreringen i seksjon 12? | Alle tester i seksjon 11 og 13 passerer, og samme frø gir samme resultat |
| 2 | Se på mobilitetskartet som fargekart. Er skogbeltene, veiene og minefeltene der de skal være? Går stridsvogner saktere i skog enn på åker? | Fartstabellen i seksjon 21 stemmer i testene, og simuleringen bruker mobilitetsprofilene |
| 3 | Zoom fra oversikt til nivå 4. Skifter platene jevnt? Viser kampmåleren grønn når du vinner? Flytter fronten seg jevnt? | Zoomen går uten hakk, kampmåleren følger formelen i seksjon 14, og kartanimasjonene med pri A finnes |
| 4 | Spol et slag fram og tilbake. Endrer kontrollen seg når støttepunkter tas? Ser scenen lik ut når du zoomer inn midt i et slag? | Kontroll i prosent er alltid lik andelen støttepunkter, og scenen kan bygges opp fra tilstand og hendelser |
| 5 | Zoom ned til nivå 5 over utsnittet uten tropper. Ser åkrene, skogbeltene og lyset ut som bilder fra området? Beveger korn og trær seg i vinden? | Referansescenene i seksjon 16 er sammenlignet side om side, og nivå 5 holder 60 bilder i sekundet på Middels |
| 6 | Se hver modell på nært hold. Ser de ut som de ekte kjøretøyene og utstyret fra 2023? | Modellkravene i seksjon 17 og de fem rundene i seksjon 19 er gjennomført |
| 7 | Fly over Robotyne. Står husene der de står i virkeligheten, og ser skadene troverdige ut? | Alle fotavtrykk i utsnittet har bygning, og de fem skadetrinnene virker |
| 8 | Se galleriet med alle A-klipp. Glir føttene? Ser overgangene naturlige ut? Stamper stridsvognen i terrenget og spinner hjulene i gjørme? | Alle A-animasjoner i seksjon 25 finnes, og testene i 25.18 passerer |
| 9 | Se eksempelet ved Robotyne fra 04:30 til 05:50. Ligner det tabellen i seksjon 23? Oppfører soldatene seg som soldater? | Testene i seksjon 23 passerer |
| 10 | Se eksempelet med hodetelefoner og lukk øynene. Hører du hvor dronen og artilleriet kommer fra? Kommer lyden fra nedslag langt unna litt etter glimtet, som den skal? | Alle A-lyder i seksjon 26 finnes, og testene i 26.15 passerer |
| 11 | Spill utsnittet fra start til slutt. Er det imponerende? Hva skurrer? | Kvalitetsportene i seksjon 17 er bestått, og beslutningen om Three.js eller Godot er tatt og skrevet i docs/status.md |

### Slik kjører du en økt

1. Start en ny Claude Code-økt for hver rad i tabellen, slik at den starter med ren kontekst.
2. Lim inn øktstarten under, og deretter prompten fra seksjonen som hører til.
3. La Claude Code lage en plan først og les den før den begynner å kode.
4. Når økten er ferdig, kjør testene og se selv etter punktene i tabellen over.
5. Be Claude Code oppdatere docs/status.md og lagre arbeidet i git før du lukker økten.
6. Hvis noe ikke virker etter to forsøk, be om en kort forklaring av problemet i docs/status.md og ta det i neste økt.

### Hvis noe går galt

| Problem | Hva du gjør |
| --- | --- |
| Nivå 5 holder ikke 60 bilder i sekundet | Senk til grafikknivå Lav i utsnittet og fortsett. Ta ytelsen i økt 9 |
| Modellene ser for enkle ut | Kjør flere runder i modellbyggeren (seksjon 19) før atferden. Atferd på stygge modeller ser verre ut enn det er |
| Simuleringen og grafikken er uenige | Simuleringen har alltid rett. Rett koreografien, aldri simuleringen |
| WebGPU klarer ikke målet etter økt 5 | Godot-testen fra økt 2 er grunnlaget. Flytt visningen for nivå 4 og 5 til Godot før økt 6 |
| Økten blir for stor | Del prompten i to og kjør dem som egne økter |

### Etter utsnittet

Når økt 11 er bestått, bygges resten av fronten med de samme verktøyene: mobilitetskart, bygninger og støttepunkter for alle provinser, og flere kjøretøy og soldatmodeller. Deretter fortsetter faseplanen med fase 4 til 11 i hovedfanen.

### Øktstart til Claude Code

```text
Les CLAUDE.md, docs/status.md og seksjon 1, 11, 14, 17 og 24 i docs/kamp.md.
Vi bygger det vertikale utsnittet ved Robotyne i juni 2023 (seksjon 24).
Denne økten er økt [nummer]: [navn fra tabellen i seksjon 24].

Regler:
- Simuleringen endres bare i økt 1, 2 og 4. Grafikken endrer aldri GameState.
- Alt er gratis og lages av deg. Ingen kjøpte modeller eller teksturer.
  Alle ressurser føres i assets/LICENSES.md.
- Følg seksjon 28 (PEGI 18) for blod, sårede, falne og symboler.
  Barn vises aldri.
- Lag en plan først og vent på at jeg godkjenner den.
- Kjør alle tester før du sier at du er ferdig.
- Oppdater docs/status.md med hva som er gjort, hva som mangler og hva
  neste økt bør vite.

Prompten for denne økten følger under.
```

## 25. Animasjonskatalog

Dette er den fullstendige listen over animasjoner i spillet. Seksjon 6 sier hvilke kamphendelser som finnes. Seksjon 23 sier hvordan figurene velger hva de gjør. Denne seksjonen sier hvilke bevegelser som må lages for at det skal se ekte ut.

### Slik leses katalogen

| Kolonne | Betydning |
| --- | --- |
| ID | Fast navn i koden og i filene, for eksempel INF-L04 |
| Type | **Løkke** gjentas så lenge tilstanden varer. **Én gang** spilles fra start til slutt. **Overgang** binder to tilstander sammen. **Prosedyre** regnes ut i sanntid i stedet for å være et ferdig klipp |
| Lengde | Omtrentlig lengde i sekunder. Løkker har lengden på én runde |
| Pri | **A** trengs i utsnittet ved Robotyne. **B** trengs for hele fronten (milepæl 3). **C** kan komme senere |

Alle soldater bruker samme skjelett, slik at hvert klipp virker for begge sider og alle utstyrsvarianter. Utstyret er forskjellig, bevegelsene er de samme.

### Det som aldri lages

Dette følger av seksjon 28 og sjekkes av en test:

- Barn i noen form.
- Mishandling, tortur eller henrettelse av fanger.
- Seksuell vold.
- Lemlestelse og avrevne kroppsdeler.
- Sakte film eller repriser av drap.
- Nazistiske symboler og andre hatsymboler.

Treff, sårede, førstehjelp, evakuering og falne har egne animasjoner i 25.20.

### 25.1 Infanteri: bevegelse

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-L01 | Stå, våpen lavt, puster | Løkke | 4 | A |
| INF-L02 | Gå, våpen lavt | Løkke | 1,1 | A |
| INF-L03 | Gå, våpen klart (patrulje) | Løkke | 1,2 | A |
| INF-L04 | Løpe med våpen | Løkke | 0,7 | A |
| INF-L05 | Sprinte bøyd mellom dekninger | Løkke | 0,6 | A |
| INF-L06 | Gå krumbøyd | Løkke | 1,3 | A |
| INF-L07 | Krype på knær og hender | Løkke | 1,6 | A |
| INF-L08 | Åle seg framover liggende | Løkke | 2,0 | A |
| INF-L09 | Gå bakover med våpenet mot fienden | Løkke | 1,3 | A |
| INF-L10 | Sidesteg venstre og høyre | Løkke | 1,0 | B |
| INF-L11 | Snu på stedet 90 og 180 grader | Én gang | 0,6 | A |
| INF-L12 | Gå bøyd i skyttergrav | Løkke | 1,3 | A |
| INF-L13 | Klatre ut av grav eller krater | Én gang | 1,5 | A |
| INF-L14 | Hoppe ned i grav eller krater | Én gang | 0,9 | A |
| INF-L15 | Ta seg over lav mur eller stokk | Én gang | 1,2 | B |
| INF-L16 | Gå i gjørme, tunge steg | Løkke | 1,5 | B |
| INF-L17 | Gå i dyp snø | Løkke | 1,6 | B |
| INF-L18 | Vasse i vann | Løkke | 1,8 | C |
| INF-L19 | Gå med tung last (ammunisjonskasse, drone, sandsekk) | Løkke | 1,4 | A |
| INF-L20 | Hjelpe kamerat bakover, to figurer synkront, arm over skulderen | Løkke | 1,6 | A |
| INF-L21 | Gå ned og opp trapp til kjeller eller bunker | Én gang | 2,0 | B |
| INF-L22 | Gå gjennom dør eller hull i vegg | Én gang | 1,2 | B |

### 25.2 Infanteri: stillinger og overganger

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-P01 | Stå til knele | Overgang | 0,5 | A |
| INF-P02 | Knele til stå | Overgang | 0,5 | A |
| INF-P03 | Knele til ligge | Overgang | 0,8 | A |
| INF-P04 | Ligge til knele | Overgang | 0,8 | A |
| INF-P05 | Kaste seg ned fra løp | Overgang | 0,7 | A |
| INF-P06 | Komme seg raskt opp fra liggende til løp | Overgang | 0,8 | A |
| INF-P07 | Rulle til siden liggende | Én gang | 0,9 | B |
| INF-P08 | Kneling, løkke | Løkke | 4 | A |
| INF-P09 | Liggende, løkke | Løkke | 5 | A |
| INF-P10 | Sitte med ryggen mot grav eller vegg | Løkke | 6 | A |

### 25.3 Infanteri: våpen

Sikte, skyte og lade finnes i tre stillinger: stående, knelende og liggende. Tabellen viser én rad per handling, og hver rad er tre klipp.

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-W01 | Sikte med gevær (3 stillinger) | Løkke | 3 | A |
| INF-W02 | Enkeltskudd med rekyl (3 stillinger) | Én gang | 0,3 | A |
| INF-W03 | Kort salve (3 stillinger) | Én gang | 0,8 | A |
| INF-W04 | Bytte magasin (3 stillinger) | Én gang | 2,5 | A |
| INF-W05 | Funksjonsfeil, rette våpenet | Én gang | 2,0 | B |
| INF-W06 | Skyte over kant uten å sikte (undertrykt) | Én gang | 1,2 | A |
| INF-W07 | Lene ut fra hjørne venstre og høyre og skyte | Én gang | 1,5 | B |
| INF-W08 | Hagle mot drone: sikte opp, skyte, følge dronen | Én gang | 2,0 | A |
| INF-W09 | Kaste håndgranat stående, knelende og over kant | Én gang | 1,8 | A |
| INF-W10 | Granatkaster under løpet: lade og skyte | Én gang | 2,5 | B |
| INF-W11 | Maskingevær: legge seg, sette ned tofot | Overgang | 1,5 | A |
| INF-W12 | Maskingevær: salver | Løkke | 1,0 | A |
| INF-W13 | Maskingevær: bytte belte | Én gang | 4 | A |
| INF-W14 | Maskingevær: bytte løp | Én gang | 5 | B |
| INF-W15 | Maskingevær: ta opp og flytte | Overgang | 1,5 | A |
| INF-W16 | RPG-7: legge an, sjekke bak, skyte | Én gang | 3 | A |
| INF-W17 | RPG-7: lade ny granat | Én gang | 4 | B |
| INF-W18 | Engangs panserværn (NLAW, AT4): klargjøre, skyte, legge fra seg røret | Én gang | 5 | A |
| INF-W19 | Javelin: sette opp siktet, sikte lenge, skyte | Én gang | 8 | B |
| INF-W20 | Panserværnsrakett på stativ (Stugna, Kornet): operatør sikter og styrer | Løkke | 6 | B |
| INF-W21 | Snikskytter: ligge stille, skyte, lade om bolten | Én gang | 3 | B |
| INF-W22 | Snikskytter: krype bakover og bytte stilling | Én gang | 6 | C |
| INF-W23 | Bombekaster: slippe granat, dukke, ta neste | Løkke | 3 | A |
| INF-W24 | Bombekaster: justere og flytte | Én gang | 6 | B |
| INF-W25 | Automatisk granatkaster (AGS-17, Mk 19): skyte salver | Løkke | 1,5 | B |
| INF-W26 | Bærbart luftvern (Stinger, Igla): finne målet, skyte | Én gang | 6 | B |

### 25.4 Infanteri: dekning og reaksjoner

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-C01 | Kikke over kanten av grav eller mur | Én gang | 2 | A |
| INF-C02 | Dukke ned bak dekning | Overgang | 0,4 | A |
| INF-C03 | Krympe seg under ild (undertrykt), løkke | Løkke | 2 | A |
| INF-C04 | Dekke hodet ved nært nedslag | Én gang | 1,5 | A |
| INF-C05 | Kaste seg ned ved lyd av granat som kommer | Overgang | 0,6 | A |
| INF-C06 | Sitte stille etter et nært nedslag, rister på hodet | Én gang | 4 | A |
| INF-C07 | Høre drone: stoppe, se opp | Én gang | 1,5 | A |
| INF-C08 | Peke mot drone og rope | Én gang | 1,5 | A |
| INF-C09 | Løpe inn under tre eller nett ved drone | Overgang | 1,0 | A |
| INF-C10 | Stå helt stille under trær mens dronen er over | Løkke | 4 | A |
| INF-C11 | Hoste og vifte i røyk | Én gang | 2 | B |
| INF-C12 | Overgi seg: legge ned våpenet, hendene opp | Én gang | 3 | B |
| INF-C13 | Gå som fange med hendene på hodet, følges bakover | Løkke | 1,3 | B |
| INF-C14 | Følge en fange med våpenet senket | Løkke | 1,3 | B |

### 25.5 Infanteri: roller og kommunikasjon

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-R01 | Snakke i håndradio | Løkke | 4 | A |
| INF-R02 | Snakke i radio på ryggen til kamerat | Løkke | 4 | B |
| INF-R03 | Felttelefon i bunker | Løkke | 5 | C |
| INF-R04 | Håndsignal: stopp | Én gang | 1,0 | A |
| INF-R05 | Håndsignal: framover | Én gang | 1,0 | A |
| INF-R06 | Håndsignal: ned | Én gang | 1,0 | A |
| INF-R07 | Håndsignal: samle og flanke | Én gang | 1,2 | B |
| INF-R08 | Kikkert: se ut over terrenget | Løkke | 5 | A |
| INF-R09 | Laseravstandsmåler | Én gang | 3 | B |
| INF-R10 | Nettbrett med kart, peke og sveipe | Løkke | 4 | A |
| INF-R11 | Droneoperatør sitter med kontroller og briller | Løkke | 6 | A |
| INF-R12 | Kaste opp quadkopter fra hånden | Én gang | 1,5 | A |
| INF-R13 | Sette FPV-drone på bakken eller rampe | Én gang | 2 | A |
| INF-R14 | Bytte batteri på drone | Én gang | 4 | B |
| INF-R15 | Klargjøre drone, generisk, uten detaljer om last | Én gang | 5 | B |
| INF-R16 | Ta imot drone som lander | Én gang | 2 | B |
| INF-R17 | Lese papirkart | Løkke | 5 | C |

### 25.6 Infanteri: arbeid og hvile

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-A01 | Grave med spade | Løkke | 1,6 | A |
| INF-A02 | Fylle og stable sandsekker | Løkke | 3 | B |
| INF-A03 | Legge stokker over grav | Én gang | 5 | C |
| INF-A04 | Strekke nett mot droner | Én gang | 6 | B |
| INF-A05 | Ingeniør med minedetektor | Løkke | 3 | A |
| INF-A06 | Ingeniør som merker ryddeåpning med pinner | Én gang | 3 | B |
| INF-A07 | Legge ut miner, generisk | Én gang | 4 | C |
| INF-A08 | Sende kasser fra mann til mann | Løkke | 2 | B |
| INF-A09 | Laste og losse lastebil | Løkke | 3 | A |
| INF-A10 | Sjekke og rense våpen | Løkke | 6 | B |
| INF-I01 | Vakt som speider utover | Løkke | 6 | A |
| INF-I02 | Drikke vann | Én gang | 3 | B |
| INF-I03 | Spise sittende | Løkke | 6 | C |
| INF-I04 | To soldater snakker | Løkke | 6 | B |
| INF-I05 | Strekke seg | Én gang | 3 | C |
| INF-I06 | Gni hendene og tråkke i kulde | Løkke | 4 | B |
| INF-I07 | Sove sittende i bunker | Løkke | 8 | C |

### 25.7 Infanteri og kjøretøy

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-V01 | Gå inn bak i infanteristridsvogn | Én gang | 1,5 | A |
| INF-V02 | Gå ut bak og spre seg til dekning | Én gang | 2 | A |
| INF-V03 | Sitte på taket av kjøretøy under kjøring | Løkke | 4 | A |
| INF-V04 | Hoppe av fra taket | Én gang | 1,2 | A |
| INF-V05 | Klatre opp på kjøretøy | Én gang | 2 | B |
| INF-V06 | Sjåfør går inn og ut av lastebil | Én gang | 2 | B |
| INF-V07 | Stige inn i bakkerobot eller ambulanse sammen med kamerat | Én gang | 3 | A |

### 25.8 Mannskaper

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| CRW-01 | Vognkommandør i luke, ser seg rundt | Løkke | 6 | A |
| CRW-02 | Dukke ned og lukke luka | Én gang | 1,2 | A |
| CRW-03 | Åpne luka og komme opp | Én gang | 1,5 | A |
| CRW-04 | Kikkert fra luka | Løkke | 5 | B |
| CRW-05 | Sjåfør med hodet ute under marsj | Løkke | 4 | A |
| CRW-06 | Mannskapet går ut av skadet kjøretøy og løper til dekning | Én gang | 4 | A |
| CRW-07 | Haubitsmannskap: kjøre inn, koble fra trekkvogn, spre ut | Én gang | 20 | A |
| CRW-08 | Haubitsmannskap: bære granat, lade, stappe, lukke, avfyre, dekke ørene | Løkke | 12 | A |
| CRW-09 | Haubitsmannskap: kamuflasjenett av og på | Én gang | 15 | B |
| CRW-10 | Haubitsmannskap: koble på trekkvogn og kjøre ut | Én gang | 15 | A |
| CRW-11 | Lading av rakettkaster fra lastebil med kran | Løkke | 20 | C |
| CRW-12 | Mekaniker reparerer belte med slegge | Løkke | 2 | B |
| CRW-13 | Mekaniker sveiser, gnister | Løkke | 4 | C |
| CRW-14 | Bergingsmannskap fester vaier | Én gang | 8 | B |
| CRW-15 | Luftvernmannskap ved kanon eller rakettkaster | Løkke | 6 | B |
| CRW-16 | Mobil ildgruppe om natten: lyskaster og maskingevær mot Shahed | Løkke | 4 | C |

### 25.9 Kjøretøy

Kjøretøy animeres mest med prosedyrer, ikke ferdige klipp. Hver modell får sine tall (tårnfart, fjæring, rekyl) fra src/data/equipment.json.

| ID | Animasjon | Type | Pri |
| --- | --- | --- | --- |
| VEH-01 | Belter: fart per side, sving ved at sidene går ulikt, veihjul og drivhjul roterer | Prosedyre | A |
| VEH-02 | Hjul: rotasjon, styring, hjulspinn når kjøretøyet sitter fast | Prosedyre | A |
| VEH-03 | Fjæring per hjul mot terrenget | Prosedyre | A |
| VEH-04 | Skroget stamper ved akselerasjon og brems, krenger i sving, vipper i terrenget | Prosedyre | A |
| VEH-05 | Tårn dreier og kanon hever seg mot målet med modellens maksfart | Prosedyre | A |
| VEH-06 | Kanonskudd: rekyl, munningsflamme, støv som løfter seg rundt kjøretøyet | Én gang | A |
| VEH-07 | Maskinkanon (Bradley, BMP-2): salver med rekyl | Løkke | A |
| VEH-08 | Røykgranater: avfyring og sky som dannes på 2 til 3 sekunder | Én gang | A |
| VEH-09 | Luker åpnes og lukkes | Én gang | A |
| VEH-10 | Rampe ned og opp (Bradley), bakdører (BMP), sidedører (BTR), bakdør (MRAP) | Én gang | A |
| VEH-11 | Minerulle eller plog: går gjennom jorda, støv og jord kastes opp | Prosedyre | A |
| VEH-12 | Linjeladning (UR-77, MICLIC): rakett trekker ut linjen, linjen legger seg, detonerer i rekke | Én gang | A |
| VEH-13 | Doserblad graver og skyver | Prosedyre | B |
| VEH-14 | Brolegger legger ut bro | Én gang | C |
| VEH-15 | Bergingsvogn: kran og vinsj, sleper kjøretøy | Prosedyre | B |
| VEH-16 | Sitter fast: hjul eller belter spinner, gjørme sprutes, kjøretøyet synker litt | Prosedyre | A |
| VEH-17 | Lett skadet: røyk fra motorrommet, kjører sakte | Løkke | A |
| VEH-18 | Immobilisert: belte av, står stille, tårnet virker | Tilstand | A |
| VEH-19 | Brennende: flammer fra motorrommet, tykk svart røyk, mannskapet kommer seg ut eller ikke etter tapene i simuleringen | Løkke | A |
| VEH-20 | Utbrent vrak: sotet, ingen flammer, blir stående som del av slitasjen | Tilstand | A |
| VEH-21 | Lastebil: presenning blafrer, rygging, lys av om natten | Prosedyre | A |
| VEH-22 | Bakkerobot: små belter, last på plattformen | Prosedyre | A |
| VEH-23 | Rakettkaster (Grad, HIMARS): kassen hever og dreier seg, salve | Én gang | A |
| VEH-24 | Selvdrevet artilleri: tårn dreier, kanon hever seg, salve, kjører bort | Én gang | B |
| VEH-25 | Antenner og bur mot droner vibrerer under kjøring | Prosedyre | B |

### 25.10 Fly, helikoptre og luftvern

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| AIR-01 | Su-25: lavt angrep, dykk, raketter, trekker opp og slipper fakler | Én gang | 12 | B |
| AIR-02 | Glidebombe: flyet er utenfor bildet, bomben glir inn og slår ned | Én gang | 8 | A |
| AIR-03 | Ka-52 eller Mi-28: stiger over tretoppene, skyter raketter, dykker ned igjen | Én gang | 15 | B |
| AIR-04 | Mi-8: lavt over terrenget | Løkke | 6 | C |
| AIR-05 | F-16 eller annet vestlig fly: langt unna, slipper bombe | Én gang | 10 | C |
| AIR-06 | Fakler: vifte av lys bak fly og helikopter | Én gang | 2 | B |
| AD-01 | Patriot eller vertikalt luftvern: oppskyting og røyksøyle | Én gang | 6 | B |
| AD-02 | S-300 eller S-400: kald oppskyting, raketten skytes ut og tenner over rampen | Én gang | 6 | B |
| AD-03 | IRIS-T, NASAMS: oppskyting fra rampe | Én gang | 5 | B |
| AD-04 | Gepard eller Pantsir: tårn følger målet, salver med lysspor | Løkke | 2 | B |
| AD-05 | Avskjæring: glimt høyt oppe og røykdott | Én gang | 3 | B |

### 25.11 Droner og missiler

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| DRN-01 | Quadkopter henger i lufta, små korreksjoner | Løkke | 4 | A |
| DRN-02 | Quadkopter slipper granat: granaten faller, lite nedslag | Én gang | 4 | A |
| DRN-03 | FPV-angrep: rask og ujevn flukt langs skogbelte, stuper mot målet | Én gang | 6 | A |
| DRN-04 | FPV forstyrres av støysender: vingler, mister retning, lander eller faller | Én gang | 4 | A |
| DRN-05 | Fiberoptisk FPV: kabelen glimter i sola og ligger igjen på bakken | Én gang | 6 | B |
| DRN-06 | Tung bombedrone om natten: lav, bred, mange rotorer | Én gang | 10 | B |
| DRN-07 | Fastvinget rekognoseringsdrone (Orlan, ZALA): høyt, sirkler | Løkke | 20 | A |
| DRN-08 | Lancet: sirkler, stuper bratt | Én gang | 8 | B |
| DRN-09 | Avskjæringsdrone jager og treffer annen drone | Én gang | 6 | B |
| DRN-10 | Drone treffes av hagle eller våpen og faller | Én gang | 2 | A |
| DRN-11 | Drone flyr hjem og lander | Én gang | 6 | B |
| DRN-12 | Sjødrone med kjølvann | Løkke | 4 | C |
| MSL-01 | Shahed eller Geran: lav, sakte, motorlyd som en moped | Løkke | 4 | B |
| MSL-02 | Kryssermissil (Kalibr, Kh-101, Storm Shadow): lavt og raskt | Én gang | 4 | C |
| MSL-03 | Ballistisk missil (Iskander, ATACMS): bratt stup med spor | Én gang | 3 | C |
| MSL-04 | HIMARS-rakett: oppskyting med røyksøyle og spor | Én gang | 4 | B |
| MSL-05 | Grad-salve: mange raketter med røykspor | Én gang | 20 | A |
| MSL-06 | TOS-1: stor ildkule over stillingen | Én gang | 6 | C |

### 25.12 Effekter

| ID | Effekt | Varianter | Pri |
| --- | --- | --- | --- |
| FX-01 | Munningsflamme | Gevær, maskingevær, 30 mm, 120 og 125 mm, haubits, bombekaster, rakett | A |
| FX-02 | Lysspor | Farge fra ammunisjonsdata, ikke fra side | A |
| FX-03 | Kulenedslag | Jord, sand, asfalt og betong, tre, metall med gnist, vann, snø | A |
| FX-04 | Eksplosjon | Håndgranat, 40 mm, 82 mm, 120 mm, 152 og 155 mm, 122 mm rakett, glidebombe | A |
| FX-05 | Klaseammunisjon | Mange små nedslag spredt over et område | B |
| FX-06 | Røyk | Røykgranat hvit, røykskall, kjøretøyrøyk, svart fra brann | A |
| FX-07 | Brann | Brennende kjøretøy, åker, skogbelte, bygning | A |
| FX-08 | Lysgranater om natten | Henger og faller sakte, skygger flytter seg | B |
| FX-09 | Støv | Fra kjøretøy, rotorer, munningsblast og nedslag | A |
| FX-10 | Eksos | Svart dieselrøyk ved akselerasjon | A |
| FX-11 | Pust og damp i kulde | Soldater og motorer | B |
| FX-12 | Gjørme og vannsprut | Hjul, belter, nedslag | A |
| FX-13 | Spor i bakken | Belter, hjul, fotspor i snø og gjørme | A |
| FX-14 | Kratere | Små og store, blir liggende som del av slitasjen | A |
| FX-15 | Trær som knekker og mister greiner | Ved artilleri og kjøretøy | A |
| FX-16 | Bygningsskade | De fem trinnene i seksjon 20, med støv og ruiner | B |
| FX-17 | Glimt i horisonten om natten | Artilleri langt unna | A |

### 25.13 Miljø

| ID | Animasjon | Pri |
| --- | --- | --- |
| ENV-01 | Trær og busker i vind | A |
| ENV-02 | Gress og korn som bølger | A |
| ENV-03 | Fugler som letter ved skudd og nedslag | B |
| ENV-04 | Røyk og støv som driver med vinden | A |
| ENV-05 | Skyskygger over landskapet | A |
| ENV-06 | Overgang dag, skumring og natt | A |
| ENV-07 | Regn, snø og tåke | B |
| ENV-08 | Nett mot droner som blafrer | B |
| ENV-09 | Strømledninger som svaier, avrevne ledninger | C |
| ENV-10 | Sivile biler på veier langt bak fronten, aldri i kamp | C |

### 25.14 Kartet på nivå 1 til 4

| ID | Animasjon | Lengde | Pri |
| --- | --- | --- | --- |
| MAP-01 | Plate glir langs ruten | Etter fart | A |
| MAP-02 | Angrepspil vokser fram langs ruten | 0,6 | A |
| MAP-03 | Kampmåleren teller opp eller ned og fargen glir | 0,3 | A |
| MAP-04 | Frontlinjen flytter seg jevnt mellom tikk | 1,0 | A |
| MAP-05 | Provins skifter farge med en vask fra der angrepet kom | 0,8 | A |
| MAP-06 | Støttepunkt tas: symbolet bytter med et stempel | 0,4 | A |
| MAP-07 | Forsyninger som prikker langs veiene | Løkke | B |
| MAP-08 | Missil- og droneangrep som bue med spor over kartet | 2 til 6 | B |
| MAP-09 | Luftalarm som pulserer over oblasten | Løkke | B |
| MAP-10 | Kampmerke som pulserer sakte der det er slag | Løkke | A |
| MAP-11 | Valgt enhet får ring | 0,2 | A |
| MAP-12 | Ordre tegnes som blyantstrek | 0,4 | A |
| MAP-13 | Vær som driver over kartet | Løkke | B |
| MAP-14 | Overgang fra plate til modeller mellom nivå 3 og 4: platen tones ut, figurene fylles inn | 0,5 | A |

Animasjonene i menyene står i seksjon 10 i fanen Grensesnitt og menyer.

### 25.15 Regler for avspilling

- **Blanding:** overganger blandes over 0,15 til 0,3 sekunder. Ingen figur bytter klipp i ett bilde.
- **Variasjon:** de vanligste klippene (gå, løpe, sikte, skyte, vente) har 2 til 4 varianter. Farten varierer med ±10 %, og starttiden forskyves, slik at ingen to soldater beveger seg i takt.
- **Føttene:** på nivå 5 settes føttene mot terrenget med IK. Føttene skal ikke gli.
- **Overkroppen:** sikteretning og blikk regnes ut i sanntid oppå klippet, slik at soldaten ser og sikter mot riktig mål.
- **Detaljnivå:** nivå 5 spiller klippene med 30 bilder i sekundet. Nivå 4 bruker 15 bilder i sekundet og en mindre del av katalogen.
- **Lyd:** hvert klipp har et lydmerke (fottrinn, utstyr, våpen, radio) som lydmotoren bruker.
- **Tilstandsmaskin:** alle klipp ligger i en graf over tillatte overganger. Hvert klipp har minst én vei inn og én vei ut.

### 25.16 Omfang

| Gruppe | Antall klipp eller systemer | Herav A |
| --- | --- | --- |
| Infanteri (25.1 til 25.7) | Omtrent 160 klipp, varianter og stillinger medregnet | Omtrent 90 |
| Mannskaper | 16 | 8 |
| Kjøretøy | 25 systemer | 20 |
| Fly, luftvern, droner og missiler | 35 | 9 |
| Effekter | 17 grupper, omtrent 70 varianter | 14 grupper |
| Miljø | 10 | 6 |
| Kartet | 14 | 10 |

Til sammen rundt 300 animasjoner. Omtrent halvparten trengs i utsnittet ved Robotyne.

### 25.17 Slik lages animasjonene gratis

1. Claude Code lager ett felles skjelett med IK i Blender med Python, sammen med soldatmodellen i seksjon 19.
2. Hvert klipp skrives som et skript med nøkkelposer og IK-mål, og lagres i tools/anim/clips/ med samme ID som i katalogen.
3. Skriptet rendrer et kontaktark med 8 til 12 bilder og en kort GIF. Claude Code ser på bildene, sammenligner med beskrivelsen og retter. Du godkjenner de viktigste.
4. Ferdige klipp bakes til VAT-teksturer for instansierte soldater (seksjon 14) og til vanlige skjelettklipp for nærbilder.
5. Hvis noe skal hentes fra en åpen motion capture-database, sjekkes lisensen først, og alt føres i assets/LICENSES.md. Standarden er at Claude Code lager alt selv.

### 25.18 Tester

- Hver kamphendelse i seksjon 6 har minst én animasjon.
- Hvert klipp har minst én overgang inn og én ut i tilstandsmaskinen, og ingen blindveier.
- Hvert klipp har lydmerke.
- Løkker er sømløse: første og siste pose er like.
- Føttene glir mindre enn 2 cm per steg på flatt terreng (anslag).
- Ingen klipp har navn eller merker fra listen over det som aldri lages.
- Alle A-klipp finnes før økt 9 (atferd) i seksjon 24 starter.

### 25.19 Prompt til Claude Code: animasjoner

```text
Les CLAUDE.md og seksjon 6, 14, 19, 23 og 25 i docs/kamp.md. Lag animasjonene i
katalogen.

1. Ett felles skjelett med IK for alle soldater i Blender, laget med Python.
2. Et skript per klipp i tools/anim/clips/ med ID-en fra katalogen.
3. For hvert klipp: render et kontaktark og en kort GIF, se på dem og rett til
   bevegelsen ser naturlig ut.
4. Bak klippene til VAT-teksturer og skjelettklipp.
5. Prosedyrene for kjøretøy i 25.9 i src/render/vehicles/.
6. Effektene i 25.12 og miljøet i 25.13 i src/render/fx/.
7. Kartanimasjonene i 25.14 i src/render/map/.
8. Tilstandsmaskinen med blanding, variasjon, IK for føttene og sikteretning
   etter 25.15.
9. Testene i 25.18.

Start med alle A-klipp for infanteri og kjøretøy. Lag ingenting fra listen over
det som aldri lages. Ferdige animasjoner med godkjent lisens kan brukes etter
kapittel 72 i docs/spilldesign2.md.

Ferdig når: alle A-animasjoner finnes, galleriet viser hvert klipp i bevegelse,
og testene passerer.
```

### 25.20 Treff, sårede og falne

Disse animasjonene følger reglene i seksjon 28 (PEGI 18). De styres av tapene simuleringen gir bataljonen: drepte, sårede og savnede.

| ID | Animasjon | Type | Lengde | Pri |
| --- | --- | --- | --- | --- |
| INF-H01 | Treffreaksjon stående, rykk og fall, etter hvor treffet sitter (4 varianter) | Én gang | 1,2 | A |
| INF-H02 | Treffreaksjon knelende og liggende | Én gang | 1,0 | A |
| INF-H03 | Kastes over ende av trykkbølge fra nært nedslag | Én gang | 1,5 | A |
| INF-H04 | Falle og bli liggende (6 varianter) | Én gang | 1,5 | A |
| INF-H05 | Falne som ligger, faste poser (8 varianter) | Tilstand | Til de fjernes | A |
| INF-H06 | Såret ligger og holder seg | Løkke | 4 | A |
| INF-H07 | Såret kryper mot dekning | Løkke | 2 | A |
| INF-H08 | Såret roper og vinker på sanitet | Én gang | 2 | A |
| INF-H09 | Kamerat drar såret i dekning, to figurer synkront | Løkke | 1,8 | A |
| INF-H10 | Førstehjelp: turniké og bandasje, to figurer | Én gang | 12 | A |
| INF-H11 | Båre bæres av to eller fire | Løkke | 1,6 | B |
| INF-H12 | Løfte såret inn i kjøretøy eller bakkerobot | Én gang | 4 | A |
| INF-H13 | Mannskap kommer seg ut av brennende kjøretøy | Én gang | 4 | A |
| VEH-26 | Ammunisjonen detonerer: stikkflamme, tårnet kastes av | Én gang | 3 | B |
| FX-18 | Blodsprut som liten partikkel, og flekker på bakke og uniform | Effekt | Etter treff | A |
| FX-19 | Bandasjer og turnikéer på sårede, blodflekker på sanitetssoldater | Del og tekstur | Etter tilstand | A |

## 26. Lydkatalog

Lyden skal gjøre like mye for realismen som bildet. På nivå 5 skal spilleren kunne høre hva som skjer uten å se det: et FPV som nærmer seg, artilleri som går ut eller kommer inn, en stridsvogn bak skogbeltet. På oversiktsnivå skal lyden være dempet og gi stemning, ikke støy.

### 26.1 Prinsipper

- **Avstand høres.** Lyd går med omtrent 343 m/s. Et nedslag 1 km unna høres om lag 3 sekunder etter glimtet. Spillet regner ut forsinkelsen for hver lyd.
- **Lyden endrer seg med avstanden.** Nær er lyden skarp og full. Langt unna forsvinner diskanten og bare dunket blir igjen.
- **Kuler over lydhastigheten gir to lyder.** Et skarpt smell når kula passerer, og et dunk fra skuddet etterpå. Avstanden mellom dem forteller hvor langt unna skytteren er.
- **Rommet farger lyden.** Åpen åker, skogbelte, landsby, skyttergrav og bunker har hver sin etterklang.
- **Retning er presis.** Lyd plasseres i 3D, slik at spilleren hører hvor ting kommer fra.
- **Simuleringen bestemmer, lyden følger.** Lyd kommer bare fra kamphendelser og animasjoner. Den endrer aldri spillet.

### 26.2 Det som aldri lages

Følger av seksjon 28 og sjekkes av en test. Sårede som roper på sanitet og radiomeldinger om tap er med (28.7).

- Barnestemmer eller barnegråt.
- Lyd av mishandling, tortur eller henrettelse av fanger.
- Skjellsord om folkegrupper.
- Lyder som er laget for å sjokkere mer enn å informere.

### 26.3 Lyd etter zoomnivå

| Nivå | Hva spilleren hører |
| --- | --- |
| 1 Oversikt | Rolig stabsrom: summing, telex, papir, en klokke. Fjern torden fra fronten, sterkere der det er mange slag |
| 2 Operativ | Som nivå 1, pluss kampbrus fra området kameraet er over |
| 3 Taktisk | Kampbrus fra de nærmeste slagene, fly og missiler som passerer, enkelte tydelige nedslag |
| 4 Nært | Full 3D-lyd for kjøretøy, artilleri og droner. Infanteri som samlet ild |
| 5 Slagmark | Hver lyd for seg: skudd, fottrinn, utstyr, radio, motorer, droner, fugler og vind |

Overgangen mellom nivåene blandes over 0,5 til 1 sekund, slik at stabsrommet forsvinner og slagmarken kommer fram mens kameraet senker seg.

**Kampbrus** er en ferdig blandet løkke for slag langt unna. Styrken kommer fra simuleringen: hvor mange bataljoner som kjemper, hvor mye artilleri og hvilken fase slaget er i. Den brukes for alle slag som er for langt unna til å spille enkeltlyder.

### 26.4 Våpen

Hver lyd finnes i tre avstander: **nær** (under 50 m), **middels** (50 til 500 m) og **fjern** (over 500 m). Fjern blir lyden laget ved å filtrere middels lyden og legge til etterklang.

| ID | Lyd | Varianter | Pri |
| --- | --- | --- | --- |
| SND-W01 | Automatgevær (AK-74, AR-15-typen): enkeltskudd og salve | 4 per avstand | A |
| SND-W02 | Kule som passerer nær: smell | 6 | A |
| SND-W03 | Kulenedslag: jord, betong, metall, tre, vann | 4 per underlag | A |
| SND-W04 | Maskingevær (PKM, M240): salver | 4 per avstand | A |
| SND-W05 | Tungt maskingevær (12,7 mm) | 3 per avstand | B |
| SND-W06 | Snikskyttergevær: skudd og bolt | 3 | B |
| SND-W07 | Hagle mot drone | 3 | A |
| SND-W08 | Granatkaster under løpet og automatisk granatkaster | 3 | B |
| SND-W09 | RPG-7: avfyring og flukt | 3 | A |
| SND-W10 | NLAW og AT4: avfyring | 2 | A |
| SND-W11 | Javelin: myk utskyting, så motoren | 2 | B |
| SND-W12 | Panserværnsrakett på stativ | 2 | B |
| SND-W13 | Maskinkanon 25 og 30 mm (Bradley, BMP-2) | 3 per avstand | A |
| SND-W14 | Stridsvognkanon 120 og 125 mm | 3 per avstand | A |
| SND-W15 | Bombekaster: avfyring | 3 | A |
| SND-W16 | Haubits: avfyring (utgående) | 3 per avstand | A |
| SND-W17 | Rakettkaster: salve med mange raketter | 2 | A |
| SND-W18 | Granat som kommer inn: sus og fløyt de siste sekundene | 4 | A |
| SND-W19 | Lading og mekanikk: magasin, belte, bolt, lukker på haubits | 8 | A |
| SND-W20 | Tomme hylser som faller på ulike underlag | 4 | B |

### 26.5 Eksplosjoner

| ID | Lyd | Pri |
| --- | --- | --- |
| SND-E01 | Håndgranat og 40 mm | A |
| SND-E02 | Bombekaster 82 og 120 mm | A |
| SND-E03 | Artilleri 122, 152 og 155 mm | A |
| SND-E04 | Rakett 122 mm, mange i rask rekke | A |
| SND-E05 | Glidebombe: veldig dypt smell og trykkbølge | A |
| SND-E06 | Klaseammunisjon: mange små smell spredt i tid | B |
| SND-E07 | Linjeladning: rekke av smell som ruller | A |
| SND-E08 | Mine som går av under kjøretøy | A |
| SND-E09 | FPV- og dronegranat: lite skarpt smell | A |
| SND-E10 | Termobarisk: dypt drønn og sug | C |
| SND-E11 | Etterlyder: jord og stein som faller, glass, metall som knaker | A |
| SND-E12 | Ammunisjon som brenner i vrak: knitring og små smell (uten mannskap til stede) | B |

Hver eksplosjon har tre lag: et skarpt smell, et dypt dunk og en hale. Langt unna høres bare dunket og halen.

### 26.6 Droner, fly og missiler

| ID | Lyd | Pri |
| --- | --- | --- |
| SND-D01 | Quadkopter: summing som stiger og synker med fart | A |
| SND-D02 | FPV: høy, skarp hyling som blir sterkere og høyere i tone når den stuper | A |
| SND-D03 | Tung bombedrone: dypere summing med mange rotorer | B |
| SND-D04 | Fastvinget rekognoseringsdrone: liten bensinmotor høyt oppe | A |
| SND-D05 | Lancet: svak susing før stupet | B |
| SND-D06 | Shahed eller Geran: motor som en moped, høres lenge før den ses | B |
| SND-D07 | Støysender: drone som vingler, rotorer som varierer | A |
| SND-A01 | Jetfly lavt: drønn som kommer etter flyet | B |
| SND-A02 | Helikopter: rotorslag, sterkere når det stiger over trærne | B |
| SND-A03 | Kryssermissil: kort jetlyd lavt over | C |
| SND-A04 | Luftvern: oppskyting, salver fra kanon, avskjæring høyt oppe | B |
| SND-A05 | Luftalarm fra by langt unna | C |

### 26.7 Kjøretøy

Motorlyden settes sammen av lag som styres av fart og belastning, ikke av ferdige opptak.

| ID | Lyd | Styres av | Pri |
| --- | --- | --- | --- |
| SND-V01 | Dieselmotor: tomgang, kjøring, full belastning | Turtall og belastning | A |
| SND-V02 | Gassturbin (T-80, Abrams): hvin | Turtall | B |
| SND-V03 | Belter: klirring og knirking | Fart | A |
| SND-V04 | Hjul på asfalt, grus og gjørme | Fart og underlag | A |
| SND-V05 | Girskift og motorbrems | Fartsendring | B |
| SND-V06 | Sliter i gjørme eller vegetasjon: motor på høyt turtall, sprut | Mobilitetskartet | A |
| SND-V07 | Kjører gjennom busker og knekker trær | Vegetasjon | A |
| SND-V08 | Tårn som dreier: elektrisk summing | Tårnfart | A |
| SND-V09 | Luker, rampe og dører | Animasjon | A |
| SND-V10 | Røykgranater som avfyres | Hendelse | A |
| SND-V11 | Treff på panser: hardt metallisk smell | Hendelse | A |
| SND-V12 | Brennende kjøretøy: knitring og sus | Tilstand | A |
| SND-V13 | Lastebil: motor, presenning som blafrer | Fart | A |
| SND-V14 | Bakkerobot: elektrisk motor | Fart | A |
| SND-V15 | Vinsj og kran | Animasjon | B |

### 26.8 Infanteri

| ID | Lyd | Pri |
| --- | --- | --- |
| SND-I01 | Fottrinn på jord, gress, gjørme, snø, asfalt, grus, tre, knust glass | A |
| SND-I02 | Utstyr som rasler: vest, magasiner, hjelm | A |
| SND-I03 | Kaste seg ned, krype, åle seg | A |
| SND-I04 | Puste tungt etter løp | B |
| SND-I05 | Spade i jord, sandsekker, stokker | A |
| SND-I06 | Radio: knitring, piip før og etter melding | A |
| SND-I07 | Kommandoer og radiomeldinger (se 26.9) | A |
| SND-I08 | Minedetektor: piping | A |
| SND-I09 | Droneoperatør: kontroller, vifte i brillene | B |

### 26.9 Stemmer

Stemmene er korte, saklige og på ukrainsk eller russisk etter side. De fleste er radiomeldinger som høres gjennom et radiofilter og er delvis utydelige. Spilleren trenger ikke forstå dem. Det viktige står som tekst i loggen.

| Gruppe | Eksempler på innhold | Antall linjer per side |
| --- | --- | --- |
| Kommandoer | Framover, ned, dekk meg, flytt, stopp | 15 |
| Varsler | Drone, granat kommer, stridsvogn til venstre | 15 |
| Radio til artilleri | Koordinater, juster, ild, slutt | 10 |
| Radio fra drone | Mål sett, treff, flytter meg | 10 |
| Status | I posisjon, stillingen tatt, trekker oss, trenger ammunisjon | 10 |

Stemmene lages med gratis tekst-til-tale med åpen lisens som har ukrainsk og russisk, og føres i assets/LICENSES.md med lisensen for hver stemme. Etterpå legges radiofilter, støy og variasjon i tonen på, slik at de ikke høres ut som maskiner. Teksten i hver linje skrives i src/data/voice\_lines.json, og alle linjer sjekkes mot listen over det som aldri lages.

### 26.10 Miljø

| ID | Lyd | Når | Pri |
| --- | --- | --- | --- |
| SND-M01 | Vind i gress, korn og trær | Alltid, styrke etter vær | A |
| SND-M02 | Fugler om morgenen, stilner ved skyting | Dag, ikke vinter | A |
| SND-M03 | Sirisser og insekter | Sommerkveld og natt | A |
| SND-M04 | Regn på bakke, tak og presenning | Vær | B |
| SND-M05 | Snø som knirker under føttene, stillhet | Vinter | B |
| SND-M06 | Fjern artilleritorden | Alltid når det er slag i nærheten | A |
| SND-M07 | Brann som knitrer | Nær branner | A |
| SND-M08 | Hunder som bjeffer i landsby langt unna | Bak fronten | C |
| SND-M09 | Stillhet: nesten ingenting, for å gi kontrast | Etter et slag, om natten | A |

Stillhet er også en lyd. Mellom angrepene skal det være lange rolige perioder med bare vind og fugler, slik at det neste angrepet merkes.

### 26.11 Musikk

- Ingen musikk på nivå 4 og 5. Bare lyden fra slagmarken.
- I menyene og på nivå 1 og 2: rolige, lave flater med strykere eller synth, uten melodi som tar oppmerksomheten.
- Korte stikk ved store hendelser, for eksempel når en by tas eller en ny fase i krigen begynner.
- Musikken skal ikke heie på noen side og ikke bruke nasjonalsanger eller kjente sanger.
- Musikken lages av Claude Code med lydsyntese i kode, eller hentes fra kilder med CC0. Alt føres i assets/LICENSES.md.

**Menymusikk: Tactical Pause.** Trym har laget sporet Tactical Pause i Suno (instrumentalt, 3:22, omtrent 129 BPM, G-moll). Det brukes i hovedmenyen og pausemenyen. Dette er et unntak fra regelen om at Claude Code lager alt, valgt av Trym.

| Hva | Verdi |
| --- | --- |
| Fil | assets/audio/music/tactical\_pause.ogg |
| Styrke i originalen | −13,9 LUFS, toppnivå −3 dBFS, svært jevnt (LRA 4,2 LU) |
| Justering | Senkes med omtrent 3 til 4 dB til −17 LUFS, samme nivå som resten av lydbildet |
| Løkke | Spilles i løkke uten den stille starten og uttoningen. Løkkepunkt på en taktgrense, med 2 sekunders overtoning |
| Overganger | Tones inn over 2 sekunder når menyen åpnes, tones ut over 1,5 sekunder når spillet starter. Senkes 6 dB mens en stemme eller hendelseslyd spilles |
| Lisens | Føres i assets/LICENSES.md som Suno, med sang-ID og plan. Kan bare brukes kommersielt hvis sporet er laget og lastet ned på en betalt Suno-plan |

Sporet har jevnt tempo og driv. Det passer best i hovedmenyen og på skjermen for valg av side. På nivå 1 og 2 brukes fortsatt rolige flater uten tydelig rytme, slik at musikken ikke tar oppmerksomheten fra kartet.

### 26.12 Teknisk

| Del | Løsning |
| --- | --- |
| Motor | Web Audio API med HRTF for retning, i Tauri-versjonen den samme |
| Avstand | Forsinkelse etter lydhastigheten, demping og filter som tar bort diskant med avstanden |
| Hindringer | Enkel sjekk mot terreng og bygninger. Lyd bak en bakke eller vegg blir dempet og mer dump |
| Etterklang | Fem rom: åpent, skog, landsby, by, under jorda. Blandes etter hvor kameraet er |
| Antall | Maks 64 lyder samtidig. Lyder får prioritet etter nærhet og viktighet. Kampbrus tar over for resten |
| Variasjon | Hver avspilling får litt ulik tonhøyde og styrke. Samme lyd spilles aldri to ganger på rad |
| Lydmerker | Hvert klipp i seksjon 25 har et lydmerke som peker på en lyd her |
| Styrke | Hele lydbildet normaliseres til omtrent −16 til −18 LUFS. En begrenser på utgangen holder toppene under −1 dBTP |
| Filer | Ogg Vorbis i assets/audio/, ordnet etter ID |

### 26.13 Innstillinger

- Glidebrytere for total lyd, effekter, stemmer, miljø, musikk og menyer.
- Dempede eksplosjoner: tar ned de dypeste smellene for dem som spiller med hodetelefoner sent om kvelden.
- Undertekster for stemmer, på norsk eller engelsk.
- Hodetelefoner eller høyttalere, som endrer hvordan retning lages.

### 26.14 Slik lages lydene gratis

1. Claude Code lager så mye som mulig med lydsyntese i Python: støy, filtre, konvolutter og lag. Eksplosjoner, skudd, motorer, droner og vind kan alle bygges slik.
2. Det som er vanskelig å syntetisere (fottrinn, utstyr, mekanikk), kan hentes fra lydbiblioteker med CC0. Hver fil føres i assets/LICENSES.md med kilde.
3. Alle lyder behandles med samme kjede: filtre for avstand, etterklang og normalisering.
4. Claude Code lager en side der hver lyd kan spilles av i alle tre avstander og i alle fem rom. Du lytter og godkjenner de viktigste.

### 26.15 Tester

- Hvert lydmerke i seksjon 25 peker på en lyd som finnes.
- Hver kamphendelse i seksjon 6 har lyd.
- Aldri mer enn 64 lyder samtidig, også i det største slaget.
- Lyden fra et nedslag 1 km unna kommer omtrent 3 sekunder etter glimtet.
- Hele lydbildet holder seg innenfor målene for styrke i 26.12.
- Ingen stemmelinje bryter listen i 26.2.
- Alle filer finnes i assets/LICENSES.md.

### 26.16 Prompt til Claude Code: lyd

```text
Les CLAUDE.md og seksjon 6, 14, 25 og 26 i docs/kamp.md. Lag lyden i spillet.

1. Lydmotoren i src/render/audio/ med Web Audio API, HRTF, forsinkelse etter
   lydhastigheten, filter for avstand, hindringer og fem rom med etterklang.
2. Blandingen etter zoomnivå i 26.3, med stabsrom, kampbrus og full 3D-lyd.
3. Kampbrus som får styrken sin fra slagene i simuleringen.
4. Lydene i 26.4 til 26.10, først alle A-lyder. Lag dem med lydsyntese i Python
   der det går, ellers fra CC0-kilder. Før alt i assets/LICENSES.md.
5. Motorlyd i lag som styres av turtall, belastning og underlag.
6. Stemmelinjene i src/data/voice_lines.json, laget med gratis tekst-til-tale med
   åpen lisens og radiofilter. Ingenting fra listen i 26.2.
7. Musikken etter 26.11.
8. Innstillingene i 26.13 og en side der alle lyder kan spilles av.
9. Testene i 26.15.

Ferdig når: eksempelet ved Robotyne i seksjon 23 kan spilles med full lyd, du kan
høre hvor droner og artilleri kommer fra, og testene passerer.
```

## 27. Soldatenes utseende

Denne seksjonen sier hvordan soldatene på hver side ser ut i hver periode av krigen. Modellbyggeren i seksjon 19 bygger soldatene fra utstyrssettene her, og alle bruker det felles skjelettet fra seksjon 25.

### 27.1 Prinsipper

- **Bygget av deler.** Hver soldat settes sammen av uniform, hjelm, trekk, vest, lommer, sekk, våpen, tilbehør og identifikasjonstape. Et utstyrssett sier hvilke deler som kan brukes og hvor ofte.
- **Blandet utstyr.** På begge sider har soldater ofte en blanding av utdelt og privatkjøpt utstyr, og mønstrene ligner hverandre. Ingen to soldater i et lag skal se helt like ut.
- **Tapen skiller sidene.** Siden uniformene ofte ligner, er farget tape på armer, bein og hjelm det som skiller sidene på avstand, som i virkeligheten.
- **Merker som i virkeligheten.** Flagg, tape, gradsmerker, avdelingsmerker og krigssymboler som i virkeligheten for perioden, etter seksjon 28.
- **Periodene stemmer.** Utstyret følger datoen i spillet. En soldat i 2022 skal ikke ha utstyr fra 2025.
- **Ingen ekte personer.** Ansiktene er laget fra bunnen, med bredt aldersspenn, ulike skjegg og ansiktstrekk.

### 27.2 Det som aldri lages

- Barn i noen form.
- Hakekors, SS-runer og andre nazistiske symboler eller hatsymboler, uansett side.
- Skjellsord om folkegrupper på utstyret.
- Ansikter som ligner ekte personer.

Krigssymboler som Z, V og O, St. Georgs-båndet og ekte avdelingsmerker vises etter perioden, med innstillingen i 28.6.

Begge sider behandles likt: samme detaljnivå, samme kvalitet og samme typer merker.

### 27.3 Kamuflasjemønstre

Alle mønstre lages av Claude Code fra bunnen. Mønstrene skal ligne de ekte i farger og struktur, men ikke være kopier. Det gjelder særlig Multicam, som er et beskyttet mønster fra Crye Precision.

| ID | Mønster | Ligner | Brukes av |
| --- | --- | --- | --- |
| CAM-UA-PIX | Pikselmønster i fem farger: brunt, beige, mosegrønt, olivengrønt | MM-14 | Ukraina 2022 til 2026 |
| CAM-UA-MC | Flekkmønster i myke overganger, beige, brunt og grønt | MM-25 og Multicam | Ukraina, mest i angreps- og luftangrepsavdelinger, flere fra 2025 |
| CAM-RU-DIG | Digitalt mønster i grønt, brunt og svart | EMR (Tsifra) | Russland 2022 til 2026 |
| CAM-RU-MC | Flekkmønster kjøpt privat, ofte grønnere eller mørkere enn det ukrainske | Multicam-lignende mønstre | Russland, flere fra 2023 |
| CAM-OLIVE | Ensfarget oliven | Diverse | Begge, små deler og mannskaper |
| CAM-SNOW | Hvitt overtrekk over vanlig uniform | Diverse | Begge, vinter |
| CAM-CIV | Sivile jakker og bukser i mørke farger | Diverse | Ukrainsk territorialforsvar 2022, russiske mobiliserte 2022 |

### 27.4 Ukraina

| Del | 2022 | 2023 | 2024 til 2026 |
| --- | --- | --- | --- |
| Uniform | Mest pikselmønster. Territorialforsvaret ofte blandet med sivile klær | Pikselmønster, en del flekkmønster i mekaniserte og angrepsavdelinger | Pikselmønster og flekkmønster om hverandre. Flekkmønster blir vanligere etter at MM-25 ble godkjent i 2025 |
| Hjelm | Blanding: moderne ballistiske hjelmer av mange merker, eldre stålhjelmer i territorialforsvaret | Moderne ballistiske hjelmer med trekk, ofte med skinner for hodetelefoner | Moderne hjelmer med trekk, hodetelefoner og ofte netting eller tekstil over |
| Vest | Platevester i mange farger, noen uten plater i territorialforsvaret | Platevester i beige, oliven eller mønster, med magasinlommer foran | Platevester med flere lommer, ofte radio og dronedetektor på vesten |
| Tape | Gul på armer og bein | Gul eller blå, etter sektor og tid | Blå, grønn eller annen farge, byttes etter sektor og tid |
| Gevær | AK-74 og AKM | AK-74 som grunnlag, vestlige gevær i noen avdelinger | AK-74 som grunnlag, flere vestlige gevær, ofte med sikter |
| Maskingevær | PKM | PKM, M240, Minimi | PKM, M240, Minimi |
| Panserværn | RPG-7, NLAW, Javelin, AT4 | Som 2022, pluss Panzerfaust 3 og Carl Gustaf | Som 2023, men droner gjør mer av jobben |
| Tilbehør | Kneputer hos noen, hansker, balaklava | Kneputer, hansker, hodetelefoner, briller | Som 2023, pluss kapper mot varmekamera og hagle hos noen |

### 27.5 Russland

| Del | 2022 | 2023 | 2024 til 2026 |
| --- | --- | --- | --- |
| Uniform | Digitalt mønster (Ratnik) hos de regulære. Mobiliserte med eldre og blandede uniformer | Digitalt mønster og privatkjøpte flekkmønstre om hverandre | Mest blandet, mange privatkjøpte flekkmønstre |
| Hjelm | 6B47 hos de regulære, eldre 6B7 og stålhjelmer hos mobiliserte og reservister | 6B47 og eldre modeller, ofte med trekk | 6B47 og nyere modeller med trekk og hodetelefoner, mange varianter |
| Vest | 6B45 (Ratnik) hos de regulære, eldre 6B23 hos andre, noen uten vest | Blandet: 6B45, 6B23 og privatkjøpte platevester | Mest platevester av mange typer |
| Tape | Hvit på armer og bein, også rød | Hvit, rød eller annen farge etter sektor og tid | Varierer etter sektor og tid, noen avdelinger uten tape |
| Gevær | AK-74M, AKM hos mobiliserte | AK-74M, AK-12 i flere avdelinger, AKM | AK-12 og AK-74M, AKM hos noen |
| Maskingevær | PKM og Petsjeneg | PKM og Petsjeneg | PKM og Petsjeneg |
| Panserværn | RPG-7, engangsrakettkastere, Kornet | Som 2022 | Som 2022, men droner gjør mer av jobben |
| Tilbehør | Lite tilbehør hos mobiliserte | Kneputer, hansker, hodetelefoner hos noen | Som 2023, pluss kapper mot varmekamera og hagle hos noen |

Fordelingen innen hver celle (for eksempel hvor mange som har flekkmønster) er anslag og settes i utstyrssettene. Den justeres i fase 10 mot bilder fra perioden.

### 27.6 Typer soldater

| Type | Ukraina | Russland | Hva som skiller dem |
| --- | --- | --- | --- |
| Regulært infanteri | Mekaniserte og infanteribrigader | Motoriserte geværbrigader | Standardsettet for perioden |
| Mobiliserte og reservister | Territorialforsvaret 2022 | Mobiliserte fra høsten 2022 | Eldre og mer blandet utstyr, færre vester, eldre soldater |
| Luftbårne og luftangrep | Luftangrepsstyrkene | Luftbårne styrker (VDV) | Bedre utstyr, mer flekkmønster |
| Marineinfanteri | Marineinfanteriet | Marineinfanteriet | Som regulære, eget skulderflagg i marinens farger |
| Angrepsavdelinger | Angrepsbrigader og angrepsbataljoner | Stormavdelinger | Lett utstyr, mye tape, ofte uten sekk |
| Private militære | Ikke aktuelt | Private militære selskaper 2022 til 2023 | Blandet privatkjøpt utstyr, ingen avdelingsmerker i spillet |
| Spesialstyrker | Spesialoperasjonsstyrkene | Spesialstyrker | Mest moderne utstyr, nattbriller, lyddæmpere. Vises sjelden |

### 27.7 Roller

| Rolle | Kjennetegn |
| --- | --- |
| Geværsoldat | Standardsettet med gevær og magasinlommer |
| Lagfører | Radio, nettbrett eller kart, kikkert |
| Maskingeværskøtter | Maskingevær, beltelommer, ofte en hjelper med ekstra belter |
| Panserværnsoldat | RPG eller rør på ryggen, sekk med granater |
| Snikskytter | Langt gevær, kappe med netting og vegetasjon, ligger mest |
| Droneoperatør | Briller eller skjerm, kontroller, sekk med batterier og droner, antenne |
| Ingeniør | Minedetektor, spade, sekk |
| Radiooperatør | Radio på ryggen med lang antenne |
| Stridsvognmannskap | Polstret vognhjelm med hodetelefoner, kjeledress, kort gevær |
| Artillerimannskap | Lett utstyr, hørselvern, ofte uten vest ved kanonen |
| Sjåfør | Lett utstyr, kort gevær |
| Sanitetssoldat | Sanitetssekk og rødt kors på armen. Behandler sårede i dekning, legger turnikéer og bandasjer, bærer båre |

### 27.8 Årstider og vær

| Årstid | Endringer |
| --- | --- |
| Sommer | Tynnere uniform, oppbrettede ermer, støv på klær og utstyr, svette |
| Høst | Gjørme opp til knærne, våte uniformer, regnponcho hos noen |
| Vinter | Fleece og vinterjakke, lue under hjelmen, hvitt overtrekk hos noen, pust som damp |
| Vår | Gjørme, blandet vinter- og sommerutstyr |
| Regn | Ponchoer, mørkere våte klær |

### 27.9 Slitasje og variasjon

| Trinn | Når | Utseende |
| --- | --- | --- |
| 0 Rent | Nylig ankommet eller bak fronten | Rene uniformer, nytt utstyr |
| 1 Brukt | Noen dager ved fronten | Støv eller litt gjørme, krøllete uniform |
| 2 Slitt | Uker ved fronten | Gjørme og jord, falmede farger, slitte knær |
| 3 Utslitt | Lenge uten rotasjon | Mye skitt, reparert utstyr, skjegg, tape over slitasje |

Slitasjetrinnet får soldaten fra bataljonens tid ved fronten og organisasjon i simuleringen. Blod på uniformer og bandasjer kommer i tillegg på sårede og sanitetssoldater (seksjon 28).

**Variasjon i hvert lag:**

- Hver soldat får deler trukket fra settet med fast frø, slik at samme soldat ser lik ut hver gang.
- Minst tre forskjellige hjelmtrekk, vester eller sekker i et lag på ti.
- Høyde fra 165 til 195 cm og ulik kroppsbygning.
- Alder fra omtrent 20 til 55 år, eldre i mobiliserte avdelinger og territorialforsvaret.
- Ulike ansikter, skjegg og balaklava, briller eller ingenting.

### 27.10 Hvordan spilleren skiller sidene

- Tapen og flagget på skulderen, som i virkeligheten.
- Fargen på platen på nivå 1 til 4.
- En valgfri markering på nivå 5: en tynn ring under føttene i sidens farge, slått av som standard.
- I fargeblindmodus brukes form i tillegg til farge.

### 27.11 Utstyrssett

Utstyrssettene ligger i src/data/soldier\_kits.json. Hvert sett lister delene som kan brukes med sannsynlighet, og gjelder fra og til en dato. Seksjon 19 har et eksempel (ua\_inf\_2024).

| ID | Side | Periode | Type | Pri |
| --- | --- | --- | --- | --- |
| ua\_inf\_2022 | Ukraina | 02.2022 til 12.2022 | Regulært infanteri | B |
| ua\_tro\_2022 | Ukraina | 02.2022 til 12.2022 | Territorialforsvar | B |
| ua\_inf\_2023 | Ukraina | 2023 | Regulært infanteri | B |
| ua\_mech\_2023 | Ukraina | 2023 | Mekanisert infanteri med Bradley og Leopard (Robotyne) | A |
| ua\_inf\_2024 | Ukraina | 2024 | Regulært infanteri | B |
| ua\_assault\_2024 | Ukraina | 2024 til 2026 | Angrepsavdelinger | B |
| ua\_inf\_2025 | Ukraina | 2025 til 2026 | Regulært infanteri med MM-25 | B |
| ua\_marine | Ukraina | 2022 til 2026 | Marineinfanteri | C |
| ua\_airassault | Ukraina | 2022 til 2026 | Luftangrep | B |
| ru\_inf\_2022 | Russland | 02.2022 til 09.2022 | Regulært infanteri (Ratnik) | B |
| ru\_vdv\_2022 | Russland | 2022 | Luftbårne | B |
| ru\_mob\_2022 | Russland | 10.2022 til 12.2023 | Mobiliserte | A |
| ru\_inf\_2023 | Russland | 2023 | Regulært infanteri (Robotyne) | A |
| ru\_pmc\_2023 | Russland | 2022 til 2023 | Private militære | C |
| ru\_storm\_2024 | Russland | 2024 til 2026 | Stormavdelinger | B |
| ru\_inf\_2025 | Russland | 2025 til 2026 | Regulært infanteri | B |
| ru\_marine | Russland | 2022 til 2026 | Marineinfanteri | C |
| ua\_role\_\* og ru\_role\_\* | Begge | Alle | Rollene i 27.7, lagt oppå settet for perioden | A for rollene i Robotyne |
| ua\_crew\_\* og ru\_crew\_\* | Begge | Alle | Stridsvogn, artilleri, sjåfør | A |

Til utsnittet ved Robotyne trengs ua\_mech\_2023, ru\_inf\_2023 og ru\_mob\_2022, rollene som er med i eksempelet i seksjon 23, og mannskapene.

### 27.12 Delbibliotek

Delene lages av modellbyggeren i seksjon 19 og deles mellom settene.

| Gruppe | Deler |
| --- | --- |
| Uniform | Feltuniform i hvert mønster i 27.3, kjeledress, vinterjakke, fleece, poncho, hvitt overtrekk, sivil jakke |
| Hjelm | Moderne ballistisk hjelm i 3 fasonger, 6B47, 6B7, stålhjelm, polstret vognhjelm, lue, caps |
| Hjelmtrekk | Ett per mønster, netting, tekstilstrimler |
| Vest | Platevest i 4 fasonger og 5 farger, 6B45, 6B23, brystrigg |
| Lommer | Magasin, granat, radio, førstehjelp, beltelommer, dronedetektor |
| Sekk | Liten, stor, radiosekk, dronesekk, sanitetssekk |
| Våpen | Fra equipment.json, med ulike sikter og tilbehør |
| Tilbehør | Kneputer, albuputer, hansker, hodetelefoner, briller, balaklava, skjerf, kikkert, kapper mot varmekamera |
| Merker | Nasjonalflagg, tape i alle farger, rødt kors, gradsmerker, avdelingsmerker, krigssymboler etter perioden, bandasjer og turnikéer |

### 27.13 Tester

- Ingen soldat har utstyr fra etter datoen i spillet.
- Ingen to soldater i samme lag er like.
- Samme soldat ser lik ut hver gang med samme frø.
- Ingen tekstur eller del har noe fra listen i 27.2.
- Alle sett for Robotyne finnes når økt 6 (modellbyggeren) i seksjon 24 er ferdig.

### 27.14 Prompt til Claude Code: soldatenes utseende

```text
Les CLAUDE.md og seksjon 17, 19, 25 og 27 i docs/kamp.md. Lag soldatene.

1. Kamuflasjemønstrene i 27.3 som egne teksturer laget med skript. De skal ligne
   i farge og struktur, men ikke kopiere noe beskyttet mønster.
2. Delbiblioteket i 27.12 med modellbyggeren fra seksjon 19, på det felles
   skjelettet.
3. src/data/soldier_kits.json med settene i 27.11, først de med pri A.
4. Sammensetting av soldater fra sett med fast frø, med variasjon i høyde,
   kroppsbygning, alder og ansikt etter 27.9.
5. Slitasjetrinn fra simuleringen og årstider etter 27.8 og 27.9.
6. Markeringen i 27.10.
7. En galleriside som viser hvert sett med ti soldater ved siden av hverandre, i
   alle årstider og slitasjetrinn.
8. Testene i 27.13.

Ingenting fra listen i 27.2. Begge sider får samme detaljnivå. Ferdige figurer og
utstyr med godkjent lisens kan brukes etter kapittel 72 i docs/spilldesign2.md.

Ferdig når: galerisiden viser settene for Robotyne, et lag på ti ser variert og
troverdig ut for perioden, og testene passerer.
```

## 28. Vold, sårede og symboler (PEGI 18)

Spillet lages for aldersgrense 18. Krigen vises som den er, med blod, sårede, falne og de symbolene sidene faktisk bruker, på samme nivå som andre realistiske krigsspill. Målet er innlevelse. Spillet moraliserer fortsatt ikke, og volden skal være nøktern, ikke feiret. Denne seksjonen erstatter alle tidligere regler om at blod, sårede, falne og krigssymboler ikke skal vises.

### 28.1 Hva som vises på hvert zoomnivå

| Nivå | Tap vises som |
| --- | --- |
| 1 til 3 | Tall, plater og figurer som blir færre, kjøretøy som blir vrak |
| 4 | Figurer som faller og blir liggende, sårede som dras i dekning, vrak som brenner |
| 5 | Alt i 28.2: treff, blod, sårede, førstehjelp, evakuering og falne |

### 28.2 Treff og tap på nivå 5

- **Fordelingen følger simuleringen.** Seksjon 5 gir omtrent en firedel drepte, to tredeler sårede og resten savnede. Koreografien viser akkurat så mange som simuleringen sier.
- **Treff.** Soldaten reagerer etter hvor treffet sitter og hva som traff (INF-H01 til H03), med en liten blodsprut og flekker på bakke og uniform (FX-18).
- **Sårede.** De ligger eller sitter, roper på sanitet og kryper mot dekning. Kamerater drar dem i dekning, gir førstehjelp og får dem bakover til fots, på båre, i kjøretøy eller med bakkerobot. Sanitetskjeden i kapittel 8 i Spilldesign i detalj bestemmer hvor raskt.
- **Falne.** De blir liggende der de falt. De fjernes først når kameraet har vært borte fra området i minst 10 spillminutter, og aldri mens spilleren ser på. Høyst 200 falne vises i samme scene. De eldste fjernes først.
- **Kjøretøy.** Treff kan gi tap i mannskapet. Mannskapet kommer seg ut eller ikke, etter tapene i simuleringen. Ammunisjon som detonerer kan kaste av tårnet (VEH-26), som på mange sovjetiske stridsvogner.
- **Droner.** FPV- og granattreff på soldater vises med eksplosjon og soldater som faller, sett fra vanlig kameraavstand.

### 28.3 Grenser for detaljene

- Blod vises som sprut, flekker og bandasjer. Ingen åpne sår i nærbilde og ingen avrevne kroppsdeler.
- Kameraet på nivå 5 er aldri lavere enn omtrent 40 meter (seksjon 17), så detaljene ses på avstand, som i dronebilder.
- Ingen sakte film, repriser eller nærbilder av drap. Ingen poeng, lyder eller meldinger som belønner drap.
- Tap er først og fremst et tall i simuleringen. Bildet viser hva tallet betyr.

### 28.4 Symboler og merker

| Side | Hva som vises |
| --- | --- |
| Russland | Taktiske merker på kjøretøy etter perioden, som Z, V og O fra 2022. St. Georgs-bånd hos noen soldater. Flagg, avdelingsmerker og tape |
| Ukraina | Taktiske og identifikasjonsmerker på kjøretøy etter perioden. Flagg, riksvåpen, avdelingsmerker og tape |
| Begge | Tekst og tegninger som soldatene selv har malt på kjøretøy, så lenge det ikke bryter 28.5 |

Hvilke merker som gjelder når, settes i dataene for utstyr og soldater og kontrolleres mot bilder fra perioden i fase 10. Begge sider får samme detaljnivå.

### 28.5 Det som aldri vises

- **Barn.** Ingen barn finnes i spillet: ikke som figurer, ikke i hendelser, ikke i tegninger, ikke i lyd og ikke i tekst.
- Mishandling, tortur eller henrettelse av fanger.
- Seksuell vold.
- Lemlestelse og avrevne kroppsdeler.
- Drap på sivile som noe spilleren kan velge. Spillet har fortsatt ingen mekanikker for overgrep mot sivile.
- Hakekors, SS-runer og andre nazistiske symboler eller hatsymboler, uansett side og også om enkeltpersoner har brukt dem. De er ulovlige i flere land og stenger spillet ute fra butikker.
- Skjellsord om folkegrupper i stemmer og tekst.

### 28.6 Innstillinger

| Innstilling | Valg | Standard |
| --- | --- | --- |
| Blod | På, Av | På |
| Sårede og falne | Vis, Forenklet (sårede hjelpes bakover, falne vises ikke) | Vis |
| Krigssymboler | Vis, Skjul (erstattes med nøytrale hvite merker) | Vis, men Skjul i land der loven kan kreve det |

Krigssymbolene er ulovlige å vise som støtte til krigen i blant annet Tyskland, Latvia og Litauen. Spillet viser dem som historisk gjengivelse, men for sikkerhets skyld er standardvalget Skjul når språket eller landet tilsier det.

### 28.7 Lyd og stemmer

- Sårede roper på sanitet og stønner (SND-I10). Kamerater roper at noen er truffet (SND-I11). Begge legges til i 26.8 med pri A.
- Radiomeldinger om drepte og sårede, med de kodeordene sidene bruker, legges til i stemmelinjene i 26.9.
- Banning er tillatt i stemmene. Skjellsord om folkegrupper er ikke.
- Ingen barnestemmer.

### 28.8 Aldersgrense

Spillet har realistisk vold mot mennesker og skal derfor ha aldersgrense 18. Når spillet skal gis ut, søkes det om aldersgrense der butikken krever det, og innholdet beskrives ærlig i butikkens skjema.

### 28.9 Tester

- Ingen modell, tekstur, lyd eller tekst er merket som barn, og en liste over forbudte ord sjekker tekst og stemmelinjer.
- Blod Av fjerner all blodsprut, alle flekker og alle blodige teksturer.
- Sårede og falne Forenklet gir samme tall i simuleringen, bare annen visning.
- Krigssymboler Skjul bytter alle symboler med nøytrale merker.
- Falne fjernes aldri mens kameraet ser området.
- En liste over forbudte symboler sjekkes for hver ny tekstur, med manuell godkjenning.

### 28.10 Prompt til Claude Code: PEGI 18-innhold

```text
Les CLAUDE.md og seksjon 5, 23, 25, 26, 27 og 28 i docs/kamp.md. Legg inn
visningen av treff, sårede, falne og symboler.

1. Animasjonene i 25.20 og effektene FX-18 og FX-19.
2. Koreografien i 28.2: fordeling etter tapene i simuleringen, sårede som dras i
   dekning, får førstehjelp og evakueres, og falne som blir liggende og fjernes
   etter reglene.
3. Symbolene i 28.4 i dataene for utstyr og soldater, etter periode.
4. Innstillingene i 28.6.
5. Lydene og stemmelinjene i 28.7.
6. Testene i 28.9.

Ingenting fra 28.5. Ingen barn i noen form.

Ferdig når: eksempelet ved Robotyne viser treff, sårede og evakuering som
stemmer med tapene i simuleringen, alle innstillingene virker, og testene
passerer.
```

## 29. Kjøretøyenes utseende

Denne seksjonen er motstykket til seksjon 27 for kjøretøy: hvilke modeller som må lages, hvordan de er malt og merket i hver periode, og hvilke påbygg de får etter hvert som krigen endrer seg. Modellbyggeren i seksjon 19 bygger kjøretøyene, animasjonene står i 25.9, og reglene for symboler og skade står i seksjon 28.

### 29.1 Prinsipper

- **Riktig modell.** Kjøretøyet på kartet er det bataljonen faktisk har i src/data/equipment.json (seksjon 14).
- **Familier av skrog.** Modeller som deler skrog, bygges som én familie med deler som skiller variantene. T-72B, T-72B3, T-72B3M, T-72AMT, T-72EA, T-72M1 og PT-91 er én familie.
- **Perioden styrer utseendet.** Maling, merking og påbygg følger datoen i spillet og teknologiene sidene har forsket fram (kapittel 19 og 41).
- **Ingen to like.** Kjøretøy i samme bataljon har ulike påbygg, last, skitt og nummer.
- **Samme detaljnivå for begge sider.**

### 29.2 Modeller

Pri A trengs i utsnittet ved Robotyne i juni 2023. Familien sier hvilken modell som er grunnlaget for varianter.

**Stridsvogner**

| ID | Modell | Side | Familie | Pri |
| --- | --- | --- | --- | --- |
| t72b3 | T-72B3 (og B3M) | RU | T-72 | A |
| t72b | T-72B og T-72AMT | Begge | T-72 | B |
| t72m1 | T-72M1, T-72EA og PT-91 | UA | T-72 | B |
| t80bvm | T-80BVM (og T-80BV, T-80U) | Begge | T-80 | A |
| t90m | T-90M (og T-90A) | RU | T-90 | B |
| t64bv | T-64BV (og T-64B, Bulat) | UA | T-64 | B |
| t62m | T-62M og T-55 | RU | T-62 | C |
| leopard\_2a6 | Leopard 2A6 (og 2A5, Strv 122) | UA | Leopard 2 | A |
| leopard\_2a4 | Leopard 2A4 | UA | Leopard 2 | B |
| leopard\_1a5 | Leopard 1A5 | UA | Leopard 1 | C |
| m1a1 | M1A1 Abrams | UA | Abrams | B |
| challenger\_2 | Challenger 2 | UA | Challenger | C |

**Infanteristridsvogner og pansrede kjøretøy**

| ID | Modell | Side | Familie | Pri |
| --- | --- | --- | --- | --- |
| bmp2 | BMP-2 (og BMP-2M) | Begge | BMP-1/2 | A |
| bmp1 | BMP-1 | Begge | BMP-1/2 | B |
| bmp3 | BMP-3 | RU | BMP-3 | B |
| bmd4m | BMD-2 og BMD-4M | RU | BMD | C |
| m2a2 | M2A2 ODS Bradley (og M3) | UA | Bradley | A |
| cv90 | CV90 | UA | CV90 | C |
| marder | Marder 1A3 | UA | Marder | C |
| btr82a | BTR-80 og BTR-82A | Begge | BTR | A |
| btr4 | BTR-4 Bucefal | UA | BTR-4 | C |
| mtlb | MT-LB | Begge | MT-LB | A |
| m113 | M113 | UA | M113 | B |
| stryker | Stryker | UA | Stryker | C |
| maxxpro | MaxxPro og andre MRAP | UA | MRAP | A |
| kozak2 | Kozak-2 og Varta | UA | Pansret bil | C |
| tigr | Tigr og Typhoon-K | RU | Pansret bil | B |

**Artilleri og rakettartilleri**

| ID | Modell | Side | Familie | Pri |
| --- | --- | --- | --- | --- |
| 2s19 | 2S19 Msta-S | Begge | 2S19 | A |
| 2s1 | 2S1 Gvozdika | Begge | 2S1 | B |
| 2s3 | 2S3 Akatsija | Begge | 2S3 | C |
| d30 | D-30 | Begge | Slept | B |
| m777 | M777 | UA | Slept | A |
| msta\_b | 2A65 Msta-B og 2A36 | Begge | Slept | B |
| m109 | M109A6 Paladin | UA | M109 | C |
| pzh2000 | PzH 2000 | UA | PzH | C |
| caesar | CAESAR og Bohdana | UA | Hjul | C |
| bm21 | BM-21 Grad (og Tornado-G) | Begge | Grad | A |
| himars | HIMARS | UA | HIMARS | B |
| uragan | BM-27 og BM-30 | Begge | Tunge rakettkastere | C |
| tos1a | TOS-1A | RU | TOS | C |

**Ingeniør, berging og logistikk**

| ID | Modell | Side | Familie | Pri |
| --- | --- | --- | --- | --- |
| leopard\_2r | Leopard 2R minerydder | UA | Leopard 2 | A |
| bergepanzer | Bergepanzer 2 og 3 | UA | Leopard 1/2 | A |
| imr | IMR-2 og BREM-1 | RU | T-72 | B |
| ur77 | UR-77 linjeladning | RU | 2S1 | A |
| kamaz | KamAZ og Ural lastebiler | RU | Lastebil | A |
| kraz | KrAZ og vestlige lastebiler | UA | Lastebil | A |
| ambulance | Ambulanser, begge sider | Begge | Lastebil | B |
| ugv | Bakkeroboter | Begge | UGV | A |
| pickup | Pickuper og sivile biler | Begge | Sivil | B |
| buggy | Buggier og motorsykler | RU | Sivil | C |

Luftvern, fly, helikoptre og droner står i 25.10 og 25.11 og bygges med samme regler.

### 29.3 Maling

Alle mønstre lages av Claude Code fra bunnen, som for soldatene i 27.3.

| ID | Maling | Brukes av |
| --- | --- | --- |
| VCAM-RU-GREEN | Ensfarget russisk grønn | De fleste russiske kjøretøy i hele perioden |
| VCAM-RU-3 | Grønn med svarte og sandfargede flekker | Noen nye russiske kjøretøy |
| VCAM-UA-PIX | Grønn grunn med pikselfelt i grønt, brunt og svart | Ukrainske kjøretøy, og vestlige som er malt om |
| VCAM-UA-GREEN | Ensfarget mørk grønn | Ukrainske kjøretøy og vestlige som er malt om |
| VCAM-NATO3 | Tysk NATO-kamuflasje i tre farger (grønn, brun, svart) | Leopard 2, Marder og andre fra Tyskland og Norden |
| VCAM-TAN | Amerikansk sandfarge | Bradley, MRAP og andre amerikanske kjøretøy som ikke er malt om |
| VCAM-WHITE | Hvitkalket over grunnfargen | Begge, noen kjøretøy om vinteren |
| VCAM-FIELD | Feltmaling og gjørme smørt over | Begge, for å skjule kjøretøyet |

Vestlige kjøretøy kommer i leverandørens farger og males om etter en tid. Et Bradley-kompani i 2023 kan ha både sandfarge, grønn og pikselmønster.

### 29.4 Merking

| Periode | Russland | Ukraina |
| --- | --- | --- |
| Februar til august 2022 | Hvite taktiske merker: Z, Z i ramme, V, O, trekant og andre, ulike for hver gruppering | Få felles merker, flagg og nummer |
| September 2022 til 2023 | Færre store bokstaver, taktiske tegn og nummer per gruppering | Hvite kors som kjennetegn |
| 2024 til 2026 | Taktiske tegn per gruppering, ofte skjult under nett og dekker | Hvite kors, hvite trekanter ved Kursk i august 2024, nummer |
| Hele perioden | Taktiske nummer på tårnet, avdelingsmerker, malte navn og tekster | Taktiske nummer, riksvåpen, avdelingsmerker, malte navn og tekster |

- Hvilken bokstav eller hvilket tegn en gruppering bruker, settes i dataene per gruppering og periode. Betydningen av bokstavene er usikker og vises ikke i spillet.
- Krigssymbolene følger innstillingen i 28.6. Skjul bytter dem med nøytrale hvite streker.
- Malte tekster følger 28.5: ingen hatsymboler og ingen skjellsord om folkegrupper.

### 29.5 Påbygg

Påbyggene kommer etter dato og teknologi, og andelen øker over tid.

| Påbygg | Fra | Hvem | Andel ved start, og senere |
| --- | --- | --- | --- |
| Reaktiv panser (Kontakt-1, Kontakt-5, Relikt) | Fra start | Russiske stridsvogner etter modell | Etter modellen |
| Improviserte gitre over tårnet | Februar 2022 | Russiske stridsvogner | 10 %, synker i 2022 |
| Minerulle og plog | Fra start | Begge, ingeniørkjøretøy og noen stridsvogner | Etter rolle |
| Gitre og skjermer mot droner | Juni 2023 | Begge | 20 % i 2023, 60 % i 2024, 80 % i 2025 |
| Reaktiv panser på vestlige kjøretøy | 2023 | Ukraina | 30 % i 2024 |
| Gummimatter og tepper over skroget | 2023 | Begge | 30 % |
| Metallskall over hele kjøretøyet («skilpaddestridsvogn») | April 2024 | Russland | 5 %, mest i angrepsgrupper |
| Støysender mot droner på kjøretøyet | 2024 | Begge | 30 % i 2024, 60 % i 2026 |
| Fabrikkbygde gitre på nye kjøretøy | August 2024 | Russland | Alle nye fra 2025 |
| Nett og dekker over kjøretøy i stilling | Fra start | Begge | Alle i stilling |

### 29.6 Last og detaljer

- Treårer, reservebelter, ammunisjonskasser, presenninger, sandsekker og dunker festet utenpå.
- Soldater som sitter på taket under kjøring (INF-V03).
- Antenner, støysendere og kabler etter påbyggene.
- Last trekkes fra en liste per familie med fast frø.

### 29.7 Slitasje og skade

| Trinn | Utseende |
| --- | --- |
| 0 Rent | Nytt eller nylig malt |
| 1 Brukt | Støv eller gjørme på understellet |
| 2 Slitt | Gjørme opp på skroget, avskallet maling, manglende skjermer |
| 3 Utslitt | Rust, sveisede reparasjoner, deler fra andre kjøretøy |

Slitasjetrinnet følger bataljonens tid ved fronten, som for soldatene. Skade og vrak følger VEH-17 til VEH-20 og VEH-26 i seksjon 25.

### 29.8 Kjøretøysett

Kjøretøysettene ligger i src/data/vehicle\_kits.json:

```json
{
  "id": "ru_t72b3_2024",
  "model": "t72b3",
  "side": "RU",
  "from": "2024-01-01",
  "to": "2024-12-31",
  "paint": { "VCAM-RU-GREEN": 0.85, "VCAM-FIELD": 0.15 },
  "markings": { "byGroup": true },
  "addons": { "era_kontakt5": 1.0, "drone_screen": 0.6, "turtle_shell": 0.05, "jammer": 0.3, "mats": 0.3 },
  "cargo": ["logs", "track_links", "ammo_boxes", "tarp"],
  "wear": "fromBattalion"
}
```

### 29.9 Tester

- Hvert system i equipment.json som vises på nivå 4 og 5, har en modell eller er knyttet til en familie.
- Ingen påbygg vises før datoen i 29.5.
- Ingen to kjøretøy i samme bataljon er like.
- Krigssymboler Skjul fjerner alle bokstaver og tegn fra 29.4.
- Alle modeller med pri A finnes når økt 6 (modellbyggeren) i seksjon 24 er ferdig.

### 29.10 Prompt til Claude Code: kjøretøyenes utseende

```text
Les CLAUDE.md og seksjon 17, 19, 25, 27, 28 og 29 i docs/kamp.md. Lag kjøretøyene.

1. Familiene og modellene i 29.2 med modellbyggeren fra seksjon 19, først alle med
   pri A.
2. Malingen i 29.3 som teksturer laget med skript.
3. Merkingen i 29.4 per gruppering og periode, med innstillingen Krigssymboler.
4. Påbyggene i 29.5 etter dato og teknologi.
5. Last og slitasje etter 29.6 og 29.7.
6. src/data/vehicle_kits.json etter 29.8.
7. En galleriside med hver familie i alle perioder, malinger og påbygg.
8. Testene i 29.9.

Ferdige modeller med godkjent lisens brukes der de finnes, og tilpasses etter
kapittel 72 i docs/spilldesign2.md. Ingenting fra 28.5.

Ferdig når: galerisiden viser alle modeller med pri A i alle perioder, og testene
passerer.
```
