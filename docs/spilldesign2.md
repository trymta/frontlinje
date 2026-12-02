# Spilldesign del 2

Denne fanen fortsetter fanen Spilldesign i detalj, som er full. Kapitlene fortsetter nummereringen derfra og starter på kapittel 47. Fanen eksporteres til docs/spilldesign2.md, og henvisninger som «kapittel 47» peker hit.

## 47. Slutten på spillet

Dette kapitlet samler alt som avgjør hvordan en kampanje slutter: når spillet sjekker, hva som utløser hver sluttilstand, hvilken som vinner når flere gjelder samtidig, vilkårene i en avtale, poengene og karakteren. Sluttilstandene er listet under Forgreininger i hovedfanen, epilogene står i kapittel 37, forhandlingene i kapittel 45 og seierspoengene i kapittel 0. Der dette kapitlet er mer presist, gjelder det.

### 47.1 Når spillet sjekker

- Sluttvilkårene sjekkes én gang per spilldøgn, kl. 00:00, etter at alle tick for døgnet er regnet.
- Vilkår som krever at noe har vart (for eksempel 30 dager), teller hele døgn.
- Når et vilkår er oppfylt, kommer et LYN-telegram med overskriften og et valg: **Avslutt kampanjen** eller **Fortsett å spille**. Atomkatastrofe og NATO-krig avslutter alltid.
- Fortsetter spilleren, går kampanjen over i fri modus. Karakteren og prestasjonene låses på det tidspunktet.

### 47.2 Sluttilstandene og hva som utløser dem

Når flere gjelder samme døgn, vinner den med lavest nummer.

| Nr. | Sluttilstand | ID | Utløses når |
| --- | --- | --- | --- |
| 1 | Atomkatastrofe | end\_nuclear | Eskalering når 7 (kapittel 18) |
| 2 | NATO-krig | end\_nato\_war | Eskalering er 6 eller mer, og hendelsen NATO griper inn ender med kamp, eller et russisk angrep på NATO-territorium får et samlet NATO-svar |
| 3 | Kollaps i Russland | end\_russia\_collapse | Arvefølgekrise, vellykket kupp eller Tilbaketrekning fra fronten ender med at styrkene trekkes hjem (kapittel 16). Krever russisk stabilitet under 20 |
| 4 | Regimeskifte i Kyiv | end\_kyiv\_regime\_change | Russland har holdt Kyiv i 14 dager og regjeringen har valgt å kapitulere i hendelsen Kyiv faller, eller ukrainsk stabilitet er under 10 og krigsstøtte under 20 i 30 dager og hendelsen Ny regjering ender med våpenhvile |
| 5 | Full ukrainsk seier | end\_ua\_victory | Ukraina kontrollerer hele territoriet fra 1991, også Krim, i 30 dager, eller en avtale gir det |
| 6 | Grensene fra 2022 | end\_2022\_lines | Krigen stopper med frontlinjen innen 1 % av Ukrainas areal fra linjen 23.02.2022 |
| 7 | Russisk kontroll over Donbas og landkorridoren | end\_ru\_donbas\_corridor | Krigen stopper med Russland i kontroll over hele Donetsk og Luhansk oblast og en sammenhengende landkorridor til Krim |
| 8 | Ny grense ved Dnipro | end\_dnipro\_line | Krigen stopper med Russland i kontroll over alt øst og sør for Dnipro i Kherson, Zaporizjzja og Dnipropetrovsk oblast |
| 9 | Forhandlet våpenhvile | end\_ceasefire | En våpenhvile fra trinn 3 eller en avtale fra trinn 4 eller 5 i kapittel 45 har holdt i 90 dager, og ingen av 5 til 8 passer |
| 9b | Kald fred | end\_cold\_peace | En våpenhvile har holdt i 12 måneder uten fredsavtale. Vises som variant av 9 |
| 10 | Frosset konflikt | end\_frozen | Ingen avtale, begge sider har krigstretthet 70 eller mer, ingen av sidene har fått et slag til slagfase 3 på 90 dager, og frontlinjen har flyttet seg mindre enn 0,5 % av Ukrainas areal på 180 dager |
| 11 | Tidsgrensen nådd | end\_time\_limit | 1. januar i sluttåret spilleren valgte (2027 til 2035, standard 2030) uten at noe annet har sluttet krigen. Bruker 5 til 8 hvis en av dem passer, ellers egen epilog (47.7) |

**«Krigen stopper»** betyr at en av disse har skjedd: en avtale fra trinn 4 eller 5, en våpenhvile som har holdt i 90 dager, frosset konflikt etter rad 10, eller tidsgrensen. Rad 6 til 8 er territorielle utfall som legger seg oppå måten krigen stoppet på. Avisoverskriften bruker det territorielle utfallet, og epilogen får et tillegg om måten (47.7).

Dette avslutter ikke kampanjen: at Kyiv faller (eksilregjering, kapittel 22), at vestlig støtte kollapser, rubelkrise, regjeringskrise i Kyiv og kupp som mislykkes.

### 47.3 Vilkår i en avtale

Tabellen gir verdien hvert vilkår har i akseptformelen i kapittel 45, for hver side. Positivt er bra for den siden. Tallene er anslag og justeres i fase 10.

| Vilkår | Ukraina | Russland | Merknad |
| --- | --- | --- | --- |
| Grense langs dagens front, ikke anerkjent | −10 | +10 | Grunnlaget i de fleste våpenhviler |
| Anerkjennelse av russisk kontroll over okkuperte områder | −40 | +25 | Krever folkeavstemning i Ukraina (kapittel 45) |
| Ukrainsk tilbaketrekning fra resten av Donetsk oblast | −20 | +15 | Krever folkeavstemning |
| Russisk tilbaketrekning til linjen 23.02.2022 | +30 | −30 |  |
| Russisk tilbaketrekning til grensen fra 1991 | +45 | −50 |  |
| Demilitarisert sone på 15 km | +3 | +3 | Halverer sjansen for brudd sammen med observatører |
| Ukraina nøytralt, ikke NATO | −20 | +20 |  |
| EU-medlemskap tillatt | +10 | −5 |  |
| Sikkerhetsgarantier fra vestlige land | +20 | −15 | Krever at en garantist er med |
| Europeisk sikringsstyrke i Ukraina | +15 | −20 | Krever europeisk vilje over 60 |
| Tak på størrelsen av Ukrainas hær | −15 | +10 |  |
| Trinnvis lettelse av sanksjonene | −5 | +20 | Krever at EU og USA er enige |
| Frosne midler til gjenoppbygging av Ukraina | +15 | −15 |  |
| Frosne midler tilbake til Russland | −15 | +15 |  |
| Fangeutveksling alle mot alle | +5 | +5 |  |
| Atomkraftverket ved Zaporizjzja under nøytral kontroll | +5 | −5 |  |
| Russisk språk og kirke beskyttet ved lov i Ukraina | −10 | +10 |  |
| Valg i Ukraina innen 100 dager | −10 | +10 |  |

### 47.4 Seierspoeng

- Poengene i kapittel 0 regnes ved slutt. Mål som sier «hele kampanjen» eller «holdes» gjelder bare hvis de har holdt uten avbrudd.
- «Territorium gjenerobret» er netto endring i ukrainsk kontroll fra scenariets start, i prosent av Ukrainas areal. Det kan ikke bli negativt.
- Sluttilstanden gir et tillegg: Full ukrainsk seier +30 for Ukraina, Regimeskifte i Kyiv +30 for Russland, Kollaps i Russland +20 for Ukraina. Atomkatastrofe gir −50 til den som brukte våpenet.

### 47.5 Karakter fra A til F

Karakteren sammenligner spillerens poeng med det som faktisk skjedde.

- **Referansen** er poengene den virkelige krigen ville fått med de samme målene, regnet på tilstanden i scenariet Forhandlinger under ild (1. november 2026), som er siste kjente tilstand. For en kampanje som starter i det scenariet, er referansen tilstanden ved start.
- scripts/validate-data.ts regner referansen for hvert scenario og hver side og lagrer den i scenariofilen.

| Karakter | Poeng minus referansen |
| --- | --- |
| A | 40 eller mer |
| B | 20 til 39 |
| C | 0 til 19 |
| D | −1 til −20 |
| E | −21 til −40 |
| F | Under −40 |

Siden som brukte atomvåpen, får alltid F. Den andre siden får høyst D.

### 47.6 AI-en og slutten

- AI-en foreslår forhandlinger når akseptformelen i kapittel 45 gir den 0 eller mer for en pakke vilkår den tror motparten kan godta.
- Spilleren får forslaget som HASTER-telegram med vilkårene og hva hvert av dem betyr i tall.
- AI-en åpner høyt, gir seg gradvis og går fra bordet etter reglene for forhandlings-AI i kapittel 46 (aksept under −20 i tre runder).
- AI mot AI skal gi fordelingen i kapittel 31: innen 2030 bør 40 til 60 % av kampanjene ha endt i våpenhvile eller avtale.

### 47.7 Ny epilog og tillegg om måten krigen stoppet

**Tidsgrensen nådd**

- **Overskrift:** KRIGEN GÅR INN I SITT {N}. ÅR
- **Tekst:** Kampanjen slutter {dato}, men krigen gjør det ikke. Fronten går fortsatt gjennom {områder}, og ingen av sidene har kreftene til å avgjøre den eller viljen til å gi seg. Tapene teller i hundretusener, og begge land har innrettet seg på en krig uten ende.
- **Ukraina:** Hver vinter er kaldere enn den forrige. Ingen snakker lenger om når det er over, bare om hvordan man holder ut.
- **Russland:** I Moskva er krigen blitt hverdag. Den nevnes sjelden, men prisen står i hvert budsjett.

Alle epiloger får ett av disse tilleggene om måten krigen stoppet på:

| Tillegg | Når | Tekst |
| --- | --- | --- |
| way\_treaty | Fredsavtale (trinn 5) | Avtalen ble undertegnet av begge presidenter og godkjent av begge nasjonalforsamlinger. |
| way\_framework | Rammeavtale (trinn 4) | Hovedvilkårene er enige, men detaljene forhandles fortsatt. |
| way\_ceasefire | Våpenhvile | Ingen avtale er undertegnet. Våpenhvilen holder fordi begge trenger den. |
| way\_frozen | Frosset konflikt | Ingen bestemte seg for å stoppe. Krigen gikk bare tom. |
| way\_time | Tidsgrense | Kampene fortsetter etter at denne historien slutter. |

### 47.8 Data

Sluttilstandene ligger i src/data/endings.json, med ID, rekkefølge, vilkår skrevet som de samme betingelsene hendelsene bruker, poengtillegg og hvilken epilog som vises.

```json
{
  "id": "end_frozen",
  "priority": 10,
  "when": {
    "all": [
      { "noAgreement": true },
      { "warWeariness": { "UA": { "gte": 70 }, "RU": { "gte": 70 } } },
      { "daysSinceOffensive": { "gte": 90 } },
      { "frontShiftPct": { "days": 180, "lt": 0.5 } }
    ]
  },
  "scoreBonus": {},
  "epilogue": "end_frozen",
  "canContinue": true
}
```

### 47.9 Tester

- Hver sluttilstand kan utløses i en testkampanje med fast frø.
- Når to vilkår er oppfylt samme døgn, vinner den med lavest nummer.
- Referansen og karakteren for hvert scenario og hver side er regnet og ligger i scenariofilene.
- AI mot AI over 200 frø gir fordelingen i 47.6.
- Fortsett å spille låser karakteren og prestasjonene.

### 47.10 Prompt til Claude Code: slutten på spillet

```text
Les CLAUDE.md, kapittel 0, 31, 37 og 45 i docs/spilldesign.md og kapittel 47 i
docs/spilldesign2.md. Lag slutten på spillet.

1. src/data/endings.json med sluttilstandene i 47.2, i rekkefølgen der.
2. Sjekk av sluttvilkår én gang per spilldøgn i src/sim/endings.ts, med telegram og
   valget Avslutt kampanjen eller Fortsett å spille.
3. Vilkårene i 47.3 i forhandlingene fra kapittel 45, med verdiene i balance.json.
4. Seierspoeng og karakter etter 47.4 og 47.5. Utvid scripts/validate-data.ts til å
   regne referansen for hvert scenario og hver side.
5. AI-ens forslag og svar etter 47.6.
6. Sluttskjermen fra kapittel 36 med avis, epilog, tillegg om måten krigen stoppet,
   karakter, grafer og tidslapse.
7. Testene i 47.9.

Ferdig når: alle sluttilstander kan nås i testkampanjer, karakteren stemmer med
referansen, og AI mot AI gir fordelingen i 47.6.
```

## 48. Strategisk AI i praksis

Kapittel 24 og 46 beskriver arkitekturen: lagene, trosbildet, operasjonene, prognosemotoren, de menneskelige feilene og læringen. Dette kapitlet viser hvordan det blir til en motstander som er morsom å spille mot mange ganger: krigsplanen øverst, hvordan operasjoner velges og får ressurser, hvordan AI-en varierer fra kampanje til kampanje, hvordan den svarer på spillerens triks, og tre eksempler dag for dag.

### 48.1 Krigsplanen

Øverst over det strategiske laget ligger en krigsplan som revideres hvert kvartal. Den sier hvordan AI-en tror krigen kan vinnes, og hva de neste tre månedene skal oppnå.

| Del | Innhold | Eksempel, AI-Putin med profil Utmattelse |
| --- | --- | --- |
| Teori for seier | Hvordan krigen skal ende, knyttet til sluttilstandene i kapittel 47 | Slite ned Ukraina og Vesten til en avtale langs fronten (sluttilstand 7 eller 9) |
| Hovedmål for kvartalet | 1–3 mål med verdi | Ta resten av Donetsk oblast, holde landkorridoren |
| Hovedinnsats | Det ene frontavsnittet som får mest | Pokrovsk–Kostjantynivka |
| Sekundære fronter | Avsnitt som skal binde fienden | Kupiansk, Zaporizjzja |
| Langtrekkende kampanje | Mål bak fronten | Strømnettet om vinteren, depoter om sommeren |
| Ressurser | Andel av ammunisjon, droner og reserver per front | Hovedinnsats 55 %, sekundære 30 %, reserve 15 % |
| Politiske mål | Mobilisering, fokus, diplomati | Ingen ny mobilisering, øk vervebonuser |
| Når forhandle | Vilkår for å starte trinn 1 i kapittel 45 | Krigspoeng synker tre måneder på rad og krigstretthet over 60 |

**Teorier for seier** trekkes fra profilen og situasjonen:

| Teori | Hvem | Hva AI-en gjør |
| --- | --- | --- |
| Rask avgjørelse | Lynkrig, tidlig i krigen | Store angrep mot hovedstaden eller de største byene, aksepterer store tap |
| Utmattelse | Utmattelse, når egne ressurser er størst | Kverning på mange avsnitt, langtrekkende kampanje, venter på at fiendens vilje svikter |
| Holde og slå tilbake | Forsiktig forsvar, når fienden angriper | Dype forsvarsbelter, motangrep mot overstrukne angrep |
| Utnytte svakhet | Opportunist | Leter etter avsnitt med lav fiendtlig styrke og slår til raskt |
| Forhandle fra styrke | Alle, når krigstretthet er over 60 | Ett siste angrep for å bedre posisjonen, deretter forhandlinger |

### 48.2 Profilene i tall

Profilen legger seg oppå personligheten i kapittel 24.

| Profil | Endring i personlighet | Bonus i nytte | Typisk oppførsel |
| --- | --- | --- | --- |
| Lynkrig | Aggressivitet +20, tålmodighet −30 | +15 for Gjennombrudd og Omringing | Mange store angrep tidlig, svakere etter 6 måneder |
| Utmattelse | Tålmodighet +20, tapsfølsomhet −10 | +15 for Kverning og Langtrekkende kampanje | Jevnt press, sjelden store gjennombrudd |
| Forsiktig forsvar | Aggressivitet −20, tapsfølsomhet +20 | +15 for Forsvar i dybden og motangrep | Graver mye, slår tilbake når fienden har strukket seg |
| Opportunist | Risikovilje +10 | +0,5 × svakhet i fiendens avsnitt (0–100) | Skifter akse ofte, vanskelig å forutse |
| Historisk | Ingen | Historisk vekt etter kapittel 46 | Følger historien til situasjonen blir for ulik |

**Profilen kan endre seg.** Etter tre mislykkede operasjoner på rad går AI-en ett steg mot Forsiktig forsvar. Etter et stort gjennombrudd går den ett steg mot Lynkrig. Nytt lederskap (kapittel 15) trekker ny profil. Endringen skrives i stabsjournalen.

### 48.3 Hvordan en operasjon velges

Hvert døgn gjør det strategiske laget dette:

1. **Lag kandidater.** For hvert frontavsnitt og hver operasjonstype i kapittel 46 lages en kandidat hvis vilkårene er oppfylt.
2. **Regn prognose.** Prognosemotoren regner forventet gevinst (verdi av området, byer, veier, mål i krigsplanen), forventet tap og risiko.
3. **Regn nytte** med formelen i kapittel 24, pluss profilbonus, prestisjevekt for symbolske byer, historisk vekt og bonusene i 48.5.
4. **Sjekk ressursene.** Kandidaten må få plass i budsjettet for fronten (48.4).
5. **Velg** de beste innenfor grensen for samtidige operasjoner.
6. **Lag plan** med akse, styrker, forberedelse, faser og avbruddskriterier.

**Forberedelse før angrep** (AI-en angriper ikke før alt er på plass, eller fristen for lederens ordre går ut):

| Krav | Gjennombrudd | Kverning | Omringing |
| --- | --- | --- | --- |
| Ammunisjon ved fronten | 14 dagers forbruk | 7 dagers forbruk | 14 dagers forbruk |
| Styrkeforhold på angrepspunktet | Over 1,5 | Over 1,0 | Over 1,5 på begge akser |
| Ingeniører og minerydding | Ja | Nei | Ja |
| Reserve bak | 1 formasjon per 2 i angrep | Ingen | 1 per akse |
| Dronetetthet over fiendens linjer | Minst lik fiendens | Minst halvparten | Minst lik fiendens |

**Avbruddskriterier:** prognosen faller under 40 % i to døgn, tapene er over 1,5 ganger planen, ammunisjonen er under 3 dagers forbruk, eller en fiendtlig motoffensiv truer flanken. Feilen Holder fast i planen (kapittel 46) forsinker avbruddet.

**Grenser for samtidige operasjoner** følger tunnelsynet i kapittel 46: én på Rekrutt, to på Offiser, tre på General og så mange ressursene tillater på Feltmarskalk. Kverning og langtrekkende kampanjer teller som en halv.

### 48.4 Stabsmøtet hver uke

Hver mandag kl. 06:00 fordeler AI-en ressurser mellom frontene, som et stabsmøte.

```text
prioritet for avsnitt = verdi × (trussel + mulighet) × (1 + 0,5 hvis hovedinnsats)
andel av ammunisjon, droner og glidebomber = prioritet / sum av prioriteter
hovedinnsatsen får minst 40 % og høyst 65 %
reserven er alltid 15–25 % av styrken (kapittel 24)
```

Stabsmøtet kan også flytte en formasjon mellom fronter, be industrien om mer av en ammunisjonstype, og be diplomatiet om leveranser før en operasjon.

### 48.5 Variasjon fra kampanje til kampanje

Spillet skal ikke bli det samme hver gang. Disse reglene gjør AI-en vanskelig å forutse:

- **Profil og frø.** Profilen trekkes ved start, og støyen i nytteformelen gir ulike valg når to kandidater er like gode.
- **Hukommelse.** AI-en husker de fem siste operasjonene. Samme akse igjen gir −10 i nytte, unntatt hvis den forrige lyktes.
- **Overraskelsesbonus.** En akse som ikke er brukt på 60 dager, og der trosbildet viser at fiendens reserver står et annet sted, får +10.
- **Årstid.** Mekaniserte gjennombrudd utenfor vei får −30 i gjørmesesongen. Sensommer og frossen mark om vinteren får +10. Infiltrasjon får +10 i tåke og mørke.
- **Generalenes signatur.** Hver general har et trekk (kapittel 34) som gir +10 for én operasjonstype, så AI-en oppfører seg ulikt etter hvem som leder fronten.
- **Villedning.** På General og Feltmarskalk lager AI-en falske oppmarsjer og avledningsangrep (kapittel 46), og noen ganger kunngjør den en offensiv et annet sted enn der den kommer.

### 48.6 Svar på spillerens triks

AI-en bygger en modell av spilleren (kapittel 46). Disse mønstrene skal den kjenne igjen og svare på:

| Spilleren gjør | AI-en ser | AI-en svarer |
| --- | --- | --- |
| Samler alt på ett sted | Oppmarsj i trosbildet, tynne avsnitt andre steder | Forsterker belter bak det truede avsnittet, angriper der spilleren er tynn |
| Lager falske oppmarsjer | Oppmarsjer som aldri angriper | Senker tilliten til lignende observasjoner, sender rekognosering før den flytter reserver |
| Angriper depoter igjen og igjen | Depoter truffet | Sprer depotene og flytter luftvern (kapittel 46) |
| Bruker FPV mot kolonner | Tap i dronesonen | Flytter om natten, sprer kolonner, forsker på motmidler |
| Graver seg ned og venter | Lite bevegelse, høye skyttergravsnivåer | Langtrekkende kampanje, glidebomber mot stillingene, kverning med små angrep |
| Lager buler i fronten | Bule med åpne flanker | Planlegger omringing med to akser |
| Holder reservene langt bak | Reserver seint inne | Raske, korte angrep som er over før reservene kommer |
| Forhandler for å kjøpe tid | Forhandlinger mens spilleren bygger opp | Krever våpenhvile med observatører, eller bryter av forhandlingene |

### 48.7 Eskalering og AI-en

- AI-en velger aldri trinn 7 på eget initiativ. Trinn 7 kan bare nås gjennom spillerens valg eller hendelsene i kapittel 18, og spilleren får alltid varsel først.
- Trinn 5 og 6 vurderes bare når krigspoengene er under −35 og eskaleringsviljen er over 40.
- AI-en bruker uttalte røde linjer (kapittel 46) som trusler for å skremme spilleren, og etterretning kan avsløre om de er ekte.

### 48.8 Eksempel 1: AI-Putin kverner ved Pokrovsk, januar 2024

Scenario Utmattelseskrigen, profil Utmattelse, grad Offiser.

| Dag | Lag | Hva AI-en tenker og gjør |  |
| --- | --- | --- | --- |
| 1 | Krigsplan | Teori: utmattelse. Hovedmål for kvartalet: resten av Donetsk oblast. Hovedinnsats: Pokrovsk |  |
| 1 | Strategisk | Tre kandidater. Kverning mot Pokrovsk: gevinst 40, tap 50, risiko 30. Nytte = 40 × 1,6 − 50 × 0,2 − 30 × 0,4 = 42, pluss profilbonus 15 = 57. Gjennombrudd ved Kupiansk: gevinst 60, tap 80, risiko 50, nytte = 96 − 16 − 20 = 60, men forberedelsen mangler 10 dager med ammunisjon. Avledning ved Zaporizjzja: 28. Valg: Kverning ved Pokrovsk og Avledning ved Zaporizjzja |  |
| 1 | Stabsmøte | Pokrovsk 55 % av ammunisjonen, Kupiansk 20 %, Zaporizjzja 10 %, reserve 15 % |  |
| 2–7 | Operativt | Små angrep med stormgrupper mot tre støttepunkter om gangen. Glidebomber mot stillingene. Infiltrasjon om natten |  |
| 8 | Persepsjon | Spilleren flytter en mekanisert brigade mot Pokrovsk. Trosbildet får den inn med 60 % sikkerhet |  |
| 9 | Strategisk | Kupiansk-kandidaten får overraskelsesbonus +10 fordi spillerens reserve nå står ved Pokrovsk. Ammunisjonen er fortsatt for lav. Avvises, men forberedelsen starter |  |
| 10–25 | Operativt | Kverningen tar 2–3 provinser i uka. Tapene er 1,2 ganger planen, under grensen på 1,5 |  |
| 26 | Strategisk | Kupiansk er klar. Ny operasjon: Gjennombrudd ved Kupiansk. Pokrovsk går ned til 35 % av ammunisjonen |  |
| 31 | Taktisk | Gjennombruddet stopper ved en elv. Prognosen faller under 40 % i to døgn. På Offiser holder AI-en fast i 5 dager til, så avbrytes det |  |
| 37 | Evaluering | Profilen er uendret: én mislykket operasjon, ikke tre. Stabsjournalen: «Gjennombrudd ved Kupiansk avbrutt: elvekryssing uten broer, tap 1,7 × plan.» |  |

### 48.9 Eksempel 2: AI-Zelenskyj lurer i sør og slår til i nord, september 2022

Scenario Motoffensivene, profil Opportunist, grad General.

| Dag | Lag | Hva AI-en tenker og gjør |
| --- | --- | --- |
| 1 | Persepsjon | Trosbildet viser en tynn russisk front i Kharkiv oblast og store styrker ved Kherson |
| 1 | Krigsplan | Teori: utnytte svakhet. Hovedmål: Balaklija–Izium. Sekundært: binde russiske styrker ved Kherson |
| 1 | Strategisk | Gjennombrudd ved Balaklija får opportunistbonus 0,5 × 80 = 40 og høyest nytte. Avledning ved Kherson velges også |
| 2–5 | Politikk | Hendelse: AI-en kunngjør en offensiv i sør (villedning på General). Russiske reserver flyttes sørover i spillerens trosbilde |
| 6 | Operativt | Avledningsangrepet ved Kherson starter med artilleri mot broene |
| 8 | Operativt | Gjennombruddet ved Balaklija starter. Styrkeforhold 2,4 på angrepspunktet |
| 9–14 | Operativt | Utnyttelse langs veiene mot Kupiansk og Izium. Reservene følger |
| 15 | Taktisk | Forsyningen faller under 50 % ved Oskil. Fasen skifter til konsolidering |
| 16 | Evaluering | Stort gjennombrudd: profilen går ett steg mot Lynkrig |

### 48.10 Eksempel 3: AI-en svarer på en spiller som samler alt

Spilleren er Ukraina og samler fem brigader for et angrep i sør. AI-Putin har profil Forsiktig forsvar.

| Dag | Hva AI-en gjør |
| --- | --- |
| 1 | Trosbildet ser oppmarsjen. Kartet over sannsynlige angrep gir sør 70 % |
| 2 | Forsvar i dybden velges for sør. Ingeniører bygger et nytt belte 10–15 km bak fronten. Minefeltene utvides |
| 3 | Stabsmøtet flytter droner og glidebomber sørover |
| 10 | Spilleren angriper. AI-en lar første linje gå tapt og venter med reservene |
| 14 | Angrepet har strukket seg og forsyningen er svak. Motangrep mot flanken |
| 20 | AI-en ser at spillerens nord nå er tynt. Kverning starter ved Kupiansk |

### 48.11 Data

Profilene ligger i src/data/ai-profiles.json sammen med lederne:

```json
{
  "profiles": {
    "attrition": {
      "personality": { "patience": 20, "lossSensitivity": -10 },
      "operationBonus": { "grind": 15, "strikeCampaign": 15 },
      "theories": ["attrition", "negotiateFromStrength"]
    }
  }
}
```

Tallene for operasjonene ligger i balance.json:

```json
{
  "ai": {
    "warPlanReviewDays": 90,
    "staffMeeting": { "weekday": 1, "hour": 6, "mainEffortMin": 0.4, "mainEffortMax": 0.65 },
    "memoryOps": 5, "repeatAxisPenalty": 10, "surpriseBonus": 10, "surpriseUnusedDays": 60,
    "mudPenaltyMechanized": 30, "abort": { "forecastBelow": 0.4, "days": 2, "lossRatio": 1.5, "ammoDays": 3 },
    "profileShift": { "failuresToDefensive": 3 }
  }
}
```

### 48.12 Tester

- **Variasjon:** 20 frø i samme scenario i fri modus gir minst tre ulike hovedakser de første seks månedene, og ingen akse er hovedinnsats i mer enn 60 % av kampanjene.
- **Tempo:** i aktive perioder starter hver side 1 til 3 operasjoner per 30 dager.
- **Svar på triks:** de åtte mønstrene i 48.6 er faste testscenarier, og AI-en svarer slik tabellen sier i minst 80 % av frøene.
- **Årstid:** ingen mekaniserte gjennombrudd utenfor vei i gjørmesesongen uten særlig grunn i stabsjournalen.
- **Eskalering:** AI-en når aldri trinn 7 på egen hand i 1 000 kampanjer.
- **Eksemplene** i 48.8 til 48.10 er faste testscenarier med fast frø og skal gi de samme valgene som tabellene.

### 48.13 Prompt til Claude Code: strategisk AI

```text
Les CLAUDE.md, kapittel 24 og 46 i docs/spilldesign.md og kapittel 47 og 48 i
docs/spilldesign2.md. Bygg det strategiske laget i src/sim/ai/ videre.

1. Krigsplanen i 48.1 med teori for seier, kvartalsmål, hovedinnsats og vilkår for
   å forhandle, revidert hvert kvartal.
2. Profilene og profilskiftene i 48.2.
3. Valg av operasjoner etter 48.3, med forberedelseskrav og avbruddskriterier.
4. Stabsmøtet i 48.4 som fordeler ammunisjon, droner og reserver.
5. Variasjonsreglene i 48.5 og svarene på spillerens triks i 48.6.
6. Eskaleringsreglene i 48.7.
7. Eksemplene i 48.8 til 48.10 som faste testscenarier, og testene i 48.12.
8. Stabsjournalen skal forklare hvert valg med tallene fra nytteformelen.

AI-en leser bare trosbildet og sender bare ordrer gjennom ordrekøen.

Ferdig når: testene i 48.12 passerer, og stabsjournalen for eksempel 1 viser de samme
tallene som tabellen i 48.8.
```

## 49. Stilguide for kartet på nivå 1 til 4

Seksjon 16 i docs/kamp.md er stilguiden for nivå 4 og 5 sett nært. Dette kapitlet er stilguiden for kartet fra oversikt til nært: farger, symboler, linjer, piler, navn og hva som vises på hvert nivå. Det bygger på kapittel 27, seksjon 14 i docs/kamp.md og fanen Grensesnitt og menyer, og gjelder foran dem der de er uenige om farger og symboler.

### 49.1 Prinsipper

- **Ett kart.** Samme kart fra oversikt til slagmark. Papiret blir til terreng, fettstiftstreken blir til skyttergraver, platene blir til figurer.
- **Viktigst synes først.** Rekkefølgen for hva som skal fange øyet: fronten, slagene, egne enheter, kjente fiender, terreng, navn.
- **Rolige farger.** Kartet er dempet, slik at det som er viktig (fronten, kampmåleren, valgte enheter) kan bruke sterkere farger uten å drukne.
- **Lesbart på sekunder.** Hvem eier hva, hvor kjempes det, hvordan går det. Alt annet kan vente til spilleren holder musen over.
- **Samme størrelse på skjermen.** Plater, symboler og navn har fast størrelse i piksler uansett zoom.

### 49.2 Når nivåene skifter

Nivået følger bredden på utsnittet kameraet ser. Overgangene er glidende over omtrent 20 % av bredden på hver side av grensen.

| Nivå | Bredde på utsnittet | Skifter ved |
| --- | --- | --- |
| 1 Oversikt | Over 600 km, helt ut til Europa og Kaukasus | 600 km |
| 2 Operativ | 120 til 600 km | 120 km |
| 3 Taktisk | 20 til 120 km | 20 km |
| 4 Nært | 4 til 20 km | 4 km |
| 5 Slagmark | Under 4 km |  |

Zoomet helt ut på nivå 1 vises det strategiske kartet fra kapittel 27 med rundt 30 land i forenklede flater. Det er den ytterste delen av nivå 1, ikke et eget nivå.

### 49.3 Hva som vises på hvert nivå

| Lag | Nivå 1 | Nivå 2 | Nivå 3 | Nivå 4 |
| --- | --- | --- | --- | --- |
| Bunn | Gulnet papir med svakt relieff | Relieffkart på papir, papiret tones ut | 3D-terreng med åkre og skog, dempede farger | Fullt terreng etter stilguiden i seksjon 16 |
| Grenser | Landegrenser, oblastgrenser tynt | Oblastgrenser, raiongrenser tynt | Hromadagrenser ved hover og i kartmoduser | Ingen, bare ved hover |
| Vann | Store elver og hav | Elver over 50 m, magasiner | Alle elver og bækker, dammer | Som 3 med strøm og refleks |
| Veier og jernbane | Ingen | Motorveier og hovedjernbane | Alle veier og jernbane | Som 3 med broer i 3D |
| Byer | Prikker for byer over 200 000 | Ikoner for byer over 20 000 | Bebyggelse i 3D, alle tettsteder | Bygninger i full detalj |
| Navn | Land, hovedsteder, byer over 500 000 | Oblaster, byer over 50 000, store elver | Alle tettsteder i utsnittet | Bare tettsteder og elver |
| Enheter | Én plate per operativ gruppe | Plate per formasjon | Plate per bataljon med små figurer | Kompanier som grupper av figurer |
| Front | Fettstiftstrek | Fettstiftstrek, små nyanser | Lysende linje og skyttergraver i terrenget | Skyttergraver og stillinger |
| Piler | Offensiver | Offensiver og ordre | Ordre og angrepsretning per bataljon | Ordre per bataljon |
| Kampmåler | Én samlet per frontseksjon | Ved hvert slag | Ved hvert slag | Ingen |
| Effekter | Bare pulsen i fronten | Puls, missilbuer, luftalarm | Nedslag, røyk, droner som prikker | Alle effekter i seksjon 25 |

### 49.4 Farger på kartet

Sidefargene er de samme som i fanen Grensesnitt og menyer.

| Navn | Farge | Brukes til |
| --- | --- | --- |
| ukraina | #3E5F8A | Ukrainsk territorium, 45 % over terrenget |
| russland | #8A4A3C | Russisk territorium, 45 % over terrenget |
| belarus | #6E7A4A | Belarus når landet er aktivt |
| transnistria | #B27A6E med skravur | Transnistria når det er aktivt |
| okkupert-før-2022 | Sidefargen med fin skråskravur | Valgfritt, områder okkupert før 24.02.2022 |
| nabo | #C9C3B3 | Naboland på kartkanten |
| nato-kant | #5B7DB1, 1 px | Kanten på NATO-land |
| papir | #E9E2D0 | Bunn på nivå 1 |
| vann-papir | #A9BABB | Vann på nivå 1 og 2 |
| vann | #6F8C93 | Vann på nivå 3 og 4 |
| skog | #6F7D52 | Skog på nivå 2 og 3 |
| åker | #CDBF8E | Åker og slette |
| by | #A39B8C | Bebyggelse på nivå 2 og 3 |
| vei | #8C7E6A | Veier på nivå 2 og 3 |
| jernbane | #4E534D med tverrstreker | Jernbane |
| fettstift | #1F2421 | Fronten på nivå 1 og 2 |
| frontlys | #F4EFE3 | Den lysende frontlinjen på nivå 3 |
| gråsone | Skravur i #1F2421 på 20 % | Områder uten tydelig kontroll (greyZoneKm i dataene) |
| tåke | Kornet mønster, −15 % lyshet | Områder uten etterretning |

Kampmåleren bruker grønn #5E7D3A, gul #B8912F og rød #9E3A2E fra fanen Grensesnitt og menyer. Blått og oransje erstatter grønn og rød i fargeblindmodus.

**Metning.** Nivå 1 til 3 har terrengfarger med lav metning, slik at sidefargene og kampmåleren synes. Fra nivå 3 til 4 glir fargene over i de naturlige fargene i seksjon 16.

### 49.5 Fronten og kontrollen

- **Nivå 1 og 2:** fronten er en fettstiftstrek på 3 px med ujevn kant, som tegnet for hånd. Der det kjempes, er streken tykkere (opptil 6 px) og pulserer sakte.
- **Nivå 3:** streken blir en tynn lysende linje (frontlys) med sidefargene på hver side, og skyttergravene vises i terrenget.
- **Nivå 4:** linjen er borte. Fronten er der skyttergravene og stillingene er.
- **Kontrollprosenten** vises som i kapittel 27: angriperens farge glir inn fra grensen det angripes fra.
- **Gråsonen** mellom linjene er skravert, så spilleren ser at ingen har full kontroll der.

### 49.6 Plater og symboler

Platene er små metallplater med preget symbol (seksjon 14 i docs/kamp.md). Symbolene følger NATO-standarden APP-6 i forenklet form, slik at spillere som kjenner kart fra nyhetene, kjenner dem igjen.

**Form etter hva spilleren vet:**

| Hva | Form | Kant |
| --- | --- | --- |
| Egen enhet | Rektangel | Sidefarge, heltrukket |
| Kjent fiende, identifisert | Rombe | Fiendens farge, heltrukket |
| Fiende, oppdaget men ikke identifisert | Rombe med spørsmålstegn | Fiendens farge, heltrukket |
| Spøkelse (sist sett) | Rombe | Stiplet, blekere for hver time |

**Størrelse over symbolet:** II bataljon, III regiment, X brigade, XX divisjon, XXX korps eller gruppering.

**Typer:**

| Type | Symbol |
| --- | --- |
| Infanteri | Kryss |
| Mekanisert infanteri | Kryss med oval |
| Motorisert infanteri | Kryss med strek under |
| Stridsvogner | Oval |
| Artilleri | Prikk |
| Rakettartilleri | Prikk med pil |
| Luftvern | Bue over |
| Ingeniører | Liggende E |
| Rekognosering | Skråstrek |
| Droner | Liten vingeform |
| Luftbårne og luftangrep | Kryss med vinger |
| Marineinfanteri | Kryss med anker |
| Logistikk | Tannhjulsform |
| Stab | Rektangel med flaggstang |
| Spesialstyrker | SOF over symbolet |

**Mål:** platen er 30 × 22 px ved 100 % skalering, symbolet 18 × 12 px. Styrke- og organisasjonsstolpene under platen er 3 px høye. Flere formasjoner i samme provins vises som én plate med et tall, som i kapittel 27.

Alternativet NATO-symboler i kapittel 27 bytter platene ut med rene APP-6-symboler uten metallplate.

### 49.7 Piler, ordre og soner

| Element | Utseende |
| --- | --- |
| Offensiv (nivå 1 og 2) | Bred fettstiftpil i sidefargen, bøyd etter aksen |
| Planlagt angrep | Stiplet pil |
| Angrep i gang | Heltrukket pil, spissen flytter seg med fremdriften |
| Tilbaketrekning | Pil med to tverrstreker |
| Ordre for flytting | Blyantstrek med pil, som i fanen Grensesnitt og menyer |
| Forsyningsrute | Prikket linje, prikkene flyter i retning av forsyningen (kartmodus forsyning) |
| Rekkevidde for artilleri og luftvern | Tynn sirkel med svak fylling, bare for valgte enheter |
| Dronesonen | Skravert belte langs fronten, bredden fra simuleringen |
| Missil- og droneangrep | Bue med spor fra utskyting til mål |

### 49.8 Navn og skrift

- Skriften er PT Sans Narrow for stedsnavn og PT Serif for land og oblaster, som i fanen Grensesnitt og menyer.
- Stavemåten følger Navneregler i hovedfanen.
- Navnene har en tynn kant i papirfarge, slik at de kan leses over alt.
- Navn skyver aldri hverandre over plater eller kampmålere. Når det er for trangt, faller de minst viktige bort først.
- Høyst rundt 60 navn på skjermen samtidig ved 1080p.

| Hva | Nivå | Skrift og størrelse |
| --- | --- | --- |
| Land | 1 | PT Serif, store bokstaver med sperring, 18 px |
| Oblast | 1 og 2 | PT Serif, store bokstaver med sperring, 13 px |
| Hovedstad | 1 til 3 | PT Sans Narrow fet, 15 px, med stjerne |
| By over 500 000 | 1 til 3 | PT Sans Narrow fet, 14 px |
| By over 50 000 | 2 og 3 | PT Sans Narrow, 13 px |
| Tettsted | 3 og 4 | PT Sans Narrow, 12 px |
| Elv | 2 til 4 | PT Serif kursiv, 12 px, følger elven |

### 49.9 Kartmoduser

Kartmodusene bytter ut fargelaget for sidene med sine egne farger. Fronten og platene ligger alltid øverst.

| Type data | Farger |
| --- | --- |
| En verdi fra lav til høy (forsyning, strøm, slagmarksslitasje) | Fra #F4EFE3 til #2B4A5E i fem trinn |
| Verdi med to sider (holdning −100 til +100) | #8A4A3C via #E9E2D0 til #3E5F8A |
| Kategorier (terreng, kraftregioner) | Høyst 6 dempede farger fra paletten over, med mønster i tillegg |

Hver kartmodus har en liten forklaring nederst til venstre, i stilen fra fanen Grensesnitt og menyer.

### 49.10 Vær og tid på kartet

- **Nivå 1 og 2:** været vises som blyantskravur for skyer og nedbør, og små symboler for gjørme og frost. Natt vises ikke, papiret er alltid lyst.
- **Nivå 3:** ekte skyskygger, regn og snø på bakken. Natt gjør terrenget mørkere, med lys fra byer, brann og glimt fra artilleri.
- **Nivå 4:** lys og vær etter seksjon 16.

### 49.11 Valg og hover

| Tilstand | Utseende |
| --- | --- |
| Hover på plate | Platen løfter seg 2 px og får en tynn lys kant. Ramme med navn, kommandør, styrke, utstyr og ordre etter 300 ms |
| Valgt enhet | Messingring rundt platen (MAP-11), rekkevidder og ordre vises |
| Flere valgt | Messingringer og en ramme med antall |
| Hover på provins | Provinsgrensen vises, med navn, eier og kontrollprosent |
| Hover på fiende | Bare det etterretningen vet, med pålitelighet (kapittel 10) |

### 49.12 Bevegelse på kartet

- Animasjonene på kartet er de med ID MAP i seksjon 25 i docs/kamp.md.
- På nivå 1 beveger bare fronten og pilene seg. Ingen effekter som tar oppmerksomhet fra helheten.
- Ingenting blinker. Det som skal varsle, pulserer sakte.
- Redusert bevegelse fra fanen Grensesnitt og menyer slår av puls og flytende prikker.

### 49.13 Tilgjengelighet

- Fargeblindmodus bytter grønn og rød i kampmåleren og kartmodusene, og legger mønster på kategorier.
- Formen på platene (rektangel og rombe) skiller egne og fiender uten farge.
- Plater, symboler og navn skaleres med grensesnittet (80 til 150 %).
- Kontrasten mellom navn og bakgrunn er minst 4,5:1 med kanten i papirfarge.

### 49.14 Tester

- Skjermbildetester for hvert nivå over Kyiv, Kharkiv og Zaporizjzja, med og uten fargeblindmodus.
- Ingen navn overlapper plater, kampmålere eller hverandre.
- Alle typer i 49.6 har symbol, og alle fire former vises riktig etter etterretningen.
- Fargene i 49.4 og 49.9 sjekkes av kontrastskriptet fra fanen Grensesnitt og menyer.
- Nivåskiftene skjer ved bredden i 49.2, uten hakk.

### 49.15 Prompt til Claude Code: kartstil

```text
Les CLAUDE.md, kapittel 27 i docs/spilldesign.md, kapittel 49 i
docs/spilldesign2.md, seksjon 14 og 25 i docs/kamp.md og docs/ui.md. Lag stilen
på kartet for nivå 1 til 4.

1. Nivåskiftene etter bredden på utsnittet i 49.2.
2. Lagene på hvert nivå etter tabellen i 49.3.
3. Fargene i 49.4 som variabler i src/render/map/palette.ts, med fargeblindmodus.
4. Fronten, kontrollen og gråsonen etter 49.5.
5. Platene med former og symboler etter 49.6, og alternativet med rene
   APP-6-symboler.
6. Piler, ordre og soner etter 49.7.
7. Navn med prioritet og kollisjon etter 49.8.
8. Kartmodusene, været, valg og hover etter 49.9 til 49.11.
9. Testene i 49.14.

Ferdig når: skjermbildetestene passerer, kartet kan leses på alle fire nivåer uten
at navn og plater overlapper, og fargeblindmodus virker.
```

## 50. Utviklerverktøy

Gode verktøy gjør hver Claude Code-økt raskere. Claude Code kan ikke se skjermen mens spillet kjører, så de viktigste verktøyene lager tekst, tall og bilder i filer som Claude Code kan lese selv. Kapittel 28 har utviklerkonsollen og determinismen. Dette kapitlet er hele verktøykassen og når hver del lages.

### 50.1 Grunnregler

- **Alt kan kjøres uten grafikk.** Simuleringen, AI-en og testene kan kjøres fra kommandolinjen og skriver rapporter til filer.
- **Alt kan sjekkes med bilder.** Visningen kan ta skjermbilder fra lagrede kamerautsnitt med Playwright, så Claude Code kan se resultatet.
- **Utviklermodus er av i utgivelser.** Den slås på med `?dev=1` i nettleseren eller et flagg i Tauri. Bruker spilleren den, låses prestasjonene i kampanjen.
- **Verktøyene endrer aldri simuleringen i det skjulte.** Alt som endrer GameState, går gjennom ordrekøen som egne utviklerordre og lagres i ordreloggen.
- **Hurtigtaster i utviklermodus** bruker Ctrl + Shift, så de aldri kolliderer med F1 til F10 eller ordrene.

### 50.2 Kommandolinjen

Kommandoene kjøres med npm og skriver resultatet til reports/ som JSON og en kort Markdown-oppsummering.

| Kommando | Hva den gjør |
| --- | --- |
| `npm run sim -- --scenario invasjonen-2022 --days 90 --seed 7` | Kjører en kampanje uten grafikk og lagrer tilstand og nøkkeltall per døgn |
| `npm run sim -- --ai-vs-ai --runs 200` | AI mot AI med statistikk over sluttilstander, tap og front (kapittel 29, 46 og 47) |
| `npm run calibrate` | Kjører kalibreringsmålene i kapittel 29 og viser hvilke som er innenfor toleransen |
| `npm run determinism -- --seed 7 --days 60` | Kjører to ganger og finner første tick der sjekksummen skiller seg |
| `npm run replay -- saves/x.json --to 2023-06-14` | Spiller av en lagret ordrelogg fram til en dato |
| `npm run validate-data` | Reglene K01 til K21 i fanen Data og lister |
| `npm run shots -- --set reference` | Tar skjermbilder fra lagrede kamerautsnitt til reports/shots/ |
| `npm run perf -- --scene robotyne` | Måler bilder per sekund og tid per del i en fast scene |
| `npm run battle -- --province <id> --seed 3` | Kjører ett slag alene og skriver alle kamphendelser |

### 50.3 Konsollen i spillet

Konsollen i kapittel 28 utvides med disse kommandoene:

| Kommando | Virkning |
| --- | --- |
| `goto <dato>` | Spoler fram til datoen med full fart uten grafikk |
| `rewind <timer>` | Går tilbake til nærmeste øyeblikksbilde og spiller fram |
| `snapshot save <navn>` / `load <navn>` | Lagrer og laster et øyeblikksbilde |
| `step` | Ett tick og pause |
| `inspect <id>` | Viser alt om en provins, formasjon, bataljon eller aktør |
| `set <sti> <verdi>` | Endrer en verdi i GameState som utviklerordre |
| `battle <provins>` | Starter et slag med standardoppsett |
| `ending <id>` | Tvinger fram en sluttilstand fra kapittel 47 |
| `ai explain <side>` | Skriver stabsjournalen for siste døgn |
| `cam <navn>` | Hopper til et lagret kamerautsnitt |
| `overlay <navn>` | Slår et feilsøkingslag av eller på (50.4) |
| `perf` | Slår ytelsesvisningen av eller på |

### 50.4 Feilsøkingslag på kartet

| Lag | Viser |
| --- | --- |
| provinces | Provinsgrenser med ID og eier |
| anchors | Ankerpunkter og frontplasser (seksjon 2 og 11 i docs/kamp.md) |
| strongpoints | Støttepunkter med hvem som holder dem (seksjon 22) |
| mobility | Mobilitetskartet som fargekart (seksjon 21) |
| dronezone | Dronesonen og dronetettheten |
| supply | Forsyningsflyt, depoter og forsyningsgrad |
| intel | Hva hver side vet, med pålitelighet |
| belief | AI-ens trosbilde ved siden av sannheten, med spøkelser |
| ai | Frontavsnitt, styrkeforhold, planlagte operasjoner og stabsmøtets fordeling (kapittel 48) |
| frontshift | Hvor fronten har flyttet seg siste 30 dager |
| wear | Slagmarksslitasje per provins |

### 50.5 Feilsøking på nivå 4 og 5

| Verktøy | Viser |
| --- | --- |
| Tidslinje for må-skje-hendelser | Hendelsene i slaget med tidsvindu og om de ble vist i tide (seksjon 23) |
| Figurstatus | Over hver figur: tilstand, klipp, undertrykking og mål |
| Dekningspunkter | Dekningspunkter med retning, og hvilke som er tatt |
| Veivalg | Ruten hver figur og hvert kjøretøy følger, med fart etter mobilitetskartet |
| Varmekart for undertrykking | Hvor ilden er tettest |
| Teller | Figurer per bataljon mot styrken i simuleringen |
| Lyd | Aktive lyder, prioritet, avstand og demping (seksjon 26) |

### 50.6 Ytelsesvisning

En liten tabell øverst til høyre i utviklermodus:

- Bilder per sekund og tid per bilde, delt på terreng, figurer, effekter og grensesnitt.
- Tid per tick i Web Workeren, delt på lagene i kapittel 28 og 46.
- Antall tegnekall, instanser, partikler og aktive lyder.
- Minne for teksturer og modeller.
- Rød markering når noe er over budsjettet i seksjon 11 i docs/kamp.md eller kapittel 28.

### 50.7 Gallerier

Alle galleriene samles under én meny i utviklermodus:

| Galleri | Fra |
| --- | --- |
| Komponenter i grensesnittet | docs/ui.md |
| Modeller av kjøretøy | Seksjon 19 og 29 i docs/kamp.md |
| Soldater og utstyrssett | Seksjon 27 |
| Animasjoner | Seksjon 25 |
| Lyder | Seksjon 26 |
| Bygninger og skadetrinn | Seksjon 20 |
| Symboler og plater | Kapittel 49 |

### 50.8 Lagrede kamerautsnitt

Kamerautsnitt lagres i src/data/dev/cameras.json med navn, posisjon, vinkel, dato, klokkeslett, vær og frø. De brukes av konsollen, skjermbildetestene og sammenligningen med referansebilder i seksjon 18. Minst disse finnes:

- Referansescenene i seksjon 16.
- Robotyne på hvert zoomnivå.
- Kyiv, Kharkiv og Zaporizjzja på nivå 1 til 4 (kapittel 49).

### 50.9 Rapporter for Claude Code

Hver kommando i 50.2 skriver en kort oppsummering øverst i rapporten: hva som ble kjørt, hva som er innenfor målene, og hva som ikke er det. Claude Code leser oppsummeringen først og åpner detaljene bare ved behov. Rapportene henvises til i docs/status.md etter hver økt.

### 50.10 Når verktøyene lages

| Fase | Verktøy |
| --- | --- |
| 1 | Utviklermodus, konsollen fra kapittel 28, validate-data, laget provinces, ytelsesvisningen |
| 2 | sim uten grafikk, step, goto, snapshot, determinism, replay |
| 3 og 3b | battle, lagene anchors og strongpoints, kamphendelsene i rapporten |
| 3c og 3d | Kamerautsnitt, shots, perf, galleriene for modeller og symboler |
| Økt 2 i seksjon 24 | Laget mobility |
| Økt 8 til 10 i seksjon 24 | Verktøyene i 50.5 og galleriene for animasjoner og lyd |
| 5 | Lagene supply og dronezone |
| 6 | Lagene belief og ai, ai explain, ai-vs-ai |
| 9 og 10 | ending, calibrate |

### 50.11 Tester

- Hver kommando i 50.2 kjører uten feil i den automatiske byggingen og lager en rapport.
- Utviklerordre lagres i ordreloggen, og en avspilling med dem gir samme resultat.
- Utviklermodus finnes ikke i utgivelsesbygget.
- Feilsøkingslagene endrer ikke GameState (samme sjekksum med og uten).

### 50.12 Prompt til Claude Code: utviklerverktøy

```text
Les CLAUDE.md, kapittel 28 i docs/spilldesign.md og kapittel 50 i
docs/spilldesign2.md. Lag utviklerverktøyene for fasen vi er i, etter tabellen i
50.10.

1. Kommandoene i 50.2 som npm-skript, med rapporter i reports/ og en kort
   oppsummering øverst.
2. Konsollkommandoene i 50.3 som utviklerordre gjennom ordrekøen.
3. Feilsøkingslagene i 50.4 og 50.5 som hører til fasen.
4. Ytelsesvisningen i 50.6.
5. Kamerautsnittene i 50.8.
6. Testene i 50.11.

Utviklermodus skal være av i utgivelsesbygget.

Ferdig når: kommandoene for fasen kjører og lager rapporter, og testene passerer.
```

## 51. Den første timen

Dype strategispill mister flest spillere den første timen. Spillet har mange systemer, og alle kan ikke læres samtidig. Dette kapitlet bygger videre på De første 30 minuttene i kapittel 26 og Mål for spilleropplevelsen i kapittel 0, og gjelder foran dem der det er mer presist.

### 51.1 Mål

| Når | Spilleren skal ha |
| --- | --- |
| 2 minutter | Gjort et meningsfullt valg (kapittel 0) |
| 5 minutter | Forstått hvem som eier hva på kartet, og hvor det kjempes |
| 15 minutter | Zoomet ned til slagmarken og sett et slag på nært hold |
| 20 minutter | Vunnet et slag eller stoppet et angrep |
| 30 minutter | Tatt et stort valg i et telegram og sett følgene |
| 60 minutter | Spilt på egen hånd i minst 20 minutter og åpnet minst fire skjermer |

**Regelen om tre ting:** spilleren skal aldri få mer enn tre nye ting å forholde seg til samtidig.

### 51.2 Velkomst og erfaring

Første gang spillet starter, spør et kort skjema hvor mye spilleren kan om sjangeren:

| Valg | Opplæring | Staben styrer (51.4) | Vanskelighet | Automatisk pause |
| --- | --- | --- | --- | --- |
| Ny i sjangeren | Full, med alle trinn | Alt unntatt hæren de første 60 minuttene | Rekrutt | På for alle viktige hendelser |
| Kjenner spill som Hearts of Iron | Kortversjon, bare det som er nytt | Diplomati og energi | Offiser | På for LYN |
| Erfaren | Ingen, bare hint | Ingenting | Valgfri | Av |

Valget kan endres når som helst under Innstillinger.

### 51.3 Systemene åpnes gradvis

I opplæringen åpnes skjermene etter hvert. Til de er åpnet, styres systemet av staben (51.4).

| Minutt | Åpnes | Hvorfor da |
| --- | --- | --- |
| 0 | Kartet, platene, telegrammer | Det spilleren trenger for å forstå situasjonen |
| 3 | Flytte og grave ned | Første trussel mot Kyiv |
| 8 | Kampmåleren og kamppanelet | Første slag |
| 12 | Zoom til slagmarken | Hostomel, et slag som er verdt å se |
| 18 | Reserver og motangrep | Første mulighet til å slå tilbake |
| 25 | Fronter og kampplaner (V) | Hæren blir for stor til å flytte enhet for enhet |
| 32 | Produksjon (F2) | Første mangel på panserværn |
| 40 | Diplomati og våpenpakker (F6) | Første Ramstein-telegram |
| 50 | Lager og tap (F3), etterretning (F7) | Spilleren vil vite hvordan det går |
| Etter opplæringen | Resten: fokustre, økonomi, forskning, energi | Spilleren har grunnlaget |

### 51.4 Staben styrer

Hvert system kan settes til **Staben styrer**. Da tar AI-laget for systemet fra kapittel 46 beslutningene for spilleren, etter prioriteringer spilleren kan sette.

| System | Spilleren kan prioritere |
| --- | --- |
| Produksjon | Ammunisjon, droner, panserværn, kjøretøy |
| Logistikk | Hvilken front som får mest |
| Diplomati | Hvilke aktører som er viktigst |
| Forskning | Retning: droner, panser, luftvern, økonomi |
| Økonomi | Lav inflasjon eller høy produksjon |
| Energi | Industri eller befolkning først |
| Fokustre | Krigsinnsats, politikk eller diplomati |

- Bryteren står på hver skjerm og samlet i toppfeltet.
- Staben sender et kort telegram når den tar et stort valg, så spilleren ser hva som skjer.
- Staben får aldri bedre informasjon eller ressurser enn spilleren.
- Prestasjoner og karakter påvirkes ikke av om staben har styrt.

### 51.5 Opplæringen som Ukraina, 24. februar 2022

Dette erstatter listen med ti trinn i kapittel 26.

| Minutt | Hva skjer | Spilleren lærer |
| --- | --- | --- |
| 0 | Kartet starter på nivå 1 med hele fronten. LYN-telegram: invasjonen har startet. Valg: presidenten blir i Kyiv eller flytter vestover | Telegrammer, valg med følger |
| 2 | Kameraet glir mot Kyiv. Rådgiveren viser de røde pilene fra nord | Kartet, sidefargene, pilene |
| 3 | Marker to brigader og flytt dem til Irpin med høyreklikk | Markere og flytte |
| 5 | Trykk Grav ned (T). Spaden og fremdriftsringen vises | Grave ned, skyttergravsnivå |
| 8 | Første russiske angrep. Kampmåleren dukker opp ved brikkene: 48, gul | Kampmåleren, kamppanelet |
| 10 | Telegram om Hostomel med tre valg | Prioriteringer |
| 12 | Rådgiveren foreslår å zoome inn på Hostomel. Kameraet stopper på nivå 4 og lar spilleren gå videre til nivå 5 selv | Zoomen og slagmarken |
| 15 | På slagmarken: helikoptre, luftlandsatte soldater, ukrainsk artilleri. Kampmåleren går fra 48 til 61 | At slaget på kartet er det samme som på slagmarken |
| 18 | Sett en reserve på Motangrep bak Kyiv | Reserver og motangrep |
| 20 | Det første angrepet mot Irpin stopper. Kort oppsummering av hva som virket | Første seier |
| 25 | Tegn en frontlinje med V og se enhetene fordele seg | Fronter og kampplaner |
| 32 | Mangel på panserværn. Åpne produksjonen (F2) og flytt en linje | Produksjon |
| 40 | Første Ramstein-telegram med våpenpakker | Diplomati og leveranser |
| 45 | Første situasjonsrapport. Staben foreslår tre ting å se på | Oversikt |
| 50 | Spilleren er på egen hånd. Hint vises bare når noe nytt skjer | Å spille selv |

### 51.6 Opplæringen som Russland, 24. februar 2022

Russland har en egen opplæring, så begge sider er like enkle å komme inn i.

| Minutt | Hva skjer | Spilleren lærer |
| --- | --- | --- |
| 0 | Kartet på nivå 1 med aksene fra Belarus, Russland og Krim. LYN-telegram fra Generalstaben: operasjonen har startet | Akser, telegrammer |
| 3 | Kolonnen mot Kyiv står fast på veien. Forsyningsgraden faller | Forsyning og veier |
| 6 | Valg: presse på mot Kyiv eller vente på forsyning | Avveininger |
| 8 | Luftlandsettingen ved Hostomel. Kampmåleren dukker opp | Kampmåleren |
| 12 | Rådgiveren foreslår å zoome inn på Hostomel | Zoomen og slagmarken |
| 18 | I sør: akse mot Kherson. Flytt bataljonsgrupper over Dnipro | Flytte og angrepstyper |
| 25 | Artilleri mot en by. Telegram om internasjonale reaksjoner | Artilleri, sanksjoner, eskalering |
| 32 | Produksjon og lager (F2, F3): stort lager, men mye må overhales | Lager og overhaling |
| 40 | Telegram fra Kreml om målene. Valg som påvirker krigsstøtte | Politikk og krigsstøtte |
| 50 | Spilleren er på egen hånd | Å spille selv |

Opplæringen moraliserer ikke og forteller ikke spilleren hva hen bør mene, som i Tone og grenser.

### 51.7 Hint og rådgivere

- Hint vises av en rådgiver med personalkort (kapittel 34), som et kort notat i hjørnet.
- Høyst ett hint per tre minutter, og aldri mens et telegram er åpent.
- Hvert hint har knappen **Hvorfor?** som åpner riktig side i leksikonet (F1).
- Hint vises første gang noe skjer: første omringning, første mangel på ammunisjon, første gjørmesesong, første forhandlingstilbud.
- Hint kan slås av, og det kan nullstilles.

### 51.8 Sikkerhetsnett

- På Rekrutt i opplæringen bruker AI-en historisk profil og tempo, så Kyiv ikke faller før opplæringen er ferdig hvis spilleren følger trinnene.
- Går noe galt, foreslår rådgiveren en løsning i stedet for at spilleren taper.
- Spillet lagres automatisk etter hvert trinn, så spilleren kan prøve igjen.

### 51.9 Automatisk pause

Spillet kan pause av seg selv ved:

| Hva | Standard |
| --- | --- |
| LYN-telegram | På |
| Slag som snur (kampmåleren bytter farge) | På for Ny i sjangeren |
| Gjennombrudd og omringning | På |
| Ny måned | Av |
| Forhandlingstilbud | På |

### 51.10 Øvingsfelt

Spillere som hopper over opplæringen, eller vil lære én ting, kan bruke korte øvelser på 5 til 10 minutter fra modusen Utfordringer i kapittel 25:

| Øvelse | Lærer |
| --- | --- |
| Hold linjen | Grave ned, reserver, motangrep |
| Gjennom minefeltet | Forberedt gjennombrudd, ingeniører, artilleri |
| Dronesonen | Droner, støysendere, å flytte om natten |
| Forsyning | Depoter, veier, gjørmesesong |
| Lukk lommen | Omringning |
| Ved bordet | Forhandlinger og vilkår (kapittel 47) |

### 51.11 Testing med spillere

- Fem nye spillere spiller den første timen uten hjelp mens noen ser på. Det noteres hvor de stopper opp, hva de spør om, og når de vil slutte.
- Spillet kan lagre en anonym logg lokalt (av som standard) med tid til hvert trinn og hvilke skjermer som ble åpnet. Loggen sendes aldri noe sted av seg selv.
- Målene i 51.1 er det som måles.

### 51.12 Data

Opplæringen ligger i src/data/tutorial/ua.json og ru.json:

```json
{
  "id": "ua_tut_08_first_battle",
  "minute": 8,
  "trigger": { "battleStarted": { "province": "irpin" } },
  "highlight": ["battleMeter", "battlePanel"],
  "advisor": "ua_advisor_military",
  "text": "tut.ua.first_battle",
  "unlock": ["battlePanel"],
  "done": { "opened": "battlePanel" },
  "skippable": true
}
```

### 51.13 Tester

- Begge opplæringene kan spilles til slutt uten grafikk med et skript som gjør trinnene.
- Hvert trinn kan hoppes over, og spillet er spillbart etterpå.
- Alle tekstnøkler finnes på norsk og engelsk.
- Ingen trinn viser informasjon spilleren ikke skulle hatt (kapittel 10).
- Staben styrer gir samme regler og informasjon som spilleren.

### 51.14 Prompt til Claude Code: den første timen

```text
Les CLAUDE.md, kapittel 0, 25 og 26 i docs/spilldesign.md og kapittel 51 i
docs/spilldesign2.md. Lag den første timen.

1. Velkomstskjemaet i 51.2 med valgene og innstillingene de setter.
2. Gradvis åpning av skjermene etter 51.3.
3. Staben styrer for hvert system etter 51.4, med AI-lagene fra kapittel 46.
4. Opplæringen for Ukraina og Russland etter 51.5 og 51.6, i
   src/data/tutorial/.
5. Hint og rådgivere etter 51.7, automatisk pause etter 51.9.
6. Øvelsene i 51.10.
7. Den lokale loggen i 51.11, av som standard.
8. Testene i 51.13.

Ferdig når: begge opplæringene kan spilles til slutt, hvert trinn kan hoppes over,
og testene passerer.
```

## 52. Hendelser, del 1: skriveguide og 2022

Kapittel 23 har 33 historiske hendelser (H01–H33), 12 alternative (A01–A12) og 8 tilfeldige (T01–T08). Kapittel 31 har 37 framtidige (F01–F37), og kapittel 37 har telegramtekstene for de historiske. Målet i hovedfanen er over 200. Hendelsene skrives ferdig i porsjoner, ett år om gangen. Denne første porsjonen har skriveguiden og 2022.

### 52.1 Fremdrift

| Porsjon | Kapittel | Nye hendelser | Totalt etter porsjonen |
| --- | --- | --- | --- |
| Før start | 23 og 31 | – | 90 |
| 1: skriveguide og 2022 | 52 | 35 | 125 |
| 2: 2023 | 53 | 32 | 157 |
| 3: 2024 | 54 | 28 | 185 |
| 4: 2025 og 2026 | 55 | 29 | 214 |
| 5: alternative og tilfeldige | 56 | 40 | 254 |

### 52.2 Skriveguide

**Tonen**

- Nøktern og direkte, som en melding fra en stab eller et departement. Ingen adjektiver som forteller spilleren hva hen skal føle.
- Spillet moraliserer ikke. Begge sider får like mange hendelser, like mye tekst og like gode valg.
- Ekte personer omtales nøkternt, bare med det de har gjort eller sagt offentlig. Etter november 2026 er nye ledere fiktive.
- Hendelser om omstridte hendelser (der skyldspørsmålet ikke er avklart) sier hva som skjedde, ikke hvem som står bak.
- Volden beskrives nøkternt etter seksjon 28 i docs/kamp.md. Barn nevnes aldri.

**Formatet**

| Del | Regel |
| --- | --- |
| Tittel | 2–6 ord, som en overskrift |
| Avsender | Den som melder: Generalstaben, Forsvarsdepartementet, UD, Presidentens kontor, SBU, FSB, en ambassade |
| Tekst | 2–4 setninger, under 70 ord. Hva har skjedd, hva er situasjonen, hva må avgjøres |
| Valg | 2–3 valg, 2–6 ord hvert. Alle valg skal kunne være riktige i en eller annen situasjon |
| Virkning | Vises under hvert valg i tall, for eksempel +5 krigsstøtte, −10 Vestlig vilje |
| Prioritet | LYN, HASTER eller RUTINE etter kapittel 2 |

**Virkningene**

- Bruker verdiene i Ordliste i hovedfanen: krigsstøtte, stabilitet, politisk kapital, Vestlig vilje, eskalering, holdning, legitimitet, korrupsjon, krigstretthet.
- Typiske størrelser: ±2 til ±5 for vanlige valg, ±10 for store, ±20 bare for vendepunkter.
- Et valg uten pris er ikke et valg. Hvert valg gir noe og koster noe.
- Virkninger som kommer senere, står som «om 30 dager».

**Utløsere**

- Hendelser utløses av betingelser, ikke datoer (CLAUDE.md). Historiske hendelser har et datovindu i historisk modus og en betingelse i fri modus.
- Betingelsene bruker verdier som finnes i GameState.

### 52.3 Februar til mai 2022

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H34 | Sentralbankens reserver fryst | RU, LYN. Sanksjonen cbr\_freeze vedtas | Sentralbanken. Rundt halvparten av valutareservene er fryst i vestlige land. Rubelen faller kraftig, og det er køer ved bankene. | Kraftig renteheving og kapitalkontroll: +stabilitet 5, −1 % BNP · Vent: rubelen faller videre, −5 stabilitet, +8 % inflasjon |
| H35 | Frivillige fra utlandet | UA, HASTER. Den første uken av invasjonen | UD. Tusenvis av utlendinger vil kjempe for Ukraina. De må organiseres, utrustes og sjekkes. | Opprett en internasjonal legion: +2 bataljoner om 30 dager, −5 politisk kapital · Henvis dem til frivillig hjelp: +2 Vestlig vilje |
| H36 | Gjennom eksklusjonssonen | RU, HASTER. Akse fra Belarus mot Kyiv | Generalstaben. Den korteste veien til Kyiv går gjennom eksklusjonssonen ved Tsjernobyl. Veiene er dårlige, men forsvaret er tynt. | Gjennom sonen: +fart, −5 legitimitet i det globale sør · Rundt sonen: 2 døgn lenger marsj |
| H37 | Krav om flyforbudssone | UA, HASTER. Russisk luftmakt over Ukraina i 7 dager | Presidentens kontor. Mange ber NATO stenge luftrommet over Ukraina. NATO har sagt nei. Vi kan presse videre eller be om noe annet. | Press på flyforbudssone: +5 krigsstøtte, −3 holdning i USA og Tyskland · Be om luftvern og fly i stedet: +5 Vestlig vilje |
| H38 | Byer i nord omringet | Begge, HASTER. Tsjernihiv eller Sumy halvt omringet | Generalstaben. Byen holder, men veiene er kuttet. Forsyningen kommer bare gjennom én korridor. UA: Hold byen eller trekk ut. RU: Storm eller omgå | UA: Hold: +forsvar 20 %, forsyning 40 % · Trekk ut: −5 krigsstøtte. RU: Storm: tap × 1,5 · Omgå og gå mot Kyiv: byen binder 2 bataljoner |
| H39 | Etterforskere ber om tilgang | UA, HASTER. Russisk tilbaketrekning fra et oblast med store sivile tap | Riksadvokaten. Internasjonale etterforskere vil dokumentere det som skjedde under okkupasjonen. | Gi full tilgang: +8 Vestlig vilje, +5 legitimitet · Egen etterforskning først: +3 stabilitet |
| H40 | Anklager etter tilbaketrekningen | RU, HASTER. Utløses samtidig med H39 | UD. Vestlige medier og etterforskere anklager våre styrker for overgrep. Holdningen hos nøytrale land er i spill. | Avvis og krev egen granskning: −3 legitimitet, +3 krigsstøtte · Stille: −5 legitimitet |
| H41 | Mykolajiv og Voznesensk | Begge, HASTER. Russiske styrker vest for Kherson | Generalstaben. Veien mot Mykolajiv og videre mot Odesa er åpen, men forsyningen er tynn. UA: Hvor settes reservene inn? RU: Fortsette vestover? | UA: Mykolajiv: +forsvar i byen · Voznesensk: stopper flankeangrep. RU: Angrip Mykolajiv · Konsolider Kherson: +organisasjon 15 |
| H42 | Garnisonen i Azovstal | Begge, LYN. Mariupol tatt unntatt fabrikken, 30 dager etter H06 | Generalstaben. Garnisonen har ikke lenger forsyning. Det forhandles om evakuering og overgivelse gjennom FN og Røde Kors. UA: Ordre til garnisonen. RU: Vilkår | UA: Overgivelse for å redde liv: −3 krigsstøtte, fanger kan utveksles · Fortsett: binder 3 bataljoner i 14 dager til. RU: Godta med utveksling: +3 legitimitet · Krev ubetinget overgivelse: +3 krigsstøtte |
| H43 | Gassen til Europa | RU, HASTER. Gass gjennom Ukraina eller Østersjøen og nye sanksjoner | Gazprom. Vi kan redusere leveransene til Europa. Det vil presse Europa, men koster oss inntekter. | Kutt leveransene: −5 holdning i EU, +gasspris, −inntekter om 90 dager · Fortsett leveransene: +inntekter, −5 krigsstøtte blant hardlinere |
| H44 | Retrett fra Slangeøya | RU, HASTER. Garnisonen på Slangeøya under artilleri og droner i 30 dager | Svartehavsflåten. Øya er vanskelig å forsyne og holde. | Trekk ut som «gest»: −3 krigsstøtte, +sjøkontroll for Ukraina · Hold: tap av 1 skip per 30 dager i snitt |

### 52.4 Juni til august 2022

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H45 | HIMARS ankommer | UA, HASTER. Første batteri HIMARS levert | Generalstaben. De første rakettkasterne er klare. Ammunisjonen er begrenset, så målene må velges. | Depoter: −20 % russisk forsyning ved fronten i 30 dager · Broene ved Kherson: Antonivskyj-broen stengt oftere · Kommandoplasser: −10 organisasjon |
| H46 | Sjeverodonetsk og Lysytsjansk | Begge, HASTER. Kamp om tvillingbyene i over 20 dager | Generalstaben. Byene er nesten omringet. UA: Holde lenger eller trekke ut? RU: Storme eller omringe? | UA: Hold: binder russiske styrker, risiko for omringning · Trekk ut i orden: −4 krigsstøtte. RU: Storm: tap × 1,3 · Omring: 14 dager lenger |
| H47 | Eksplosjoner på flybaser på Krim | UA, HASTER. Langtrekkende våpen eller spesialteam i rekkevidde av Krim | Etterretningen. En flybase på Krim er innen rekkevidde. Angrep vil vise at Krim ikke er trygt. | Angrip: −5 fly for Russland, +0,5 eskalering · Vent: ingen risiko |
| H48 | Atomkraftverket under ild | Begge, HASTER. Kamp innen 20 km fra kraftverket ved Zaporizjzja | IAEA. Kraftverket har mistet ekstern strøm flere ganger. IAEA vil sende inspektører. | Godta inspektører: +3 legitimitet, artilleri mot området gir −10 legitimitet · Avvis: +eskalering 0,2, −5 legitimitet |
| H49 | Offensiv kunngjøres i sør | UA, HASTER. Planlagt offensiv og en sekundær akse | Presidentens kontor. Vi kan kunngjøre en offensiv i sør. Russland vil flytte reserver dit. | Kunngjør: russiske reserver flyttes sørover (villedning, kapittel 10) · Stille angrep: overraskelse der angrepet kommer |
| H50 | Missiler og droner fra Iran | RU, HASTER. Lager av kryssermissiler under 30 % | Forsvarsdepartementet. Iran kan levere billige langtrekkende droner i stort antall. | Kjøp i stort antall: +Shahed 300 per måned, −5 holdning i EU · Begrenset kjøp: +100 per måned |

### 52.5 September til desember 2022

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H51 | Utvandring etter mobiliseringen | RU, HASTER. Delvis mobilisering valgt i H12 | FSB. Mange menn i våpnetår reiser ut gjennom grenseovergangene mot Georgia, Kasakhstan og Finland. | Steng grensene for vernepliktige: −5 stabilitet, +mannskap · La dem dra: −3 % arbeidskraft, +3 stabilitet |
| H52 | Lyman nesten omringet | Begge, HASTER. Bare én vei ut av Lyman | Generalstaben. Styrkene i Lyman kan bli omringet. UA: Lukk lommen eller ta byen? RU: Trekk ut nå? | UA: Lukk lommen: +fanger, tregere · Ta byen: raskere. RU: Trekk ut: −3 krigsstøtte · Hold: risiko for omringning |
| H53 | Sabotasje mot gassrørledninger | Begge, RUTINE (nyhet). Gass gjennom Østersjøen og høy spenning | Nyhetsbyråene. Flere rørledninger i Østersjøen er skadet av eksplosjoner. Hvem som står bak, er uklart. | Ingen valg: gassprisen +10 % i 30 dager, eksport av gass gjennom Østersjøen stopper |
| H54 | Ny sjef for operasjonen | RU, HASTER. Store tap av territorium på 30 dager | Kreml. En ny sjef for hele operasjonen kan samle kommandoen og velge en ny strategi. | Utnevn en hard sjef: +20 % effekt av energikampanjen, raskere tilbaketrekning der det trengs · Behold: −3 elitesamhold |
| H55 | Missil lander i Polen | Begge, LYN. Eskalering 3 eller mer og missilangrep mot Vest-Ukraina | NATO. Et missil har landet på polsk side av grensen. Etterforskningen pågår. UA: Uttalelse. RU: Uttalelse | UA: Be om felles etterforskning: +3 Vestlig vilje · Gi Russland skylden straks: +3 krigsstøtte, −5 hvis etterforskningen viser noe annet. RU: Avvis: +0,2 eskalering · Stille |
| H56 | Prisloft på russisk olje | RU, HASTER. Sanksjonen price\_cap vedtas | Finansdepartementet. Vestlige land setter et tak på prisen for russisk olje som fraktes med vestlige skip og forsikring. | Bygg en skyggeflåte: +inntekter om 180 dager, −3 holdning i EU · Selg med rabatt: −15 % oljeinntekter |
| H57 | Patriot til Ukraina | UA, HASTER. Vestlig vilje over 60 og angrep mot strømnettet | Forsvarsdepartementet. USA tilbyr et Patriot-batteri. Opplæringen tar måneder. | Godta: +1 Patriot om 120 dager · Be om flere IRIS-T og NASAMS i stedet: +1 batteri om 60 dager |
| H58 | Vinteren nærmer seg | UA, HASTER. November og strømnettet under 60 % | Energidepartementet. Vinteren kommer, og strømnettet er skadet. Det trengs varmepunkter og generatorer over hele landet. | Varmepunkter i alle byer: +5 stabilitet, −budsjett · Prioriter industrien: +produksjon, −5 stabilitet |

### 52.6 Alternative hendelser 2022

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A13 | Istanbul-kommunikeet | Begge, LYN. Begge sa ja i H08 og akseptformelen er over −10 for begge | Meglerne. Delegasjonene har et utkast: nøytralitet med garantier, og Krim og Donbas utsatt til senere samtaler. | Godta som grunnlag: går til trinn 4 i kapittel 45 med vilkårene «Ukraina nøytralt» og «Sikkerhetsgarantier» · Avslå: +3 krigsstøtte |
| A14 | Kharkiv by omringet | Begge, LYN. Russisk kontroll rundt Kharkiv by over 70 % | Generalstaben. Kharkiv er nesten omringet. UA: Hold eller trekk ut? RU: Storm eller beleir? | UA: Hold: binder 6 bataljoner · Trekk ut: −10 krigsstøtte. RU: Storm: tap × 2 · Beleir: 60 dager |
| A15 | Tidlige vestlige stridsvogner | UA, HASTER. Vestlig vilje over 80 før 2023 | Ramstein-gruppen. Tyskland og Polen er villige til å sende stridsvogner allerede nå. | Godta: Leopard 2A4 om 90 dager, +0,3 eskalering · Be om mer artilleri i stedet |
| A16 | Belarus nekter å gå inn | Begge, HASTER. Russisk press på Belarus og belarusisk stabilitet under 40 | Minsk. Lukasjenko vil ikke sende egne styrker, men lar Russland bruke territoriet. | RU: Godta: −2 elitesamhold · Press hardere: −10 stabilitet i Belarus. UA: Ingen valg |

### 52.7 Tilfeldige hendelser

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| T09 | Vennlig ild | Begge, HASTER. Samme utstyr hos begge sider i samme provins | Brigaden. To av våre kjøretøy ble truffet av egne styrker. Merkingen var utydelig. | Ny merking: alle kjøretøy får ny farge på merket (seksjon 29 i docs/kamp.md), −1 døgn · Etterforsk: −2 organisasjon |
| T10 | Gjørmen kommer tidlig | Begge, RUTINE. Regn i oktober eller mars | Meteorologene. Gjørmesesongen begynner to uker tidligere enn normalt. | Ingen valg: gjørmesesong i 14 ekstra dager |
| T11 | Broen klarer ikke lasten | Begge, RUTINE. Tunge kjøretøy over en liten bro | Ingeniørene. En bro har kollapset under en stridsvogn. Veien er stengt til den er reparert. | Reparer med ingeniører: 3 døgn · Omvei: −20 % forsyning på strekningen |
| T12 | Planer lekker | Begge, HASTER. Operasjon under forberedelse og lav kontraetterretning | Etterretningen. Deler av planen for den neste operasjonen er lekket. | Endre planen: 7 døgn forsinkelse · Fortsett: fienden får +20 % forsvar i slaget |
| T13 | Innsamling til droner | Begge, RUTINE. Vellykket droneangrep og krigsstøtte over 50 | Frivillige. En innsamling har skaffet penger til droner. | Ta imot: +200 FPV · Send pengene til sanitet: +5 % raskere sanitetskjede |
| T14 | Journalist avslører mangler | Begge, HASTER. Mangel på utstyr i en formasjon over 30 dager | Presseavdelingen. En kjent journalist eller krigsblogger skriver om mangler ved fronten. | Ta kritikken og rett manglene: −3 korrupsjon, −2 krigsstøtte · Avvis: −3 krigsstøtte om 30 dager hvis det stemmer |

### 52.8 Prompt til Claude Code: hendelser

```text
Les CLAUDE.md, kapittel 2, 23 og 37 i docs/spilldesign.md og kapittel 52 i
docs/spilldesign2.md. Legg inn hendelsene i kapittel 52.

1. En fil per hendelse eller per gruppe i src/data/events/, med ID, side,
   prioritet, utløser (datovindu i historisk modus og betingelse i fri modus),
   tekst som oversettelsesnøkkel, valg og virkninger.
2. Telegramtekstene på norsk og engelsk etter skriveguiden i 52.2.
3. AI-vekter for valgene (kapittel 46), og historisk valg der det finnes.
4. Utvid scripts/validate-data.ts: hver hendelse har tekst på begge språk, hvert
   valg har minst én virkning, og alle verdier i virkningene finnes i GameState.
5. En test som utløser hver hendelse i en testkampanje.

Ferdig når: alle hendelser kan utløses, valideringen passerer, og ingen tekst
bryter skriveguiden.
```

## 53. Hendelser, del 2: 2023

Andre porsjon følger skriveguiden i 52.2. Hendelsene som allerede finnes for 2023 i kapittel 23, er Bakhmut (H17), kampvogner fra Vesten (H18), Wagner-oprøret (H19), Kakhovka (H20), sommeroffensiven (H21), flåten under angrep (H22) og Avdiivka (H24). De nye bygger rundt dem.

### 53.1 Januar til april 2023

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H59 | Soledar | Begge, HASTER. Kamp i Soledar i over 14 dager | Generalstaben. Byen nord for Bakhmut er nesten tapt eller nesten tatt. Den åpner veien rundt Bakhmut fra nord. UA: Hold eller trekk ut? RU: Hvem får æren? | UA: Hold: binder 3 bataljoner, risiko for omringning · Trekk ut: −3 krigsstøtte. RU: Gi Wagner æren: +Wagner tilfredshet 10 · Gi forsvaret æren: +3 elitesamhold, −10 Wagner tilfredshet |
| H60 | Angrep over sletta ved Vuhledar | RU, HASTER. Mekanisert angrep ved Vuhledar har mistet over 30 kjøretøy | Gruppering Vostok. Angrepet over den åpne sletta har kostet mange kjøretøy i minefelt og artilleri. | Angrip igjen med mer artilleri: tap × 1,2 · Bytt til infiltrasjon med små grupper: tregere, færre kjøretøytap |
| H61 | Fra fengsel til front | RU, HASTER. Wagner rekrutterer fra fengsler og forsvarsministeriet vil overta | Forsvarsdepartementet. Rekrutteringen fra fengslene kan flyttes fra Wagner til egne stormavdelinger. | Egne stormavdelinger: +STORM-maler, −10 Wagner tilfredshet · La Wagner fortsette: +Wagner makt 10 |
| H62 | Kinas fredsplan | Begge, HASTER. Ett år med krig og Kinas holdning over 20 til Russland | Beijing. Kina legger fram en plan med tolv punkter, uten krav om russisk tilbaketrekning. UA: Svar. RU: Svar | UA: Vurder offentlig: +3 holdning i Kina, −2 Vestlig vilje · Avvis: +2 krigsstøtte. RU: Støtt planen: +5 holdning i Kina og det globale sør · Stille |
| H63 | Granatkoalisjonen | UA, HASTER. Ammunisjon under 30 dagers forbruk og EUs holdning over 50 | Brüssel. EU vil kjøpe artillerigranater sammen og bygge ut produksjonen. Leveransene tar tid. | Godta felles innkjøp: +NATO-granater fra 180 dager · Be om kjøp fra land utenfor EU: raskere, −3 holdning hos franske og greske hardlinere |
| H64 | Granater fra Nord-Korea | RU, HASTER. Artilleriammunisjon under 30 dagers forbruk | UD. Nord-Korea har store lagre av sovjetiske granater og vil ha teknologi og mat i bytte. | Kjøp: +granater fra 60 dager, −5 holdning i Sør-Korea og Japan · Avstå |
| H65 | Tre skift i fabrikkene | RU, HASTER. Krigsbudsjett over 6 % av BNP | Industridepartementet. Forsvarsindustrien kan gå over til skift døgnet rundt. | Innfør: +25 % produksjon om 90 dager, +2 % inflasjon, −3 % sivil produksjon · Behold dagens tempo |

### 53.2 Mai til august 2023

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H66 | Droner over Kreml | RU, LYN. Ukrainske langtrekkende droner tilgjengelig | Presidentens administrasjon. To droner ble skutt ned over Kreml i natt. Hvem som sendte dem, er uklart. | Gjengjeld mot Kyiv: +0,3 eskalering, +3 krigsstøtte · Bruk det i propagandaen: +5 krigsstøtte · Ned toner det: +2 stabilitet |
| H67 | Raid over grensen ved Belgorod | Begge, HASTER. Russiske frivilligkorps på ukrainsk side og tynn russisk grense | Etterretningen. Russiske frivillige som kjemper for Ukraina, vil krysse grensen inn i Belgorod oblast. UA: Støtte? RU: Svar | UA: Stille støtte: Russland flytter 2 bataljoner til grensen, −2 Vestlig vilje · Ta avstand. RU: Forsterk grensen: −2 bataljoner ved fronten · Bare grensevakter: risiko for nye raid |
| H68 | Bakhmut tatt | RU, HASTER. Russisk kontroll i Bakhmut over 95 % | Generalstaben. Byen er tatt. Wagner vil trekke seg ut og overlate flankene til forsvaret. | La Wagner trekke seg ut: +5 krigsstøtte, flankene svakere · Krev at Wagner blir: −15 Wagner tilfredshet |
| H69 | Minefeltene i sør | UA, LYN. Over 20 vestlige kjøretøy tapt i minefelt på 7 dager | Generalstaben. Minefeltene er dypere enn ventet. De mekaniserte kolonnene kommer ikke gjennom uten store tap. | Bytt til små infanterigrupper og artilleri: tregere, færre tap · Fortsett mekanisert: tap × 1,5 · Vent på mer mineryddingsutstyr: 30 dager |
| H70 | Klaseammunisjon fra USA | UA, HASTER. Ammunisjon under 20 dagers forbruk og sommeroffensiv i gang | Washington. USA tilbyr artillerigranater med klaseammunisjon. Mange europeiske land har forbudt slike våpen. | Godta: +granater fra 30 dager, −3 holdning i land som har forbudt dem · Avslå |
| H71 | Kornavtalen avsluttes | RU, HASTER. Kornavtalen (H10) har gått i ett år | UD. Avtalen om korneksport fra ukrainske havner må fornyes. Vi kan bruke den som pressmiddel. | Avslutt: +press på Ukraina, −5 legitimitet i det globale sør · Forleng: +3 holdning i Tyrkia |
| H72 | En egen kornkorridor | UA, HASTER. Kornavtalen avsluttet og maritime droner på lager | Marinen. Vi kan åpne en korridor langs kysten mot Bosporus og beskytte den selv. | Åpne korridoren: +eksport, risiko for angrep på havnene · Vent: −1 % BNP per kvartal |
| H73 | Robotyne | Begge, HASTER. Ukrainsk kontroll i Robotyne over 90 % | Generalstaben. Robotyne er tatt. Det neste forsvarsbeltet ligger foran Tokmak. UA: Videre eller konsolidere? RU: Svar | UA: Fortsett mot Tokmak: offensiv kraft −15 · Konsolider og vent på forsyning: +organisasjon 15. RU: Motangrep nå: −reserver · Trekk til neste belte: −3 krigsstøtte |
| H74 | Wagner-lederen omkommer | RU, LYN. 60 dager etter Wagner-oprøret (H19) som endte med forhandlinger | Nyhetsbyråene. Et fly med Wagner-ledelsen har styrtet nord for Moskva. Alle om bord omkom. Årsaken er ikke fastslått. | Innlem Wagner i forsvaret: +1 STORM-formasjon, +5 elitesamhold · La Wagner fortsette i Afrika og Belarus: −3 elitesamhold |
| H75 | Rubelen faller | RU, HASTER. Rubelen over 100 per USD | Sentralbanken. Rubelen har falt kraftig, og inflasjonen stiger. | Kraftig renteheving: −1 % vekst, inflasjon ned om 90 dager · Kapitalkontroll: +stabilitet 3, −3 holdning hos eliten |

### 53.3 September til desember 2023

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H76 | Flåtens hovedkvarter | UA, HASTER. Kryssermissiler fra Vesten og etterretning om Sevastopol | Etterretningen. Hovedkvarteret til Svartehavsflåten i Sevastopol er et mulig mål. | Angrip: −15 organisasjon i flåten, +0,2 eskalering · Spar missilene til fronten |
| H77 | Ny forsvarsminister i Kyiv | UA, HASTER. Korrupsjonsskandale i innkjøp og korrupsjon over 50 | Presidentens kontor. Forsvarsministeren er under press etter skandaler i innkjøpene. | Utnevn en reformvennlig minister: −5 korrupsjon, +3 Vestlig vilje, −10 politisk kapital · Behold: +2 stabilitet, korrupsjon uendret |
| H78 | ATACMS | UA, HASTER. Første ATACMS levert | Generalstaben. De første ATACMS-missilene er klare. Det er få av dem. | Helikopterbaser: −10 helikoptre for Russland · Luftvern på Krim: −1 batteri · Spar dem |
| H79 | Brohode ved Krynky | Begge, HASTER. Ukrainske styrker på østyre bredd av Dnipro i Kherson oblast | Generalstaben. Et lite brohode er etablert over Dnipro. Det er vanskelig å forsyne. UA: Holde? RU: Svar | UA: Hold brohodet: binder russiske styrker, høye tap · Bare raid. RU: Fjern brohodet: −2 bataljoner fra andre fronter · Beleir det: billigere |
| H80 | Fronten står fast | UA, HASTER. Sommeroffensiven har ikke nådd målet og øverstkommanderende uttaler seg | Presidentens kontor. Øverstkommanderende har sagt offentlig at fronten står fast og at det trengs ny teknologi for å bryte den. | Støtt vurderingen: +3 Vestlig vilje, −3 krigsstøtte · Ta avstand: +sivil-militær spenning 15 |
| H81 | Granatmangel | UA, HASTER. Ammunisjon under 15 dagers forbruk | Generalstaben. Artilleriet må rasjonere granatene. Russland skyter mange ganger mer. | Rasjoner: fireLevel rationed, −10 % forsvar · Satse på droner: +50 % FPV-produksjon om 60 dager |
| H82 | EU åpner forhandlinger | UA, HASTER. EU-fremdrift over 55 og reformer gjennomført | Brüssel. EU kan vedta å åpne medlemskapsforhandlinger med Ukraina. Ungarn er imot. | Gjennomfør flere reformer først: +EU-fremdrift 5, −15 politisk kapital · Be om vedtak nå: 50 % sjanse, Ungarn blokkerer ellers |
| H83 | Største luftangrep hittil | UA, LYN. Russisk missilbeholdning over 400 og vinter | Luftforsvaret. Russland har sendt det største angrepet med missiler og droner hittil mot hele landet. | Flytt luftvern til byene: −10 % luftvern ved fronten · Be om flere avskjæringsmissiler: +5 Vestlig vilje |

### 53.4 Alternative hendelser 2023

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A17 | Fram til Azovhavet | Begge, LYN. Ukrainsk kontroll på kysten av Azovhavet | Generalstaben. Ukrainske styrker har nådd kysten. Landkorridoren til Krim er kuttet. UA: Neste mål? RU: Svar | UA: Mot Krim: +0,5 eskalering · Hold linjen og tilby forhandlinger. RU: Forsyn Krim over Kertsj: −20 % forsyning · Atomtrussel: +1 eskalering |
| A18 | Tidlige kampfly | UA, HASTER. Vestlig vilje over 75 i 2023 | Ramstein-gruppen. Kampflykoalisjonen vil sende de første F-16 tidligere enn planlagt. | Godta med kortere opplæring: F-16 om 120 dager, −10 % pilotkvalitet · Full opplæring: om 270 dager |
| A19 | Russisk motoffensiv i nord | Begge, HASTER. Ukrainske reserver i sør og under 1 bataljon per 10 km i Kharkiv oblast | Generalstaben. Fienden har samlet styrker ved Kupiansk. UA: Flytt reserver nordover? RU: Angrip? | UA: Flytt reserver: svekker sommeroffensiven · Hold: risiko for gjennombrudd. RU: Angrip nå · Vent på flere styrker |

### 53.5 Tilfeldige hendelser

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| T15 | Hetebølge | Begge, RUTINE. Juli eller august | Meteorologene. Over 35 grader i flere dager. Støv avslører kolonner og åkrene brenner lett. | Ingen valg: +20 % sjanse for å bli oppdaget, branner i åker etter nedslag |
| T16 | Brann i fabrikk | Begge, HASTER. Fabrikk i drift i over 180 dager | Industridepartementet. En brann har stanset en linje i en forsvarsfabrikk. | Reparer med en gang: −budsjett, 14 dager · Flytt produksjonen: 30 dager, sikrere |
| T17 | Spesialteam fanget | Begge, HASTER. Spesialoperasjon bak fiendens linjer feiler | Spesialstyrkene. Et team er tatt til fange bak linjene. | Be om utveksling: −5 politisk kapital · Benekt: +risiko for at fienden bruker det i propagandaen |
| T18 | Drivende sjøminer | Begge, RUTINE. Miner i Svartehavet og storm | Marinen. Miner har løsnet og driver mot kysten og skipsleia. | Rydd: −marinefartøy i 14 dager · Steng skipsleia i 7 dager |

## 54. Hendelser, del 3: 2024

Tredje porsjon følger skriveguiden i 52.2. Hendelsene som allerede finnes for 2024 i kapittel 23, er spenning i ledelsen i Kyiv (H23), Avdiivka nesten omringet (H24), amerikansk støtte som stopper opp (H25), ny forsvarsminister i Moskva (H26), Kursk (H27), nordkoreanske soldater (H28), tillatelse til langtrekkende våpen (H29) og signal med nytt strategisk våpen (H30).

### 54.1 Januar til april 2024

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H84 | Mobiliseringsloven | UA, HASTER. Bemanning under 70 % i flere brigader og mobiliseringsalder 27 | Verkhovna Rada. En ny lov kan senke mobiliseringsalderen til 25 og skjerpe registreringen. | Vedta loven: +mannskap 10 % om 60 dager, −5 stabilitet, −3 krigsstøtte · Utsett: −5 bemanning ved fronten over tid |
| H85 | Granater fra hele verden | UA, HASTER. Granatmangel (H81) og Vestlig vilje over 45 | Praha. Tsjekkia vil kjøpe artillerigranater fra land utenfor Europa med penger fra flere givere. | Godta: +granater fra 90 dager, −5 politisk kapital · Avslå og vent på USA |
| H86 | Avdiivka tatt | Begge, HASTER. Russisk kontroll i Avdiivka over 95 % | Generalstaben. Byen er tatt. Veien mot Pokrovsk ligger åpen, men angriperne er slitne. UA: Neste linje? RU: Videre? | UA: Bygg nye linjer bak: +forsvarsbelte om 30 dager · Motangrep: −reserver. RU: Press videre mot Pokrovsk: offensiv kraft −20 · Konsolider: +organisasjon 15 |
| H87 | Valget i Russland | RU, HASTER. Mars 2024 eller valgår | Den sentrale valgkommisjonen. Presidentvalget nærmer seg. Valgdeltakelsen er et mål på støtten. | Kampanje for høy deltakelse: +5 stabilitet, −budsjett · Lav profil: +2 stabilitet |
| H88 | Terrorangrep i Moskva | RU, LYN. Hendelse i historisk modus, ellers stabilitet under 50 og lav kontraetterretning | FSB. Et angrep mot en konserthall utenfor Moskva har krevd mange liv. En gruppe som kaller seg Den islamske staten, har tatt på seg ansvaret. Russiske myndigheter antyder en forbindelse til Ukraina, noe Kyiv avviser. | Skjerp sikkerheten i landet: +3 stabilitet, 2 bataljoner til innenlands vakthold · Knytt angrepet til Ukraina: +5 krigsstøtte, −3 legitimitet i Vesten |
| H89 | Glidebomber i stor skala | RU, HASTER. Forskningen på styresett for bomber er ferdig | Luftstyrkene. Billige styresett gjør gamle bomber til glidebomber som kan slippes utenfor rekkevidden til luftvernet ved fronten. | Produser i stort antall: +glidebomber 3 000 per måned · Begrenset produksjon: spar bomber og fly |
| H90 | Raffineriene i Russland | UA, HASTER. Langtrekkende droner på lager og USAs holdning over 40 | Etterretningen. Droner kan nå russiske raffinerier. USA er bekymret for oljeprisen. | Fortsett angrepene: −10 % russisk raffineringskapasitet, −5 holdning i USA · Stopp etter amerikansk press: +5 holdning i USA |
| H91 | Vannkraftverk truffet | UA, LYN. Russisk angrep mot vannkraft og termisk kraft | Energidepartementet. Flere kraftverk er truffet i samme bølge. Nettet har mistet mye kapasitet før sommeren. | Bygg desentralisert kraft: +budsjett, +2 GW om 180 dager · Be om mer luftvern til energi: +5 Vestlig vilje, −luftvern ved fronten |
| H92 | Kongressen vedtar ny pakke | UA, HASTER. Etter H25 og USAs holdning over 50 | Washington. Kongressen har vedtatt en stor støttepakke etter måneder med stillstand. | Prioriter luftvern: +Patriot-missiler · Prioriter artilleri: +granater · Prioriter langtrekkende våpen: +ATACMS |
| H93 | Skjold mot droner | RU, HASTER. Over 50 kjøretøy tapt for FPV på 30 dager | Generalstaben. Avdelinger bygger egne skjold av metall over stridsvognene. De beskytter mot droner, men gjør kjøretøyene tunge og blinde. | Godkjenn i stor skala: −30 % tap for FPV, −20 % fart og sikt (seksjon 29 i docs/kamp.md) · Bare der avdelingene vil |

### 54.2 Mai til august 2024

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H94 | Offensiv mot Kharkiv | Begge, HASTER. Russiske styrker samlet ved grensen nord for Kharkiv | Generalstaben. Fienden kan angripe over grensen for å lage en buffersone mot Kharkiv. UA: Svar. RU: Angripe? | UA: Flytt reserver nordover: svekker Donbas · Be om lov til å slå mot mål i Russland: +5 Vestlig vilje hvis det godtas. RU: Angrip: binder ukrainske reserver · La være |
| H95 | Valget som ikke holdes | UA, HASTER. Presidentperioden er ute og krigsloven gjelder | Presidentens kontor. Perioden er ute, men grunnloven tillater ikke valg under krigsloven. Russland bruker det i propagandaen. | Utsett valget etter grunnloven: +2 stabilitet, −2 legitimitet i det globale sør · Forbered valg likevel: −5 stabilitet, +3 Vestlig vilje |
| H96 | Fredstoppmøtet i Sveits | UA, HASTER. Juni 2024 eller UD tar initiativ | UD. Sveits vil holde et toppmøte om fred. Russland er ikke invitert. Hvem som kommer, avgjør verdien. | Inviter bredt: +5 legitimitet i det globale sør, −10 politisk kapital · Bare nære partnere: +3 Vestlig vilje |
| H97 | F-16 kommer | UA, HASTER. De første F-16 levert | Luftstyrkene. De første flyene og pilotene er klare. De er få, og basene er mål. | Mot kryssermissiler og droner: +10 % avskjæring · Mot glidebombefly: risiko for tap · Spre på mange baser: tregere, sikrere |
| H98 | Fiender på russisk jord | RU, LYN. Ukrainske styrker i Kursk oblast (H27) | Generalstaben. Ukrainske styrker holder et område i Kursk oblast. Det må tas tilbake. | Hent styrker fra Donbas: −press i Donbas · Bruk vernepliktige og reservister: −5 stabilitet · Be om nordkoreanske soldater: utløser H28 |

### 54.3 September til desember 2024

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H99 | Vuhledar faller | Begge, HASTER. Russisk kontroll i Vuhledar over 90 % | Generalstaben. Byen på høyden er tatt etter to år. UA: Trekke tilbake i orden? RU: Videre? | UA: Trekk tilbake i orden: −3 krigsstøtte · Hold i ruinene: høye tap. RU: Press mot Kurakhove · Konsolider |
| H100 | Rente på over 20 % | RU, HASTER. Inflasjon over 8 % | Sentralbanken. Inflasjonen stiger med krigsbudsjettet. Styringsrenten kan heves videre. | Hev renten: inflasjon ned om 180 dager, −2 % vekst, −3 elitesamhold · Lavere rente for industrien: +produksjon, +inflasjon |
| H101 | Presidentvalget i USA | Begge, HASTER. November 2024 | Washington. Valget er avgjort. Den nye administrasjonen lover å få slutt på krigen raskt. UA: Svar. RU: Svar | UA: Tilpass til den nye linjen: +10 holdning i USA, −2 krigsstøtte · Satse på Europa: +5 holdning i EU, −5 holdning i USA. RU: Signaliser vilje til samtaler: +5 holdning i USA · Vent |
| H102 | Krav om dimittering | UA, HASTER. Krav om dimittering over 40 | Presidentens kontor. Familiene til soldater som har vært ved fronten siden 2022, krever at de får dra hjem. | Innfør rotasjon og dimittering: +5 stabilitet, −5 % mannskap ved fronten · Avvis: +5 krav om dimittering per kvartal |
| H103 | Droner med kabel | Begge, HASTER. Støysendere har senket treffsikkerheten for FPV under 30 % | Forskning. Droner som styres gjennom en tynn kabel, kan ikke forstyrres. De er dyrere og har kortere rekkevidde. | Prioriter produksjon: +fiberoptiske FPV, −rekkevidde · Satse på droner med egen styring: forskning 180 dager |
| H104 | Gasstransitten | UA, HASTER. Avtalen om gasstransitt utløper | Energidepartementet. Avtalen om russisk gass gjennom Ukraina til Europa utløper ved nyttår. | La avtalen løpe ut: −russiske inntekter, −5 holdning i Slovakia og Ungarn · Forleng mot betaling: +budsjett, −3 Vestlig vilje |

### 54.4 Alternative hendelser 2024

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A20 | Pokrovsk truet tidlig | Begge, HASTER. Russisk front under 10 km fra Pokrovsk før sommeren 2024 | Generalstaben. Pokrovsk er en viktig knute for jernbane og forsyning. UA: Forsterke? RU: Angripe nå? | UA: Send reserver: svekker andre fronter · Flytt depotene vestover. RU: Angrip nå · Vent på sommeren |
| A21 | Mot atomkraftverket ved Kursk | Begge, LYN. Ukrainske styrker under 20 km fra atomkraftverket ved Kursk | IAEA. Kampene nærmer seg et russisk atomkraftverk. UA: Videre? RU: Svar | UA: Stopp og grav ned: +3 Vestlig vilje · Fortsett: +1 eskalering. RU: Be IAEA om hjelp: +3 legitimitet · Atomtrussel: +1 eskalering |
| A22 | Støtten fra USA stopper helt | UA, LYN. USAs holdning under 20 | Washington. USA stopper alle nye leveranser og deler mindre etterretning. | Be Europa overta: +10 holdning i EU, −3 krigsstøtte · Kjøp det som kan kjøpes: −budsjett |

### 54.5 Tilfeldige hendelser

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| T19 | GPS slått ut | Begge, RUTINE. Kraftig elektronisk krigføring i et frontavsnitt | Sambandet. Satellittnavigasjon virker ikke i avsnittet. Styrte våpen bommer oftere. | Ingen valg: −30 % treff for GPS-styrte våpen i avsnittet i 3 døgn |
| T20 | Avhopper med helikopter | Begge, HASTER. Lav moral hos motstanderen og en spesialoperasjon | Etterretningen. En pilot har fløyet over med et helikopter. | Bruk det i propagandaen: +3 krigsstøtte · Hold det hemmelig og få mer informasjon: +etterretning |
| T21 | Flere deserterer | Begge, HASTER. Moral under 30 i flere formasjoner | Militærpolitiet. Flere soldater har forlatt avdelingene uten tillatelse. | Amnesti for dem som kommer tilbake: +2 % mannskap, −2 disiplin · Hardere straffer: −3 krigsstøtte, +disiplin |
| T22 | Ny dronetaktikk spres | Begge, RUTINE. Motstanderen har brukt en ny dronetaktikk i over 30 dager | Forskning. En ny måte å bruke droner på sprer seg mellom avdelingene. | Ingen valg: motmiddelet får +20 % fart i forskningen |

## 55. Hendelser, del 4: 2025 og 2026

Fjerde porsjon følger skriveguiden i 52.2 og går fram til starten av scenariet Forhandlinger under ild i november 2026. Hendelsene som allerede finnes, er pausen i amerikansk støtte og etterretning med mineralavtalen (H31), angrepet på flybaser dypt i Russland (H32) og fangeutvekslinger (H33). Etter november 2026 tar de framtidige hendelsene i kapittel 31 over.

### 55.1 2025

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H105 | Møtet i Det ovale kontor | UA, HASTER. Ny amerikansk administrasjon og USAs holdning under 50 | Presidentens kontor. Møtet i Washington endte i åpen uenighet foran kameraene. Forholdet til USA må repareres eller stå slik det er. | Hold på kravene: +5 krigsstøtte, −10 holdning i USA · Glatt over og ber om nytt møte: +5 holdning i USA, −2 krigsstøtte |
| H106 | Kursk tatt tilbake | Begge, HASTER. Russisk kontroll i Kursk oblast over 90 % etter H27 | Generalstaben. De siste ukrainske stillingene i Kursk oblast er nesten tapt. UA: Trekke ut? RU: Videre inn i Sumy oblast? | UA: Trekk ut i orden: −3 krigsstøtte, bataljonene reddes · Hold til siste stund: høye tap. RU: Press inn i Sumy oblast for en buffersone: +front · Konsolider: +organisasjon 15 |
| H107 | Direkte samtaler i Istanbul | Begge, HASTER. USA presser på samtaler og krigspoeng mellom −20 og +20 | Ankara. Tyrkia tilbyr direkte samtaler mellom delegasjonene for første gang siden 2022. | Send delegasjon på høyt nivå: +5 holdning i USA, −10 politisk kapital · Lavt nivå: få resultater utover fangeutveksling (H33) |
| H108 | Toppmøtet i Alaska | Begge, HASTER. USA og Russland avtaler et toppmøte uten Ukraina | Washington. Presidentene i USA og Russland skal møtes. Ukraina er ikke invitert. UA: Svar. RU: Hva tilbys? | UA: Krev å være med: +3 krigsstøtte, −3 holdning i USA · Koordiner med Europa først: +5 holdning i EU. RU: Tilby våpenhvile i lufta: +5 holdning i USA · Krev hele Donbas: +3 krigsstøtte, −5 holdning i USA |
| H109 | Droner over Polen | Begge, LYN. Russisk angrep mot Vest-Ukraina og eskalering 3 eller mer | NATO. Flere russiske droner har krysset inn i polsk luftrom under et angrep mot Vest-Ukraina. Noen ble skutt ned. UA: Svar. RU: Svar | UA: Tilby erfaring med avskjæring: +5 holdning i Polen · Be om felles luftvern ved grensen. RU: Kall det feilnavigering: +0,2 eskalering · Stille: +0,3 eskalering, NATO øker beredskapen |
| H110 | Avskjæringsdroner | UA, HASTER. Over 3 000 Shahed per måned mot Ukraina | Forsvarsdepartementet. Billige droner som jakter Shahed, kan masseproduseres. De er billigere enn missiler, men krever mange operatører. | Masseproduser: +avskjæring av Shahed, −operatører til FPV · Satse på luftvernkanoner og mobile ildgrupper |
| H111 | Rekordangrep med droner | UA, LYN. Over 600 droner og missiler i ett angrep | Luftforsvaret. Natten har gitt det største angrepet med droner hittil. Flere byer er truffet. | Flytt mobile ildgrupper til byene: −10 % luftvern ved fronten · Prioriter energi: +strøm, mer skade i byene |
| H112 | Sanksjoner mot Rosneft og Lukoil | RU, HASTER. Sanksjonen us\_rosneft\_lukoil vedtas | Finansdepartementet. USA har innført sanksjoner mot de to største oljeselskapene. Kjøpere i Asia blir forsiktige. | Selg via mellommenn: −10 % oljeinntekter, +risiko for nye sanksjoner · Kutt produksjonen: −15 % oljeinntekter, +oljepris |
| H113 | Fredsplan fra Washington | Begge, HASTER. USA legger fram en plan og USAs holdning over 30 til begge | Washington. USA har lagt fram en fredsplan med mange punkter. Den inneholder vilkår fra tabellen i kapittel 47 som begge sider misliker. UA: Svar. RU: Svar | UA: Forhandle om endringer: +5 holdning i USA, −10 politisk kapital · Avvis: +5 krigsstøtte, −10 holdning i USA. RU: Godta som grunnlag: +5 holdning i USA · Krev mer: −3 holdning i USA |
| H114 | Korrupsjonssak i energisektoren | UA, HASTER. Korrupsjon over 45 og etterforskere med uavhengighet | NABU. Etterforskere har avslørt en korrupsjonssak i energisektoren med forbindelser til folk nær ledelsen. | La etterforskerne jobbe og skift ut folk: −5 korrupsjon, +5 Vestlig vilje, −15 politisk kapital · Beskytt nære allierte: +2 stabilitet, −10 Vestlig vilje |
| H115 | Pengene fra EU | UA, HASTER. Budsjettunderskudd over 30 % og EUs holdning over 50 | Brüssel. EU må velge hvordan Ukraina skal finansieres de neste årene: med de frosne russiske midlene eller med felles lån. | Be om de frosne midlene: +5 Vestlig vilje hvis vedtatt, risiko for veto · Godta felles lån: tryggere, −gjeld senere |
| H116 | Skyggeflåten stoppes | RU, HASTER. Skyggeflåte i bruk og europeiske land borde skip | Marinen. Europeiske land stanser og borde tankskip som frakter russisk olje. | Eskorter med marinen: +0,3 eskalering, −5 holdning i EU · Bytt ruter og flagg: −5 % oljeinntekter |
| H117 | Pokrovsk og Myrnohrad | Begge, HASTER. Bare én forsyningsvei inn til Pokrovsk | Generalstaben. Byene er nesten omringet. UA: Trekke ut? RU: Storme eller omringe? | UA: Trekk ut: −4 krigsstøtte, bataljonene reddes · Hold: risiko for omringning. RU: Storm: tap × 1,3 · Omring: 21 dager lenger |

### 55.2 2026, fram til november

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| H118 | Ny akse mot Zaporizjzja | Begge, HASTER. Russiske styrker under 30 km fra Zaporizjzja by | Generalstaben. Fienden presser mot byen fra sørøst. UA: Forsterke? RU: Angripe? | UA: Send reserver: svekker Donbas · Bygg forsvarsbelte rundt byen: 30 dager. RU: Angrip byen: tap × 1,5 · Press mot Huliaipole først |
| H119 | Samtaler i Abu Dhabi | Begge, HASTER. USA meglar samtaler med begge delegasjonene | Abu Dhabi. USA har samlet delegasjonene. Russland krever resten av Donbas. Ukraina krever sikkerhetsgarantier. UA: Linje? RU: Linje? | UA: Sikkerhetsgarantier først: +3 krigsstøtte · Diskuter vilkårene i 47.3 én for én: +5 holdning i USA. RU: Krev hele Donbas: +3 krigsstøtte · Diskuter en frysing: +5 holdning i USA, −3 elitesamhold |
| H120 | Våpenhvile for energianlegg | Begge, HASTER. Samtaler i gang og vinter | Washington. USA ber begge sider stanse angrep på energianlegg mens det forhandles. | Godta: ingen av sidene kan angripe energi i 60 dager, +5 holdning i USA · Avslå: −5 holdning i USA |
| H121 | Frihandelssone i Donbas | Begge, HASTER. H119 er gjennomført | Washington. USA foreslår en frihandelssone i de delene av Donbas Ukraina fortsatt holder, og å fryse resten av fronten. UA: Svar. RU: Svar | UA: Vurder: +5 holdning i USA, −5 krigsstøtte · Avvis: +3 krigsstøtte. RU: Krev full tilbaketrekning i stedet: +3 krigsstøtte · Godta som grunnlag: −5 elitesamhold |
| H122 | Frist fra Washington | Begge, HASTER. USA setter en frist for en avtale | Washington. USA vil ha en avtale innen sommeren og truer med å trekke seg fra meglingen. | Akselerer samtalene: +10 % aksept i kapittel 45 for begge, −10 politisk kapital · Spill på tid: −10 holdning i USA hvis fristen passerer |
| H123 | Fredsstyrke fra Europa | Begge, HASTER. Europeisk vilje over 55 og samtaler i gang | London og Paris. En gruppe europeiske land er villige til å sende en styrke etter en avtale. UA: Svar. RU: Svar | UA: Be om styrken i avtalen: vilkåret Europeisk sikringsstyrke blir mulig · Vent. RU: Avvis: −5 holdning i EU · Stille |
| H124 | Vervebonusene kuttes | RU, HASTER. Budsjettunderskudd over 3 % og vervebonuser over 1 million rubler | Finansdepartementet. Regionene har ikke lenger råd til de store engangsbonusene for nye kontraktsoldater. | Kutt bonusene: +budsjett, −30 % rekruttering · Behold dem: −budsjett, +inflasjon |
| H125 | Fjernvarmen svikter | UA, LYN. Vinter og strømnettet under 50 % | Energidepartementet. I flere byer har fjernvarmen stoppet etter angrepene. Temperaturen faller i leilighetene. | Varmepunkter og generatorer: +5 stabilitet, −budsjett · Be om nødhjelp til energi: +5 Vestlig vilje, 14 dager |
| H126 | Toppmøte i Shenzhen | Begge, HASTER. November 2026 og samtaler i gang | Washington. Presidentene i USA og Russland kan møtes under et toppmøte i Kina. Krigen kan stå på agendaen. UA: Svar. RU: Svar | UA: Be Europa presse på for å være med: +5 holdning i EU · Send egne forslag til Washington: +3 holdning i USA. RU: Legg krigen inn i en større avtale: +5 holdning i Kina · Hold den utenfor |

### 55.3 Alternative hendelser 2025 og 2026

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A23 | Våpenhvile i lufta | Begge, HASTER. H120 godtatt av begge og holdt i 60 dager | Meglerne. Begge sider kan utvide pausen til alle angrep med missiler og droner langt bak fronten. | Godta: ingen langtrekkende angrep i 90 dager, +10 % aksept i kapittel 45 · Avslå |
| A24 | Angrep på et NATO-land | Begge, LYN. Eskalering 5 eller mer og russisk angrep over grensen til et baltisk land | NATO. Et NATO-land er angrepet. Artikkel 5 kan påberopes. UA: Svar. RU: Neste steg? | UA: Tilby støtte: +10 holdning i NATO-land · Stille. RU: Trekk tilbake og kall det en feil: −5 legitimitet · Hold: utløser hendelsen NATO griper inn (sluttilstand 2 kan nås) |
| A25 | Kryssermissiler med lang rekkevidde | UA, HASTER. USAs holdning over 70 og eskalering under 4 | Washington. USA vurderer å levere kryssermissiler som når langt inn i Russland. | Be om dem: +langtrekkende våpen om 120 dager, +0,5 eskalering · Be om mer luftvern i stedet |

### 55.4 Tilfeldige hendelser

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| T23 | Sabotasje i et NATO-land | Begge, RUTINE (nyhet). Eskalering 3 eller mer | Nyhetsbyråene. En jernbanelinje i et NATO-land er sabotert. Etterforskningen pågår. | Ingen valg: +3 holdning til Ukraina i landet, +NATO-beredskap |
| T24 | Kabel kuttet i Østersjøen | Begge, RUTINE (nyhet). Skyggeflåte i bruk | Nyhetsbyråene. En undersjøisk kabel er skadet. Et tankskip er under mistanke. | Ingen valg: +sanksjonspress mot skyggeflåten |
| T25 | Droner over flyplasser | Begge, RUTINE (nyhet). Eskalering 3 eller mer | Nyhetsbyråene. Flere flyplasser i Europa har stengt etter at droner er observert. | Ingen valg: +5 holdning til luftvern for Ukraina i EU |
| T26 | Transformator truffet i Russland | Begge, HASTER. Ukrainske langtrekkende droner og russisk angrep mot ukrainsk energi | Etterretningen. En russisk transformatorstasjon er truffet. Flere regioner har strømbrudd. UA: Fortsette? RU: Svar | UA: Fortsett mot energi: +press, −3 holdning i USA · Stopp. RU: Gjengjeld mot ukrainsk energi · Flytt luftvern hjem |

## 56. Hendelser, del 5: alternative og tilfeldige

Siste porsjon gir variasjon når kampanjen går en annen vei enn historien. De alternative hendelsene kan komme i alle perioder når betingelsene er oppfylt. De tilfeldige har en sjanse per uke når betingelsen gjelder, og kommer aldri oftere enn én gang per 90 dager hver. Alle følger skriveguiden i 52.2.

### 56.1 Alternative hendelser: fronten

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A26 | Odesa beleiret | Begge, LYN. Landgang ved Odesa (A03) har lyktes, og byen er halvt omringet | Generalstaben. Odesa er kuttet fra nordøst. Havnen er stengt. UA: Hold? RU: Storm? | UA: Hold for enhver pris: +forsvar 30 %, −1 % BNP per måned · Åpne en korridor mot Moldova. RU: Storm: tap × 2 · Beleir: 90 dager |
| A27 | Dnipro by truet | Begge, HASTER. Russiske styrker under 30 km fra Dnipro by | Generalstaben. Landets fjerde største by og en viktig industriknute ligger nær fronten. UA: Forsterke? RU: Angripe? | UA: Flytt industrien vestover: −10 % produksjon i 60 dager, sikrere · Forsterk byen: −reserver. RU: Angrip: offensiv kraft −20 · Bombardement fra avstand |
| A28 | Kharkiv faller | Begge, LYN. Russisk kontroll i Kharkiv by over 90 % | Generalstaben. Kharkiv er tatt. Det er det største tapet for Ukraina i krigen. UA: Svar. RU: Neste mål? | UA: Ny linje ved Donets: −10 krigsstøtte, +forsvarsbelte · Motangrep straks: −reserver. RU: Videre mot Poltava: +0,5 eskalering · Konsolider |
| A29 | Over Dnipro i sør | Begge, HASTER. Ukraina har tre eller flere brigader over Dnipro i Kherson oblast | Generalstaben. Et brohode i sør kan bli en ny front mot Krim. UA: Utvide? RU: Svar | UA: Utvid med broer fra ingeniørene: 14 dager, sårbart · Hold brohodet lite. RU: Motangrep: −2 bataljoner fra Donbas · Minelegg og vent |
| A30 | Krim-broen faller | Begge, LYN. Krim-broen truffet tre ganger og ikke reparert | Generalstaben. Et spenn har kollapset. Broen er stengt i lang tid. UA: Neste steg? RU: Svar | UA: Angrip ferjene: +press på Krim · Vent. RU: Forsyn over landkorridoren: +belastning på veiene · Ferjer og pontonger |
| A31 | Sevastopol innen rekkevidde | Begge, HASTER. Ukrainsk artilleri eller droner under 40 km fra Sevastopol | Generalstaben. Basen for Svartehavsflåten kan nås fra land. UA: Angripe? RU: Svar | UA: Angrip havnen: −skip, +0,5 eskalering · Bare militære mål utenfor byen. RU: Flytt flåten: −sjøkontroll · Atomtrussel: +1 eskalering |
| A32 | Over grensen ved Belgorod | Begge, HASTER. Svak russisk grense i Belgorod oblast og ukrainske reserver | Generalstaben. Grensen ved Belgorod er tynt forsvart. UA: Angripe? RU: Svar | UA: Angrip: binder russiske styrker, −5 holdning i USA · La være. RU: Hent styrker fra fronten · Vernepliktige: −5 stabilitet |

### 56.2 Alternative hendelser: politikk og samfunn

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A33 | Generalmobilisering i Russland | RU, HASTER. Mannskapsreserve under 15 % og krigspoeng under −20 | Generalstaben. Uten en full mobilisering kan ikke fronten holdes. | Full mobilisering: +mannskap 30 %, −15 stabilitet, −5 % arbeidskraft · Ny delvis bølge: +10 %, −5 stabilitet · Nei |
| A34 | Mobilisering fra 18 år | UA, HASTER. Bemanning under 60 % og mobiliseringsalder 25 | Verkhovna Rada. Ukrainas allierte presser på for at alderen skal ned til 18. | Senk til 18: +mannskap 15 %, −10 stabilitet, −5 krigsstøtte · Frivillige kontrakter for 18 til 24 år: +mannskap 3 % · Nei: −5 Vestlig vilje |
| A35 | Militærledelsen bryter med presidenten | UA, LYN. Sivil-militær spenning over 90 | Generalstaben. Øverstkommanderende har offentlig avvist en ordre fra presidenten. | Avskjedig: −10 stabilitet, −10 organisasjon i 30 dager · Kompromiss: −15 politisk kapital, spenning ned 30 |
| A36 | Maktkamp i Kreml | RU, LYN. Stabilitet under 25 og elitesamhold under 30 | Kreml. Grupper rundt ledelsen kjemper om makten. Sikkerhetstjenestene og hæren trekker i hver sin retning. | Støtt sikkerhetstjenestene: +stabilitet, −elitesamhold i hæren · Støtt hæren: +organisasjon, −stabilitet · Forsøk forlik: −20 politisk kapital |
| A37 | Privat hær på nytt | RU, HASTER. Wagner ikke innlemmet (H74) og elitesamhold under 40 | FSB. Tidligere Wagner-folk bygger en ny privat styrke med penger fra forretningsfolk. | Forby den: −3 elitesamhold · Bruk den ved fronten: +1 STORM-formasjon, +Wagner makt 20 |
| A38 | Opprør i okkuperte områder | Begge, HASTER. Motstand over 60 i et okkupert område (kapittel 43) | Etterretningen. Motstandsgrupper angriper forsyningslinjer og tjenestemenn i okkupert område. UA: Støtte? RU: Svar | UA: Send spesialstyrker og våpen: −20 % russisk forsyning i området · Hold avstand. RU: Mer sikkerhetsstyrker: −2 bataljoner fra fronten · Hardere okkupasjonspolitikk: +motstand senere |
| A39 | Flyktningbølge mot Europa | UA, HASTER. Over 1 million nye flyktninger på tre måneder | UD. En ny bølge av flyktninger krysser grensene vestover. Mottakslandene er under press. | Be EU om felles ansvar: +5 holdning i EU, −10 politisk kapital · Oppfordre folk til å bli: −5 stabilitet, +arbeidskraft |

### 56.3 Alternative hendelser: verden

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| A40 | Moldova ber om beskyttelse | Begge, HASTER. Transnistria aktivt (A10) | Chișinău. Moldova ber NATO og Romania om beskyttelse. UA: Svar. RU: Svar | UA: Tilby hjelp ved grensen: +5 holdning i Moldova og Romania · Stille. RU: Advar Romania: +0,5 eskalering · Trekk styrkene fra Transnistria |
| A41 | Kasakhstan stopper transitt | RU, HASTER. Sanksjonene mot tredjeland er vedtatt og Kasakhstans holdning under 0 | Astana. Kasakhstan stopper transitt av sanksjonerte varer til Russland. | Press med handel: −5 holdning i Sentral-Asia · Finn nye ruter gjennom Iran: 90 dager |
| A42 | Våpen fra Kina | Begge, HASTER. Kinas holdning over 60 til Russland og eskalering over 4 | Etterretningen. Kina kan begynne å levere våpen, ikke bare komponenter. UA: Svar. RU: Be om det? | UA: Be USA og EU om sanksjoner mot Kina: +5 Vestlig vilje · Diplomatisk press via Europa. RU: Be om våpen: +granater og droner, −10 holdning i EU · Avstå |
| A43 | Tyrkia tilbyr fredsstyrke | Begge, HASTER. Våpenhvile i 30 dager og Tyrkias holdning over 30 til begge | Ankara. Tyrkia vil lede en nøytral styrke langs en framtidig linje. | Godta: halverer sjansen for brudd i kapittel 45 · Avslå |
| A44 | Polske frivillige i vest | Begge, HASTER. Eskalering 5 og russiske angrep nær grensen til Polen | Warszawa. Polen vurderer å sende frivillige til å vokte vest-Ukraina. UA: Svar. RU: Svar | UA: Godta: +2 bataljoner bak fronten, +0,5 eskalering · Takk nei. RU: Advar NATO: +0,5 eskalering · Ignorer |
| A45 | Ny president i Russland | RU, LYN. Maktkamp (A36) avgjort eller presidentvalg etter 2026 med fiktiv etterfølger (kapittel 31) | Kreml. En ny president har tatt over. Han må velge linje. | Fortsett krigen: ny profil trekkes (kapittel 48) · Søk forhandlinger: +15 % aksept i kapittel 45, −10 krigsstøtte |

### 56.4 Tilfeldige hendelser

| ID | Hendelse | Utløser | Tekst | Valg og virkning |
| --- | --- | --- | --- | --- |
| T27 | Snøstorm | Begge, RUTINE. Desember til februar | Meteorologene. En snøstorm stenger veiene i flere oblaster. | Ingen valg: −40 % forsyning utenfor hovedveier i 3 døgn, ingen droner |
| T28 | Isen bærer | Begge, RUTINE. Over 20 døgn med kraftig frost | Ingeniørene. Isen på elvene bærer infanteri. | Ingen valg: infanteri kan krysse elver uten bro i 7 døgn |
| T29 | Skogbrann ved fronten | Begge, RUTINE. Tørke og nedslag i skog | Brannvesenet. En skogbrann sprer seg langs fronten. Røyken skjuler bevegelser. | Ingen valg: −50 % oppdagelse i området i 2 døgn, skog blir til åpent terreng |
| T30 | Musplage i skyttergravene | Begge, HASTER. Vinter og lav rotasjon | Sanitet. Mus i skyttergraver og bunkere ødelegger mat, kabler og utstyr. | Rotasjon og rydding: −organisasjon 5, 7 døgn · Hold ut: −10 moral i 30 dager |
| T31 | Lageret er råttent | Begge, HASTER. Overhaling av lagret utstyr | Verkstedene. Mye av det lagrede utstyret viser seg å være ubrukelig. | Ingen valg: −20 % av en lagerpost |
| T32 | Gjennombrudd i forskningen | Begge, RUTINE. Forskning i gang i over 90 dager | Forskning. Et prosjekt er ferdig tidligere enn planlagt. | Ingen valg: prosjektet ferdig 30 dager før tiden |
| T33 | Prototypen feiler | Begge, HASTER. Prototype i test (kapittel 41) | Forskning. En prototype har feilet i testen. | Fortsett testene: 60 dager · Gi opp: kostnaden er tapt |
| T34 | General mot minister | Begge, HASTER. To personer med motsatte egenskaper i ledelsen (kapittel 34) | Presidentens kontor. En general og en minister har havnet i åpen konflikt. | Gi generalen rett: +organisasjon, −5 politisk kapital · Gi ministeren rett: −organisasjon, +stabilitet |
| T35 | Tall lekker | Begge, HASTER. Tap over 10 000 på 30 dager | Presseavdelingen. Interne tall om tap har lekket til pressen. | Bekreft og forklar: −3 krigsstøtte, +2 tillit · Avvis: −5 krigsstøtte om 30 dager hvis det stemmer |
| T36 | Høyt besøk | Begge, RUTINE. Holdning over 60 hos en viktig aktør | UD. En utenlandsk leder kommer på besøk. | Ingen valg: +5 holdning hos aktøren, +2 krigsstøtte |
| T37 | Betalingene stopper | Begge, HASTER. Cyberoperasjon fra motstanderen (kapittel 11) | Sentralbanken. Et dataangrep har stoppet kortbetalinger i flere timer. | Gjenopprett med en gang: −budsjett · Bytt til reservesystem: −2 stabilitet |
| T38 | Satellittsamband faller ut | Begge, HASTER. Satellittsamband i bruk og en hendelse hos leverandøren | Sambandet. Satellittsambandet virker ikke i deler av fronten. | Ingen valg: −20 % koordinasjon i avsnittet i 3 døgn |
| T39 | Bro sprengt bak linjene | Begge, HASTER. Motstand over 40 i et okkupert område eller spesialteam bak linjene | Etterretningen. En jernbanebro bak linjene er sprengt. | Ingen valg: jernbanen stengt i 14 døgn |
| T40 | Kolonne kjører feil | Begge, HASTER. Kolonne i bevegelse om natten nær fronten | Brigaden. En kolonne kjørte feil og havnet ved fiendens linjer. | Ingen valg: −1 til 3 kjøretøy, fienden får etterretning |
| T41 | Ammunisjonstog av sporet | Begge, RUTINE. Jernbanetransport av ammunisjon | Jernbanen. Et tog med ammunisjon har sporet av. | Ingen valg: −5 % ammunisjon i en forsyningsknute |
| T42 | Avlingen | Begge, RUTINE. September | Landbruksdepartementet. Årets avling er klar. | Ingen valg: god avling +0,5 % BNP, dårlig −0,5 % BNP, etter været i sesongen |
| T43 | Valutakursen hopper | Begge, HASTER. Inflasjon over 10 % | Sentralbanken. Valutakursen har falt kraftig på en uke. | Grip inn med reserver: −reserver · La den flyte: +3 % inflasjon |
| T44 | Gjørmen fryser | Begge, RUTINE. November eller desember med plutselig kulde | Meteorologene. Gjørmen har frosset til. Bakken bærer igjen. | Ingen valg: gjørmesesongen slutter 14 dager tidligere |
| T45 | Ny drone hos fienden | Begge, HASTER. Motstanderen har forsket fram en ny dronetype | Etterretningen. Fienden bruker en ny type drone som våre støysendere ikke stopper. | Prioriter mottiltak: +forskning på motmidler · Vent: −10 % forsvar mot droner til motmiddelet finnes |
| T46 | Sanitetskjeden er full | Begge, HASTER. Tap over 1,5 ganger kapasiteten i sanitetskjeden (kapittel 8) | Sanitet. Feltsykehusene er fulle. Evakueringen tar for lang tid. | Flere feltsykehus: −budsjett, +kapasitet om 14 dager · Prioriter evakuering med kjøretøy: −transport til fronten |

## 57. Personkatalog: utenlandske ledere og fiktive etterfølgere

De fleste personene i spillet er allerede beskrevet. Dette kapitlet samler oversikten, legger til lederne i de viktigste landene utenfor Ukraina og Russland, og sier hvordan fiktive ledere lages etter november 2026.

### 57.1 Hvor personene står

| Hvem | Hvor |
| --- | --- |
| Statslederne Zelenskyj og Putin | Kapittel 15 |
| Egenskaper for generaler | Kapittel 15 og 34 |
| Politiske rådgivere, overkommando, grupperinger og feltgeneraler for begge sider | Kapittel 34 |
| Belarus og Nord-Korea | Kapittel 34 |
| Rivaler og spenning mellom personer | Kapittel 34 |
| Generator for fiktive generaler | Kapittel 34 |
| Kommandører ved start i hvert scenario | Fanen Data og lister |
| Ledere i andre land | 57.2 |
| Fiktive statsledere | 57.4 |

### 57.2 Ledere i andre land

Lederne endrer hvordan aktørene i kapittel 35 oppfører seg. Hver leder har en profil (57.3) som legger seg oppå landets egne interesser. Profilen beskriver politikken lederen har ført offentlig, ikke personen.

| Land | Leder | Periode | Profil |
| --- | --- | --- | --- |
| USA | Joe Biden | jan. 2021–jan. 2025 | Atlantiker, Forsiktig med eskalering |
| USA | Donald Trump | jan. 2025– | Avtalemaker |
| Tyskland | Angela Merkel | til des. 2021 | Pragmatiker |
| Tyskland | Olaf Scholz | des. 2021–mai 2025 | Atlantiker, Forsiktig med eskalering |
| Tyskland | Friedrich Merz | mai 2025– | Atlantiker |
| Frankrike | Emmanuel Macron | 2017– | Europeisk autonomi |
| Storbritannia | Boris Johnson, Liz Truss, Rishi Sunak | til juli 2024 | Atlantiker |
| Storbritannia | Keir Starmer | juli 2024– | Atlantiker |
| Italia | Mario Draghi | til okt. 2022 | Atlantiker |
| Italia | Giorgia Meloni | okt. 2022– | Atlantiker |
| Polen | Mateusz Morawiecki (statsminister) | til des. 2023 | Hauk |
| Polen | Donald Tusk (statsminister) | des. 2023– | Hauk |
| Polen | Andrzej Duda, Karol Nawrocki (president) | Duda til aug. 2025, Nawrocki aug. 2025– | Hauk |
| Ungarn | Viktor Orbán | til våren 2026 | Blokkerer |
| Ungarn | Péter Magyar | våren 2026– | Pragmatiker |
| Slovakia | Robert Fico | okt. 2023– | Blokkerer |
| Tsjekkia | Petr Fiala | des. 2021–des. 2025 | Hauk |
| Tsjekkia | Andrej Babiš | des. 2025– | Pragmatiker |
| Finland | Sauli Niinistö, Alexander Stubb (president) | Niinistö til mars 2024, Stubb mars 2024– | Hauk |
| Moldova | Maia Sandu | 2020– | Atlantiker |
| Tyrkia | Recep Tayyip Erdoğan | Hele perioden | Megler |
| Kina | Xi Jinping | Hele perioden | Strategisk partner til Russland |
| India | Narendra Modi | Hele perioden | Pragmatiker |
| Iran | Ebrahim Raisi, Masoud Pezeshkian | Raisi til mai 2024, Pezeshkian juli 2024– | Strategisk partner til Russland |
| NATO | Jens Stoltenberg, Mark Rutte (generalsekretær) | Stoltenberg til okt. 2024, Rutte okt. 2024– | Atlantiker |
| EU-kommisjonen | Ursula von der Leyen | Hele perioden | Atlantiker |

Datoene sjekkes mot åpne kilder i fase 9. Nye ledere legges inn etter samme regler når de tiltrer.

### 57.3 Lederprofiler

| Profil | Virkning på aktøren |
| --- | --- |
| Atlantiker | +10 støttevilje til Ukraina, +10 % sanksjonsvilje, følger USA og NATO |
| Forsiktig med eskalering | Godkjenner langtrekkende våpen og nye våpentyper senere, −10 % støtte når eskaleringen stiger |
| Avtalemaker | Meglerbonus +15 (kapittel 45), støtten til Ukraina svinger ±15 etter hendelser og motytelser, presser begge sider mot en avtale |
| Europeisk autonomi | +5 støttevilje, vil at Europa tar mer ansvar, åpen for en europeisk sikringsstyrke |
| Hauk | +15 støttevilje, +15 % sanksjonsvilje, vil sende våpen tidlig |
| Pragmatiker | Følger egne interesser og handel, ±0 støtte, kan ombestemme seg raskt |
| Blokkerer | Kan sette ned foten mot EU-vedtak om sanksjoner og støtte (kapittel 45), −15 støttevilje |
| Megler | Meglerbonus +10, holder kontakt med begge sider, handler med begge |
| Strategisk partner til Russland | +støtte til Russland med komponenter, ammunisjon eller handel etter landets interesser |

Lederbytter skjer etter datoene i historisk modus. I fri modus avgjøres valg av hendelser og aktørenes valgsyklus i kapittel 35.

### 57.4 Fiktive ledere etter november 2026

Etter november 2026 er alle nye statsledere fiktive (kapittel 31). De får et fiktivt navn fra en navneliste per land og en profil som trekkes etter situasjonen.

| Land | Mulige profiler | Hva som avgjør |
| --- | --- | --- |
| Ukraina | Krigstidsleder, Forsoner, Reformator | Krigstretthet, krigsstøtte og EU-fremdrift ved valget |
| Russland | Hardliner, Teknokrat, Reformator | Elitesamhold, stabilitet og hvem som vant maktkampen (A36, A45) |
| USA | Atlantiker, Isolasjonist, Avtalemaker | Valget i kapittel 31 (F10) |
| Andre land | Profilene i 57.3 | Landets interesser og holdning ved valget |

| Profil for ny statsleder | Virkning |
| --- | --- |
| Krigstidsleder | +10 krigsstøtte, −5 aksept i forhandlinger |
| Forsoner | +15 aksept i forhandlinger, −10 krigsstøtte |
| Reformator | −10 korrupsjon, +5 Vestlig vilje eller +EU-fremdrift, −10 politisk kapital i overgangen |
| Hardliner | +10 krigsstøtte, +eskaleringsvilje, −10 aksept |
| Teknokrat | +10 % økonomi og produksjon, ±0 aksept |
| Isolasjonist (USA) | −20 støttevilje, mindre deling av etterretning |

**Regler for fiktive navn:**

- Navnene settes sammen fra lister med vanlige fornavn og etternavn i landet, og sjekkes mot en liste over kjente personer så ingen ekte politikere får et fiktivt liv.
- Fiktive personer har aldri samme navn som ekte personer i kapittel 34 og 57.2.

### 57.5 Portretter

- Alle portretter er personalkort i SVG uten fotografier (kapittel 27 og fanen Grensesnitt og menyer).
- Ekte personer tegnes nøkternt og gjenkjennelig i samme stil for alle. Ingen karikaturer.
- Fiktive personer får portretter fra en generator med samme stil.
- Begge sider og alle land får samme detaljnivå.

### 57.6 Data

Lederne i andre land ligger i src/data/leaders.json:

```json
{
  "id": "hu_magyar",
  "country": "HU",
  "name": { "no": "Péter Magyar", "en": "Péter Magyar" },
  "role": "head_of_government",
  "from": "2026-05",
  "to": null,
  "profile": ["pragmatist"],
  "fictional": false,
  "source": "public_record"
}
```

### 57.7 Tester

- Hvert land med aktørprofil i kapittel 35 har en leder for hver scenariodato.
- Ingen fiktiv person har samme navn som en ekte person i dataene.
- I historisk modus skjer lederbyttene innen 30 dager fra datoene i 57.2.
- Profilene i 57.3 endrer aktørenes valg i AI mot AI (kapittel 46).

### 57.8 Prompt til Claude Code: personer

```text
Les CLAUDE.md, kapittel 15, 34 og 35 i docs/spilldesign.md og kapittel 57 i
docs/spilldesign2.md. Legg inn lederne i andre land og fiktive etterfølgere.

1. src/data/leaders.json med lederne i 57.2 og profilene i 57.3.
2. Lederbytter etter dato i historisk modus og etter valg i fri modus.
3. Profilene for nye statsledere og navnegeneratoren i 57.4, med sjekk mot ekte
   navn.
4. Portretter etter 57.5.
5. Testene i 57.7.

Ferdig når: hver aktør har riktig leder på hver scenariodato, og testene
passerer.
```

## 58. Vanskelighetsgrader og hjelpemidler

Vanskeligheten er spredt over kapittel 0 (gradene og spillerbonus), kapittel 46 (AI-ens menneskelige feil) og kapittel 51 (valget av erfaring). Dette kapitlet samler alt og legger til egne innstillinger og hjelpemidler. Grunnregelen står fast: **AI-en jukser aldri.** Den får aldri mer informasjon eller ressurser enn spilleren. Det som endres, er hvor gode beslutninger den tar, og hvor mye hjelp spilleren får.

### 58.1 Gradene samlet

|  | Rekrutt | Offiser | General | Feltmarskalk |
| --- | --- | --- | --- | --- |
| AI: feil i anslag | ±30 % | ±20 % | ±10 % | ±5 % |
| AI: forsinkelse før reserver sendes | 24 t | 12 t | 6 t | 2 t |
| AI: dager den holder fast i en plan som feiler | 10 | 5 | 2 | 0 |
| AI: fronter den koordinerer | 1 | 2 | 3 | Alle |
| AI: døgn prognosen ser fram | 1 | 2 | 4 | 7 |
| AI: villedning | Aldri | Sjelden | Av og til | Ofte |
| AI: samtidige operasjoner (kapittel 48) | 1 | 2 | 3 | Etter ressursene |
| Spillerbonus til produksjon og organisasjon | +20 % | 0 | 0 | −10 % |
| Etterretning for spilleren | +1 nivå i provinser ved fronten | Normal | Normal | −1 nivå bak fronten |
| Sikkerhetsnett i opplæringen (51.8) | Ja | Nei | Nei | Nei |
| Hint | Alle | Bare nye ting | Bare nye ting | Av |
| Prognose i kamppanelet (58.3) | Med tall | Med tall | Bare pil | Av |

AI-tallene er de samme som i kapittel 46 og balance.json. Spillerbonusen er den samme som i kapittel 0.

### 58.2 Egne innstillinger

Under Egendefinert kan spilleren sette hver del for seg. Kampanjen viser da «Egendefinert» i stedet for en grad.

| Innstilling | Valg | Hva den endrer |
| --- | --- | --- |
| AI-kvalitet | Rekrutt til Feltmarskalk | Alle AI-radene i 58.1 |
| Spillerbonus | −20 % til +30 % | Produksjon og organisasjon for spilleren |
| Etterretning | Mer, normal, mindre | Etterretningsnivå for spilleren |
| Realisme | Historisk, Balansert (kapittel 0) | Startlagre, leveransetider og begrensninger |
| Logistikk | Tilgivende, normal, streng | Forsyningsstraffen ved lav forsyning: × 0,5, × 1, × 1,5 |
| Krigstretthet | Langsom, normal, rask | Formelen i kapittel 38 ganges med 0,7, 1 eller 1,3 |
| Støtte fra allierte | Stabil, normal, uforutsigbar | Hvor mye aktørenes holdning svinger (kapittel 35 og 57) |
| Hendelser | Færre, normal, flere | Sjansen for tilfeldige hendelser |
| Sluttår | 2027 til 2035 | Tidsgrensen i kapittel 47 |
| Ironman | Av, på | Én lagring som overskrives automatisk, ingen utviklermodus |

### 58.3 Hjelpemidler

Hjelpemidlene kan slås av og på hver for seg. De gir aldri informasjon spilleren ikke allerede har tilgang til. De bare viser den tydeligere.

| Hjelpemiddel | Hva det gjør |
| --- | --- |
| Prognose i kamppanelet | Viser hvordan slaget sannsynligvis går de neste 24 timene, regnet fra det spilleren vet |
| Advarsler | Varsler om lav forsyning, fare for omringning, tomt for ammunisjon og hull i fronten |
| Staben foreslår | Tre forslag hver uke fra staben, med begrunnelse (kapittel 51) |
| Staben styrer | Systemer styres av staben etter spillerens prioriteringer (51.4) |
| Automatisk pause | Etter valgene i 51.9 |
| Fargekoder for styrke | Grønne og røde piler ved styrkeforholdet i hvert frontavsnitt |
| Angre siste ordre | Angre den siste ordren innen én spilltime, så lenge ingen kamp har startet |

### 58.4 Prestasjoner og karakter

- Prestasjoner kan låses opp på alle grader, unntatt de som krever en bestemt grad (for eksempel Feltmarskalk i kapittel 25).
- Karakteren i kapittel 47 regnes likt på alle grader, men gradene vises ved siden av, så en B på Feltmarskalk er tydelig.
- Senker spilleren graden midt i en kampanje, vises den laveste graden kampanjen har hatt.
- Utviklermodus låser prestasjonene (kapittel 50).

### 58.5 Sidene er ulike

Ukraina og Russland er ikke like vanskelige å spille. Ukraina har færre folk og mer avhengighet av allierte, Russland har større lagre, men dårligere informasjon om egne problemer (kapittel 15). Spillet jevner ikke ut dette på Historisk. På Balansert jevnes startforskjellene noe ut (kapittel 0). Begge sider skal kunne vinne på alle grader.

| Anbefalt for en ny spiller | Ukraina | Russland |
| --- | --- | --- |
| Første kampanje | Rekrutt, Balansert | Rekrutt, Balansert |
| Etter opplæringen | Offiser, Historisk | Offiser, Historisk |

### 58.6 Mål for vanskeligheten

Måles med testspillere og med en enkel spiller-bot som spiller etter faste regler mot AI-en.

| Grad | En vanlig spiller bør vinne eller få C eller bedre |
| --- | --- |
| Rekrutt | 70–80 % |
| Offiser | 45–55 % |
| General | 25–35 % |
| Feltmarskalk | 10–20 % |

AI mot AI på samme grad skal fortsatt gi 45–55 % seier for hver side (kapittel 46).

### 58.7 Data

```json
{
  "difficulty": {
    "preset": "custom",
    "aiQuality": "general",
    "playerBonus": 0.1,
    "intel": "normal",
    "realism": "historical",
    "logistics": "strict",
    "warWearinessScale": 1.0,
    "allyVolatility": "normal",
    "eventRate": "normal",
    "endYear": 2030,
    "ironman": false,
    "aids": { "forecast": "arrow", "warnings": true, "staffSuggests": true, "undo": true }
  }
}
```

Innstillingene lagres i kampanjen og sendes med i hver lagring.

### 58.8 Tester

- AI-en får samme informasjon på alle grader: trosbildet er likt med og uten høyere grad, bare beslutningene endres.
- Hver innstilling i 58.2 endrer det den skal og ingenting annet.
- Spiller-boten gir vinnerandelene i 58.6 innenfor ±10 prosentpoeng.
- Ironman lager én lagring og tillater ikke utviklermodus.

### 58.9 Prompt til Claude Code: vanskelighet

```text
Les CLAUDE.md, kapittel 0, 46 og 51 i docs/spilldesign.md og docs/spilldesign2.md,
og kapittel 58 i docs/spilldesign2.md. Lag vanskelighetsgradene og hjelpemidlene.

1. Gradene i 58.1 som forhåndsvalg som setter alle verdier.
2. Egendefinert med innstillingene i 58.2.
3. Hjelpemidlene i 58.3, hver med egen bryter.
4. Reglene for prestasjoner og karakter i 58.4.
5. En enkel spiller-bot for testing og testene i 58.8.

AI-en skal aldri få mer informasjon eller ressurser på noen grad.

Ferdig når: alle grader og innstillinger virker, og testene passerer.
```

## 59. Historisk og fri modus

Historisk og fri modus er nevnt i mange kapitler: forsterkninger (kapittel 6), utskiftninger (kapittel 16 og 34), teknologi (kapittel 19 og 41), AI-vekter (kapittel 46), hendelser (kapittel 23 og 52 til 56) og kalibrering (kapittel 29). Dette kapitlet samler reglene og legger til målingen av hvor langt kampanjen har gått fra historien.

### 59.1 To innstillinger som ikke må blandes

| Innstilling | Valg | Hva den styrer |
| --- | --- | --- |
| **Modus** | Historisk, Fri | Hvor sterkt verden og AI-en dras mot det som faktisk skjedde |
| **Realisme** (kapittel 0 og 58) | Historisk, Balansert | Hvor like startbetingelsene er: lagre, leveransetider, begrensninger |

De kan kombineres fritt. Historisk modus med Balansert realisme gir en kampanje som følger historien, men med jevnere startpunkt.

### 59.2 Spilleren styres aldri

Modusen endrer bare AI-en, aktørene og verden. Spilleren kan alltid gjøre hva hen vil, også i historisk modus. Ingen valg låses fordi de ikke skjedde i virkeligheten.

### 59.3 Hva som endres i hvert system

| System | Historisk modus | Fri modus |
| --- | --- | --- |
| AI-ens valg | Historisk vekt = 0,5 × likhet (kapittel 46) | Bare nytte |
| Historiske hendelser | Datovindu og betingelse. Kommer nær datoen hvis situasjonen ligner | Bare betingelse |
| Forsterkninger | Nær det historiske tidspunktet hvis ressursene finnes (kapittel 6) | Når kravene er oppfylt |
| Personer | Historiske utnevnelser og utskiftninger dras mot datoene (kapittel 34) | Utløst av resultater, spenning og lojalitet |
| Ledere i andre land | Byttes på datoene i 57.2 | Valg avgjøres av hendelser og valgsyklus |
| Teknologi | Tilgjengelig rundt samme tid som i virkeligheten (kapittel 19) | Alt kan forskes tidlig, men koster tid (kapittel 41) |
| Våpenpakker | Følger de historiske pakkene når Vestlig vilje er i nærheten av den historiske | Følger bare diplomatiet (kapittel 45) |
| Faste datoer | Valg i USA, NATO-toppmøter, årstider | Samme. Disse skjer i begge moduser |

### 59.4 Avvik fra historien

Spillet måler hele tiden hvor langt kampanjen har gått fra det som faktisk skjedde. Verdien brukes i likhetsformelen i kapittel 46 og vises for spilleren.

```text
avvik (0–100) =
    40 × forskjell i kontrollert territorium mot historien (andel av Ukrainas areal, maks 1)
  + 20 × forskjell i styrker mot historien (maks 1)
  + 20 × andel av de viktigste historiske hendelsene som ikke har skjedd innen vinduet
  + 20 × forskjell i politiske verdier (krigsstøtte, Vestlig vilje, stabilitet, maks 1)
likhet = 1 − avvik / 100
```

| Avvik | Hva det betyr | Virkning i historisk modus |
| --- | --- | --- |
| 0–20 | Nær historien | Full historisk vekt |
| 20–50 | En annen vei, men gjenkjennelig | Vekten faller jevnt |
| 50–80 | En helt annen krig | Lite historisk vekt |
| Over 80 | Alternativ historie | Ingen historisk vekt. Kampanjen spilles som i fri modus |

Historien den sammenlignes med, er tilstanden i scenariofilene (februar 2022, september 2022, juni 2023, januar 2024 og november 2026) med lineær overgang mellom dem. Etter november 2026 finnes ingen historie, og avviket regnes ikke lenger.

### 59.5 Det spilleren ser

- **Historiens linje:** en liten måler i statistikkskjermen med avviket og en kort tekst, for eksempel «En annen vei, men gjenkjennelig».
- **Sammenligning:** grafene i statistikkskjermen kan vise den historiske kurven ved siden av kampanjens kurve for territorium, tap og krigsstøtte.
- **Tidslapsen ved slutt** (kapittel 25) kan vise den historiske frontlinjen som en tynn strek over kampanjens.
- **Hendelser** som kommer i historisk modus, har et lite merke for «historisk» i telegrammet, så spilleren vet at det skjedde i virkeligheten.

### 59.6 Historisk tyngde

Under Egendefinert (58.2) kan grunnvekten settes fra 0 til 1 i stedet for 0,5. Historisk modus er 0,5, fri modus er 0. Ved 1 følger AI-en historien så tett det går uten å gjøre valg som er klart dårlige (reglene mot dumme feil i kapittel 24 gjelder fortsatt).

### 59.7 Kalibrering

- Kalibreringsmålene i kapittel 29 kjøres i historisk modus med Historisk realisme.
- I fri modus måles variasjonen i stedet (48.12): ulike hovedakser og ulike sluttilstander over mange frø.

### 59.8 Data

```json
{
  "mode": "historical",
  "historicalWeight": 0.5,
  "divergence": {
    "weights": { "territory": 40, "forces": 20, "keyEvents": 20, "politics": 20 },
    "keyEvents": ["h02", "h07", "h11", "h12", "h16", "h19", "h21", "h24", "h27"],
    "bands": [20, 50, 80]
  }
}
```

### 59.9 Tester

- Med samme frø gir historisk modus høyere likhet med historien enn fri modus over 50 kjøringer.
- Avviket er 0 ved start av hvert scenario.
- Over 80 i avvik gir samme AI-valg som fri modus.
- Spilleren får aldri låst et valg på grunn av modusen.

### 59.10 Prompt til Claude Code: historisk og fri modus

```text
Les CLAUDE.md, kapittel 6, 29, 34 og 46 i docs/spilldesign.md og kapittel 57, 58
og 59 i docs/spilldesign2.md. Samle historisk og fri modus.

1. Innstillingene Modus og Realisme som to separate valg (59.1).
2. Reglene i 59.3 for hvert system, styrt fra én modul.
3. Avviket i 59.4, regnet hvert døgn, og likheten som brukes i kapittel 46.
4. Visningen i 59.5 i statistikkskjermen og tidslapsen.
5. Historisk tyngde under Egendefinert (59.6).
6. Testene i 59.9.

Ferdig når: avviket regnes og vises, AI-en følger historien mindre jo større
avviket er, og testene passerer.
```

## 60. Plan for balansering

Kapittel 29 har kalibreringsmålene, balansemålene, spakene, strategiene vi passer på og en prosess i fire trinn. Seksjon 12 i docs/kamp.md har kalibreringen av kamp. Dette kapitlet gjør det om til en plan Claude Code kan følge: hva som måles, når noe er for sterkt, hvilke verktøy som brukes, og hvordan en endring gjøres trygt.

### 60.1 Tre mål som må holdes samtidig

| Mål | Måles med | Godkjent |
| --- | --- | --- |
| Historisk troverdighet | Kalibreringsmålene i kapittel 29 og seksjon 12, historisk modus, Historisk realisme | Alle innenfor toleransen |
| Rettferdighet | AI mot AI, Balansert realisme, samme grad | Hver side vinner 45–55 % over 200 frø (kapittel 46) |
| Variasjon | AI mot AI i fri modus | Kravene i 48.12 og fordelingen av sluttilstander i kapittel 31 og 47 |

En endring som bedrer ett mål, men bryter et annet, godtas ikke.

### 60.2 Hva som måles

Hver AI mot AI-kjøring (`npm run sim -- --ai-vs-ai`, kapittel 50) lagrer disse tallene:

| Område | Tall |
| --- | --- |
| Utfall | Sluttilstand, dato, seierspoeng og karakter for hver side |
| Front | Kontrollert territorium per måned, antall gjennombrudd og omringninger |
| Tap | Menn og utstyr per type og måned, tapsforhold |
| Utstyr | Hvor mye hvert system ble brukt, hvor mye skade det gjorde per kostnad |
| Maler | Andel av hæren per enhetsmal |
| Økonomi | BNP, inflasjon, budsjett, lagre |
| Politikk | Krigsstøtte, krigstretthet, stabilitet, Vestlig vilje, eskalering per måned |
| Hendelser | Hvor ofte hver hendelse kom, og hvilke valg som ble tatt |
| Fokus | Hvilke fokus som ble valgt, og i hvilken rekkefølge |
| AI | Operasjoner per type, andel avbrutt, profilskifter |

### 60.3 Varsellamper: når noe er for sterkt

Rapporten markerer automatisk det som går over disse grensene:

| Varsel | Grense | Hva det tyder på |
| --- | --- | --- |
| Dominerende system | Skade per kostnad over 2 ganger snittet i sin klasse | For billig eller for sterkt |
| Ubrukt system | Under 2 % bruk når det er tilgjengelig og har råd | For dyrt, for svakt eller skjult |
| Dominerende mal | Én enhetsmal over 50 % av hæren | De andre malene er ikke verdt det |
| Samme valg | Ett valg tatt i over 85 % av tilfellene i en hendelse | Valget har ingen reell pris |
| Samme fokusvei | Samme rekkefølge på de ti første fokusene i over 60 % av kampanjene | Fokustreet har én riktig vei |
| Ensidig sluttilstand | Én sluttilstand i over 40 % av kampanjene i fri modus | For lite variasjon |
| Eskalering uten pris | Eskalering over 5 i over 20 % av kampanjene uten at noen taper på det | Prisen for eskalering er for lav |
| Løpskt tall | En verdi sitter fast på 0 eller 100 i over 180 dager i over 30 % av kampanjene | Formelen er feil skalert |
| Stillstand | Fronten flytter seg under 0,5 % på ett år i over 50 % av kampanjene før 2026 | Forsvaret er for sterkt |
| Kollaps | En side taper over 30 % av territoriet på 90 dager i over 20 % av kampanjene | Angrepet eller forsyningen er for sterk |

Strategiene i kapittel 29 (gigantiske stabler, bare artilleri, bare droner og så videre) har egne testscenarier der en skript-spiller bruker strategien. Ingen av dem skal gi over 70 % seier mot AI-en på Offiser.

### 60.4 Verktøy

| Verktøy | Hva det gjør |
| --- | --- |
| `npm run sim -- --ai-vs-ai --runs 200` | Hovedkjøringen, med rapport og varsellamper |
| `npm run sweep -- --param <sti> --from <a> --to <b> --steps 5` | Kjører AI mot AI for flere verdier av én parameter og viser hvordan målene endrer seg |
| `npm run sensitivity` | Endrer hver parameter i balance.json med ±10 % én om gangen og lister de 20 som påvirker utfallet mest |
| `npm run calibrate` | Kalibreringsmålene i kapittel 29 og seksjon 12 |
| `npm run strategy -- --name <strategi>` | Testscenariene for strategiene i kapittel 29 |

Rapportene følger 50.9: en kort oppsummering øverst, så detaljene.

### 60.5 Slik gjøres en endring

1. Kjør hovedkjøringen og les varsellampene.
2. Velg én ting å rette. Bruk sensitivitetslisten til å finne parameteren som virker mest.
3. Kjør en sweep over parameteren og velg verdien som holder alle tre målene i 60.1.
4. Endre balance.json, øk balanceVersion og skriv en linje i CHANGELOG-balance.md med hva, hvorfor og tallene før og etter.
5. Kjør hovedkjøringen og kalibreringen på nytt. Ble noe dårligere, rull tilbake.
6. Aldri mer enn tre parametere endres i samme runde, så det er mulig å se hva som virket.

### 60.6 Det som ikke skal balanseres bort

- **Forskjellen mellom sidene** på Historisk realisme (58.5). Ukraina skal være avhengig av allierte, Russland skal ha store lagre.
- **Historiske tall** som er dokumentert: lagre, styrker og tap i kalibreringen. De kan bare endres hvis kildene endres.
- **Tone og regler**: seksjon 28 i docs/kamp.md og skriveguiden i 52.2.

### 60.7 Når balanseringen skjer

| Fase | Hva |
| --- | --- |
| 3 og 3b | Kalibrering av kamp (seksjon 12 i docs/kamp.md) |
| 5 | Logistikk: forsyningstap, depoter, gjørme |
| 6 | Hovedkjøringen første gang, med AI mot AI |
| 7 og 8 | Økonomi, politikk og diplomati: krigstretthet (kapittel 38), krigsstøtte, sanksjoner |
| 9 | Hendelser og fokus: valg og fokusveier |
| 10 | Alt samlet, testspillere og målene for vanskelighet i 58.6 |
| Etter lansering | Valgfri anonym statistikk fra spillere (kapittel 29), og nye runder med endringslogg |

### 60.8 Testspillere

- Hver runde: fem testspillere, to på Ukraina, to på Russland og én som bytter.
- Skjema etter hver økt: moro, vanskelighet og realisme fra 1 til 5, og én setning om det som irriterte mest.
- Det som nevnes av minst to spillere, blir en sak i neste runde.

### 60.9 Data

```json
{
  "balanceVersion": 12,
  "guards": {
    "dominantSystemCostRatio": 2.0,
    "unusedSystemShare": 0.02,
    "dominantTemplateShare": 0.5,
    "sameChoiceShare": 0.85,
    "sameFocusPathShare": 0.6,
    "singleEndingShare": 0.4,
    "stuckValueDays": 180,
    "stalemateFrontPct": 0.5,
    "collapseTerritoryPct": 30,
    "strategyWinMax": 0.7
  }
}
```

### 60.10 Prompt til Claude Code: balansering

```text
Les CLAUDE.md, kapittel 29 og 46 i docs/spilldesign.md, seksjon 12 i
docs/kamp.md og kapittel 50, 58 og 60 i docs/spilldesign2.md. Lag verktøyene for
balansering.

1. Tallene i 60.2 i rapporten fra AI mot AI.
2. Varsellampene i 60.3 med grensene fra balance.json.
3. Kommandoene sweep, sensitivity og strategy i 60.4.
4. Skript-spillere for strategiene i kapittel 29.
5. balanceVersion og CHANGELOG-balance.md etter 60.5.

Endre ingen verdier i balance.json selv uten at jeg har sett rapporten. Foreslå
endringer med tallene før og etter.

Ferdig når: hovedkjøringen gir en rapport med varsellamper, og sweep og
sensitivity virker.
```

## 61. Byer og landemerker

Kapittel 5 har byene som provinser, broene og demningene. Seksjon 20 i docs/kamp.md bygger husene fra OpenStreetMap i elleve byggestiler. Dette kapitlet sier hva som gjør stedene gjenkjennelige: hvilke landemerker som lages som egne modeller, hvordan byene ser ut på hvert zoomnivå, og hvor ødelagt de er ved start i hvert scenario.

### 61.1 Prinsipper

- **Ekte geografi.** Gater, elver, jernbane, industriområder og høyder kommer fra OpenStreetMap og høydedata. Ingen byer er oppdiktet.
- **Landemerker gjør stedet.** De fleste bygninger lages av generatoren i seksjon 20. Noen få bygg, broer og anlegg i hver by lages som egne modeller, slik at en som kjenner byen, ser hvor det er.
- **Nøkternt.** Landemerkene vises slik de ser ut, med skade som følger slagmarksslitasjen. Spillet lager ikke egne scener av kjente tragédier (seksjon 28 i docs/kamp.md).
- **Riktig for datoen.** En by ser ut som den gjorde på scenariodatoen (61.5), og endrer seg etter det som skjer i kampanjen.

### 61.2 Byene på hvert zoomnivå

| Nivå | Slik vises en by |
| --- | --- |
| 1 | Prikk med navn etter kapittel 49 |
| 2 | Ikon med en enkel silhuett av det viktigste landemerket, for eksempel Moderlandet-monumentet for Kyiv |
| 3 | Bebyggelse i 3D fra OpenStreetMap, med landemerkene litt fremhevet i lyset |
| 4 og 5 | Full detalj fra seksjon 20, med landemerkene som egne modeller |

### 61.3 Landemerker

Pri A trengs i utsnittet ved Robotyne. Type sier om landemerket har betydning i spillet eller bare er utseende.

**Hovedstaden og de store byene**

| By | Landemerke | Type | Pri |
| --- | --- | --- | --- |
| Kyiv | Moderlandet-monumentet | Utseende, ikon på nivå 2 | B |
| Kyiv | Petsjersk-klosteret med gullkupler | Utseende | C |
| Kyiv | Broene over Dnipro | Kryssingspunkt (kapittel 5) | B |
| Kyiv oblast | Antonov-flyplassen ved Hostomel med den store hangaren | Flybase, slaget i opplæringen (kapittel 51) | B |
| Kharkiv | Derzhprom og Frihetsplassen | Utseende, ikon | B |
| Kharkiv | Traktorfabrikken | Industri | C |
| Odesa | Operaen og Potemkin-trappen | Utseende, ikon | B |
| Odesa | Havnen og kornterminalene | Havn | B |
| Dnipro | Broene og elvebredden | Kryssingspunkt | B |
| Zaporizjzja | Dniprohes-demningen | Demning og kraftverk (kapittel 5 og 44) | B |
| Zaporizjzja | Khortytsia-øya | Utseende | C |
| Enerhodar | Atomkraftverket ved Zaporizjzja med seks reaktorer | Kraftverk, hendelse H48 og A11 | B |
| Lviv | Gamlebyen | Utseende | C |
| Mykolajiv | Verftene | Industri | C |
| Kherson | Antonivskyj-broen | Bro (kapittel 5) | B |
| Nova Kakhovka | Kakhovka-demningen og magasinet | Demning (kapittel 5), magasinet tømmes etter H20 | B |

**Donbas og frontbyene**

| By | Landemerke | Type | Pri |
| --- | --- | --- | --- |
| Mariupol | Stålverket Azovstal | Festningsprovins (kapittel 5) | B |
| Mariupol | Illitsj-stålverket og havnen | Industri, havn | C |
| Bakhmut | Bymidten og de høye boligblokkene i vest | Festningsby | B |
| Soledar | Saltgruvene | Underjordisk dekning | B |
| Avdiivka | Koksverket | Festning i byen | B |
| Sjeverodonetsk | Kjemifabrikken Azot | Festning i byen | B |
| Lysytsjansk | Raffineriet | Industri, festning | C |
| Vuhledar | Boligblokkene på høyden | Utsiktspunkt, høydefordel | B |
| Pokrovsk | Jernbaneknuten og gruvene | Forsyningsknute | B |
| Kramatorsk og Sloviansk | Industriområdene og høydene | Festningsbyer | B |
| Tsjasiv Jar | Kanalen og ildfastfabrikken | Forsvarslinje | B |
| Kupiansk | Jernbanebroen over Oskil | Bro | B |
| Izium | Kremenets-høyden | Høydefordel | C |
| Lyman | Jernbaneknuten og skogene rundt | Forsyningsknute | C |

**Sør og utsnittet**

| Sted | Landemerke | Type | Pri |
| --- | --- | --- | --- |
| Robotyne og Verbove | Landsbyene, skogbeltene og høydedraget mot Tokmak | Utsnittet i seksjon 24 i docs/kamp.md | A |
| Sør for Orikhiv | Forsvarslinjene med panserhindre av betong, panserværngrav og minefelt | Forsvarsbelte (kapittel 4) | A |
| Tokmak | Byen og jernbanen | Mål for sommeroffensiven | B |
| Melitopol | Flybasen og jernbaneknuten | Flybase, forsyning | C |
| Krynky | Landsbyen på østyre bredd av Dnipro | Brohode (H79) | C |
| Slangeøya | Øya med fyret | Hendelse H04 og H44 | C |

**Krim og Russland**

| Sted | Landemerke | Type | Pri |
| --- | --- | --- | --- |
| Kertsjstredet | Kertsj-broen med vei og jernbane | Bro (kapittel 5), hendelse H14 og A30 | B |
| Sevastopol | Bukta og marinebasen | Havn for flåten | B |
| Krim | Flybasene ved Saky og Belbek | Flybase, hendelse H47 | C |
| Tsjonhar | Broene over Sivasj | Bro | C |
| Kursk oblast | Målestasjonen for gass ved Sudzja | Mål i Kursk-operasjonen (H27) | C |
| Kursk oblast | Atomkraftverket ved Kursk | Kraftverk, hendelse A21 | C |
| Belgorod | Byen ved grensen | Forsyningsknute | C |

**Tsjornobyl**

| Sted | Landemerke | Type | Pri |
| --- | --- | --- | --- |
| Eksklusjonssonen | Atomkraftverket med den nye sarkofagen | Hendelse H36 | C |

### 61.4 Hvordan et landemerke lages

1. Fotavtrykk, høyde og plassering hentes fra OpenStreetMap (bygninger, broer og anlegg med egne merker).
2. Claude Code bygger modellen med skript i Blender, som bygningene i seksjon 20, med de detaljene som gjør bygget gjenkjennelig sett ovenfra og fra 45 grader.
3. Til sammenligning under utviklingen kan Claude Code bruke bilder med åpen lisens (for eksempel fra Wikimedia Commons). Bildene brukes bare som referanse og legges aldri inn i spillet. Kilden føres i assets/reference/LICENSES.md.
4. Hvert landemerke får de fem skadetrinnene fra seksjon 20.
5. Landemerker som har betydning i spillet (broer, demninger, kraftverk, festninger), får ID-en sin fra dataene, så skade i simuleringen vises på modellen.

### 61.5 Ødeleggelse ved start

Byene starter med skaden de hadde på scenariodatoen. Skaden settes per provins som slagmarksslitasje og skadetrinn for bygningene.

| By | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Mariupol | Hel | Svært ødelagt | Svært ødelagt, noe gjenoppbygd | Som 2023 | Som 2023 |
| Bakhmut | Hel | Skadet i øst | Ruiner | Ruiner | Ruiner |
| Avdiivka | Skadet siden 2014 | Skadet | Svært skadet | Svært skadet | Ruiner |
| Sjeverodonetsk og Lysytsjansk | Hel | Svært skadet | Svært skadet | Som 2023 | Som 2023 |
| Kharkiv | Hel | Skadet i nord og øst | Skadet | Skadet | Skadet, nye skader i nord |
| Vuhledar | Hel | Skadet | Svært skadet | Svært skadet | Ruiner |
| Pokrovsk | Hel | Hel | Lite skadet | Lite skadet | Ruiner |
| Kyiv | Hel | Spredte skader | Spredte skader | Spredte skader | Spredte skader |

Tallene for skade per provins settes i scenariofilene og er anslag. De sjekkes mot satellittbilder og kart i fase 9.

### 61.6 Data

```json
{
  "id": "lm_azovstal",
  "name": { "no": "Stålverket Azovstal", "en": "Azovstal steel works" },
  "province": "mariupol_azovstal",
  "osm": "way/123456",
  "type": "fortress_industry",
  "gameplay": { "fortressLevel": 5, "undergroundCover": true },
  "model": "tools/models/landmarks/azovstal.json",
  "icon": null,
  "priority": "B"
}
```

### 61.7 Tester

- Hvert landemerke med betydning i spillet har en ID som finnes i dataene.
- Skaden på modellen følger tilstanden i simuleringen (bro under 50 % vises som skadet, 0 % som brutt).
- Ingen referansebilder ligger i utgivelsesbygget.
- Byene i 61.5 har riktig skade ved start av hvert scenario.

### 61.8 Prompt til Claude Code: byer og landemerker

```text
Les CLAUDE.md, kapittel 5 i docs/spilldesign.md, kapittel 49 og 61 i
docs/spilldesign2.md og seksjon 20 i docs/kamp.md. Lag landemerkene.

1. src/data/landmarks.json med landemerkene i 61.3, først pri A.
2. Modellene med Blender-skript etter 61.4, med de fem skadetrinnene.
3. Ikoner for nivå 2 etter 61.2.
4. Skade ved start per provins etter 61.5 i scenariofilene.
5. Testene i 61.7.

Referansebilder brukes bare under utviklingen og legges aldri inn i spillet.

Ferdig når: landemerkene med pri A er på plass i utsnittet ved Robotyne, og
testene passerer.
```

## 62. Infrastruktur som mål og som bilde

Kapittel 44 har tallene for strømnettet (skade per treff, reparasjon, vern), og kapittel 42 har jernbane, veier og depoter. Dette kapitlet sier hvordan infrastrukturen ser ut, hvordan et angrep på den vises på hvert zoomnivå, og hvordan spilleren ser at reparasjonen går fremover. Målet er at energikrigen og den dype krigen føles like ekte som kampene ved fronten.

### 62.1 Prinsipper

- **Ett anlegg, én tilstand.** Hvert anlegg har en tilstand i simuleringen (0–100 %). Kartet, 3D-modellen, lyset om natten og telegrammene leser alle den samme verdien.
- **Skaden synes lenge.** Et truffet anlegg ser skadet ut til det er reparert. Spilleren skal kunne se over kartet og forstå hvor nettet er svakt.
- **Ekte plassering.** Kraftverk, transformatorstasjoner, raffinerier, broer og jernbaneknuter plasseres etter OpenStreetMap. Detaljene inne i anleggene er forenklet, og spillet viser ikke hvor sårbare deler sitter i virkeligheten.
- **Folk i nærheten.** Treff i byer kan gi sårede sivile etter seksjon 28 i docs/kamp.md. Barn vises aldri.

### 62.2 Typer anlegg

| Gruppe | Anlegg | Betydning i spillet | Kapittel |
| --- | --- | --- | --- |
| Strøm | Varmekraftverk, kraftvarme i byene, vannkraft, atomkraft, store transformatorstasjoner, kraftlinjer | Strømnettet og varmen om vinteren | 44 |
| Gass | Gassproduksjon, kompressorstasjoner, lagre, målestasjoner | Gass til varme og eksport | 44 |
| Drivstoff | Raffinerier, oljelagre, pumpestasjoner, eksporthavner | Drivstoff til hæren og inntekter | 40, 42, 44 |
| Transport | Jernbaneknuter, jernbanebroer, veibroer, tunneler, ferger | Forsyning og bevegelse | 5, 42 |
| Havner | Kornhavner, marinebaser, verft | Eksport og sjøkrig | 32, 40 |
| Flybaser | Rullebaner, hangarer, ammunisjonslagre | Luftkrig | 33 |
| Industri | Våpenfabrikker, verksteder, droneproduksjon | Produksjon av utstyr | 40, 41 |
| Samband | Mobilmaster, sentraler, TV-tårn | Cyberkrig og informasjon | 11, 12 |
| Vann | Pumpestasjoner, kanaler, demninger | Vann til byer, demninger som hindre | 5, 21 |

Hvert anlegg har en av tre størrelser: **stor** (egen 3D-modell, egen ID og navn), **middels** (modell fra en mal, egen ID) og **liten** (bare en del av statistikken for provinsen, for eksempel lokalt nett og små master).

### 62.3 Slik ser infrastrukturen ut på hvert nivå

| Nivå | Hva spilleren ser |
| --- | --- |
| 1 Oversikt | Ingen anlegg. Kartmodusen Energi (kapittel 49) farger kraftregionene etter balansen. Lysene om natten viser hvor det er strøm |
| 2 Operativ | Store anlegg som ikoner i kartstilen fra kapittel 49, med en liten stolpe for tilstanden. Jernbanen som linjer, tykkere for hovedlinjer. Truffet anlegg får et rødt merke i 24 timer |
| 3 Taktisk | Store og middels anlegg som 3D-modeller. Røyk over anlegg som brenner. Tog på jernbanen og trafikk på hovedveiene som enkle modeller |
| 4 Nært | Full modell med skadetrinn. Reparasjonsmannskaper, kraner og lastebiler synes |
| 5 Slagmark | Bare der et anlegg ligger i utsnittet, for eksempel en bro eller en jernbanestasjon ved fronten |

**Lys om natten.** Hver by og landsby har lys som følger strømmen i regionen (kapittel 27). Ved utkobling slukker lysene i blokker etter en fast timeplan, som i ekte utkoblingsplaner. Sykehus og vannverk med reservegenerator har fortsatt lys. Når strømmen er borte i en hel by, er det mørkt med unntak av spredte lys fra generatorer.

### 62.4 Skadetrinn

| Trinn | Tilstand | Slik ser det ut |
| --- | --- | --- |
| 0 | 90–100 % | Helt, i drift, damp fra kjøletårn og lys |
| 1 | 60–89 % | Svarte merker, noen ødelagte deler, mindre damp |
| 2 | 30–59 % | Brann eller tydelig røyk de første dagene, sammenrast tak eller hall, ødelagte transformatorer |
| 3 | 1–29 % | Store hull, sammenraste bygninger, kraftlinjer nede, ingen damp |
| 4 | 0 % | Ruiner. For broer: brutt spenn i elva |

Vern fra kapittel 44 synes på modellen: sandsekker og gabioner rundt transformatorer på nivå 1, betongkasser på nivå 2 og nett over sårbare deler.

### 62.5 Et angrep fra start til slutt

**Russisk angrepsbølge mot strømnettet**

1. Kveld: etterretningen ser at bølgen kommer, og Ukraina får et HASTER-telegram (kapittel 44).
2. Natt: på nivå 1 og 2 kommer sporene av missiler og Shahed-droner inn fra øst, nord og Svartehavet som tynne linjer etter kartstilen i kapittel 49. Luftvernet skyter, og avskjæringene vises som små glimt.
3. Treff vises som et blink og en rød ring rundt anlegget. Tilstanden faller med en gang.
4. Lysene i regionen slukker i takt med at nettet mister kapasitet.
5. Morgen: telegram E01 viser hvor mye som er tapt. På nivå 3 og 4 brenner anleggene.
6. Dagene etter: reparasjonsmannskaper kommer til anleggene, og stolpen for tilstanden stiger.

**Ukrainsk droneangrep på et raffineri**

1. Spilleren velger raffinerier i dype angrep (kapittel 33) eller i raffinerikampanjen.
2. Dronene flyr i lange buer rundt luftvernet. På nivå 2 vises sporet etter hvert som etterretningen får bekreftelse.
3. Treff gir en stor brann med svart røyk som står i kartet i 1 til 3 dager, avhengig av skaden.
4. Telegram E06 og senere E07 ved drivstoffmangel.

**Bro truffet**

1. Broen får skadetrinn etter tilstanden. Under 50 % kan den bare brukes av lette kjøretøyer. Ved 0 % er den brutt.
2. Kartet viser en rød strek over broen på nivå 2, og forsyningslinjene som gikk over den, blir stiplede.
3. Ingeniører kan legge en pongtongbro eller ferge i nærheten (kapittel 42). Den vises som egen modell og er et nytt mål.

### 62.6 Reparasjon

- Reparasjon vises med mannskaper i refleksvester, lastebiler, kraner og nye transformatorer på blokkvogner.
- Reservetransformatorer fra Vesten kommer som en egen leveranse på kartet, med tog fra vest.
- Et anlegg som er reparert, får nye, lysere deler som skiller seg fra de gamle. Etter mange reparasjoner ser det lappet ut.
- Et anlegg som er tapt for godt (kapittel 44), blir stående som ruin.

### 62.7 Transport og trafikk

- Jernbanen er den viktigste forsyningslinjen (kapittel 42). Tog vises på nivå 3 og 4 med et antall som følger forsyningen på linjen, slik at spilleren ser hvor mye som går.
- Russiske jernbaneknuter nær fronten, broer over Dnipro og Kertsj-broen er de viktigste målene. Når en knute er truffet, stopper togene, og det synes.
- Veiene viser trafikk på hovedveiene: lastebiler, tankbiler og sivile biler. Trafikken blir tynnere nær fronten og når veiene er under ild fra droner.
- Nett mot droner over veier nær fronten vises som egne modeller fra 2024 (kapittel 19).

### 62.8 Grenser

- Spillet viser energikrigen som et angrep på et system og hverdagen til folk, ikke som et skue. Treff vises nøkternt med brann, røyk og mørke byer.
- Spillet beskriver ikke virkelige svakheter i anlegg, og anleggene inne er forenklet.
- Atomkraftverkene kan ikke angripes direkte uten stor eskalering (kapittel 18). Skade på dem kommer bare gjennom hendelser.

### 62.9 Data

```json
{
  "id": "inf_burshtyn_tpp",
  "name": { "no": "Burshtyn varmekraftverk", "en": "Burshtyn thermal power plant" },
  "type": "thermal_power",
  "size": "large",
  "province": "ivano_frankivsk",
  "osm": "way/123456",
  "capacityMw": 2300,
  "model": "tools/models/infrastructure/thermal_large.json",
  "protection": 0,
  "lightsRegion": "west"
}
```

Navn og kapasitet hentes fra åpne kilder i fase 9 og merkes som anslag der tallene er usikre.

### 62.10 Tester

- Hvert anlegg har tilstand i simuleringen, og modellen viser riktig skadetrinn for verdien.
- Lysene i en region følger strømmen i kapittel 44.
- En bro under 50 % stopper tunge kjøretøyer i simuleringen og vises som skadet.
- Røyk fra raffinerier forsvinner etter riktig antall dager.
- Ytelsen holder seg innenfor budsjettet på nivå 3 med alle anlegg synlige.

### 62.11 Prompt til Claude Code: infrastruktur

```text
Les CLAUDE.md, kapittel 42 og 44 i docs/spilldesign.md, kapittel 49 og
62 i docs/spilldesign2.md og seksjon 20 og 25 i
docs/kamp.md. Lag infrastrukturen.

1. src/data/infrastructure.json med typene i 62.2, plassert etter OpenStreetMap.
2. Modeller for store anlegg og maler for middels anlegg med skadetrinnene i 62.4.
3. Ikoner og stolper for nivå 2 og lys om natten etter 62.3.
4. Angrepene i 62.5 med spor, treff, brann og røyk fra animasjonskatalogen.
5. Reparasjonen i 62.6 og trafikken i 62.7.
6. Testene i 62.10.

Ferdig når: en russisk angrepsbølge og et ukrainsk raffineriangrep kan spilles
fra start til reparasjon, og testene passerer.
```

## 63. Fly, helikoptre og skip

Seksjon 27 og 29 i docs/kamp.md beskriver soldatene og kjøretøyene i detalj. Dette kapitlet gjør det samme for fly, helikoptre, større droner og skip: hvilke modeller som lages, hvordan de er malt og merket i hver periode, hvordan de beveger seg på hvert zoomnivå, og hvordan de blir truffet. Tallene for luftkrigen står i kapittel 33, sjøkrigen i kapittel 32 og skipene ved start i fanen Data og lister.

### 63.1 Prinsipper

- **Samme modellbygger.** Modellene lages med Blender-skript etter seksjon 19 i docs/kamp.md, med de samme kravene til antall trekanter, detaljnivåer (LOD) og skadetrinn som kjøretøyene.
- **Familier.** Fly og skip som ligner, deler grunnmodell. For eksempel deler Su-27, Su-30, Su-34 og Su-35 skrog i grove trekk, med egne deler for nese, haleparti og vinger.
- **Sett fra kameraet.** Fly sees mest ovenfra og fra 45 grader. Silhuetten ovenfra og fargene skal være riktige. Cockpit og understell trenger bare nok detalj for nærbildet på nivå 5.
- **Modeller fra andre.** Ferdige modeller med godkjent lisens (CC0, CC-BY eller kjøpt) brukes der de gir bedre resultat, og tilpasses etter kapittel 72. Det som ikke finnes ferdig, lager Claude Code med modellbyggeren.

### 63.2 Fly

| ID | Fly | Side | Familie | Brukes til | Pri |
| --- | --- | --- | --- | --- | --- |
| ac\_mig29 | MiG-29 | UA | mig29 | Luftkamp, HARM og glidebomber | B |
| ac\_su27 | Su-27 | UA | flanker | Luftkamp og avskjæring | B |
| ac\_su24m | Su-24M | UA | su24 | Storm Shadow og SCALP | B |
| ac\_su25 | Su-25 | Begge | su25 | Nærstøtte med raketter (AIR-01) | A |
| ac\_f16 | F-16 | UA | f16 | Avskjæring og presisjonsvåpen, fra 2024 | B |
| ac\_mirage2000 | Mirage 2000 | UA | mirage | Som F-16, fra 2025 | C |
| ac\_su34 | Su-34 | RU | flanker | Glidebomber (AIR-02) | A |
| ac\_su35 | Su-35 | RU | flanker | Luftkamp | B |
| ac\_su30sm | Su-30SM | RU | flanker | Marinefly over Svartehavet | C |
| ac\_mig31k | MiG-31K | RU | mig31 | Bærer Kinzhal | C |
| ac\_tu95 | Tu-95MS | RU | tu95 | Kryssermissiler, bare på nivå 1 til 3 | C |
| ac\_tu22m3 | Tu-22M3 | RU | tu22 | Kryssermissiler og bomber | C |
| ac\_a50 | A-50 | RU | il76 | Luftbåren radar | C |
| ac\_il76 | Il-76 | RU | il76 | Transport, luftlandsetting ved Hostomel | B |
| ac\_an26 | An-26 | UA | an26 | Transport | C |

Fly som ikke er levert på datoen, finnes ikke i scenariet. I fri modus kan fokus og diplomati gi fly som ikke kom i virkeligheten. De bruker en familie som finnes, med egen maling.

### 63.3 Helikoptre

| ID | Helikopter | Side | Brukes til | Pri |
| --- | --- | --- | --- | --- |
| hc\_ka52 | Ka-52 | RU | Panserjakt med Vikhr (AIR-03) | A |
| hc\_mi28 | Mi-28N | RU | Panserjakt og nærstøtte | B |
| hc\_mi24 | Mi-24 og Mi-35 | Begge | Nærstøtte med raketter | B |
| hc\_mi8 | Mi-8 | Begge | Transport, sårede ut, raketter (AIR-04) | A |
| hc\_mi2 | Mi-2 | UA | Lett transport | C |
| hc\_ka27 | Ka-27 og Ka-29 | RU | Marinen, ubåtjakt | C |

### 63.4 Større droner og missiler

Små droner og FPV står i seksjon 25 i docs/kamp.md (DRN-). Her er de store som trenger egne modeller.

| ID | Modell | Side | Brukes til | Pri |
| --- | --- | --- | --- | --- |
| dr\_tb2 | Bayraktar TB2 | UA | Rekognosering og angrep, mest 2022 | B |
| dr\_orlan10 | Orlan-10 | RU | Rekognosering for artilleri | A |
| dr\_zala | Zala og Supercam | RU | Rekognosering | A |
| dr\_lancet | Lancet | RU | Angrep mot artilleri og kjøretøy | A |
| dr\_shahed | Shahed-136 og Geran-2 | RU | Angrep mot energi og byer | B |
| dr\_lr\_ua | Langtrekkende ukrainsk drone | UA | Raffinerier og flybaser | B |
| dr\_orion | Orion og Forpost | RU | Rekognosering og angrep | C |
| ms\_kalibr | Kalibr | RU | Kryssermissil fra skip | C |
| ms\_kh101 | Kh-101 | RU | Kryssermissil fra fly | C |
| ms\_iskander | Iskander | RU | Ballistisk missil | C |
| ms\_storm\_shadow | Storm Shadow og SCALP | UA | Kryssermissil | C |
| ms\_atacms | ATACMS | UA | Ballistisk missil | C |
| ms\_neptune | Neptun | UA | Mot skip og mål på land | C |

### 63.5 Skip og båter

Klassene følger tabellen Sjøstyrker ved start i fanen Data og lister.

| ID | Klasse | Side | Familie | Pri |
| --- | --- | --- | --- | --- |
| sh\_slava | Krysseren Moskva (Slava-klassen) | RU | slava | C |
| sh\_grigorovich | Fregatt (Admiral Grigorovitsj-klassen) | RU | frigate\_ru | C |
| sh\_krivak | Fregatt (Krivak-klassen) | RU | frigate\_ru | C |
| sh\_kilo | Ubåt (Kilo-klassen) | RU | kilo | C |
| sh\_buyan | Missilkorvett (Bujan-M) | RU | corvette\_ru | C |
| sh\_karakurt | Missilkorvett (Karakurt) | RU | corvette\_ru | C |
| sh\_tarantul | Missilbåt (Tarantul) | RU | fast\_attack | C |
| sh\_bora | Missilbåt på luftpute (Bora-klassen) | RU | bora | C |
| sh\_bykov | Patruljeskip (Bykov-klassen) | RU | patrol\_ru | C |
| sh\_ropucha | Landgangsskip (Ropucha-klassen) | RU | landing | C |
| sh\_alligator | Landgangsskip (Alligator-klassen) | RU | landing | C |
| sh\_minesweeper | Minesveiper | RU | minesweeper | C |
| sh\_gyurza | Patruljebåt (Gjurza-M) | UA | patrol\_ua | C |
| sh\_island | Patruljebåt (Island-klassen) | UA | patrol\_ua | C |
| sh\_hetman | Fregatten Hetman Sahajdatsjnyj | UA | frigate\_ua | C |
| sd\_ua | Ukrainsk sjødrone | UA | sea\_drone | C |
| sd\_ru | Russisk sjødrone | RU | sea\_drone | C |
| ud\_ua | Undervannsdrone | UA | underwater\_drone | C |
| cv\_cargo | Lasteskip med korn | Sivil | cargo | C |
| cv\_ferry | Ferge over Kertsjstredet | Sivil | ferry | C |
| cs\_neptune | Kystbatteri med Neptun | UA | Kjøretøy etter seksjon 29 | C |

Skipene vises mest på nivå 2 og 3. På nivå 5 synes de bare der utsnittet ligger ved kysten eller en elv, for eksempel ved Dnipro.

### 63.6 Maling og merker

| Side | Periode | Fly og helikoptre | Skip |
| --- | --- | --- | --- |
| UA | 2022 | Digital grå på MiG-29 og Su-27, grønn og brun på Su-25 og helikoptre. Kokarde med treforken i blått og gult | Grå marinefarge, flagget til den ukrainske marinen |
| UA | 2023–26 | Som 2022, og grå NATO-farge på F-16 og Mirage. Mer overmaling og lappede felt etter reparasjoner | Mørkere grå på patruljebåter, sjødroner i matt mørk grå eller svart |
| RU | 2022 | Grå og blå på Su-34 og Su-35, grønn og brun på Su-25. Rød stjerne. Z eller V på mange helikoptre og noen fly | Grå marinefarge, St. Andreas-flagget |
| RU | 2023–26 | Som 2022, men færre Z og V. Noen fly med mørkere maling | Som 2022. Noen skip med kamuflasjemaling, garn og ekstra våpen mot droner |

Som for kjøretøyene er malingen et anslag som sjekkes mot bilder med åpen lisens i fase 9. Halenummer og skipsnummer lages av generatoren og er ikke de ekte numrene, med unntak av kjente skip med egne navn.

**Tillegg per periode**

- Fly: ekstra fakler, nye våpen under vingene (HARM, JDAM-ER, Storm Shadow) fra datoen de ble tatt i bruk (kapittel 7).
- Helikoptre: varmeskjold over motorene og fakkelkastere.
- Skip: ekstra maskingevær og bevæpnede vakter mot sjødroner fra 2023, nett og hindre i havnene.

### 63.7 Bevegelse på hvert nivå

| Nivå | Fly | Helikoptre | Skip |
| --- | --- | --- | --- |
| 1 | Ikke vist. Luftkontrollen vises i kartmodusen Luft | Ikke vist | Flåter som merker i sjøsonene |
| 2 | Oppdrag som piler etter kapittel 49, bølger av missiler og droner som spor | Ikke vist | Skip og grupper som merker etter APP-6, med kjølvann |
| 3 | Små modeller i riktig høyde med lange spor bak | Små modeller nær bakken | Modeller med kjølvann og bølger |
| 4 | Fullt detaljerte modeller, kondensstriper i stor høyde | Full modell, rotorblad i bevegelse | Full modell, gynger i sjøen |
| 5 | Passerer på sekunder etter AIR-katalogen | Stiger over tretoppene, skyter og dykker | Bare ved kysten eller elver |

Flyene flyr i høydebånd: lavt (under 100 m) for nærstøtte og helikoptre, middels for glidebomber, høyt for jagerfly og bombefly. På nivå 1 til 3 går tiden fort, så fly vises som spor. På nivå 5 går tiden i sanntid, og et fly over slagmarken er bare synlig i noen sekunder.

### 63.8 Treff og tap

- **Fly truffet av luftvern:** blink, røykstripe, brekker opp eller går i spinn. Fallskjerm fra katapultsetet når besetningen kommer seg ut. Vraket brenner på bakken.
- **Helikopter truffet:** røyk fra motoren, autorotasjon eller styrt, brann i vraket.
- **Drone skutt ned:** liten eksplosjon eller deler som faller.
- **Skip truffet:** fem trinn fra 62.4 tilpasset skip: skadet, brann, slagside, synker, vrak. Livbåter og folk i vannet synes på avstand. Seksjon 28 i docs/kamp.md gjelder for besetningen.
- **Angrep fra sjødroner:** dronene kommer lavt over vannet i grupper, skipet skyter, noen droner eksploderer på avstand og en eller flere treffer skroget.
- **Fly på bakken:** treff på flybaser skader fly i oppstillingen etter kapittel 33. Vrakene blir stående til basen er ryddet.

### 63.9 Nye animasjoner

Disse kommer i tillegg til AIR-, AD-, DRN- og MSL- i seksjon 25 i docs/kamp.md.

| ID | Animasjon | Type | Pri |
| --- | --- | --- | --- |
| AIR-07 | Jagerfly i høyde med kondensstripe | Løkke | C |
| AIR-08 | Fly truffet, brekker opp og faller | Én gang | B |
| AIR-09 | Katapultsete og fallskjerm | Én gang | C |
| AIR-10 | Helikopter i autorotasjon og styrt | Én gang | B |
| AIR-11 | Mi-8 lander og tar ombord sårede | Én gang | C |
| AIR-12 | Il-76 med fallskjermsoldater over Hostomel | Én gang | C |
| AIR-13 | Fly tar av og lander på flybasen | Én gang | C |
| AIR-14 | Fly på bakken treffes av missil eller drone | Én gang | C |
| SEA-01 | Skip i fart med kjølvann | Løkke | C |
| SEA-02 | Skip i havn ved kai | Løkke | C |
| SEA-03 | Kryssermissil skytes fra skip | Én gang | C |
| SEA-04 | Skip skyter mot sjødroner | Én gang | C |
| SEA-05 | Sjødrone i fart lavt over vannet | Løkke | C |
| SEA-06 | Sjødrone treffer skrog | Én gang | C |
| SEA-07 | Skip i brann med røyk | Løkke | C |
| SEA-08 | Skip får slagside og synker | Én gang | C |
| SEA-09 | Livbåter i vannet | Løkke | C |
| SEA-10 | Landgangsskip losser ved kai | Én gang | C |
| SEA-11 | Lasteskip med korn ut fra Odesa | Løkke | C |
| SEA-12 | Missilbåt på luftpute i fart | Løkke | C |

### 63.10 Lyd

Lyd for fly, droner og missiler står i 26.6 i docs/kamp.md. For skip kommer motorstøy, signalhorn, maskingevær mot droner, eksplosjoner mot skrog og alarmer om bord. De får ID-er fra SND-S01 og samme regler for lydstyrke som resten av lydkatalogen.

### 63.11 Data

```json
{
  "id": "ac_su34",
  "side": "ru",
  "family": "flanker",
  "availableFrom": "2022-02-24",
  "liveries": [
    { "from": "2022-02-24", "to": "2022-12-31", "paint": "ru_grey_blue", "marks": ["red_star", "z_mark"] },
    { "from": "2023-01-01", "to": null, "paint": "ru_grey_blue", "marks": ["red_star"] }
  ],
  "loadouts": ["glide_bomb_fab500", "glide_bomb_fab1500"],
  "altitudeBand": "medium",
  "damageStages": 4
}
```

Fly og helikoptre ligger i src/data/aircraft\_kits.json, skip i src/data/ship\_kits.json.

### 63.12 Tester

- Hvert fly, helikopter og skip i dataene har en modell og en maling for hver periode det finnes i.
- Ingen fly finnes i et scenario før de ble levert, med unntak av fri modus.
- Skip som er senket, vises som vrak og finnes ikke i senere scenarier.
- Antall modeller i luften og på sjøen holder seg innenfor ytelsesbudsjettet på nivå 3.
- Alle modeller fra andre har en godkjent lisens i assets/LICENSES.md (kapittel 72).

### 63.13 Prompt til Claude Code: fly, helikoptre og skip

```text
Les CLAUDE.md, kapittel 7, 32 og 33 i docs/spilldesign.md, kapittel 49 og 63 i
docs/spilldesign2.md, seksjon 19, 25, 26 og 29 i docs/kamp.md og tabellen
Sjøstyrker ved start i docs/data.md. Lag fly, helikoptre og skip.

1. src/data/aircraft_kits.json og src/data/ship_kits.json etter 63.2 til 63.6.
2. Grunnmodeller per familie med Blender-skript, først pri A.
3. Maling og merker per periode etter 63.6.
4. Bevegelse per zoomnivå etter 63.7.
5. Treff og tap etter 63.8 og animasjonene i 63.9.
6. Testene i 63.12.

Ferdig når: Su-25, Su-34, Ka-52, Mi-8 og dronene med pri A kan vises over
utsnittet ved Robotyne, og testene passerer.
```

## 64. Illustrasjoner til hendelsene

Fanen Grensesnitt og menyer sier at hver hendelse har en enkel tegning i blekk og blyant øverst, laget av Claude Code som SVG. Dette kapitlet sier hvordan tegningene lages, og hvilken tegning hver av de 254 hendelsene får. Det blir 141 tegninger til hendelsene, 8 reservetegninger og 11 tegninger til sluttene. Mange hendelser deler tegning, spesielt de tilfeldige.

### 64.1 Stil

| Del | Regel |
| --- | --- |
| Format | SVG, viewBox 960 × 540 (16:9), vises i 480 × 270 i telegrammet og 960 × 540 i hendelsesvinduet |
| Strek | Blekk #1F2421, 1,5 px for konturer og 0,8 px for detaljer, med litt ujevnhet så det ser håndtegnet ut |
| Skygge | Blyant i grått med skravering i fire tettheter. Ingen fylte flater i sterke farger |
| Papir | Papirfargen #E9E2D0 med svak tekstur fra et SVG-filter og litt mørkere kanter |
| Farge | Bare rød #9E3A2E, og bare til ild og blod, sparsomt. Alt annet er blekk og blyant |
| Utsnitt | Som en skisse fra en krigskorrespondent: et sted, en gjenstand eller en situasjon. Horisonten lavt, mye himmel |
| Tekst i bildet | Bare skilt, plakater og påskrifter, på riktig språk (ukrainsk eller russisk). Teksten sjekkes i fase 9 |
| Størrelse | Under 200 KB per fil |

### 64.2 Regler for innhold

- **Ekte personer tegnes ikke gjenkjennelige.** Ledere vises ikke i portrett. Hendelser om møter og beslutninger viser stedet, bordet, flaggene, en dør eller folk sett bakfra og på avstand (kapittel 57).
- **Sårede og falne** kan vises nøkternt, etter seksjon 28 i docs/kamp.md. Ingen nærbilder av skader.
- **Steder for overgrep og terror** vises uten ofre: sperrebånd, etterforskere, røyk på avstand, blålys.
- **Barn tegnes aldri**, heller ikke i folkemengder, på tog eller i bakgrunnen.
- **Ingen hatsymboler.** Merker på kjøretøy følger seksjon 28.

### 64.3 Slik lages tegningene

1. **Kjøretøy, fly, skip og bygninger** rendres fra de samme 3D-modellene som i spillet med Freestyle i Blender, som kan lagre strektegninger som SVG. Da ser en T-72 i en tegning ut som T-72-en på slagmarken.
2. **Landskap, himmel, røyk og ild** lages av et SVG-bibliotek i tools/illustrations/ med funksjoner for horisont, trær, skogbelter, skyer, røyksyler, skravering og papir.
3. **Folk** tegnes som enkle figurer i blekk, mest sett bakfra eller fra siden, med utstyr fra seksjon 27 i docs/kamp.md.
4. Hver tegning er et lite skript (tools/illustrations/ill-001-kolonne.ts og så videre) som setter delene sammen og lagrer SVG. Da kan stilen endres for alle tegningene på en gang.
5. Galleriet i utviklerverktøyene (kapittel 50) viser alle tegningene side om side, så stilen kan sjekkes.

### 64.4 Varianter

- **Side:** noen tegninger finnes i to varianter etter hvem som holder stedet, med riktig flagg og kjøretøy (merket UA/RU i tabellene).
- **Årstid:** tegninger av fronten og byene finnes i sommer- og vinterversjon, og spillet velger etter datoen (merket S/V).
- **Skade:** tegninger av byer følger skaden i kapittel 61.

### 64.5 Reservetegninger

Til en hendelse får sin egen tegning, eller hvis tegningen mangler, brukes en reservetegning etter type.

| ID | Motiv | Type |
| --- | --- | --- |
| ILL-G01 | Skyttergrav og trelinje | Front |
| ILL-G02 | Natthimmel med spor | Luft og missiler |
| ILL-G03 | Skip i horisonten | Sjø |
| ILL-G04 | Bord med flagg og papirer | Politikk og diplomati |
| ILL-G05 | Tavle med valutakurser | Økonomi |
| ILL-G06 | Gate med boligblokker | Samfunn |
| ILL-G07 | Kraftlinjer og transformator | Energi |
| ILL-G08 | Landskap i vær | Natur og vær |

### 64.6 Katalogen

Pri A trengs til utsnittet ved Robotyne og opplæringen. Pri B er de historiske hendelsene, pri C resten.

**Fronten**

| ID | Motiv | Hendelser | Var. | Pri |
| --- | --- | --- | --- | --- |
| ILL-001 | Lang kolonne på en vei gjennom skog i sludd | H05, A01 |  | B |
| ILL-002 | Helikoptre lavt over hangaren ved Hostomel | H03 |  | B |
| ILL-003 | Grenseovergang om natten, glimt i horisonten | H02 |  | B |
| ILL-004 | Kyiv med Moderlandet-monumentet og røyk | A02 |  | C |
| ILL-005 | Forlatte kjøretøy i en skogkant | H07 |  | B |
| ILL-006 | Derzhprom i Kharkiv med røyk | A14, A28 | UA/RU | C |
| ILL-007 | Grenselandsby i nord med røyk over åkre | H94, A19 | S/V | B |
| ILL-008 | Kjøretøy i fart over en slette med solsikker | H11 |  | B |
| ILL-009 | Jernbane og furuskog ved Lyman | H52 |  | B |
| ILL-010 | Azovstal i røyk | H06, H42 |  | B |
| ILL-011 | Ruiner av boligblokker i Bakhmut | H17, H68 | UA/RU | B |
| ILL-012 | Inngangen til saltgruvene i Soledar | H59 |  | B |
| ILL-013 | Slette med utbrente kjøretøy foran Vuhledar | H60, H99 |  | B |
| ILL-014 | Koksverket i Avdiivka | H24, H86 | UA/RU | B |
| ILL-015 | Azot og elva ved Sjeverodonetsk | H46 |  | B |
| ILL-016 | Ødelagt Antonivskyj-bro over Dnipro | H16, A29 |  | B |
| ILL-017 | Båter ved en oversvømt elvebredd ved Krynky | H79 |  | B |
| ILL-018 | Kakhovka-demningen brutt, vann som strømmer | H20 |  | B |
| ILL-019 | Kolonne med minerydder i et hvetefelt | H21 |  | A |
| ILL-020 | Minefelt med skilt og utbrente kjøretøy | H69 |  | A |
| ILL-021 | Robotyne med skogbeltene | H73 | UA/RU | A |
| ILL-022 | Kysten ved Azovhavet | A17 |  | C |
| ILL-023 | Kart på et stabsbord med piler | H49 |  | A |
| ILL-024 | Jernbane og slagghauger ved Pokrovsk | H117, A20 |  | B |
| ILL-025 | Åpen steppe med landsbyer og droner | H118 |  | B |
| ILL-026 | Gassmålestasjonen ved Sudzja, kjøretøy på vei | H27, H98, H106, A32 | UA/RU | B |
| ILL-027 | Atomkraftverket ved Kursk | A21 |  | C |
| ILL-028 | Atomkraftverket ved Zaporizjzja med røyk | H48, A11 |  | B |
| ILL-029 | Sarkofagen i Tsjornobyl | H36 |  | B |
| ILL-030 | Ødelagt bro ved en by i nord | H38 |  | B |
| ILL-031 | Verftet i Mykolajiv | H41 |  | B |
| ILL-032 | Potemkin-trappen med sandsekker | A26 |  | C |
| ILL-033 | Landgangsskip utenfor kysten | A03 |  | C |
| ILL-034 | Broene i Dnipro med røyk | A27 |  | C |
| ILL-035 | Skyttergrav i gjørme | H80, T10, T44 | S/V | A |
| ILL-036 | Snøstorm over posisjoner og frossen elv | T27, T28 |  | C |
| ILL-037 | Tåke over en trelinje | T01 |  | A |
| ILL-038 | Skogbrann ved fronten | T29 |  | C |
| ILL-039 | Støvete vei i stekende sol | T15 |  | C |
| ILL-040 | Mus i en skyttergrav | T30 |  | C |
| ILL-041 | Artilleri om natten | T09 |  | C |
| ILL-042 | Tomme granathylser i en haug | H81, T31 |  | A |
| ILL-043 | Ammunisjonslager som eksploderer | T02 |  | C |
| ILL-044 | Fabrikk i brann | T16 |  | C |
| ILL-045 | Tog av sporet | T41 |  | C |
| ILL-046 | Liten bro som har gitt etter | T11, T39 |  | C |
| ILL-047 | Kjøretøy ved et veiskilt i en landsby | T40 |  | C |
| ILL-048 | Sårede evakueres til et sanitetskjøretøy | T46 |  | A |

**Mannskap og samfunn**

| ID | Motiv | Hendelser | Var. | Pri |
| --- | --- | --- | --- | --- |
| ILL-049 | Rekrutteringskontor med kø og plakat | H12, H84, A34 | UA/RU | B |
| ILL-050 | Russisk verveplakat på en busstopp | H124 |  | B |
| ILL-051 | Mobiliserte på en perrong | A33 |  | C |
| ILL-052 | Bilkø ved en grense i fjellet | H51 |  | B |
| ILL-053 | Gjerde rundt en fangeleir og en buss | H61 |  | B |
| ILL-054 | Voksne med plakater foran en bygning | H102 |  | B |
| ILL-055 | Forlatt post i skogen | T21 |  | C |
| ILL-056 | Mi-8 landet på et jorde | T20 |  | C |
| ILL-057 | Busser ved en grenseovergang | H33 |  | B |
| ILL-058 | Utstyr og flaggmerker på et bord | H35, A44 |  | B |
| ILL-059 | Soldater i snø i skogen | H28 |  | B |
| ILL-060 | Fullt tog på en stasjon i vest | A39 |  | C |
| ILL-061 | Boligblokk med mørke vinduer i snø | H58, H125 |  | B |
| ILL-062 | Graffiti og løpesedler på en vegg | A38 |  | C |
| ILL-063 | Frivillige pakker droner i kasser | T13 |  | C |
| ILL-064 | Mobilskjerm med bilde fra en drone | T06 |  | C |
| ILL-065 | Avis, laptop og dokumenter | T12, T14, T35 |  | C |
| ILL-066 | Fotografier og avlyttingsutstyr på et bord | T05 |  | C |
| ILL-067 | Nattlandskap med lyskaster | T17 |  | C |

**Luft, missiler og energi**

| ID | Motiv | Hendelser | Var. | Pri |
| --- | --- | --- | --- | --- |
| ILL-068 | Kraftverk i brann om natten | H15, T26 | UA/RU | A |
| ILL-069 | Demning og kraftverk med røyk | H91 |  | B |
| ILL-070 | Natthimmel over en by med spor av missiler og droner | H83, H111 |  | A |
| ILL-071 | Vrak av en Shahed | H50, T45 |  | B |
| ILL-072 | Droneoperatør med briller i en kjeller | H110, T22 |  | B |
| ILL-073 | Transformatorstasjon i morgenlys med reparatører | H120, A23 |  | B |
| ILL-074 | Dokumentmappe og stempler | H114, T03 |  | B |
| ILL-075 | Raffineri i brann | H90 |  | B |
| ILL-076 | Fly på en rullebane med røyk | H32, H47 |  | B |
| ILL-077 | Glidebombe over en landsby | H89 |  | B |
| ILL-078 | F-16 på en flybase i skumring | H97, A18 |  | B |
| ILL-079 | Luftvernbatteri om natten | H57 |  | B |
| ILL-080 | HIMARS som skyter | H45 |  | B |
| ILL-081 | Missil som skytes opp om natten | H29, H78, A25 |  | B |
| ILL-082 | Lysstriper fra himmelen over en by | H30 |  | B |
| ILL-083 | Krater på et gårdsjorde | H55, A24 |  | B |
| ILL-084 | Jagerfly over skog om natten | H109, A06, T25 |  | B |
| ILL-085 | Kreml om natten med et glimt | H66 |  | B |
| ILL-086 | Vei dekket av nett mot droner | H93 |  | B |
| ILL-087 | Fiberkabel på bakken | H103 |  | B |
| ILL-088 | Satellittantenne ved en skyttergrav | T19, T38 |  | C |
| ILL-089 | Verksted med prototype på en arbeidsbenk | T32, T33 |  | C |
| ILL-090 | Fabrikkhall med granater på samlebånd | H65 |  | B |

**Sjøen**

| ID | Motiv | Hendelser | Var. | Pri |
| --- | --- | --- | --- | --- |
| ILL-091 | Slangeøya med fyret | H04, H44 |  | B |
| ILL-092 | Krysser i røyk i grov sjø | H09 |  | B |
| ILL-093 | Sjødroner mot et skip om natten | H22 |  | B |
| ILL-094 | Flåtens hovedkvarter i Sevastopol med røyk | H76, A31 |  | B |
| ILL-095 | Lasteskip med korn i havnen i Odesa | H10, H71, H72 |  | B |
| ILL-096 | Mine i bølgene | T18 |  | C |
| ILL-097 | Tankskip og kystvaktfartøy | H116 |  | B |
| ILL-098 | Anker som drar langs havbunnen | T24 |  | C |
| ILL-099 | Kertsj-broen med skadet spenn | H14, A07, A30 |  | B |
| ILL-100 | Bobler på havoverflaten | H53 |  | B |

**Politikk, diplomati og økonomi**

| ID | Motiv | Hendelser | Var. | Pri |
| --- | --- | --- | --- | --- |
| ILL-101 | Gassrør og ventiler ved en kompressorstasjon | H43, H104 |  | B |
| ILL-102 | Europeisk gate i snø | T07 |  | C |
| ILL-103 | Hemmeligstemplet mappe på et bord | H01 |  | B |
| ILL-104 | Bankhvelv med stempel | H34 |  | B |
| ILL-105 | Oljefat og en kurve | H56, H112 |  | B |
| ILL-106 | Tavle med valutakurser | H75, H100, A09, T37, T43 |  | B |
| ILL-107 | Forhandlingsbord med to flagg i et palass | H08, H107, A13 |  | B |
| ILL-108 | Tom konferansesal med flagg | H96, H108, H119, H126 | Etter sted | B |
| ILL-109 | Pressefolk foran en hvit bygning | H105 |  | B |
| ILL-110 | Dokument med kart og blyantstreker | H62, H113, H121 |  | B |
| ILL-111 | Klokke over et telegram | H122 |  | B |
| ILL-112 | Kjøretøy med nøytral merking ved en kontrollpost | H123, A43 |  | B |
| ILL-113 | Kontrollpost med lys og røyk | A12 |  | C |
| ILL-114 | Valglokale med urne under vakt | H13, H87, H95 |  | B |
| ILL-115 | Skjermer med valgkart i et stabsrom | H101 |  | B |
| ILL-116 | Flaggrekke foran en bygning | H37, T08 |  | B |
| ILL-117 | Flagg foran EU-bygningene i Brussel | H82, H115 |  | B |
| ILL-118 | Kuppelen på Kongressen i regn | H25, H31, H92, A22 |  | B |
| ILL-119 | Stridsvogner på jernbanevogner | H18, A15 |  | B |
| ILL-120 | Kasser og containere på en flyplass | H63, H64, H70, H85, A42 |  | B |
| ILL-121 | Stridsvogn med åpen motorluke i et verksted | T04 |  | C |
| ILL-122 | Sperrebånd og etterforskere i hvite drakter | H39, H40 |  | B |
| ILL-123 | Lang korridor med lukkede dører | H23, A35, A36, A45, T34 |  | B |
| ILL-124 | Skrivebord med navneskilt og telefoner | H26, H54, H77, A08 |  | B |
| ILL-125 | Stridsvogner i en bygate i Rostov | H19, A05, A37 |  | B |
| ILL-126 | Flyvrak i en åker | H74 |  | B |
| ILL-127 | Konserthall i røyk på avstand med blålys | H88 |  | B |
| ILL-128 | Pansrede kjøretøy ved en grensestasjon | H67 |  | B |
| ILL-129 | Grensestolper og skog mot Belarus | A04, A16 |  | C |
| ILL-130 | Bro over Dnestr med kontrollpost | A10, A40 |  | C |
| ILL-131 | Godstog på steppen | A41 |  | C |
| ILL-132 | Nattog gjennom skog | T36 |  | C |
| ILL-133 | Kornåker med skurtresker og minefeltskilt | T42 |  | C |
| ILL-134 | Jernbanespor med brannskader | T23 |  | C |

**Nye tegninger til de framtidige hendelsene**

| ID | Motiv | Hendelser | Var. | Pri |
| --- | --- | --- | --- | --- |
| ILL-135 | Stille frontlinje med observatører og en hvit bil | F02 | S/V | C |
| ILL-136 | Krigsskip i et stred, sett fra kysten | F05 |  | C |
| ILL-137 | Tankskip i et smalt sund ved en ørkenkyst | F06 |  | C |
| ILL-138 | Grensepost i skog ved en baltisk grense | F16 |  | C |
| ILL-139 | Tomme hus og en stengt butikk i en landsby | F19 |  | C |
| ILL-140 | Kraner over boligblokker som bygges opp igjen | F27 |  | C |
| ILL-141 | Seismografkurve på papir og fjell i Arktis | F32 |  | C |

**Framtidige hendelser som deler tegning**

| Hendelse | Tegning | Hendelse | Tegning | Hendelse | Tegning |
| --- | --- | --- | --- | --- | --- |
| F01 | ILL-073 | F14 | ILL-117 | F26 | ILL-062 |
| F03 | ILL-112 | F15 | ILL-116 | F28 | ILL-120 |
| F04 | ILL-113 | F17 | ILL-098 | F29 | ILL-070 |
| F07 | ILL-106 | F18 | ILL-051 | F30 | ILL-085 |
| F08 | ILL-105 | F20 | ILL-123 | F31 | ILL-123 |
| F09 | ILL-104 | F21 | ILL-120 | F33 | ILL-088 |
| F10 | ILL-115 | F22 | ILL-059 | F34 | ILL-057 |
| F11 | ILL-114 | F23 | ILL-081 | F35 | ILL-062 |
| F12 | ILL-114 | F24 | ILL-039 | F36 | ILL-072 |
| F13 | ILL-090 | F25 | ILL-028 | F37 | ILL-107 |

Alle 254 hendelsene har en tegning: H01–H126, A01–A45, T01–T46 og F01–F37.

### 64.7 Tegninger til sluttene

Hver av de elleve sluttene i kapittel 47 får en egen tegning i samme stil, større (1920 × 1080) og med mer detalj. De viser et sted etter krigen: for eksempel en gjenoppbygd gate, en stille frontlinje med snø over skyttergravene eller et forhandlingsbord med papirene underskrevet. ID-ene er ILL-E01 til ILL-E11 i samme rekkefølge som sluttene.

### 64.8 Data

Hver hendelse peker på tegningen sin i events.json:

```json
{
  "id": "H73",
  "illustration": "ILL-021",
  "illustrationVariant": { "bySide": true, "bySeason": false }
}
```

Tegningene ligger i assets/illustrations/ med filnavn som ill-021-robotyne.svg, ill-021-robotyne-ru.svg og ill-035-skyttergrav-vinter.svg.

### 64.9 Tester

- Hver hendelse har en tegning som finnes, eller en reservetegning etter type.
- Hver tegning med varianter har alle variantene.
- Ingen fil er over 200 KB.
- Bare fargene i 64.1 brukes (testen leser fargene i SVG-filene).
- Hver tegning er gjennomgått mot reglene i 64.2, og det står i assets/illustrations/REVIEW.md.

### 64.10 Prompt til Claude Code: illustrasjoner

```text
Les CLAUDE.md, fanen Grensesnitt og menyer i docs/ui.md, kapittel 64 i
docs/spilldesign2.md og seksjon 27 og 28 i docs/kamp.md. Lag tegningene.

1. SVG-biblioteket i tools/illustrations/ med papir, strek, skravering,
   landskap, røyk og ild etter 64.1.
2. Freestyle-rendering fra Blender av kjøretøy, fly, skip og bygninger etter 64.3.
3. De åtte reservetegningene i 64.5.
4. Tegningene med pri A i 64.6, deretter B og C.
5. Koblingen i events.json og testene i 64.9.

Ingen ekte personer i portrett, ingen barn, ingen ofre ved overgrep eller
terror.

Ferdig når: reservetegningene og alle tegningene med pri A er laget, vises i
galleriet og testene passerer.
```

## 65. Maskinkrav, grafikkinnstillinger og testmaskiner

Seksjon 14 i docs/kamp.md har de tre grafikknivåene Lav, Middels og Høy, og kapittel 28 har budsjettet for simuleringen. Dette kapitlet gjør dem om til krav spilleren kan lese på Steam, innstillinger i menyen og en fast liste over maskiner og scener spillet testes på.

### 65.1 Hva som avgjør kravene

- **Strategidelen er lett.** Nivå 1 til 3 og simuleringen skal gå på nesten alt, også bærbare PC-er med integrert grafikk.
- **Slagmarken er tung.** Nivå 4 og 5 med tusen soldater, byer med 15 000 bygninger og røyk er det som krever et skjermkort.
- **Spillet skal aldri bli uspillbart.** På svake maskiner senkes detaljene på nivå 4 og 5, men simuleringen og strategien er like.
- **Målgruppen.** Det vanligste skjermkortet i Steams maskinundersøkelse høsten 2026 er fortsatt RTX 3060, og 16 GB minne er vanligst. Spillet bygges slik at en slik maskin får Middels med 60 bilder i sekundet.

### 65.2 Krav på Steam

Kravene er anslag til spillet kan måles på testmaskinene i 65.6. De oppdateres før utgivelse.

|  | Minimum | Anbefalt | Høy |
| --- | --- | --- | --- |
| Grafikknivå | Lav, 1080p, 30 bilder i sekundet | Middels, 1080p, 60 bilder i sekundet | Høy, 1440p, 60 bilder i sekundet eller mer |
| Operativsystem | Windows 10 eller 11 (64-bit) | Windows 11 | Windows 11 |
| Prosessor | 4 kjerner fra rundt 2018 | 6 kjerner fra rundt 2020 | 8 kjerner fra rundt 2022 |
| Minne | 8 GB | 16 GB | 32 GB |
| Skjermkort | Integrert grafikk på nivå med Radeon 680M, eller GTX 1650 med 4 GB | RTX 3060, RX 6600 eller tilsvarende med 8 GB | RTX 4070, RX 7800 XT eller tilsvarende med 12 GB |
| Grafikk-API | WebGPU (DirectX 12 eller Vulkan under), WebGL 2 som reserve | WebGPU | WebGPU |
| Lagring | 15 GB, SSD anbefalt | 15 GB på SSD | 15 GB på SSD |

**Andre plattformer**

| Plattform | Mål | Merknad |
| --- | --- | --- |
| Steam Deck og Linux | Spillbart på Lav med 30 bilder i sekundet | Tauri bruker WebKitGTK på Linux, og der er støtten for WebGPU usikker. Testes tidlig. Hvis den mangler, brukes WebGL 2 |
| macOS med Apple Silicon | Middels på M2 eller nyere | Tauri bruker systemets WebKit. Utgis bare hvis testene på Mac er gode |
| Nettleser | Demo og utvikling | Chrome og Edge med WebGPU. Ikke en egen utgave av fullversjonen |

### 65.3 Grafikkinnstillinger

Innstillingene ligger i menyen Innstillinger, fanen Grafikk, i stilen fra fanen Grensesnitt og menyer. Øverst velger spilleren Lav, Middels, Høy eller Egendefinert.

| Innstilling | Valg | Lav | Middels | Høy |
| --- | --- | --- | --- | --- |
| Oppløsning | Skjermens oppløsninger | Skjermens | Skjermens | Skjermens |
| Oppløsningsskala | 50–100 %, med skarphet etterpå | 67 % | 85 % | 100 % |
| Bildefrekvens | 30, 60, 120, 144, ubegrenset | 30 | 60 | Ubegrenset |
| Vertikal synkronisering | Av, på | På | På | Av |
| Modelldetalj (på Lav er figurene på nivå 5 2D-bilder, seksjon 14 i docs/kamp.md) | Lav, middels, høy | Lav | Middels | Høy |
| Figurtetthet på nivå 5 | 300, 1 000, 3 000 soldater | 300 | 1 000 | 3 000 |
| Kjøretøy på nivå 5 | 40, 100, 250 | 40 | 100 | 250 |
| Teksturer | Lav, middels, høy | Lav | Middels | Høy |
| Skygger | Av, nivå 5, nivå 4 og 5 | Av | Nivå 5 | Nivå 4 og 5 |
| Vegetasjon | Lav, middels, høy | Lav | Middels | Høy |
| Bygninger | Enkle blokker, moduler, full detalj | Enkle blokker på nivå 4 | Moduler | Full detalj |
| Partikler | 500, 2 000, 8 000 | 500 | 2 000 | 8 000 |
| Røyk | Flat, volum | Flat | Volum på nivå 5 | Volum |
| Vann | Enkelt, med refleksjoner | Enkelt | Enkelt | Refleksjoner |
| Etterbehandling | Av, glød, alt | Av | Glød | Alt |
| Dybdeskarphet | Av, på | Av | Av | På |
| Bevegelsesuskarphet | Av, på | Av | Av | Av |
| Sikteavstand for detaljer | Kort, middels, lang | Kort | Middels | Lang |
| Lys om natten | Enkelt, fullt | Enkelt | Fullt | Fullt |

**Innstillinger som ikke handler om ytelse**

| Innstilling | Valg | Standard |
| --- | --- | --- |
| Blod og sårede | Fullt, redusert, av (seksjon 28 i docs/kamp.md) | Fullt |
| Skjermristing | Av, svak, full | Svak |
| Størrelse på grensesnittet | 80–150 % | Etter skjermen |
| Merker på kjøretøy (Z, V, O) | Vis, skjul | Vis |
| Fargeblindmodus | Av, rød-grønn, blå-gul | Av |

### 65.4 Automatisk valg

1. Ved første start kjører spillet en målescene i 20 sekunder bak tittelskjermen: et stykke av utsnittet ved Robotyne på nivå 5.
2. Spillet velger det høyeste nivået som holder målet (30 bilder i sekundet for Lav, 60 for de andre) og viser valget, så spilleren kan endre det.
3. Under spillet senkes figurtetthet, partikler og oppløsningsskala trinnvis hvis bildefrekvensen ligger under målet i mer enn 5 sekunder. Det kan slås av.
4. Simuleringen er den samme på alle nivåer. Innstillingene endrer bare det som vises.

### 65.5 Budsjett for minne og lasting

|  | Lav | Middels | Høy |
| --- | --- | --- | --- |
| Minne (RAM) | Under 6 GB | Under 10 GB | Under 16 GB |
| Skjermkortminne | Under 3 GB | Under 6 GB | Under 10 GB |
| Start til hovedmeny | Under 20 s | Under 15 s | Under 10 s |
| Laste en lagring | Under 15 s | Under 10 s | Under 8 s |
| Lengste stopp ved zoom | 100 ms | 50 ms | 33 ms |
| Simuleringen på høyeste hastighet | 24 tick i sekundet | 24 | 24 |

Fronten i full detalj lastes del for del som fliser (seksjon 22 i docs/kamp.md). Bare flisene rundt kameraet ligger i skjermkortminnet.

### 65.6 Testmaskiner

Spillet måles på seks typer maskiner. Det er ikke nødvendig å eie alle: utvikleren tester på sin egen (TM-5 med RTX 4070), venner kan kjøre måleskriptet på sine, og en lukket testversjon på Steam (Playtest) gir flere.

| ID | Maskin | Grafikknivå | Mål |
| --- | --- | --- | --- |
| TM-1 | Eldre bærbar med integrert grafikk (Intel Iris Xe eller tilsvarende), 8 GB minne | Lav | 30 bilder i sekundet på nivå 1 til 3, spillbart på nivå 5 |
| TM-2 | Steam Deck | Lav | 30 bilder i sekundet |
| TM-3 | Stasjonær med RTX 3060 eller bærbar med RTX 4060, 16 GB minne | Middels | 60 bilder i sekundet |
| TM-4 | Stasjonær med RX 6600 eller annet AMD-kort | Middels | 60 bilder i sekundet, ingen feil i grafikken |
| TM-5 | Stasjonær med RTX 4070 eller bedre, 32 GB minne | Høy | 60 bilder i sekundet eller mer i 1440p |
| TM-6 | Mac med Apple Silicon (M2 eller nyere) | Middels | 60 bilder i sekundet, bare hvis Mac-utgaven blir noe av |

### 65.7 Referansescener

Scenene er lagrede tilstander med fast kamerabane. Skriptet npm run perf kjører dem og lagrer resultatet.

| ID | Scene | Hva den måler |
| --- | --- | --- |
| PS-1 | Hele fronten på nivå 1 i høyeste hastighet, november 2026 | Simuleringen og kartet med alle enheter |
| PS-2 | Nivå 2 over Donbas med alle merker og piler | Grensesnittet og merkene |
| PS-3 | Nivå 3 over Bakhmut med røyk og trafikk | 3D-byer og effekter |
| PS-4 | Nivå 4 i en by med 15 000 bygninger | Bygningsbyggeren |
| PS-5 | Nivå 5 ved Robotyne, 1 000 soldater og 100 kjøretøy i et angrep | Den tyngste scenen |
| PS-6 | Natt med en stor angrepsbølge av missiler og droner | Lys, spor og partikler |
| PS-7 | Zoom fra nivå 1 til 5 og tilbake ti ganger | Lasting av fliser og stopp ved zoom |
| PS-8 | En kampanje i 2 timer spilltid uten pause | Minnelekkasjer |

For hver scene måles median bildefrekvens, den laveste 1 % av bildene, lengste bilde, tid per tick, minne og skjermkortminne.

### 65.8 Regler for ytelse i utviklingen

- PS-1 og simuleringsdelen av de andre scenene kjøres automatisk ved hver endring uten grafikk. En endring som gjør simuleringen mer enn 10 % tregere, stoppes.
- Scenene med grafikk kjøres på utviklerens maskin minst én gang i uka og etter hver økt i øktplanen. Resultatene lagres i perf/history.csv.
- Faller en scene under målet, er det en feil med pri A til den er fikset.
- Vises i utviklerverktøyene (kapittel 50) som en graf over tid.

**Utviklerens maskin.** Utvikleren har RTX 4070 (TM-5). Der skal alle scenene holde 60 bilder i sekundet på Høy. Fordi maskinen er kraftigere enn målmaskinen for Middels (TM-3), må Middels gi god margin der: minst 90 bilder i sekundet i PS-5 som tommelfingerregel. Den ekte sjekken av Middels gjøres på en RTX 3060 eller RTX 4060 hos en venn eller i Steam Playtest.

### 65.9 Tester

- Alle innstillingene i 65.3 kan endres uten omstart, med unntak av teksturer og oppløsning.
- Samme seed gir samme resultat på Lav og Høy.
- Det automatiske valget i 65.4 gir samme nivå to ganger på rad på samme maskin.
- Med WebGL 2 tvunget på starter spillet og kan spilles på Lav.

### 65.10 Prompt til Claude Code: innstillinger og ytelse

```text
Les CLAUDE.md, kapittel 28 i docs/spilldesign.md, kapittel 50 og 65 i
docs/spilldesign2.md og seksjon 14 og 22 i docs/kamp.md. Lag innstillingene og
ytelsesmålingen.

1. Grafikkinnstillingene i 65.3 med Lav, Middels, Høy og Egendefinert.
2. Det automatiske valget og nedtrappingen i 65.4.
3. Referansescenene i 65.7 og npm run perf med lagring i perf/history.csv.
4. Budsjettene i 65.5 som advarsler i utviklerverktøyene.
5. Testene i 65.9.

Ferdig når: npm run perf kjører alle scenene, og PS-5 holder 60 bilder i
sekundet på Høy og minst 90 på Middels på utviklerens maskin (RTX 4070).
```

## 66. Testplan og automatikk

Tester er spredt over mange kapitler: kapittel 28 har testtypene, kapittel 50 utviklerverktøyene, kapittel 60 balanseverktøyene, kapittel 65 ytelsen, og hvert kapittel med en prompt har sine egne tester. Dette kapitlet samler alt til én plan: hvilke tester som finnes, når de kjøres, hva som stopper en endring, og hvordan Claude Code sjekker sitt eget arbeid før det sier at noe er ferdig.

### 66.1 Hvorfor dette er ekstra viktig her

- **All koden skrives av Claude Code.** Testene er måten å vite at en ny økt ikke ødela noe fra en gammel økt. En økt husker ikke hva forrige økt gjorde, men testene gjør det.
- **Simuleringen er deterministisk.** Samme seed og samme ordre gir alltid samme resultat. Det gjør det mulig å lagre en fasit og se nøyaktig når og hvor noe endret seg.
- **Mye er data.** Hendelser, utstyr, landemerker og tegninger er tusenvis av linjer JSON. Feil der finnes best av maskiner.

### 66.2 Testtypene

| ID | Type | Hva den sjekker | Verktøy | Tid |
| --- | --- | --- | --- | --- |
| T-ENH | Enhetstester | Hver formel og funksjon for seg, med tallene fra balance.json | Vitest | Under 30 s |
| T-EGN | Egenskapstester | Regler som alltid skal gjelde, med tilfeldige verdier: kontroll mellom 0 og 100, naboskap er symmetrisk, ingen negative lagre | Vitest med fast-check | Under 60 s |
| T-DAT | Datavalidering | Skjema, at alle ID-er finnes, tekst på begge språk, ingen sirkler i fokustrærne, hver hendelse har en tegning (kapittel 64) | npm run validate-data | Under 30 s |
| T-FAS | Fasitkjøringer | 90 dager med fast seed i hvert scenario. Resultatet sammenlignes med en lagret fasit | Vitest, uten grafikk | Under 3 min |
| T-DET | Determinisme | Samme seed gir samme resultat to ganger, med og uten grafikk, på Lav og Høy | Vitest og Playwright | Under 2 min |
| T-LAG | Lagring | Lagre, laste og spille videre gir samme resultat som å spille uten stopp. Gamle lagringer i tests/saves/ kan lastes | Vitest | Under 1 min |
| T-AI | AI mot AI | Hele kampanjer uten grafikk. Statistikk sammenlignes med målene i kapittel 60 | npm run sweep | 1 til 4 timer |
| T-BIL | Bildetester | Skjermbilder av faste scener sammenlignes med lagrede bilder, med litt toleranse | Playwright | Under 5 min |
| T-YTE | Ytelse | Referansescenene i kapittel 65 | npm run perf | 10 til 20 min |
| T-GRS | Grensesnitt | Klikk gjennom menyene, åpne alle vinduer, sjekk at ingen tekst er kuttet | Playwright | Under 5 min |
| T-INN | Innholdsregler | Reglene i seksjon 28 i docs/kamp.md og 64.2: ingen modeller eller tegninger merket med barn, ingen hatsymboler i teksturlisten, gjennomgangslistene er fylt ut | Eget skript | Under 30 s |
| T-LIS | Lisenser | Hver fil i assets/ har en linje i LICENSES.md med en lisens som er tillatt | Eget skript | Under 10 s |
| T-MAN | Manuell spilltest | Sjekklistene i 66.7 | Mennesker | 30 min til 2 timer |

### 66.3 Når testene kjøres

| Når | Hva kjøres | Hvor | Stopper endringen |
| --- | --- | --- | --- |
| Mens Claude Code jobber | T-ENH og T-DAT for det som endres | Lokalt | Claude Code fikser før det går videre |
| Før hver commit | npm run check: lint, typesjekk, T-ENH, T-EGN, T-DAT, T-INN, T-LIS | Lokalt, som git-krok | Ja |
| Ved hver push | Alt i npm run check, T-FAS, T-DET, T-LAG og simuleringsdelen av ytelsen | GitHub Actions | Ja |
| Hver natt | T-AI med 200 kampanjer, T-BIL, T-GRS | GitHub Actions | Nei, men lager en rapport og en sak ved feil |
| Etter hver økt i øktplanen | T-YTE og T-MAN for det økten laget | Utviklerens maskin | Ja, økten er ikke ferdig før det er gjort |
| Før hver versjon | Alt, T-AI med 1 000 kampanjer og hele sjekklisten i 66.7 | Begge | Ja |

npm run check skal ta under 5 minutter, ellers blir den hoppet over. Blir den tregere, deles den opp.

GitHub Actions er gratis for offentlige kodelagre og har et begrenset antall gratis minutter for private. Hvis minuttene ikke strekker til, kjøres nattkjøringene på utviklerens maskin med samme skript.

### 66.4 Fasit og hvordan den endres

1. Fasiten for hvert scenario ligger i tests/golden/ som en liten fil med tall: kontroll per provins, tap, lagre, krigstretthet og utløste hendelser etter 30, 60 og 90 dager.
2. Når en endring gir et annet resultat, stopper testen og viser forskjellen.
3. Var forskjellen meningen (for eksempel en ny balanseverdi), oppdateres fasiten med npm run golden:update, og grunnen skrives i CHANGELOG-balance.md (kapittel 60).
4. Claude Code oppdaterer aldri fasiten uten å skrive hvorfor, og aldri bare for å få testene grønne.

### 66.5 Mål for dekning

| Del | Mål |
| --- | --- |
| Simuleringen (src/sim/) | 90 % av linjene, 100 % av formlene i balance.json |
| Kamphendelser (src/combat/) | 85 % |
| Data | 100 % av filene validert |
| Visningen (src/render/) | Ingen krav til linjer. Dekkes av bildetester og ytelse |
| Grensesnittet (src/ui/) | De viktigste flytene i T-GRS |

### 66.6 Slik sjekker Claude Code sitt eget arbeid

Dette står også i CLAUDE.md, så hver økt følger det.

1. **Les først.** Les kapitlene prompten viser til og testene som finnes for den delen.
2. **Test før kode for formler.** For nye formler skrives testen med tallene fra designdokumentet først, så koden.
3. **Små steg.** Kjør de relevante testene etter hvert steg, ikke bare til slutt.
4. **Ingen juksing.** Ikke slett, hopp over eller svekk en test for å få den grønn. Ikke oppdater fasit eller bilder uten grunn. Er testen feil, si det og forklar.
5. **npm run check** må være grønn før en økt sier at den er ferdig.
6. **Se på resultatet.** For alt som vises: ta et skjermbilde eller en kort video med Playwright og se på det.
7. **Rapport.** Avslutt med hva som ble gjort, hvilke tester som ble lagt til, hva som gjenstår, og hva et menneske bør sjekke.

### 66.7 Manuelle sjekklister

Sjekklistene ligger i tests/manual/ som markdown med avkrysning. Hver versjon får en utfylt kopi.

| Sjekkliste | Innhold |
| --- | --- |
| Røyktest (10 min) | Start, ny kampanje som begge sider, lagre, laste, zoom fra nivå 1 til 5, avslutt |
| Opplæring (30 min) | Den første timen i kapittel 51 som ny spiller, for begge sider. Noter alt som er uklart |
| Robotyne (30 min) | Hele utsnittet på nivå 5. Ser det ekte ut? Hopper figurer? Stemmer lyden? |
| Kampanje (2 timer) | Ett år i fri modus. Føles AI-en smart? Kommer hendelsene til riktig tid? |
| Innhold (30 min) | Bla gjennom tegningene, modellene og hendelsestekstene mot reglene i seksjon 28 og 64.2 |
| Tilgjengelighet (20 min) | Fargeblindmodus, størrelse på grensesnittet, alt kan gjøres med tastatur |
| Maskiner | Kjør npm run perf på testmaskinene i kapittel 65 som er tilgjengelige |

### 66.8 Feil og saker

- Feil føres som saker i GitHub Issues med merkene sim, kamp, kart, grafikk, lyd, ui, data, balanse og innhold, og prioritet A, B eller C.
- Pri A: spillet krasjer, lagringer ødelegges, resultater er ikke deterministiske, reglene i seksjon 28 brytes, eller en referansescene er under målet. Fikses før noe annet.
- Pri B: feil som merkes i vanlig spill. Fikses før neste versjon.
- Pri C: småting. Fikses når det passer.
- Hver feil som fikses, får en test som ville fanget den, så den ikke kommer tilbake.
- Spillet har en knapp for feilrapport i menyen. Den lagrer seed, ordreloggen og et skjermbilde, så feilen kan spilles av nøyaktig (kapittel 28).

### 66.9 Mapper

```text
tests/
  unit/        enhetstester per modul
  property/    egenskapstester
  golden/      fasit per scenario
  saves/       gamle lagringer for T-LAG
  visual/      lagrede skjermbilder for T-BIL
  ui/          Playwright-tester for grensesnittet
  manual/      sjekklister
perf/
  scenes/      referansescenene
  history.csv  resultater over tid
```

### 66.10 Prompt til Claude Code: testoppsett

```text
Les CLAUDE.md, kapittel 28 i docs/spilldesign.md og kapittel 50, 60, 65 og 66 i
docs/spilldesign2.md. Sett opp testene og automatikken.

1. Mappene i 66.9 og Vitest, fast-check og Playwright.
2. npm run check med alt i 66.3 for commit, som git-krok.
3. GitHub Actions for push og natt etter 66.3.
4. Fasitkjøringene med npm run golden:update etter 66.4.
5. Skriptene for innholdsregler (T-INN) og lisenser (T-LIS).
6. Sjekklistene i tests/manual/ etter 66.7 og malen for saker etter 66.8.
7. Legg reglene i 66.6 inn i CLAUDE.md.

Ferdig når: npm run check kjører på under 5 minutter, GitHub Actions er grønn
på en push, og en bevisst feil i en formel stoppes av testene.
```

## 67. Lagring og versjoner

Kapittel 28 sier at spillet lagres som komprimert JSON med saveVersion og tre roterende autolagringer. Dette kapitlet gjør det ferdig: hva en lagring inneholder, hvor den ligger, hvordan den aldri blir ødelagt, hvordan den synkes med Steam, og hvordan gamle lagringer fortsatt virker etter oppdateringer.

### 67.1 Hva en lagring inneholder

| Del | Innhold | Komprimert |
| --- | --- | --- |
| Hode | Navn, side, scenario, dato i spillet, spilletid, vanskelighetsgrad, modus, versjonene i 67.8, liste over mods, sjekksum | Nei, så listen kan leses raskt |
| Miniatyrbilde | Kartet på nivå 2 der kameraet var, 320 × 180 i WebP | Allerede komprimert |
| Tilstand | Hele GameState: provinser, enheter, lagre, økonomi, forskning, fokus, diplomati, AI-planer og slagmarkens hukommelse (seksjon 7 i docs/kamp.md) | Ja |
| Tilfeldighet | Tilstanden til tallgeneratoren | Ja |
| Ordrelogg | Alle ordre med tick siden kampanjen startet | Ja |
| Telegrammer | Arkivet spilleren kan bla i | Ja |

Det som vises (figurer, røyk, kamera på nivå 5), lagres ikke. Scenen bygges opp igjen fra tilstanden og kamphendelsene, som i seksjon 7 i docs/kamp.md. Derfor kan spilleren lagre midt i et slag på nivå 5 og få samme slag tilbake.

### 67.2 Format

- En fil per lagring med endelsen .ukrsave. Inni er hodet som JSON, så de andre delene komprimert med deflate (biblioteket fflate, gratis).
- JSON er valgt fordi det er lett å lese ved feilsøking. Med npm run save:inspect kan en lagring pakkes ut og leses.
- Mål for størrelse: under 10 MB for en kampanje på to år, under 25 MB for den lengste. Ordreloggen er liten fordi den bare har ordrene.
- Lagring skjer i simuleringsworkeren, så bildet ikke stopper. Spillet pauser i under ett sekund mens tilstanden kopieres.

### 67.3 Hvor filene ligger

| Utgave | Lagringer | Innstillinger |
| --- | --- | --- |
| Desktop (Tauri) | Mappen for appdata, under saves/ | settings.json (synkes) og graphics.json (bare på denne maskinen) |
| Nettleser (demo) | IndexedDB | localStorage |

Grafikkinnstillingene ligger i en egen fil fordi de hører til maskinen. En spiller som bytter fra stasjonær til Steam Deck, skal ikke få Høy på Steam Deck.

### 67.4 Typer lagringer

| Type | Antall | Når |
| --- | --- | --- |
| Manuell | Ubegrenset | Når spilleren lagrer fra menyen eller med Ctrl+S |
| Hurtiglagring | 1 | Ctrl+Shift+S, lastes med Ctrl+Shift+L |
| Autolagring | 3 som roterer | Hver måned i spillet som standard. Kan settes til hver uke, hvert kvartal eller av |
| Autolagring før store valg | 1 | Før telegrammer med LYN og før en fredsavtale eller sluttvurdering (kapittel 47) |
| Jernmann | 1 | Hver uke i spillet og når spilleren avslutter. Kan ikke lastes på nytt fra en tidligere tilstand |

I jernmann er manuell lagring og hurtiglagring slått av. Hva jernmann betyr for prestasjoner, følger kapittel 25.

### 67.5 Lagringer som aldri blir ødelagt

1. Filen skrives først til en midlertidig fil i samme mappe.
2. Når den er ferdig skrevet og sjekksummen stemmer, byttes den inn med et navnebytte. Et strømbrudd midt i lagringen ødelegger derfor ingenting.
3. Den forrige versjonen av samme lagring beholdes som .bak.
4. Ved lasting sjekkes sjekksummen. Stemmer den ikke, tilbyr spillet .bak-filen eller den nyeste autolagringen.
5. En lagring som ikke kan leses, flyttes til saves/broken/ og slettes aldri automatisk, så den kan sendes inn med en feilrapport.

### 67.6 Skylagring på Steam

- Steam Cloud brukes for saves/ og settings.json, ikke graphics.json.
- Spillet bruker Steamworks for skylagring (kapittel 28), så synkingen skjer før spillet starter og etter at det avsluttes.
- Ved konflikt (samme lagring endret på to maskiner) viser Steam valget. I tillegg sammenligner spillet datoen i spillet og spilletiden i hodet og viser dem, så valget blir enkelt.
- Grense: de 50 nyeste manuelle lagringene synkes. Eldre ligger bare lokalt, og spilleren får beskjed.
- Jernmann synkes som alle andre lagringer.

### 67.7 Lagre og laste i grensesnittet

Menyen for lagringer er en arkivskuff i stilen fra fanen Grensesnitt og menyer. Hver lagring er et kort med miniatyrbilde, side, scenario, dato i spillet, spilletid og versjon. Spilleren kan sortere på dato, filtrere på side og scenario, gi nytt navn og slette. Sletting spør først. Lagringer fra en eldre versjon får et lite stempel med versjonsnummeret.

### 67.8 Versjonene

| Versjon | Form | Endres når |
| --- | --- | --- |
| gameVersion | 0.4.2 (major.minor.patch) | Hver utgivelse |
| saveVersion | Heltall, for eksempel 7 | Formatet på lagringen endres |
| balanceVersion | Heltall (kapittel 60) | Verdier i balance.json endres |
| dataHash | Kort sjekksum av src/data/ | Noe i dataene endres |

**Nummerering av spillet**

- 0.x mens spillet er i tidlig tilgang. 1.0 når hele fronten og alle scenariene er ferdige.
- Minor (0.4 til 0.5) for nye funksjoner og innhold. Patch (0.4.1 til 0.4.2) for feilrettinger.
- Versjonen vises nederst i hovedmenyen og i hver feilrapport.

### 67.9 Gamle lagringer etter oppdateringer

| Endring | Hva som skjer med gamle lagringer |
| --- | --- |
| Nytt saveVersion | Lagringen oppgraderes med migrasjonsskript, ett per versjon (6 til 7, 7 til 8 og så videre). Den gamle filen beholdes som .bak |
| Ny balanceVersion | Lagringen lastes og fortsetter med den nye balansen. Spilleren får en kort melding |
| Ny data (for eksempel nye hendelser eller utstyr) | Det nye blir med fra nå. Hendelser med dato som har passert, utløses ikke i ettertid |
| Fjernet ID i dataene | Migrasjonsskriptet bytter til en ny ID eller fjerner det på en trygg måte. Ingen lagring krasjer på en ID som mangler |
| Ny major (0.x til 1.0) | Lagringer fra tidlig tilgang kan lastes hvis migrasjonen er testet. Hvis ikke, ligger forrige versjon som egen gren på Steam |

**Grener på Steam.** Den forrige minor-versjonen ligger alltid som en egen gren (for eksempel legacy-0.4), så spillere kan fullføre en lang kampanje uten å oppdatere. En beta-gren får nye versjoner først.

### 67.10 Avspilling og feilrapporter

- Fordi simuleringen er deterministisk, kan en kampanje spilles av fra frø og ordrelogg (kapittel 28).
- Avspilling krever samme gameVersion og dataHash. Ellers sier spillet fra og laster heller tilstanden.
- Feilrapporten (kapittel 66) tar med hodet, frø, ordrelogg og den siste autolagringen.

### 67.11 Flerspiller

I flerspiller (kapittel 39) lagrer verten. Alle maskinene sammenligner en sjekksum av tilstanden hvert 24. tick. Er den forskjellig, stopper spillet, lagrer hos verten og sender en rapport om avvik. Alle spillere må ha samme gameVersion, dataHash og mods.

### 67.12 Mods

Hodet lister mods og versjonene deres. Mangler en mod, eller har den en annen versjon, varsler spillet før lasting. Hvis moden la til ID-er som lagringen bruker, kan lagringen ikke lastes uten moden.

### 67.13 Endringslogg for spillerne

- CHANGELOG.md føres for hver versjon med nytt, endret og rettet, skrevet for spillere.
- Ved første start etter en oppdatering vises endringene som et telegram fra staben, i samme stil som resten av spillet.
- Balanseendringer har sin egen logg i CHANGELOG-balance.md (kapittel 60).

### 67.14 Data

```json
{
  "format": "ukrsave",
  "saveVersion": 7,
  "gameVersion": "0.4.2",
  "balanceVersion": 12,
  "dataHash": "a91f3c",
  "name": "Sommeroffensiven",
  "side": "ua",
  "scenario": "sommeren_2023",
  "gameDate": "2023-07-14T06:00",
  "playTimeSec": 18420,
  "difficulty": "normal",
  "mode": "historical",
  "ironman": false,
  "mods": [],
  "checksum": "crc32:5d0e1b77"
}
```

### 67.15 Tester

- Lagre og laste midt i et slag på nivå 5 gir samme slag og samme resultat (T-LAG i kapittel 66).
- En lagring fra hver saveVersion ligger i tests/saves/ og kan lastes og spilles 30 dager uten feil.
- En lagring som avbrytes midt i skrivingen, ødelegger ikke den forrige.
- En lagring med feil sjekksum gir tilbud om .bak, og spillet krasjer ikke.
- graphics.json synkes ikke til Steam Cloud.
- En kampanje på to år gir en fil under 10 MB.

### 67.16 Prompt til Claude Code: lagring og versjoner

```text
Les CLAUDE.md, kapittel 25, 28 og 39 i docs/spilldesign.md, kapittel 47, 60, 66
og 67 i docs/spilldesign2.md og seksjon 7 i docs/kamp.md. Lag lagringen.

1. Formatet .ukrsave etter 67.1 og 67.2 med fflate.
2. Lagringstypene i 67.4 og sikker skriving i 67.5.
3. Mappene og filene i 67.3, og Steam Cloud etter 67.6.
4. Arkivskuffen for lagringer i 67.7.
5. Versjonene i 67.8 og migrasjonene i 67.9, med én testlagring per
   saveVersion i tests/saves/.
6. npm run save:inspect og testene i 67.15.

Ferdig når: en kampanje kan lagres midt i et slag, lastes etter en omstart og gi
samme resultat, og testene passerer.
```

## 68. Bygging og distribusjon

Kapittel 28 sier at desktop-versjonen pakkes med Tauri og bruker Steamworks. Dette kapitlet sier hvordan spillet bygges, pakkes og lastes opp, hvilke trinn det går gjennom før det kommer ut, hva Steam krever, og hva som må være klart på butikksiden.

### 68.1 Kostnader og unntak fra gratisregelen

Alt i spillet lages gratis av Claude Code. Distribusjon har likevel noen kostnader som ikke kan unngås:

| Kostnad | Pris | Merknad |
| --- | --- | --- |
| Steam Direct | 100 USD per spill | Betales når utvikleren registrerer seg. Fås tilbake når spillet har solgt for minst 1 000 USD (justert brutto) |
| Steams andel av salget | En prosentandel av hvert salg | Sjekkes i Steamworks før prisen settes |
| Apple-utviklerkonto | Årlig avgift | Bare hvis det blir en Mac-utgave, fordi Apple krever signering og notarisering. Derfor er Mac valgfri (kapittel 65) |
| Signering av Windows-filer | Valgfritt | Trengs ikke for spill som lastes ned gjennom Steam. Bare for en egen nedlasting utenfor Steam |

### 68.2 Hvordan spillet bygges

| Steg | Kommando | Hva skjer |
| --- | --- | --- |
| 1 | npm run build:data | Bygger kartfliser, landemerker og pakker data fra src/data/ |
| 2 | npm run build:assets | Bygger modeller fra Blender-skriptene, tegninger og lyd til ferdige filer |
| 3 | npm run build:web | Vite bygger spillet til dist/ |
| 4 | npm run build:desktop | Tauri pakker dist/ med Steamworks til en kjørbar fil for Windows og Linux |
| 5 | npm run check | Testene i kapittel 66 mot det ferdige bygget |
| 6 | npm run steam:upload | Laster opp til Steam med SteamPipe til valgt gren |

Steg 1 og 2 er trege og kjøres bare når data eller kilder for grafikk har endret seg. Resultatet mellomlagres, så et vanlig bygg tar få minutter.

**Steamworks i Tauri.** Prestasjoner, skylagring, overlegget og grener håndteres med et gratis Rust-bibliotek for Steamworks i Tauri-delen. Spillet kjører også uten Steam (for testing), og da er disse funksjonene slått av.

### 68.3 Automatisk bygging

- GitHub Actions bygger for Windows og Linux ved hver merge til main og legger bygget som en artefakt.
- En merkelapp i git (for eksempel v0.4.2) starter en utgivelse: alt bygges, testes og lastes opp til beta-grenen på Steam.
- Opplasting til standardgrenen (det alle spillere får) gjøres alltid for hånd i Steamworks etter at sjekklisten i 66.7 er fylt ut.
- Passord og nøkler for Steam ligger som hemmeligheter i GitHub, aldri i koden.

### 68.4 Pakker og oppdateringer

- Steam deler filene i biter og laster bare ned bitene som er endret. Derfor deles dataene i mange mindre filer (for eksempel én fil per kartflis og én per hendelsesfil) i stedet for én stor pakke. Da blir en vanlig oppdatering liten.
- Spillet har to depoter: ett for Windows og ett for Linux. Grafikk, data og lyd som er felles, ligger i et tredje depot som begge bruker.
- Mål: en patch med feilrettinger er under 200 MB. En minor-versjon med nytt innhold kan være større.

### 68.5 Grener på Steam

| Gren | Hvem | Innhold |
| --- | --- | --- |
| default | Alle | Siste godkjente versjon |
| beta | Alle som velger den | Neste versjon, oppdateres oftere |
| legacy-0.x | Alle som velger den | Forrige minor-versjon, for lange kampanjer (kapittel 67) |
| internal | Bare utvikleren og testere med passord | Nattbygg |

### 68.6 Trinnene fram mot utgivelse

| Trinn | Hva | Hvem som spiller | Krav før neste trinn |
| --- | --- | --- | --- |
| 1 Internt | Strategiversjonen og utsnittet ved Robotyne | Utvikleren | Milepælene i hovedfanen |
| 2 Venner | Nøkler til internal-grenen | 5 til 20 venner | Ingen feil med pri A i en uke |
| 3 Lukket test | Steam Playtest | Noen hundre påmeldte | Tilbakemeldinger samlet, ytelsen målt på mange maskiner (kapittel 65) |
| 4 Demo | Utsnittet ved Robotyne og opplæringen, for eksempel til en Steam Next Fest | Alle | God mottakelse, nok ønskelister |
| 5 Tidlig tilgang | Strategiversjonen med hele fronten og minst ett scenario fullt spillbart | Kjøpere | Planen for tidlig tilgang i 68.8 |
| 6 Versjon 1.0 | Alle scenarier, hele fronten på alle nivåer | Alle | Sjekklisten i 66.7 og kravene i 68.7 |

### 68.7 Hva Steam krever

- **Butikkside som «Kommer snart»** en tid før utgivelse, slik at spillere kan legge spillet på ønskelisten. Steam gjennomgår siden og bygget før utgivelse. Fristene sjekkes i Steamworks-dokumentasjonen når tiden kommer.
- **Vente etter betaling.** Det må gå 21 dager fra Steam Direct-gebyret er betalt til spillet kan gis ut.
- **Spørreskjema om innhold.** Spillet har vold, blod og sårede (seksjon 28 i docs/kamp.md), og det må oppgis i skjemaet om modent innhold. Skjemaet er grunnlaget for advarselen på butikksiden.
- **Opplysning om KI.** Steam krever at innhold laget med KI-verktøy, som spillerne ser eller hører, oppgis i et eget skjema og vises på butikksiden. I dette spillet gjelder det modeller, teksturer, tegninger, lyd, tekst og Suno-musikken i menyen, siden alt er laget med Claude Code eller Suno. Skjemaet fylles ut ærlig og konkret. Spillet lager ikke KI-innhold mens det kjører.
- **Prestasjoner, skylagring og kontroller** settes opp i Steamworks. Steam Deck-støtten testes og sendes til Valve for vurdering når den er klar (kapittel 65).

### 68.8 Tidlig tilgang

- Butikksiden sier tydelig hva som er med, hva som mangler, og en grov plan for resten.
- Oppdateringer kommer jevnlig, med endringslogg som telegram i spillet (kapittel 67).
- Lagringer fra tidlig tilgang skal virke så langt det går (kapittel 67).
- Prisen settes av utvikleren før tidlig tilgang og kan endres ved 1.0. Prisen er en forretningsbeslutning og står ikke i dette dokumentet.

### 68.9 Butikksiden

| Del | Innhold | Lages av |
| --- | --- | --- |
| Navn og kort tekst | Hva spillet er, i to setninger | Utvikleren, med hjelp fra Claude |
| Lang tekst | Funksjonene, modusene, zoomen fra stabskart til slagmark, kildene | Claude, godkjent av utvikleren |
| Kapselbilder | De størrelsene Steamworks krever, i stilen fra fanen Grensesnitt og menyer og tegningene i kapittel 64 | Claude Code |
| Skjermbilder | Minst fem, fra nivå 1 til 5 | Fra spillet |
| Trailer | Zoomen fra hele fronten ned til en skyttergrav ved Robotyne, tatt opp i spillet | Claude Code med kameraskript (kapittel 50) |
| Advarsel om innhold | Fra spørreskjemaet | Steam |
| Opplysning om KI | Fra skjemaet om KI | Steam |
| Språk | Norsk og engelsk ved start. Andre språk er en senere beslutning |  |

Bildene på butikksiden viser ikke ekte personer og følger reglene i 64.2.

### 68.10 Etter utgivelse

- Krasjrapporter samles i en fil lokalt. Spilleren velger selv om rapporten sendes, som en del av feilrapporten i kapittel 66. Ingen sporing uten samtykke.
- Forumet på Steam og en eventuell Discord brukes til tilbakemeldinger. Feil føres inn som saker i GitHub (kapittel 66).
- Hver oppdatering følger trinnene i 68.3.

### 68.11 Tester

- npm run build:desktop gir et bygg som starter uten Steam og med Steam.
- Bygget for Linux starter på Steam Deck (TM-2).
- En patch der én hendelse er endret, gir en nedlasting på under 10 MB.
- Ingen hemmeligheter ligger i bygget (et skript søker etter nøkler og passord).

### 68.12 Prompt til Claude Code: bygging og distribusjon

```text
Les CLAUDE.md, kapittel 28 i docs/spilldesign.md og kapittel 65, 66, 67 og 68 i
docs/spilldesign2.md. Sett opp bygging og distribusjon.

1. Byggstegene i 68.2 som npm-kommandoer, med mellomlagring av steg 1 og 2.
2. Steamworks i Tauri med et gratis Rust-bibliotek, slik at spillet også kan
   kjøre uten Steam.
3. GitHub Actions for bygg og utgivelse etter 68.3, med hemmelighetene i GitHub.
4. Oppdelingen av data og depotene i 68.4.
5. Kapselbilder og trailerskript etter 68.9 (når spillet er langt nok).
6. Testene i 68.11.

Ikke last opp til standardgrenen på Steam. Det gjør utvikleren for hånd.

Ferdig når: en merkelapp i git gir et testet bygg for Windows og Linux på
beta-grenen, og testene passerer.
```

## 69. Lisenser og rettigheter

Kapittel 30 tar opp forretning og juss kort. Dette kapitlet går gjennom alt spillet bruker som andre har rettigheter til, og hva som må gjøres for hvert. Det er en plan, ikke juridisk råd. Før spillet selges, bør en advokat med erfaring fra spill eller opphavsrett lese gjennom dette kapitlet og lisensfilene.

### 69.1 Hovedregler

- **Bare det som er tillatt.** Alt som brukes, har en kjent lisens som tillater salg. Er lisensen uklar, brukes det ikke.
- **Alt føres.** Hver fil i assets/ og hvert bibliotek har en linje i en lisensfil, og testen T-LIS i kapittel 66 sjekker det.
- **Ingen logoer og ingen godkjenning.** Spillet bruker ikke logoer til produsenter, myndigheter eller organisasjoner, og gir aldri inntrykk av at noen støtter spillet.
- **Ekte personer med varsomhet.** Ingen portretter, og ingen oppdiktede sitater som kan forveksles med ekte (kapittel 57 og 64.2).

### 69.2 Kart og geodata

| Kilde | Lisens | Hva det krever |
| --- | --- | --- |
| OpenStreetMap | Open Database License (ODbL) | Kreditering som «© OpenStreetMap-bidragsytere» med lenke til opphavsrettssiden, synlig i spillet og på kartet. Hvis spillet deler ut en bearbeidet database (for eksempel kartdata som mods kan bruke), må den databasen deles med samme lisens |
| Høydedata | Avhenger av kilden som velges i fase 2 | Velg en kilde med åpen lisens som tillater salg, og følg kravet til kreditering. Lisensen sjekkes før data lastes ned |
| Grenser og administrative områder | Fra OpenStreetMap eller en annen åpen kilde | Som over |

**Hvordan ODbL håndteres i praksis**

- Kartflisene i spillet regnes som et bearbeidet verk laget fra OSM-data. Krediteringen står i hjørnet på kartet på nivå 1 og 2, på kildesiden og i rulleteksten.
- Rådataene fra OSM som brukes i build:data, og skriptet som bygger flisene, holdes adskilt fra resten av koden. Hvis noen ber om den bearbeidede databasen, kan den gis ut under ODbL uten at resten av spillet berøres.
- Navn på steder tas fra OSM eller skrives av Claude Code etter vanlig norsk skrivemåte (Navneregler i hovedfanen).

### 69.3 Musikk

| Fil | Kilde | Hva det krever |
| --- | --- | --- |
| Tactical Pause (menyen) | Suno | Kommersiell bruk er bare tillatt for sanger laget med betalt abonnement (Pro eller Premier) og lastet ned gjennom Suno innenfor abonnementets nedlastinger. Sanger laget på gratisplanen er bare for personlig bruk, og å starte et abonnement senere gir ikke rettigheter til dem i ettertid |
| Annen musikk og lyd | Claude Code (syntese og prosedyrer i lydkatalogen) | Ingen krav |

**Gjør dette for Suno-musikken:**

1. Tactical Pause er laget mens utvikleren hadde Pro (oppgitt i desember 2026). Bruk filen som ble lastet ned fra Suno i Pro-perioden.
2. Nye sanger til spillet lages og lastes ned mens abonnementet er aktivt. En sang laget på gratisplanen kan ikke være med i et spill som selges.
3. Lagre en kopi av vilkårene som gjaldt den dagen, kvitteringen for abonnementet og nedlastingen i assets/audio/music/LICENSE-suno.md.
4. Oppgi musikken i skjemaet om KI på Steam (kapittel 68).
5. Sunos vilkår har endret seg flere ganger. Sjekk dem på nytt før utgivelse.

### 69.4 Skrifter

| Skrift | Lisens | Krav |
| --- | --- | --- |
| PT Serif, PT Sans, PT Sans Narrow | SIL Open Font License | Lisensfilen følger med. Skriften kan ikke selges for seg selv |
| IBM Plex Mono | SIL Open Font License | Som over |

### 69.5 Programvare og biblioteker

| Del | Lisens (typisk) | Merknad |
| --- | --- | --- |
| Three.js, Vite, React, Tauri, fflate, Vitest, Playwright | MIT eller Apache 2.0 | Tillatt. Lisenstekstene samles i en fil som følger med spillet |
| Godot (hvis valgt) | MIT | Tillatt |
| Blender | GPL | Bare et verktøy. Modellene som lages med det, er ikke dekket av GPL |
| Steamworks SDK | Valves egne vilkår | Følger Steamworks-avtalen |

**Regler for nye biblioteker**

- Tillatt i spillet: MIT, Apache 2.0, BSD, ISC, zlib, MPL 2.0 og OFL for skrifter.
- Ikke i spillet uten en egen vurdering: GPL og AGPL, og alt uten lisens.
- npm run licenses lager en liste over alle bibliotekene i bygget med lisens, og stopper bygget hvis en lisens ikke er på listen over tillatte.

### 69.6 Det Claude Code lager

- Kode, modeller, teksturer, tegninger, lyd og tekst som Claude Code lager for prosjektet, kan brukes fritt i spillet etter vilkårene for Claude.
- **Opphavsrett til KI-innhold er usikker.** I mange land, blant annet USA, krever opphavsrett et menneskelig bidrag. Rent maskinlaget innhold kan derfor ha svakt vern mot kopiering. Det menneskelige bidraget i dette prosjektet er designet, valgene, utvalget og sammensetningen. Designdokumentet og beslutningene bør derfor tas vare på som dokumentasjon.
- Claude Code skal ikke kopiere kode, modeller eller tekst fra andre prosjekter. Det står i CLAUDE.md.
- Bruken av KI oppgis på Steam (kapittel 68).

### 69.7 Referansebilder og kilder

- Bilder med åpen lisens kan brukes som referanse under utviklingen (kapittel 61 og 63). De legges aldri inn i spillet, og kilden føres i assets/reference/LICENSES.md.
- Tall og fakta fra kilder (styrker, utstyr, tap) er fakta og kan brukes. Tekst fra kilder skrives alltid om med egne ord, og kildene listes på kildesiden i spillet.
- Ingen bilder, videoer eller lyd fra krigen brukes i spillet eller på butikksiden.

### 69.8 Navn på våpen, kjøretøy og enheter

| Hva | Regel |
| --- | --- |
| Militære betegnelser (T-72B3, BMP-2, Su-34, M2 Bradley, HIMARS, Leopard 2A6) | Brukes som betegnelser på utstyret. Dette er vanlig i strategispill og krigsspill |
| Produsenter og firmanavn (Lockheed Martin, Rheinmetall, Baykar, Uralvagonzavod) | Nevnes bare der det trengs i tekst, for eksempel i leksikonet. Ingen logoer, og aldri i navn på menyer eller funksjoner |
| Varemerkede navn som også er betegnelser (for eksempel navnet på en drone fra et firma) | Brukes nøkternt som navnet på utstyret, uten logo eller grafisk profil fra produsenten |
| Ekte enheter (92. mekaniserte brigade, 58. armé) | Brukes som historiske fakta med åpne kilder. Emblemer og merker til enhetene tegnes ikke av, de får APP-6-merker (kapittel 49) |
| Utseendet på utstyr | Modellene lages fra åpne mål og bilder med egne skript. Ingen kopi av 3D-modeller eller tegninger fra produsenter eller andre spill |

Noen produsenter har tidligere krevd lisens fra spillselskaper for å bruke navn og utseende på utstyret sitt. Risikoen er størst for vestlig utstyr med kjente produsenter. Advokaten bør se spesielt på dette før 1.0. Om nødvendig kan enkeltnavn byttes til en generisk betegnelse via tekstfilene uten å endre noe annet.

### 69.9 Kamuflasje og uniformer

- Noen kamuflasjemønstre er beskyttet av firmaer (for eksempel enkelte kommersielle mønstre som selges til mange hærer). De kopieres ikke. Spillet lager egne mønstre som ligner i farge og stil, med generator i Blender (CAM- i seksjon 27 i docs/kamp.md).
- Statlige mønstre (for eksempel ukrainske og russiske standardmønstre) lages også som egne tolkninger, ikke som kopier av originalfilene.
- Merker, lapper og flagg på uniformer følger seksjon 28. Nasjonale flagg og symboler kan brukes til å vise hvilken side en enhet hører til.

### 69.10 Ekte personer

- Ledere og generaler omtales med navn som historiske personer (kapittel 57).
- Ingen portretter eller gjenkjennelige ansikter, verken i modeller, tegninger eller på butikksiden.
- Telegramtekster som legger ord i munnen på ekte personer, merkes tydelig som spillets egne formuleringer. Ekte sitater brukes bare der kilden er kjent, og er korte.
- Oppdiktede etterfølgere og personer i fri modus får oppdiktede navn som ikke ligner ekte personer.

### 69.11 Lisensfiler

| Fil | Innhold |
| --- | --- |
| assets/LICENSES.md | Hver fil eller gruppe filer i assets/ med kilde og lisens |
| assets/reference/LICENSES.md | Referansebilder som bare brukes i utviklingen |
| assets/audio/music/LICENSE-suno.md | Plan, dato, kvittering og vilkår for Suno-musikken |
| THIRD\_PARTY\_NOTICES.txt | Lisenstekstene for alle bibliotekene, laget av npm run licenses |
| Kildesiden i spillet | Kreditering av OpenStreetMap, høydedata, skrifter og kildene for historien |

### 69.12 Rulletekst

Rulleteksten i spillet har med utvikleren, at spillet er laget med Claude og Claude Code, Suno for menymusikken, «© OpenStreetMap-bidragsytere», kilden for høydedata, skriftene og bibliotekene. Den kan åpnes fra hovedmenyen.

### 69.13 Sjekkliste før utgivelse

- [ ] T-LIS og npm run licenses er grønne.
- [ ] Suno-musikken er laget på betalt plan, og dokumentasjonen ligger i LICENSE-suno.md.
- [ ] Krediteringen av OpenStreetMap vises på kartet og på kildesiden.
- [ ] Lisensen for høydedata er sjekket og kreditert.
- [ ] Ingen logoer, emblemer eller portretter i spillet eller på butikksiden.
- [ ] Skjemaet om KI og spørreskjemaet om innhold på Steam er fylt ut.
- [ ] En advokat har lest kapittel 69 og lisensfilene.

### 69.14 Prompt til Claude Code: lisenser

```text
Les CLAUDE.md og kapittel 66, 68 og 69 i docs/spilldesign2.md. Sett opp
håndteringen av lisenser.

1. Lisensfilene i 69.11.
2. npm run licenses som lager THIRD_PARTY_NOTICES.txt og stopper bygget ved
   lisenser som ikke er tillatt etter 69.5.
3. Testen T-LIS fra kapittel 66.
4. Krediteringen av OpenStreetMap på kartet, kildesiden og rulleteksten etter
   69.2 og 69.12.
5. Hold skriptet for kartdata adskilt fra resten av koden etter 69.2.

Kopier aldri kode, modeller eller tekst fra andre prosjekter.

Ferdig når: npm run licenses og T-LIS er grønne, og krediteringen vises i
spillet.
```

## 70. Spillet som simulator av en pågående krig

Spillet er en simulator og et spill. Det tar ikke særlige hensyn fordi krigen pågår, og det moraliserer ikke. Dette kapitlet sier hva det betyr i praksis, og hva som likevel må være på plass av tekniske og praktiske grunner.

### 70.1 Prinsipper

- **Simulator først.** Målet er at krigen oppfører seg som i virkeligheten: tall, utstyr, logistikk, tap og politikk. Spillet forklarer ikke hva spilleren skal mene.
- **Begge sider spilles fullt ut.** Ukraina og Russland har like mye innhold, like gode verktøy og like dyp AI. Ingen side straffes av spillet for å være den siden den er.
- **Nøktern tekst.** Telegrammer og hendelser er skrevet som stabsdokumenter fra den siden spilleren spiller. Ingen fortellerstemme utenfra som kommenterer.
- **Ingen egne advarsler eller pauser.** Ingen meldinger om at krigen er alvorlig, ingen minnestunder, ingen lenker til innsamlinger.
- **Reglene som allerede er bestemt, gjelder fortsatt.** Seksjon 28 i docs/kamp.md (PEGI 18, blod og sårede vises, barn vises aldri) og reglene for tegninger i 64.2 står ved lag. De er spillets egne grenser, ikke hensyn til krigen.

### 70.2 Åpningsskjermen

- Første gang spillet starter, vises én skjerm med aldersgrensen 18 og en kort innholdsbeskrivelse: «Inneholder realistisk krigsvold, blod og sårede.» Den kan ikke hoppes over første gang, og vises ikke igjen.
- Ingen tekst om krigen, ingen dedikasjon. Deretter går spillet rett til tittelskjermen.

### 70.3 Kildesiden

Kildesiden er der for at spilleren skal kunne stole på simuleringen, ikke for å ta stilling.

- Åpnes fra hovedmenyen og fra leksikonet (F1).
- Lister kildene for styrker, utstyr, tap, økonomi og hendelser, gruppert etter kapittel.
- Sier tydelig hvilke tall som er anslag (source: 'estimate' i dataene) og hvor kildene er uenige.
- Har krediteringen fra kapittel 69.

### 70.4 Historisk modus og datoen spillet slutter

- De historiske dataene går til november 2026, som er startdatoen i det siste scenariet. Etter det er alt fri modus med de framtidige hendelsene i kapittel 31.
- Spillet oppdateres ikke fortløpende med nye hendelser fra virkeligheten. Nye historiske hendelser kan komme i en senere versjon hvis utvikleren vil, som vanlig innhold.
- Hvis krigen ender i virkeligheten, endres ikke spillet av den grunn.

### 70.5 Praktiske krav

| Krav | Hvorfor | Hvor |
| --- | --- | --- |
| Spørreskjema om modent innhold på Steam | Steam krever det for spill med vold og blod | Kapittel 68 |
| Aldersgrense på butikksiden | Følger av spørreskjemaet | Kapittel 68 |
| Opplysning om KI på Steam | Steam krever det | Kapittel 68 |
| Ingen ekte portretter eller logoer | Rettigheter | Kapittel 69 |
| Valg for blod og sårede | Vanlig innstilling i spill med vold | Kapittel 65 |

### 70.6 Land der spillet kan bli stoppet

- Spillet gis ut i alle land Steam selger i, også Russland og Ukraina.
- Myndigheter i enkelte land kan kreve at spill om krigen blir blokkert. Hvis Steam eller en myndighet ber om det, tas det stilling til da. Spillet endres ikke på forhånd for å unngå det.
- Prisen per region settes med Steams vanlige verktøy (kapittel 68).

### 70.7 Butikksiden og markedsføring

- Spillet beskrives som det det er: en dyp strategisimulator av krigen mellom Russland og Ukraina fra 2022, med zoom fra stabskart til slagmark.
- Begge sider nevnes likt, og skjermbilder viser begge.
- Ingen bilder eller videoer fra den ekte krigen (kapittel 69).

### 70.8 Prompt til Claude Code: åpningsskjerm og kildeside

```text
Les CLAUDE.md, kapittel 68, 69 og 70 i docs/spilldesign2.md og fanen Grensesnitt
og menyer i docs/ui.md. Lag åpningsskjermen og kildesiden.

1. Åpningsskjermen i 70.2, som bare vises ved første start.
2. Kildesiden i 70.3 med kildene fra dataene og merking av anslag.
3. Lenker til kildesiden fra hovedmenyen og leksikonet.

Ferdig når: åpningsskjermen vises én gang, og kildesiden lister alle kildene i
dataene med anslag merket.
```

## 71. Modell og innsats for hver del

Claude Code lar deg velge modell og hvor mye den skal tenke (innsats). Større modell og høyere innsats gir bedre løsninger på vanskelige problemer, men bruker flere tokens og mer av bruksgrensen. Dette kapitlet sier hva som lønner seg for hver fase, hver kampøkt og hver prompt i dokumentet. Anbefalingene er et utgangspunkt og justeres etter erfaring (71.6).

### 71.1 Modellene og innsatsnivåene

| Valg i Claude Code | Modell | Brukes til |
| --- | --- | --- |
| haiku | Haiku 5.5 | Mekanisk arbeid: skrive tabeller om til JSON, små rettinger, søk i koden |
| sonnet | Sonnet 5.5 | Vanlig utvikling med klart omfang: grensesnitt, data, verktøy, innhold |
| opus | Opus 5.5 | Arkitektur, simulering, kamp, AI, ytelse og vanskelige feil |
| opusplan | Opus i planlegging, Sonnet i utførelse | Store faser: Opus legger planen, Sonnet skriver koden |
| fable | Fable 5.2 | Bare de aller vanskeligste problemene, når Opus har stått fast. Ikke standard på noen plan |

| Innsats | Når |
| --- | --- |
| low | Små endringer der du ser på hvert resultat |
| medium | Standard. Vanlig arbeid med klart omfang |
| high | Der det er viktig at det blir riktig, og der det er mange kanttilfeller |
| xhigh | Dyp tenking, for eksempel planlegging av et helt system |
| max | Brukes ikke som fast valg. Kan overtenke og bruke mange tokens uten bedre resultat |

Innsats settes med /effort (for eksempel /effort high) og modell med /model. Begge kan settes i settings.json.

### 71.2 Hovedregler for tokens

1. **Opus på medium er standardvalget** for kode i simuleringen. Anthropic oppgir at Opus 5.5 på medium er minst like god som Opus 5 på high til koding.
2. **Sonnet for alt som er mye, men ikke vanskelig:** grensesnitt, menyer, data, verktøy og innhold.
3. **Haiku for overføring:** å skrive 254 hendelser, 64 kjøretøy eller 27 ledere fra dokumentet over til JSON er avskrift, ikke tenking.
4. **Plan med Opus, skriv med Sonnet** (opusplan) når en fase er stor og planen er det vanskelige.
5. **Høy innsats bare der feil er dyre:** determinisme, kampformler, scenegjenoppbygging, AI, lagring og ytelse.
6. **Fable er reserven,** ikke planen.
7. **Rydd mellom oppgaver.** Bruk /clear når du bytter oppgave, så Claude Code ikke drar med seg gammel kontekst. Be den lese bare kapitlene prompten nevner.
8. **Søk med en liten modell.** Underagenter som bare leter i koden kan kjøre på haiku (71.7).

### 71.3 Fasene i hovedfanen

| Fase | Modell | Innsats | Merknad |
| --- | --- | --- | --- |
| 1 Oppsett og kart | opus, så sonnet | high i første økt, så medium | Første økt legger arkitekturen (worker, determinisme, mapper). Kartskriptene etterpå kan Sonnet ta |
| 2 Enheter og tid | opus | medium |  |
| 3 Kamp og frontlinjer | opus | high | Kampformlene og hendelsene fra kampen må være riktige og deterministiske |
| 3b Slag og animasjon | opus | medium |  |
| 3c Kartet fra oversikt til slagmark | opus | high | Arkitekturen for zoom og visning |
| 3d Grafisk kvalitet | opus | medium | high ved problemer med ytelse |
| 4 Utstyr og divisjonsmaler | sonnet | medium | Utstyrstabellene til JSON med haiku på low |
| 5 Forsyning, produksjon, luft og industri | opus | medium | high for ruting av forsyning |
| 6 AI-motstander og kommandostruktur | opusplan | xhigh i planlegging, high i koden | Det vanskeligste systemet i strategidelen. Fable hvis AI-en ikke blir god nok |
| 7 Fokustrær og innenrikspolitikk | sonnet | medium | Trærne til JSON med haiku på low |
| 8 Geopolitikk og diplomati | sonnet | medium | opus på medium for forhandlingsmodellen |
| 9 Hendelser, forgreininger og scenarier | sonnet | medium | Hendelsene til JSON med haiku. Kalibrering av scenariene med opus på high |
| 10 Polering og lansering | sonnet | medium | opus på high for feil som er vanskelige å finne |
| 11 Flerspiller | opus | xhigh | Synkronisering og avvik er vanskelig. Fable hvis avvik ikke lar seg finne |

### 71.4 Kampøktene (seksjon 24 i docs/kamp.md)

| Økt | Modell | Innsats | Merknad |
| --- | --- | --- | --- |
| 1 Kampsimulering | opus | high | Grunnlaget for alt på slagmarken |
| 2 Terreng | opus | medium |  |
| 3 Zoom og kartanimasjoner | opus | high |  |
| 4 Støttepunkter og scenegjenoppbygging | opus | xhigh | Det vanskeligste i hele prosjektet: koreografi innen ±10 minutter. Fable hvis Opus står fast |
| 5 Grafikkmotor og miljø | opus | high |  |
| 6 Modeller | sonnet | medium | opus på medium for selve modellbyggeren, Sonnet for de mange modellene |
| 7 Bygninger | opus | medium |  |
| 8 Animasjoner | sonnet | medium |  |
| 9 Atferd | opus | high |  |
| 10 Lyd | sonnet | medium |  |
| 11 Finpuss og Godot-beslutningen | opus, så sonnet | xhigh for beslutningen, medium for finpuss |  |

### 71.5 Prompter i kapitlene

**Spilldesign i detalj**

| Kapittel | Modell | Innsats |
| --- | --- | --- |
| 42 Logistikk og forsyning | opus | high |
| 43 Befolkning og okkuperte områder | sonnet | medium |
| 44 Energi og strømnettet | opus | medium |
| 45 Diplomati og forhandlinger | opus | medium |
| 46 AI i dybden | opus | high |

**Spilldesign del 2**

| Kapittel | Modell | Innsats | Merknad |
| --- | --- | --- | --- |
| 47 Slutten på spillet | sonnet | medium |  |
| 48 Strategisk AI | opusplan | xhigh i planlegging, high i koden |  |
| 49 Kartstil | opus | medium |  |
| 50 Utviklerverktøy | sonnet | medium |  |
| 51 Den første timen | sonnet | medium |  |
| 52–56 Hendelser | sonnet for motoren, haiku for dataene | medium og low | La Sonnet sjekke et utvalg av det Haiku har skrevet |
| 57 Personer | haiku | low | Avskrift til leaders.json |
| 58 Vanskelighet | sonnet | medium |  |
| 59 Historisk og fri modus | opus | medium |  |
| 60 Balansering | sonnet for verktøyene, opus for analysen | medium og high |  |
| 61 Byer og landemerker | sonnet | medium |  |
| 62 Infrastruktur | sonnet | medium |  |
| 63 Fly, helikoptre og skip | sonnet | medium |  |
| 64 Illustrasjoner | opus for biblioteket, sonnet for tegningene | medium og low |  |
| 65 Innstillinger og ytelse | opus | high |  |
| 66 Testoppsett | sonnet | medium |  |
| 67 Lagring og versjoner | opus | medium | high for migrasjonene |
| 68 Bygging og distribusjon | sonnet | medium |  |
| 69 Lisenser | haiku | low |  |
| 70 Åpningsskjerm og kildeside | haiku | low |  |

**Kampsystem og animasjon, Grensesnitt og Data**

| Del | Modell | Innsats |
| --- | --- | --- |
| 25 Animasjoner | sonnet | medium |
| 26 Lyd | sonnet | medium |
| 27 Soldatenes utseende | sonnet | medium |
| 28 PEGI 18-innhold | sonnet | low |
| 29 Kjøretøyenes utseende | sonnet | medium |
| Grensesnitt og menyer | opus første gang (komponentsystemet), så sonnet | medium |
| Data og lister til JSON | haiku | low |
| Valideringsskript for data | sonnet | medium |

### 71.6 Når du skal gå opp eller ned

| Situasjon | Gjør dette |
| --- | --- |
| Samme test feiler etter to forsøk | Én innsats opp (medium til high) |
| Feiler fortsatt på high | Bytt modell opp (sonnet til opus) |
| Opus på xhigh står fast i samme problem | Prøv fable på akkurat det problemet, så tilbake |
| Oppgaven viser seg å være enkel og repetitiv | Ned til sonnet eller haiku og low |
| Claude Code tenker lenge på små endringer | Ned til low |
| Ny del uten fasit eller tester | Opus til testene og planen finnes, så sonnet |

Noter i øktrapporten (66.6) hvilken modell og innsats som ble brukt, og om det holdt. Etter noen økter oppdateres tabellene her med det som faktisk fungerte.

### 71.7 Oppsett

Standard i .claude/settings.json:

```json
{
  "model": "opus",
  "effortLevel": "medium"
}
```

Underagent som bare søker i koden, i .claude/agents/sok.md:

```text
---
name: sok
description: Søker i koden og svarer kort hvor ting ligger
model: haiku
effort: low
---
Finn filene og funksjonene det spørres etter. Svar med stier og linjenumre.
Ikke endre noe.
```

I starten av hver økt:

```text
/clear
/model opus        (eller det tabellen sier)
/effort medium     (eller det tabellen sier)
```

### 71.8 Bruksgrenser

På abonnementene i Claude deler alle modellene den samme bruksgrensen, og større modeller og høyere innsats bruker den raskere. Med tabellene over går det meste av bruken til de vanskelige delene der det lønner seg. Hvis grensen nås ofte, flytt først datarbeid og grensesnitt til haiku og sonnet, og senk innsatsen før du bytter bort fra opus i simuleringen.

## 72. Ferdige ressurser: henting og tilpasning

En referansescene laget bare med kode (desember 2026) viste at lys, røyk og skala kan lages av Claude Code, men at bakken, gresset, trærne og kjøretøyene ser døde ut uten ferdige ressurser. Derfor er regelen endret: Claude Code skriver koden og lager det som mangler, mens modeller, teksturer, animasjoner og lyd kan hentes ferdige når lisensen tillater det. Målet er at nivå 4 og 5 sett ovenfra kommer nær moderne taktiske strategispill.

### 72.1 Hvem gjør hva

| Hvem | Gjør |
| --- | --- |
| Utvikleren | Finner og laster ned ressurser, sjekker at de ser riktige ut, legger dem i assets/incoming/ med lisensen, godkjenner resultatet i galleriet |
| Claude Code | Sjekker lisensen, gjør om formatet, tilpasser størrelse, detaljnivåer, maling og skade, fører alt i lisensfilene, og lager selv det som ikke finnes ferdig |

### 72.2 Lisenser som er godkjent

| Lisens | Godkjent | Krav |
| --- | --- | --- |
| CC0 og offentlig eiendom | Ja | Kilden føres i assets/LICENSES.md |
| CC-BY | Ja | Kreditering med navn på skaperen, tittel, lenke og lisens i CREDITS.md og rulleteksten |
| Kjøpt lisens for spill (royalty free) | Ja, hvis den tillater bruk i et spill som selges, og at filene følger med spillet i ferdig form | Kvittering og lisenstekst i assets/licenses/ |
| CC-BY-SA | Bare etter egen vurdering | Endrede filer må deles med samme lisens |
| Lisenser som bare gjelder i én motor | Bare hvis spillet bruker den motoren | Sjekkes før nedlasting |
| CC-BY-NC, «editorial use only», ukjent lisens | Nei | Brukes aldri |
| Modeller hentet ut av andre spill | Nei | Brukes aldri, uansett hva nettsiden sier |

### 72.3 Hva som hentes, og hvor

| Type | Hvor | Merknad |
| --- | --- | --- |
| Teksturer for bakken (jord, gress, gjørme, grus, asfalt, snø) | Poly Haven og ambientCG (CC0) | Fotoskannet, med normal-, høyde- og ruhetskart |
| Himmel og lys (HDRI) | Poly Haven (CC0) | Morgen, middag, kveld, overskyet og natt |
| Dekaler (krater, hjulspor, svimerker, blod, olje) | CC0-teksturer, ellers laget av Claude Code | Blod etter seksjon 28 i docs/kamp.md |
| Gress, blomster og busker | CC0-planter og teksturer | Tegnes som instanser av skjermkortet |
| Trær (poppel, akasie, eik, bjørk, furu, døde og brente) | CC0- eller CC-BY-modeller, ellers Blenders egen tregenerator med CC0-bladteksturer | Med vinter- og høstvarianter |
| Kjøretøy | CC-BY-modeller (for eksempel på Sketchfab) eller kjøpte modeller fra markedsplasser | Se listen i 72.4 |
| Soldater og utstyr | CC-BY- eller kjøpte figurer, ellers modellbyggeren i seksjon 19 | Utrustning etter seksjon 27 |
| Animasjoner | Biblioteker med vilkår som tillater bruk i spill som selges | Vilkårene sjekkes for hvert bibliotek |
| Detaljer (piggsvin, sandsekker, kasser, steiner, gjerder, søppel, vrak) | CC0-pakker, ellers laget av Claude Code |  |
| Lyd | CC0- og CC-BY-lyder, ellers lydsyntese | Aldri lyder med NC-lisens |

### 72.4 Rekkefølge: det som gir mest først

1. **Bakken:** teksturer som blandes etter terrenget, og dekaler. Halve inntrykket av et slag ovenfra er bakken.
2. **Gress og vegetasjon** med vind.
3. **Himmel, lys og dis** med HDRI.
4. **Trær og skogbelter.**
5. **Kjøretøyene som synes mest ved Robotyne:** M2A2 Bradley, Leopard 2A6, Leopard 2R (minerydding), BMP-2 og MT-LB på ukrainsk side, T-72B3, T-80BV, BMP-2 og BTR-82A på russisk side, og lastebiler (KrAZ, Ural og KamAZ).
6. **Soldater** for ua\_mech\_2023, ru\_inf\_2023 og ru\_mob\_2022 (seksjon 27).
7. **Detaljer** rundt skyttergravene og minefeltene.

### 72.5 Mapper og arbeidsflyt

```text
assets/incoming/<kilde>/<navn>/
  modell eller tekstur (glb, fbx, blend, png, exr)
  LICENSE.txt     lisensen eller kvitteringen
  source.txt      lenke, skaper, dato for nedlasting
```

npm run assets:import gjør dette for hver ny ressurs:

1. Stopper hvis LICENSE.txt eller source.txt mangler, eller hvis lisensen ikke er godkjent i 72.2.
2. Gjør om til glTF og setter riktig skala (meter), akser og origo.
3. Gir materialer og deler navn etter konvensjonene i hovedfanen.
4. Lager detaljnivåene og holder seg innenfor budsjettet for trekanter i seksjon 17 i docs/kamp.md.
5. Samler teksturer og setter samme tetthet av piksler per meter som resten.
6. For kjøretøy: lager maling per periode (VCAM- i seksjon 29), legger på tillegg (skjermer, reaktiv panser) og lager skadetrinn og vrak.
7. For soldater: kobler til det felles skjelettet og utrustningen.
8. Flytter ferdig resultat til assets/ og skriver linjen i assets/LICENSES.md og eventuelt CREDITS.md.
9. Legger ressursen i galleriet (kapittel 50) under samme lysoppsett som alt annet.

### 72.6 Lik stil når ting kommer fra mange kilder

- Ett felles lysoppsett i galleriet. Utvikleren godkjenner hver ressurs der.
- En felles shader for skitt og gjørme legger støv nederst på kjøretøy og soldater i fargen fra bakken der de står.
- Samme område for ruhet og farger. Ressurser som skiller seg ut, justeres med skript.
- En felles fargekorrigering (LUT) for hele scenen per tid på døgnet.
- Hvis en ressurs ikke kan fås til å passe, brukes den ikke.

### 72.7 Test av Godot i kampøkt 2

Tett gress, trær og mange detaljer er tungt i en nettleser. Derfor testes Godot 4 tidlig, ikke etter økt 5.

1. Samme utsnitt på 1 × 1 km ved Robotyne lages både i Three.js med WebGPU og i Godot 4: terreng med teksturene fra 72.3, gress, skogbelter, 100 plassholdere for kjøretøy og 1 000 for soldater, røyk og lys.
2. Begge måles på utviklerens maskin (RTX 4070) med kameraet på 45 grader og 40 meter.
3. Utvikleren ser på skjermbilder fra begge side om side.
4. Holder Three.js 60 bilder i sekundet på Høy og ser nesten like bra ut, fortsetter prosjektet i Three.js. Hvis ikke, flyttes visningen av nivå 4 og 5 til Godot som i seksjon 17 i docs/kamp.md, og simuleringen i TypeScript står som før.
5. Beslutningen skrives i docs/status.md og i tabellen Beslutninger i hovedfanen.

### 72.8 Kostnader

CC0- og CC-BY-ressurser er gratis. Kjøp er valgfritt og utviklerens beslutning. Hvis noe kjøpes, gir det mest å kjøpe de få kjøretøyene som synes mest, fordi det er der forskjellen mellom kode og grafikere er størst.

### 72.9 Tester

- Hver fil i assets/ har en linje i assets/LICENSES.md med en lisens fra listen i 72.2 (T-LIS i kapittel 66).
- Hver CC-BY-ressurs har en linje i CREDITS.md og vises i rulleteksten.
- Ingen ressurs er over budsjettet for trekanter, og alle har detaljnivåer.
- Alle kjøretøy har maling per periode og skadetrinn.
- Galleriet viser alle ressursene uten feil.

### 72.10 Modell og innsats

| Del | Modell | Innsats |
| --- | --- | --- |
| assets:import og tilpasning | sonnet | medium |
| Shader for skitt, fargekorrigering og gress | opus | medium |
| Godot-testen i kampøkt 2 | opus | high |

### 72.11 Prompt til Claude Code: ferdige ressurser

```text
Les CLAUDE.md, kapittel 69 og 72 i docs/spilldesign2.md og seksjon 17, 19, 27 og
29 i docs/kamp.md. Sett opp henting og tilpasning av ferdige ressurser.

1. Mappene i 72.5 og npm run assets:import med stegene der.
2. Sjekk av lisenser etter 72.2, med CREDITS.md for CC-BY.
3. Felles shader for skitt og gjørme og fargekorrigering etter 72.6.
4. Galleriet med felles lysoppsett.
5. Testene i 72.9.

Ikke last ned noe selv fra nettsider som krever innlogging. Utvikleren legger
filene i assets/incoming/.

Ferdig når: en tekstur fra Poly Haven og en modell med CC-BY kan importeres,
vises riktig i galleriet og står i lisensfilene.
```
