# Data og lister

Denne fanen holder de lange listene som spillet leser fra src/data/: historiske valg for AI-en, og etter hvert utstyr, hendelser, fokus og provinser. Reglene og formlene står i fanen Spilldesign i detalj. Fanen eksporteres til docs/data.md.

## Historiske valg for AI-en (history-weights.json)

I historisk modus drar disse valgene AI-en mot det som faktisk skjedde, bare så lenge situasjonen ligner (kapittel 24 og 46). I fri modus brukes de ikke.

**Likhet** regnes slik: `likhet = andel av betingelsene i fingeravtrykket som er oppfylt × datofaktor`. Datofaktoren er 1 innenfor vinduet og faller jevnt til 0 over 60 dager utenfor det.

### Russland

| Id | Valg | Vindu | Fingeravtrykk |
| --- | --- | --- | --- |
| ru\_invasion | Invasjon på alle akser, også mot Kyiv | Februar 2022 | Ingen krig ennå, styrkene samlet ved grensene (Opptakt) |
| ru\_withdraw\_north | Trekke seg ut fra Kyiv, Tsjernihiv og Sumy | Slutten av mars til april 2022 | Offensiv kraft under 30 %, forsyning under 50 % nord for Kyiv |
| ru\_focus\_donbas | Samle styrkene mot Donbas | April–juli 2022 | Nordfronten oppgitt, Severodonetsk og Lysytsjansk ukrainske |
| ru\_partial\_mobilization | Delvis mobilisering | September 2022 | Mannskapsmangel, under 60 % bemanning, tap i Kharkiv oblast |
| ru\_annexation | Annektere de fire oblastene (H13) | Slutten av september 2022 | Deler av Donetsk, Luhansk, Zaporizjzja og Kherson kontrollert |
| ru\_energy\_campaign | Energikampanjen (kapittel 22 og 44) | Oktober 2022 | Krim-broen angrepet (H14) eller store tap ved fronten |
| ru\_kherson\_withdrawal | Trekke seg over Dnipro fra Kherson | November 2022 | Forsyning under 50 % på høyre bredd, Antonivskyj-broen ødelagt |
| ru\_south\_belts | Bygge forsvarsbelter i sør | Vinteren 2022–2023 | Ukrainsk oppmarsj ved Zaporizjzja |
| ru\_bakhmut | Storm mot Bakhmut med høy prestisjevekt | August 2022 til mai 2023 | Bakhmut ukrainsk, Wagner tilgjengelig |
| ru\_avdiivka | Omringing av Avdiivka | Oktober 2023 til februar 2024 | Avdiivka i en bule med få forsyningsveier |
| ru\_kharkiv\_2024 | Ny offensiv over grensen ved Kharkiv | Mai 2024 | Ukrainsk mangel på ammunisjon, svakt forsvar ved grensen |
| ru\_nk\_troops | Nordkoreanske soldater i Kursk oblast | Oktober–november 2024 | Ukrainske styrker i Kursk oblast, pakt med Nord-Korea |

### Ukraina

| Id | Valg | Vindu | Fingeravtrykk |
| --- | --- | --- | --- |
| ua\_stay\_in\_kyiv | Presidenten blir i Kyiv (H02) | Februar 2022 | Invasjonen har begynt |
| ua\_kherson\_pressure | Press mot Kherson og broene over Dnipro | August–november 2022 | HIMARS tilgjengelig, russisk forsyning over Dnipro |
| ua\_kharkiv\_counteroffensive | Motoffensiv ved Kharkiv | September 2022 | Russisk front i Kharkiv oblast tynn (H11), reserver i sør |
| ua\_hold\_bakhmut | Holde Bakhmut | Vinteren 2022–2023 | Russisk storm mot byen |
| ua\_summer\_2023 | Sommeroffensiv mot sør (H21) | Juni 2023 | Nye brigader med vestlig utstyr ferdig trent |
| ua\_avdiivka\_withdrawal | Trekke seg ut av Avdiivka | Februar 2024 | Bare én forsyningsvei igjen |
| ua\_mobilization\_age | Senke mobiliseringsalderen til 25 | April 2024 | Mannskapsmangel |
| ua\_kursk | Angrep inn i Kursk oblast (H27) | August 2024 | Svak russisk grense |
| ua\_refinery\_campaign | Langtrekkende angrep på raffinerier | Fra 2024, sterkest fra august 2025 | Langtrekkende droner på lager |
| ua\_sea\_drones | Maritime droner mot Svartehavsflåten | 2022–2024 | Teknologien Maritime droner |

### Format

```json
{
  "id": "ru_kherson_withdrawal",
  "side": "RU",
  "action": { "type": "withdraw", "from": "kherson_right_bank", "to": "dnipro_left_bank" },
  "window": { "from": "2022-10-15", "to": "2022-12-15" },
  "fingerprint": {
    "supply.kherson_right_bank": { "lt": 0.5 },
    "bridge.antonivskyi": "destroyed",
    "controller.kherson_city": "RU"
  },
  "weight": 1.0
}
```

## Holdning per oblast ved start (population.json)

Holdningen går fra −100 (Moskva) til +100 (Kyiv) og styrer motstand, samarbeid og integrering (kapittel 43). Meningsmålingene fra 2021 og februar 2022 gir bare tall per landsdel. Verdiene per oblast er landsdelens verdi med små justeringer, og de er anslag.

### Fra måling til holdning

```text
holdning (landsdel) = støtte til EU-medlemskap (%) − støtte til tollunionen med Russland (%)
```

| Landsdel | EU (Razumkov, nov.–des. 2021) | NATO (Razumkov) | Tollunionen (KIIS, juni 2021) | Holdning |
| --- | --- | --- | --- | --- |
| Vest | Over 79 % | 77 % | 8 % | +71 |
| Sentrum | Nesten 60 % | 49 % | 18 % | +42 |
| Sør | 41 % | 31 % | 33 % | +8 |
| Øst | 35 % | 30 % | 41 % | −6 |
| Donbas, kontrollert av Ukraina | – | – | – | −15 (anslag) |

Landsdelene følger inndelingen til Democratic Initiatives Foundation: Vest er Volyn, Zakarpattia, Ivano-Frankivsk, Lviv, Rivne, Ternopil og Tsjernivtsi. Sentrum er Vinnytsia, Zjytomyr, Kyiv oblast, Kirovohrad, Poltava, Sumy, Khmelnytskyj, Tsjerkasy, Tsjernihiv og byen Kyiv. Sør er Zaporizjzja, Mykolajiv, Kherson og Odesa. Øst er Dnipropetrovsk og Kharkiv. Donbas er delene av Donetsk og Luhansk som Ukraina kontrollerte.

### Per oblast

| Oblast | Landsdel | Holdning |
| --- | --- | --- |
| Lviv | Vest | +80 |
| Ivano-Frankivsk | Vest | +80 |
| Ternopil | Vest | +80 |
| Volyn | Vest | +75 |
| Rivne | Vest | +75 |
| Tsjernivtsi | Vest | +60 |
| Zakarpattia | Vest | +55 |
| Byen Kyiv | Sentrum | +55 |
| Kyiv oblast | Sentrum | +50 |
| Vinnytsia | Sentrum | +50 |
| Khmelnytskyj | Sentrum | +50 |
| Zjytomyr | Sentrum | +40 |
| Tsjerkasy | Sentrum | +40 |
| Tsjernihiv | Sentrum | +35 |
| Poltava | Sentrum | +35 |
| Kirovohrad | Sentrum | +35 |
| Sumy | Sentrum | +30 |
| Mykolajiv | Sør | +10 |
| Kherson | Sør | +10 |
| Odesa | Sør | +5 |
| Zaporizjzja | Sør | +5 |
| Dnipropetrovsk | Øst | 0 |
| Kharkiv | Øst | −10 |
| Donetsk (kontrollert av Ukraina) | Donbas | −15 |
| Luhansk (kontrollert av Ukraina) | Donbas | −15 |

Justeringene følger at støtten til EU og NATO var høyest i Rivne, Volyn, Lviv, Ternopil, Ivano-Frankivsk, Vinnytsia og Kyiv oblast (IRI, 2021). Snittet i hver landsdel er omtrent landsdelens verdi.

### Okkuperte og russiske områder

| Område | Holdning | Merknad |
| --- | --- | --- |
| Krim | −40 | Anslag. Det finnes ingen frie målinger |
| Sevastopol | −50 | Anslag |
| Folkerepublikkene i Donetsk og Luhansk | −30 | Anslag |
| Belgorod, Kursk og Brjansk | −60 | Anslag. Brukes hvis Ukraina tar områder i Russland |

### Samlingseffekten

Invasjonen snudde holdningen raskest i sør og øst. I februar 2022 hadde 34 % et godt syn på Russland, 45 % i Sør og 53 % i Øst. I mai 2022 hadde 90 % i Sør og 85 % i Øst et dårlig syn på Russland. Støtten til EU og NATO steg med over 20 prosentpoeng, mest i sør og øst.

I spillet gir invasjonen +20 i alle oblaster som angripes, og +30 i Sør, Øst og Donbas (kapittel 43). Kalibrering: tre måneder etter en historisk invasjon skal holdningen i Sør og Øst være over +30.

### Format

```json
{
  "oblast": "kharkiv",
  "region": "east",
  "attitude": -10,
  "source": "estimate_from_region",
  "surveys": ["razumkov_2021_11", "kiis_2021_06"]
}
```

## Kraftregioner, kraftverk og hovedlinjer (energy.json)

Tallene brukes av strømnettet i kapittel 44. Kapasitetene er installert effekt for de store kraftverkene før krigen. Inndelingen i regioner er inspirert av Ukrenergos regionale kraftsystemer og er et anslag.

### Regionene

| Kraftregion | Oblaster | Store kraftverk (MW) |
| --- | --- | --- |
| Vest | Lviv, Volyn, Rivne, Ternopil, Ivano-Frankivsk, Zakarpattia | 5 753 |
| Sørvest | Vinnytsia, Khmelnytskyj, Tsjernivtsi | 5 798 |
| Sentrum | Byen Kyiv, Kyiv oblast, Zjytomyr, Tsjerkasy, Tsjernihiv | 4 120 |
| Nord | Kharkiv, Sumy, Poltava | 2 740 |
| Dnipro | Dnipropetrovsk, Zaporizjzja, Kirovohrad | 16 102 |
| Donbas | Donetsk og Luhansk (delene Ukraina kontrollerte) | 7 382 |
| Sør | Odesa, Mykolajiv, Kherson | 3 637 |

Til sammen er det rundt 45,5 GW i de store kraftverkene. Resten av de rundt 56 GW installert (kapittel 44) er mindre kraftverk, kraftvarme og sol og vind. Krim hører til det russiske nettet.

### Kraftverkene

| Kraftverk | Type | MW | Region | Ved start |
| --- | --- | --- | --- | --- |
| Zaporizjzja | Atomkraft | 6 000 | Dnipro | Ukrainsk |
| Sør-Ukraina | Atomkraft | 3 000 | Sør | Ukrainsk |
| Rivne | Atomkraft | 2 819 | Vest | Ukrainsk |
| Khmelnytskyj | Atomkraft | 2 000 | Sørvest | Ukrainsk |
| Vuhlehirska | Varmekraft | 3 600 | Donbas | Ukrainsk |
| Zaporizjzja varmekraftverk | Varmekraft | 2 850 | Dnipro | Ukrainsk |
| Kryvyj Rih | Varmekraft | 2 820 | Dnipro | Ukrainsk |
| Burshtyn | Varmekraft | 2 334 | Vest | Ukrainsk |
| Zmiiv | Varmekraft | 2 200 | Nord | Ukrainsk |
| Ladyzjyn | Varmekraft | 1 800 | Sørvest | Ukrainsk |
| Trypillia | Varmekraft | 1 800 | Sentrum | Ukrainsk |
| Prydniprovska (Dnipro) | Varmekraft | 1 765 | Dnipro | Ukrainsk |
| Luhansk (Sjtsjastia) | Varmekraft | 1 500 | Donbas | Ukrainsk |
| Kurakhove | Varmekraft | 1 482 | Donbas | Ukrainsk |
| Slovjansk | Varmekraft | 800 | Donbas | Ukrainsk |
| Dobrotvir | Varmekraft | Rundt 600 (anslag) | Vest | Ukrainsk |
| Starobesjeve | Varmekraft | 1 785 | Donbas | Okkupert siden 2014 |
| Zuivska | Varmekraft | 1 220 | Donbas | Okkupert siden 2014 |
| Kyiv kraftvarmeverk 5 | Kraftvarme | 700 | Sentrum | Ukrainsk |
| Kyiv kraftvarmeverk 6 | Kraftvarme | 500 | Sentrum | Ukrainsk |
| Kharkiv kraftvarmeverk 5 | Kraftvarme | 540 | Nord | Ukrainsk |
| Dnipro vannkraftverk | Vannkraft | 1 579 | Dnipro | Ukrainsk |
| Kremenchuk | Vannkraft | 700 | Dnipro | Ukrainsk |
| Dnister | Vannkraft | 702 | Sørvest | Ukrainsk |
| Kaniv | Vannkraft | 444 | Sentrum | Ukrainsk |
| Kyiv | Vannkraft | 440 | Sentrum | Ukrainsk |
| Midtre Dnipro (Kamianske) | Vannkraft | 388 | Dnipro | Ukrainsk |
| Kakhovka | Vannkraft | 335 | Sør | Ukrainsk |
| Dnister pumpekraftverk | Pumpekraft | 1 296 | Sørvest | Ukrainsk |
| Tasjlyk | Pumpekraft | 302 | Sør | Ukrainsk |
| Kyiv pumpekraftverk | Pumpekraft | 236 | Sentrum | Ukrainsk |

### Sol og vind (anslag)

Spredt over mange små anlegg, mest i sør: Sør 3 GW, Dnipro 2,5 GW, Sørvest 1 GW, Vest, Sentrum og Nord 0,5 GW hver. Om vinteren gir de lite (kapittel 44).

### Hovedlinjer mellom regionene (anslag)

| Forbindelse | Kapasitet |
| --- | --- |
| Vest–Sørvest | 3 GW |
| Vest–Sentrum | 2 GW |
| Sørvest–Sentrum | 3 GW |
| Sørvest–Sør | 2 GW |
| Sentrum–Nord | 2 GW |
| Sentrum–Dnipro | 3 GW |
| Nord–Dnipro | 3 GW |
| Nord–Donbas | 2 GW |
| Dnipro–Donbas | 4 GW |
| Dnipro–Sør | 3 GW |
| Vest–EU | 0 ved start. Øker etter synkronisering (kapittel 44) |
| Nord og Donbas–Russland | Rundt 3 GW ved start. Kobles ut når krigen begynner |

Hver forbindelse går gjennom en stor transformatorstasjon på 750 eller 330 kV, som i spillet har et generisk navn (for eksempel Knutepunkt Dnipro 750). Det er disse stasjonene Energikampanjen kan ramme for å stenge strømmen fra atomkraften i vest og sør ute av øst.

### Kalibrering

Historisk ble Kakhovka ødelagt 6. juni 2023. Zmiiv og Ladyzjyn ble ødelagt 22. mars 2024, Burshtyn 29. mars og Trypillia 11. april. Til sammen er det rundt 8,1 GW, som stemmer med tapet på rundt 9 GW våren 2024 i kapittel 44. I historisk modus skal Energikampanjen ramme omtrent de samme verkene.

### Format

```json
{
  "id": "zaporizhzhia_npp",
  "name": { "no": "Zaporizjzja atomkraftverk", "en": "Zaporizhzhia NPP" },
  "type": "nuclear",
  "capacityMw": 6000,
  "region": "dnipro",
  "provinceId": "UA2320...",
  "controllerAtStart": "UA",
  "source": "wikipedia_list_power_stations_ukraine"
}
```

## Våpensystemer (equipment.json)

Dette er hele listen over våpensystemer Ukraina og Russland kan ha: det de arvet fra Sovjetunionen, det de kan produsere selv, og det de kan få fra allierte. Skalaen er den samme som i kapittel 7. Der tallene her er ulike fra kapittel 7, gjelder tallene her. Alle stats og priser er spillverdier og anslag.

### Kilde

- **UA-prod / RU-prod:** siden kan produsere systemet selv, eller oppgradere og overhale det.
- **Arv:** sovjetisk lager. Kan overhales (40 % av prisen, kapittel 7), men ikke nyproduseres.
- **Alliert:** kommer bare som pakke eller kjøp. Landkodene er US, UK, DE, FR, PL, CZ, SK, NL, SE, NO, DK, FI, IT, ES, PT, BE, RO, BG, GR, EE, LV, MK, CA, AU og TR for Ukraina, og KP (Nord-Korea), IR (Iran) og BY (Belarus) for Russland.

Prisen er i millioner USD for bakkesystemer, luftvern og fly, og i USD per stykk for droner, missiler og ammunisjon. For egne systemer er det prisen for nyproduksjon. For allierte systemer er det markedsprisen.

### Balansesystemet

```text
kampverdi (KV) = myk + 1,5 × hard + 2 × forsvar + panser / 4
               + gjennomtrenging / 6 + 3 × log10(1 + rekkevidde)
```

1. **Egen produksjon:** i samme kategori skal KV per million USD ligge mellom halvparten og det dobbelte av medianen for kategorien. Claude Code tester dette.
2. **Arv:** lageret er grensen. Systemene er billige i drift, men tar slutt.
3. **Allierte systemer** gir typisk halvparten så mye KV per million som sovjetiske. Til gjengjeld har de høyere pålitelighet, +20 % om natten (termiske sikter) og bedre overlevelse for mannskapet: halvparten av mannskapet overlever når systemet blir ødelagt. De repareres i nabolandene (kapittel 42).
4. **Gaver eller kjøp:** pakker fra giverne koster ikke Ukrainas budsjett, men er begrenset av lagrene og viljen hos giverne (kapittel 45). Kjøp koster full pris.
5. **Mannskap:** hvert system tar folk fra mannskapsreserven (kapittel 14). Billige systemer begrenses av folk, dyre av penger.
6. **Sanksjoner:** russiske systemer med vestlig elektronikk (T-90M, BMP-3, Tornado-S, Su-34, Su-35, Iskander, Kalibr og Kh-101) produseres saktere når elektronikksanksjonene virker (kapittel 40 og 41).
7. **Billig mot dyrt:** kolonnen Kostnad per nedskutt Shahed i luftverntabellen viser den viktigste avveiningen i luftkrigen (kapittel 7).
8. **Vedlikehold:** 5 % av prisen per år for sovjetiske og russiske systemer, 8 % for vestlige (anslag).
9. **Sjekk:** med disse prisene skal AI mot AI fortsatt gi 45–55 % seier for hver side (kapittel 46).

Skip og marinefartøy står i kapittel 32.

### Stridsvogner

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-55 | Arv RU | 4 | 4 | 2 | 16 | 18 | 1,5 | 40 | 0,65 | 0,3 | 4 | 100 mm | 22 |
| T-62M | Arv RU | 5 | 6 | 3 | 22 | 24 | 1,5 | 40 | 0,7 | 0,5 | 4 | 115 mm | 31 |
| T-64B | Arv UA | 5 | 7 | 3 | 26 | 30 | 2 | 45 | 0,75 | 0,7 | 3 | 125 mm | 34 |
| T-64BV | Arv UA, UA-prod (overhaling) | 6 | 8 | 4 | 30 | 32 | 2 | 45 | 0,8 | 1 | 3 | 125 mm | 40 |
| T-64BM Bulat | UA-prod | 6 | 9 | 4 | 33 | 33 | 2 | 45 | 0,8 | 1,5 | 3 | 125 mm | 43 |
| T-72AMT | UA-prod | 6 | 8 | 4 | 30 | 32 | 2 | 45 | 0,8 | 1,2 | 3 | 125 mm | 40 |
| T-72M1 | Alliert: PL, CZ | 5 | 8 | 3 | 28 | 30 | 2 | 45 | 0,78 | 0,8 | 3 | 125 mm | 36 |
| PT-91 Twardy | Alliert: PL | 6 | 8 | 4 | 31 | 31 | 2 | 45 | 0,8 | 1,2 | 3 | 125 mm | 40 |
| T-72EA | Alliert: CZ (kjøpt av NL og US) | 6 | 9 | 4 | 31 | 33 | 2 | 45 | 0,82 | 1,5 | 3 | 125 mm | 42 |
| T-72B | Arv RU | 5 | 8 | 4 | 30 | 32 | 2 | 45 | 0,78 | 1 | 3 | 125 mm | 39 |
| T-72B3 | RU-prod | 6 | 9 | 4 | 32 | 34 | 2 | 45 | 0,82 | 1,5 | 3 | 125 mm | 43 |
| T-72B3M | RU-prod | 6 | 9 | 4 | 34 | 35 | 2,5 | 45 | 0,82 | 2 | 3 | 125 mm | 43 |
| T-80BV | Arv RU og UA | 6 | 9 | 3 | 30 | 34 | 2 | 55 | 0,7 | 1,5 | 3 | 125 mm | 40 |
| T-80U | Arv RU og UA | 6 | 10 | 4 | 33 | 36 | 2 | 55 | 0,72 | 2 | 3 | 125 mm | 45 |
| T-80BVM | RU-prod | 6 | 10 | 4 | 34 | 36 | 2 | 55 | 0,75 | 2,5 | 3 | 125 mm | 45 |
| T-90A | RU-prod | 7 | 10 | 5 | 36 | 37 | 2,5 | 45 | 0,83 | 3 | 3 | 125 mm | 49 |
| T-90M | RU-prod | 7 | 11 | 5 | 40 | 38 | 2,5 | 45 | 0,85 | 4 | 3 | 125 mm | 51 |
| T-84 Oplot | UA-prod (få) | 7 | 10 | 5 | 38 | 36 | 2,5 | 50 | 0,85 | 4,5 | 3 | 125 mm | 49 |
| Leopard 1A5 | Alliert: DE, DK, NL | 6 | 8 | 3 | 18 | 32 | 2,5 | 55 | 0,85 | 1,5 | 4 | 105 mm stridsvogn | 35 |
| Leopard 2A4 | Alliert: PL, DE, ES, PT, NO, FI, CA | 7 | 11 | 4 | 34 | 38 | 2,5 | 50 | 0,88 | 4 | 4 | 120 mm | 48 |
| Leopard 2A5 / Strv 122 | Alliert: SE | 7 | 12 | 5 | 42 | 40 | 3 | 50 | 0,88 | 6 | 4 | 120 mm | 54 |
| Leopard 2A6 | Alliert: DE, PT | 7 | 12 | 5 | 42 | 42 | 3 | 50 | 0,88 | 7 | 4 | 120 mm | 54 |
| M1A1 Abrams | Alliert: US, AU | 7 | 12 | 5 | 44 | 42 | 3 | 50 | 0,8 | 8 | 4 | 120 mm | 55 |
| Challenger 2 | Alliert: UK | 7 | 11 | 6 | 46 | 38 | 3 | 40 | 0,85 | 6 | 4 | 120 mm | 55 |
| AMX-10 RC (hjulstridsvogn) | Alliert: FR | 6 | 6 | 2 | 10 | 26 | 2,5 | 70 | 0,8 | 2 | 4 | 105 mm stridsvogn | 27 |

### Infanteristridsvogner

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BMP-1 | Arv begge, alliert: PL, CZ, SK, GR | 6 | 3 | 2 | 6 | 10 | 1,5 | 50 | 0,75 | 0,3 | 3 | Ingen | 19 |
| BMP-2 | Arv begge, alliert: CZ, SK | 8 | 3 | 3 | 8 | 12 | 2 | 50 | 0,8 | 0,6 | 3 | Ingen | 24 |
| BMP-2M Berezjok | RU-prod | 10 | 7 | 3 | 8 | 30 | 4 | 50 | 0,8 | 1,2 | 3 | Ingen | 36 |
| BMP-3 | RU-prod | 10 | 5 | 3 | 9 | 18 | 3 | 50 | 0,8 | 1,5 | 3 | Ingen | 31 |
| BMD-2 | Arv RU | 7 | 3 | 2 | 5 | 12 | 2 | 60 | 0,75 | 0,6 | 3 | Ingen | 20 |
| BMD-4M | RU-prod | 9 | 4 | 2 | 6 | 16 | 3 | 60 | 0,75 | 1,5 | 3 | Ingen | 25 |
| BTR-4 Bucefal | UA-prod | 9 | 4 | 3 | 7 | 16 | 2,5 | 70 | 0,75 | 1,2 | 3 | Ingen | 27 |
| Marder 1A3 | Alliert: DE | 9 | 3 | 4 | 12 | 14 | 2 | 50 | 0,85 | 1,5 | 3 | Ingen | 28 |
| M2 Bradley | Alliert: US | 10 | 7 | 5 | 14 | 30 | 3,5 | 50 | 0,88 | 3 | 3 | Ingen | 41 |
| CV90 | Alliert: SE, DK, NL | 11 | 4 | 5 | 15 | 18 | 2,5 | 55 | 0,9 | 4 | 3 | Ingen | 35 |

### Pansrede kjøretøy og MRAP

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BTR-70 | Arv begge | 4 | 1 | 1 | 3 | 6 | 1 | 70 | 0,7 | 0,2 | 2 | Ingen | 10 |
| BTR-80 | Arv begge | 5 | 1 | 2 | 4 | 8 | 1,5 | 70 | 0,8 | 0,3 | 2 | Ingen | 14 |
| BTR-82A | RU-prod | 6 | 2 | 2 | 5 | 10 | 2 | 70 | 0,85 | 0,5 | 2 | Ingen | 17 |
| BTR-3 | UA-prod | 6 | 2 | 2 | 5 | 10 | 2 | 70 | 0,75 | 0,6 | 2 | Ingen | 17 |
| MT-LB | Arv begge, RU-prod | 3 | 1 | 1 | 3 | 5 | 1 | 50 | 0,85 | 0,2 | 2 | Ingen | 9 |
| M113 | Alliert: US, DK, NL, ES, PT, AU | 4 | 1 | 2 | 5 | 5 | 1 | 50 | 0,85 | 0,4 | 2 | Ingen | 12 |
| Stryker | Alliert: US | 7 | 1 | 4 | 10 | 8 | 2 | 70 | 0,88 | 3 | 2 | Ingen | 22 |
| M1117 ASV | Alliert: US | 5 | 1 | 3 | 7 | 6 | 1,5 | 70 | 0,88 | 0,8 | 2 | Ingen | 16 |
| Patria XA-180 | Alliert: FI, NL | 5 | 1 | 3 | 7 | 8 | 1,5 | 70 | 0,88 | 1 | 2 | Ingen | 17 |
| VAB | Alliert: FR | 4 | 1 | 2 | 4 | 6 | 1 | 70 | 0,85 | 0,4 | 2 | Ingen | 12 |
| MRAP (MaxxPro, Cougar, Mastiff) | Alliert: US, UK | 3 | 0 | 3 | 6 | 0 | 1 | 70 | 0,9 | 0,6 | 2 | Ingen | 11 |
| Bushmaster | Alliert: AU | 3 | 0 | 3 | 7 | 0 | 1 | 70 | 0,9 | 0,8 | 2 | Ingen | 12 |
| Roshel Senator | Alliert: CA | 3 | 0 | 3 | 5 | 0 | 1 | 70 | 0,9 | 0,4 | 2 | Ingen | 11 |
| Kozak-2 og Varta | UA-prod | 3 | 0 | 3 | 6 | 0 | 1 | 70 | 0,85 | 0,3 | 2 | Ingen | 11 |
| Tigr | RU-prod | 3 | 0 | 2 | 4 | 0 | 1 | 70 | 0,85 | 0,3 | 2 | Ingen | 9 |
| Typhoon-K | RU-prod | 3 | 0 | 3 | 7 | 0 | 1 | 70 | 0,85 | 0,6 | 2 | Ingen | 12 |
| Pickup og sivile biler | Begge | 2 | 0 | 0 | 0 | 0 | 1 | 70 | 0,9 | 0,03 | 1 | Ingen | 3 |

### Rørartilleri

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D-30 | Arv begge, alliert: CZ, SK, BG | 12 | 2 | 1 | 0 | 5 | 15 | 40 | 0,9 | 0,3 | 7 | 122 mm | 21 |
| 2S1 Gvozdika | Arv begge, alliert: PL | 12 | 2 | 2 | 3 | 5 | 15 | 45 | 0,85 | 0,5 | 5 | 122 mm | 24 |
| D-20 | Arv begge | 15 | 3 | 1 | 0 | 7 | 17 | 35 | 0,85 | 0,4 | 8 | 152 mm | 26 |
| 2A65 Msta-B | Arv begge, RU-prod | 16 | 3 | 1 | 0 | 7 | 25 | 35 | 0,88 | 1,2 | 8 | 152 mm | 28 |
| 2A36 Giatsint-B | Arv begge, RU-prod | 17 | 3 | 1 | 0 | 8 | 28 | 35 | 0,85 | 1,3 | 8 | 152 mm | 29 |
| 2S3 Akatsija | Arv begge | 15 | 3 | 2 | 3 | 7 | 18 | 45 | 0,82 | 0,8 | 5 | 152 mm | 29 |
| 2S5 Giatsint-S | Arv begge | 17 | 3 | 2 | 3 | 8 | 28 | 45 | 0,8 | 1,5 | 5 | 152 mm | 32 |
| 2S19 Msta-S | Arv begge, RU-prod | 18 | 3 | 2 | 4 | 8 | 25 | 45 | 0,85 | 2 | 5 | 152 mm | 33 |
| 2S19M2 | RU-prod | 19 | 3 | 2 | 4 | 8 | 29 | 45 | 0,85 | 2,5 | 5 | 152 mm | 34 |
| 2S43 Malva | RU-prod | 17 | 3 | 1 | 1 | 8 | 25 | 60 | 0,82 | 2 | 5 | 152 mm | 29 |
| 2S35 Koalitsija-SV | RU-prod (få) | 22 | 4 | 3 | 5 | 9 | 40 | 50 | 0,75 | 4 | 3 | 152 mm | 42 |
| DANA | Alliert: CZ | 16 | 3 | 1 | 2 | 7 | 20 | 60 | 0,8 | 1,5 | 5 | 152 mm | 28 |
| 2S7 Pion | Arv begge | 22 | 4 | 2 | 2 | 10 | 37 | 40 | 0,7 | 2 | 7 | 203 mm | 39 |
| 2S4 Tjulpan | Arv RU | 24 | 4 | 2 | 2 | 10 | 10 | 40 | 0,7 | 2 | 5 | 240 mm bombe | 39 |
| M119 og L119 | Alliert: US, UK | 12 | 2 | 1 | 0 | 5 | 14 | 40 | 0,9 | 0,8 | 6 | 105 mm | 21 |
| FH70 | Alliert: IT, DE, EE | 16 | 3 | 1 | 0 | 8 | 30 | 30 | 0,8 | 1 | 8 | 155 mm | 28 |
| M777 | Alliert: US, CA, AU | 18 | 3 | 1 | 0 | 8 | 30 | 35 | 0,85 | 3 | 8 | 155 mm | 30 |
| M109A6 Paladin | Alliert: US, NO, BE, IT, LV | 19 | 3 | 2 | 5 | 8 | 30 | 45 | 0,85 | 4 | 5 | 155 mm | 35 |
| AS-90 | Alliert: UK | 19 | 3 | 2 | 5 | 8 | 30 | 45 | 0,8 | 3 | 5 | 155 mm | 35 |
| 2S22 Bohdana | UA-prod | 18 | 3 | 1 | 1 | 8 | 40 | 60 | 0,8 | 2,5 | 5 | 155 mm | 31 |
| CAESAR | Alliert: FR, DK | 19 | 3 | 1 | 1 | 8 | 40 | 60 | 0,85 | 5 | 5 | 155 mm | 32 |
| Zuzana 2 | Alliert: SK | 20 | 3 | 1 | 2 | 9 | 40 | 60 | 0,85 | 5 | 4 | 155 mm | 33 |
| Krab | Alliert: PL | 21 | 4 | 2 | 5 | 9 | 40 | 45 | 0,85 | 6 | 5 | 155 mm | 39 |
| Archer | Alliert: SE | 21 | 3 | 1 | 2 | 9 | 40 | 65 | 0,85 | 8 | 3 | 155 mm | 34 |
| RCH 155 | Alliert: DE | 22 | 4 | 1 | 2 | 9 | 40 | 65 | 0,88 | 9 | 3 | 155 mm | 37 |
| PzH 2000 | Alliert: DE, NL, IT | 22 | 4 | 2 | 5 | 9 | 40 | 50 | 0,75 | 10 | 5 | 155 mm | 40 |

### Rakettartilleri

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BM-21 Grad | Arv begge, UA-prod, RU-prod | 20 | 1 | 1 | 0 | 4 | 20 | 60 | 0,85 | 1 | 3 | 122 mm rakett | 28 |
| RM-70 | Alliert: CZ | 21 | 1 | 1 | 2 | 4 | 20 | 60 | 0,85 | 0,5 | 3 | 122 mm rakett | 30 |
| APR-40 | Alliert: RO | 20 | 1 | 1 | 0 | 4 | 20 | 60 | 0,85 | 0,4 | 3 | 122 mm rakett | 28 |
| Tornado-G | RU-prod | 21 | 1 | 1 | 0 | 4 | 40 | 60 | 0,85 | 1 | 3 | 122 mm rakett | 30 |
| BM-27 Uragan | Arv begge | 24 | 2 | 1 | 0 | 5 | 35 | 60 | 0,8 | 0,8 | 4 | 220 mm rakett | 35 |
| Bureviy | UA-prod | 24 | 2 | 1 | 0 | 5 | 65 | 70 | 0,8 | 1,5 | 3 | 220 mm rakett | 35 |
| BM-30 Smertsj | Arv begge | 27 | 3 | 1 | 0 | 7 | 70 | 60 | 0,75 | 2 | 4 | 300 mm rakett | 40 |
| Vilkha-M | UA-prod | 26 | 6 | 1 | 0 | 12 | 120 | 60 | 0,85 | 4 | 3 | Missil | 45 |
| Tornado-S | RU-prod | 24 | 4 | 1 | 2 | 10 | 120 | 60 | 0,85 | 4 | 3 | Missil | 40 |
| TOS-1A | RU-prod | 30 | 2 | 2 | 20 | 6 | 8 | 40 | 0,8 | 3 | 3 | Termobarisk rakett | 46 |
| TOS-2 | RU-prod | 28 | 2 | 1 | 5 | 6 | 15 | 60 | 0,8 | 3 | 3 | Termobarisk rakett | 39 |
| HIMARS | Alliert: US | 25 | 8 | 1 | 2 | 15 | 80 | 70 | 0,95 | 5 | 3 | Missil | 48 |
| M270 MLRS | Alliert: UK, DE, FR, IT, NO | 26 | 8 | 1 | 4 | 15 | 80 | 50 | 0,9 | 5 | 3 | Missil | 49 |

### Panservern (per lag med 10 skudd)

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RPG-7 | Begge | 2 | 4 | 1 | 0 | 20 | 0,3 | 30 | 0,95 | 0,05 | 2 | Missil | 14 |
| AT4 | Alliert: SE, US, flere | 1 | 5 | 1 | 0 | 22 | 0,3 | 30 | 0,95 | 0,1 | 1 | Missil | 15 |
| Panzerfaust 3 | Alliert: DE | 1 | 6 | 1 | 0 | 26 | 0,6 | 30 | 0,95 | 0,2 | 2 | Missil | 17 |
| Carl Gustaf | Alliert: SE, flere | 2 | 6 | 1 | 0 | 25 | 1 | 30 | 0,95 | 0,3 | 2 | Missil | 18 |
| NLAW | Alliert: UK, SE | 1 | 7 | 1 | 0 | 35 | 0,8 | 30 | 0,95 | 0,4 | 1 | Missil | 20 |
| Konkurs | Arv begge | 1 | 8 | 2 | 0 | 30 | 4 | 30 | 0,85 | 0,3 | 2 | Missil | 24 |
| Metis-M | RU-prod | 1 | 8 | 2 | 0 | 30 | 2 | 30 | 0,85 | 0,3 | 2 | Missil | 23 |
| Corsar | UA-prod | 1 | 7 | 1 | 0 | 28 | 2,5 | 30 | 0,85 | 0,3 | 2 | Missil | 20 |
| MILAN | Alliert: FR, DE, IT | 1 | 8 | 2 | 0 | 30 | 3 | 30 | 0,85 | 0,4 | 2 | Missil | 24 |
| Stugna-P | UA-prod | 1 | 10 | 2 | 0 | 38 | 5 | 30 | 0,9 | 0,5 | 2 | Missil | 29 |
| Kornet | RU-prod | 1 | 11 | 2 | 0 | 40 | 5,5 | 30 | 0,9 | 0,6 | 2 | Missil | 31 |
| TOW | Alliert: US | 1 | 10 | 2 | 0 | 38 | 3,75 | 30 | 0,9 | 0,8 | 2 | Missil | 28 |
| Javelin | Alliert: US | 1 | 12 | 2 | 0 | 40 | 2,5 | 30 | 0,95 | 2 | 2 | Missil | 31 |
| Brimstone (fra bakken) | Alliert: UK | 1 | 12 | 1 | 0 | 40 | 12 | 50 | 0,9 | 2 | 2 | Missil | 31 |
| Sjturm-S | Arv RU | 1 | 9 | 3 | 8 | 32 | 5 | 50 | 0,8 | 0,8 | 2 | Missil | 30 |
| Khrizantema-S | RU-prod | 1 | 12 | 3 | 10 | 40 | 6 | 50 | 0,85 | 1,2 | 2 | Missil | 37 |

### Bombekastere

| System | Kilde | Myk | Hard | Forsvar | Panser | Gjennomtr. | Rekkevidde | Fart | Pålit. | Pris | Mannskap | Ammunisjon | KV |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 60 mm | Alliert: flere | 4 | 0 | 1 | 0 | 1 | 3 | 30 | 0,95 | 0,01 | 3 | 60 mm bombe | 8 |
| 82 mm | Begge | 6 | 0 | 1 | 0 | 2 | 4 | 30 | 0,95 | 0,02 | 4 | 82 mm bombe | 10 |
| 2B9 Vasiljok | Arv begge | 9 | 1 | 1 | 0 | 3 | 4 | 40 | 0,85 | 0,1 | 4 | 82 mm bombe | 15 |
| 120 mm (2B11, M120-15 Molot, M120) | Begge, alliert: US | 10 | 1 | 1 | 0 | 4 | 7 | 30 | 0,95 | 0,05 | 5 | 120 mm bombe | 17 |
| 2S9 Nona | Arv RU | 10 | 2 | 2 | 5 | 4 | 9 | 60 | 0,8 | 0,8 | 4 | 120 mm bombe | 22 |

### Infanteri (per 100 soldater)

| Type | Kilde | Myk | Hard | Forsvar | Pris | Trening (uker) | Merknad |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobiliserte | Begge | 5 | 1 | 7 | 0,4 | 6 | – |
| Kontraktsoldater | Begge | 6 | 1 | 8 | 0,5 | 8 | Standard, som i kapittel 7 |
| Stormgrupper | RU | 7 | 1 | 6 | 0,4 | 4 | +15 % infiltrasjon, store tap |
| Fanger (Storm-Z og Storm-V) | RU | 5 | 1 | 5 | 0,3 | 2 | Lav moral |
| Utenlandske rekrutter | RU | 5 | 1 | 7 | 0,4 | 4 | Diplomatisk kostnad (kapittel 14) |
| Luftbårne og marineinfanteri | Begge | 7 | 2 | 9 | 0,8 | 12 | – |
| Spesialstyrker | Begge | 9 | 2 | 9 | 2 | 26 | Brukes i spesialoperasjoner (kapittel 20) |
| Territorialforsvar | UA | 4 | 1 | 7 | 0,3 | 4 | – |
| Den internasjonale legionen | UA | 6 | 1 | 8 | 0,6 | 6 | – |
| Nordkoreanske soldater | Alliert: KP | 6 | 1 | 8 | 0,4 | 4 | +20 % tap til droner de første 60 dagene |

### Luftvern

Treffsjansen er per missil eller salve. Siste kolonne viser hva det koster å skyte ned én Shahed til 50 000 USD.

| System | Kilde | Rekkevidde (km) | Mot droner | Mot kryssermissiler | Mot ballistiske | Missiler per batteri | Pris batteri (mill. USD) | Pris per missil (USD) | Kostnad per nedskutt Shahed (USD) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Patriot | Alliert: US, DE, NL, RO | 100 | 95 % | 95 % | 85 % | 32 | 1100 | 4 000 000 | 4 210 526 |
| SAMP/T | Alliert: FR, IT | 100 | 90 % | 90 % | 70 % | 48 | 800 | 2 000 000 | 2 222 222 |
| NASAMS | Alliert: US, NO, CA | 30 | 90 % | 85 % | 0 % | 36 | 100 | 1 000 000 | 1 111 111 |
| IRIS-T SLM | Alliert: DE | 40 | 90 % | 90 % | 0 % | 24 | 150 | 400 000 | 444 444 |
| IRIS-T SLS | Alliert: DE | 12 | 85 % | 70 % | 0 % | 16 | 60 | 250 000 | 294 118 |
| Hawk | Alliert: US, ES | 40 | 80 % | 80 % | 10 % | 24 | 60 | 300 000 | 375 000 |
| Aspide | Alliert: ES, IT | 15 | 80 % | 70 % | 0 % | 12 | 40 | 300 000 | 375 000 |
| Crotale | Alliert: FR | 11 | 80 % | 70 % | 0 % | 8 | 30 | 250 000 | 312 500 |
| FrankenSAM (Buk med Sea Sparrow) | UA-prod, missiler fra US | 30 | 85 % | 75 % | 0 % | 16 | 50 | 500 000 | 588 235 |
| S-300P | Arv UA | 75 | 80 % | 80 % | 40 % | 32 | 300 | 1 000 000 | 1 250 000 |
| Buk-M1 | Arv UA | 35 | 80 % | 75 % | 10 % | 16 | 50 | 500 000 | 625 000 |
| S-125 Petsjora | Arv UA | 25 | 70 % | 60 % | 0 % | 16 | 20 | 200 000 | 285 714 |
| Osa-AKM | Arv begge | 10 | 60 % | 40 % | 0 % | 6 | 8 | 100 000 | 166 667 |
| Strela-10 | Arv begge | 5 | 55 % | 30 % | 0 % | 8 | 3 | 60 000 | 109 091 |
| Gepard (per salve) | Alliert: DE | 5 | 70 % | 40 % | 0 % | 40 | 15 | 2000 | 2857 |
| Skynex (per salve) | Alliert: DE | 4 | 80 % | 50 % | 0 % | 40 | 30 | 5000 | 6250 |
| Vampire | Alliert: US | 5 | 75 % | 20 % | 0 % | 16 | 5 | 30 000 | 40 000 |
| Avenger | Alliert: US | 5 | 60 % | 30 % | 0 % | 8 | 5 | 400 000 | 666 667 |
| Stinger | Alliert: US, DK, NL, DE | 5 | 60 % | 30 % | 0 % | 1 | 0,1 | 400 000 | 666 667 |
| Piorun | Alliert: PL | 6 | 65 % | 35 % | 0 % | 1 | 0,1 | 250 000 | 384 615 |
| Starstreak | Alliert: UK | 7 | 60 % | 40 % | 0 % | 1 | 0,1 | 300 000 | 500 000 |
| Mistral | Alliert: FR, NO, BE | 6 | 60 % | 40 % | 0 % | 1 | 0,1 | 300 000 | 500 000 |
| Igla | Arv begge | 5 | 50 % | 30 % | 0 % | 1 | 0,1 | 100 000 | 200 000 |
| ZU-23-2 (per salve) | Begge | 2,5 | 45 % | 15 % | 0 % | 50 | 0,05 | 300 | 667 |
| Mobile grupper med maskingevær | UA | 2 | 40 % | 10 % | 0 % | 50 | 0,05 | 100 | 250 |
| Avskjæringsdroner | UA-prod | 10 | 60 % | 0 % | 0 % | 1 | 0,01 | 3000 | 5000 |
| S-500 | RU-prod (få) | 250 | 80 % | 85 % | 90 % | 16 | 1000 | 10 000 000 | 12 500 000 |
| S-400 | RU-prod | 250 | 90 % | 90 % | 70 % | 32 | 500 | 2 000 000 | 2 222 222 |
| S-300V4 | RU-prod | 200 | 80 % | 85 % | 75 % | 24 | 400 | 2 000 000 | 2 500 000 |
| S-300PS og PM | Arv RU | 75 | 80 % | 80 % | 40 % | 32 | 200 | 1 000 000 | 1 250 000 |
| Buk-M3 | RU-prod | 70 | 85 % | 80 % | 20 % | 24 | 100 | 800 000 | 941 176 |
| Buk-M2 | RU-prod | 50 | 85 % | 75 % | 15 % | 16 | 80 | 600 000 | 705 882 |
| Tor-M2 | RU-prod | 15 | 90 % | 70 % | 0 % | 16 | 25 | 200 000 | 222 222 |
| Pantsir-S1 | RU-prod | 20 | 85 % | 70 % | 0 % | 12 | 15 | 100 000 | 117 647 |
| Pantsir-SM | RU-prod | 30 | 90 % | 75 % | 0 % | 12 | 20 | 150 000 | 166 667 |
| Verba | RU-prod | 6 | 60 % | 35 % | 0 % | 1 | 0,1 | 150 000 | 250 000 |

### Fly

| System | Kilde | Luft | Bakke | Forsvar | Rekkevidde (km) | Pålit. | Pris (mill. USD) | Bærer og rolle |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MiG-29 | Arv UA, alliert: PL, SK | 7 | 4 | 4 | 700 | 0,75 | 30 | Luftkamp, HARM, JDAM-ER |
| Su-27 | Arv UA | 8 | 3 | 4 | 1500 | 0,75 | 35 | Luftkamp, avskjæring av kryssermissiler |
| Su-24M | Arv begge | 2 | 8 | 3 | 1300 | 0,7 | 25 | Storm Shadow og SCALP (UA), Kh-31 og bomber (RU) |
| Su-25 | Arv begge | 1 | 7 | 5 | 750 | 0,8 | 12 | Nærstøtte med raketter |
| L-39 | Arv UA | 2 | 2 | 2 | 600 | 0,85 | 3 | Jakt på Shahed |
| Lette fly mot droner (Yak-52) | UA | 1 | 0 | 1 | 300 | 0,9 | 0,2 | Jakt på rekognoseringsdroner |
| F-16 MLU | Alliert: NL, DK, NO, BE | 9 | 7 | 5 | 1200 | 0,85 | 40 | AIM-9 og AIM-120, JDAM, avskjæring |
| Mirage 2000-5F | Alliert: FR | 8 | 6 | 5 | 1200 | 0,85 | 35 | Som F-16, færre fly |
| ASC 890 (luftbåren radar) | Alliert: SE | 0 | 0 | 2 | 1500 | 0,85 | 100 | Bedre oversikt for luftvern og fly |
| Gripen E | Alliert: SE (bare ved avtale, fra 2028 i spillet) | 10 | 8 | 6 | 1500 | 0,9 | 85 | Krever opplæring og avtale (kapittel 45) |
| Su-34 | RU-prod | 5 | 9 | 5 | 1100 | 0,8 | 50 | Glidebomber, Kh-38 |
| Su-35S | RU-prod | 10 | 5 | 6 | 1600 | 0,85 | 60 | R-77 og R-37M |
| Su-30SM2 | RU-prod | 9 | 6 | 5 | 1500 | 0,8 | 50 | Fleksibelt |
| Su-57 | RU-prod (få) | 11 | 7 | 7 | 1500 | 0,7 | 80 | Kh-69 fra trygg avstand |
| MiG-31BM og K | Arv RU, RU-prod | 8 | 2 | 5 | 1450 | 0,75 | 50 | R-37M, Kinzhal |
| Su-25SM3 | RU-prod | 1 | 7 | 5 | 750 | 0,8 | 15 | Nærstøtte |
| Tu-22M3 | Arv RU | 0 | 8 | 3 | 2400 | 0,7 | 100 | Kh-22 og Kh-32 |
| Tu-95MS | Arv RU | 0 | 7 | 2 | 6500 | 0,75 | 150 | Kh-101 fra trygg avstand |
| Tu-160 | Arv RU, RU-prod | 0 | 8 | 3 | 7000 | 0,7 | 250 | Kh-101 og Kh-555 |
| A-50U (luftbåren radar) | Arv RU | 0 | 0 | 2 | 2000 | 0,75 | 350 | Bedre oversikt for russisk luftvern og fly |

### Helikoptre

| System | Kilde | Luft | Bakke | Forsvar | Rekkevidde (km) | Pålit. | Pris (mill. USD) | Rolle |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mi-2 | Arv UA | 0 | 2 | 1 | 300 | 0,8 | 1 | Transport og evakuering |
| Mi-8 og Mi-17 | Arv begge, RU-prod, alliert: US, CZ | 1 | 3 | 3 | 450 | 0,8 | 8 | Transport, raketter |
| Mi-24 og Mi-35 | Arv begge, alliert: CZ, MK | 2 | 6 | 5 | 450 | 0,75 | 12 | Nærstøtte |
| Mi-28N | RU-prod | 2 | 8 | 5 | 450 | 0,78 | 18 | Panserjakt |
| Ka-52 | RU-prod | 3 | 9 | 5 | 460 | 0,78 | 20 | Panserjakt med Vikhr |

### Droner

| System | Kilde | Type | Rekkevidde (km) | Virkning (1–10) | Sårbar for EK | Pris (USD) | Gjenbruk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kommersiell drone (Mavic og lignende) | Begge | Rekognosering | 5 | 0 | Ja | 2000 | Ja |
| FPV-drone | Begge | Angrep | 15 | 3 | Ja | 500 | Nei |
| Fiberoptisk FPV | Begge | Angrep | 20 | 3 | Nei | 1500 | Nei |
| Tung bomberdrone (Baba Jaga) | UA-prod | Angrep om natten | 10 | 4 | Delvis | 15 000 | Ja |
| Avskjæringsdrone | UA-prod | Mot droner | 25 | 3 | Delvis | 3000 | Nei |
| Leleka-100 | UA-prod | Rekognosering | 40 | 0 | Delvis | 30 000 | Ja |
| Shark | UA-prod | Rekognosering | 60 | 0 | Delvis | 150 000 | Ja |
| Bayraktar TB2 | Alliert: TR | Angrep og rekognosering | 150 | 5 | Delvis | 5 000 000 | Ja |
| Ljutyj | UA-prod | Langtrekkende angrep | 1000 | 6 | Delvis | 200 000 | Nei |
| FP-1 | UA-prod | Langtrekkende angrep | 1600 | 6 | Delvis | 55 000 | Nei |
| Maritim drone (Magura, Sea Baby) | UA-prod | Mot skip og havner | 800 | 8 | Delvis | 250 000 | Nei |
| Orlan-10 | RU-prod | Rekognosering for artilleri | 120 | 0 | Delvis | 100 000 | Ja |
| Zala | RU-prod | Rekognosering | 50 | 0 | Delvis | 50 000 | Ja |
| Molnija | RU-prod | Angrep | 40 | 4 | Ja | 2000 | Nei |
| Lancet | RU-prod | Angrep | 40 | 5 | Delvis | 35 000 | Nei |
| Shahed / Geran-2 | RU-prod, alliert: IR | Langtrekkende angrep | 2000 | 6 | Delvis | 50 000 | Nei |
| Geran-3 (jet) | RU-prod | Langtrekkende angrep | 2500 | 6 | Delvis | 150 000 | Nei |
| Gerbera | RU-prod | Lokkedrone | 600 | 0 | Delvis | 10 000 | Nei |
| Orion | RU-prod | Angrep og rekognosering | 250 | 5 | Delvis | 5 000 000 | Ja |
| Mohajer-6 | Alliert: IR | Angrep og rekognosering | 200 | 4 | Delvis | 2 000 000 | Ja |

### Missiler, glidebomber og langtrekkende våpen

Vanskelighet gir hvor mye treffsjansen til luftvernet reduseres: 10 betyr at bare de beste systemene har en sjanse.

| System | Kilde | Type | Rekkevidde (km) | Skade (1–10) | Vanskelighet (1–10) | Pris (USD) |
| --- | --- | --- | --- | --- | --- | --- |
| GMLRS | Alliert: US | Styrt rakett | 80 | 4 | 7 | 150 000 |
| ATACMS | Alliert: US | Ballistisk | 300 | 6 | 8 | 1 500 000 |
| Storm Shadow / SCALP | Alliert: UK, FR | Kryssermissil | 250 | 7 | 6 | 2 500 000 |
| ERAM | Alliert: US (fra 2025) | Kryssermissil | 450 | 5 | 5 | 500 000 |
| GLSDB | Alliert: US | Glidebombe fra bakken | 150 | 4 | 4 | 200 000 |
| JDAM-ER | Alliert: US | Glidebombe | 70 | 5 | 4 | 50 000 |
| Hammer AASM | Alliert: FR | Glidebombe | 70 | 5 | 4 | 300 000 |
| AGM-88 HARM | Alliert: US | Mot radar | 150 | 3 | 6 | 800 000 |
| Harpoon | Alliert: DK, UK, US | Mot skip | 120 | 7 | 5 | 1 500 000 |
| Neptun | UA-prod | Kryssermissil | 300 | 6 | 5 | 1 000 000 |
| Langt Neptun | UA-prod | Kryssermissil | 1000 | 5 | 5 | 1 500 000 |
| Flamingo (FP-5) | UA-prod | Kryssermissil | 3000 | 9 | 4 | 600 000 |
| Palianytsia | UA-prod | Dronemissil | 650 | 4 | 4 | 600 000 |
| Peklo | UA-prod | Dronemissil | 700 | 4 | 4 | 500 000 |
| Tochka-U | Arv begge | Ballistisk | 120 | 5 | 6 | 1 000 000 |
| Sapsan | UA-prod (i utvikling, fra 2027 i spillet) | Ballistisk | 500 | 7 | 8 | 3 000 000 |
| Iskander-M | RU-prod | Ballistisk | 500 | 8 | 8 | 3 000 000 |
| Iskander-K | RU-prod | Kryssermissil | 500 | 7 | 6 | 2 000 000 |
| KN-23 | Alliert: KP | Ballistisk | 600 | 8 | 7 | 2 000 000 |
| Fath-360 | Alliert: IR | Ballistisk | 120 | 4 | 6 | 500 000 |
| Kinzhal | RU-prod | Aeroballistisk | 2000 | 9 | 9 | 10 000 000 |
| Zirkon | RU-prod (få) | Hypersonisk | 1000 | 8 | 9 | 10 000 000 |
| Kalibr | RU-prod | Kryssermissil | 1500 | 6 | 5 | 2 000 000 |
| Kh-101 | RU-prod | Kryssermissil | 2500 | 7 | 6 | 10 000 000 |
| Kh-555 | Arv RU | Kryssermissil | 2000 | 6 | 5 | 3 000 000 |
| Kh-22 og Kh-32 | Arv RU, RU-prod | Mot skip, brukt mot land | 600 | 9 | 7 | 1 000 000 |
| Kh-59MK2 | RU-prod | Kryssermissil | 290 | 6 | 5 | 1 000 000 |
| P-800 Oniks | RU-prod | Mot skip, brukt mot land | 600 | 7 | 7 | 2 000 000 |
| Kh-31P | RU-prod | Mot radar | 110 | 3 | 6 | 500 000 |
| Kh-38 | RU-prod | Luft til bakke | 40 | 5 | 5 | 300 000 |
| S-300-missil mot bakkemål | Arv RU | Ballistisk | 150 | 5 | 6 | 1 000 000 |
| FAB-250 og FAB-500 med glidesett | RU-prod | Glidebombe | 60 | 5 | 3 | 30 000 |
| FAB-1500 med glidesett | RU-prod | Glidebombe | 60 | 8 | 3 | 50 000 |
| FAB-3000 med glidesett | RU-prod | Glidebombe | 50 | 10 | 3 | 80 000 |
| ODAB (termobarisk) med glidesett | RU-prod | Glidebombe | 50 | 7 | 3 | 60 000 |

### Ammunisjon

Vekten er med drivladning og emballasje og brukes av logistikken (kapittel 42).

| Type | Kilde | Pris per stk (USD) | Vekt (kg) | Merknad |
| --- | --- | --- | --- | --- |
| 122 mm granat | Begge, alliert: flere | 1000 | 40 | – |
| 152 mm granat | Begge, alliert: tsjekkisk initiativ | 1500 | 60 | – |
| 152 mm granat fra Nord-Korea | Alliert: KP | 800 | 60 | 20 % blindgjengere |
| 152 mm Krasnopol | RU-prod | 50 000 | 70 | Laserstyrt |
| 155 mm granat | UA-prod (fra 2024), alliert | 4000 | 60 | – |
| 155 mm Excalibur | Alliert: US | 100 000 | 60 | GPS-styrt, sårbar for EK |
| 105 mm granat | Alliert | 1000 | 30 | – |
| 203 mm granat | Arv begge | 3000 | 140 | – |
| 240 mm bombe | Arv RU | 5000 | 160 | – |
| 122 mm rakett | Begge, alliert | 1000 | 70 | – |
| 220 mm rakett | Begge | 15 000 | 300 | – |
| 300 mm rakett | Begge | 50 000 | 800 | – |
| Termobarisk rakett (TOS) | RU-prod | 20 000 | 200 | – |
| 125 mm stridsvognammunisjon | Begge | 3000 | 30 | – |
| 120 mm stridsvognammunisjon | Alliert | 6000 | 30 | – |
| 115 mm og 100 mm stridsvognammunisjon | Arv RU | 1500 | 25 | – |
| 105 mm stridsvognammunisjon | Alliert | 3000 | 25 | – |
| 120 mm bombe | Begge | 800 | 20 | – |
| 82 mm bombe | Begge | 200 | 4 | – |
| 60 mm bombe | Alliert | 100 | 2 | – |

### Elektronisk krigføring

| System | Kilde | Virkning | Rekkevidde (km) | Pris (mill. USD) |
| --- | --- | --- | --- | --- |
| Krasukha-4 | RU-prod | Forstyrrer radar på fly og droner | 300 | 50 |
| Pole-21 | RU-prod | Forstyrrer GPS | 80 | 2 |
| R-330Zh Zjitel | RU-prod | Forstyrrer samband og GPS | 25 | 3 |
| Borisoglebsk-2 | RU-prod | Forstyrrer samband | 30 | 5 |
| Sjipovnik-Aero | RU-prod | Tar over og slår ut droner | 10 | 1 |
| Bukovel-AD | UA-prod | Mot droner | 20 | 1 |
| Pokrova | UA-prod | Falske GPS-signaler mot Shahed og missiler | Hele landet | 5 |
| Lokal dronejammer | Begge | −30 % FPV-treff | 0,5 | 0,005 |
| Dronevarsler | Begge | −15 % tap til droner | 1 | 0,0005 |
| EK på kjøretøy | Begge | −20 % dronetap | 0,2 | 0,01 |

## Lager ved start (scenarios/\*.json)

Tabellene viser hvor mange av hvert system hver side har i avdelingene ved start av hvert scenario. Russisk lager på lagerbasene står i en egen tabell. Navnene viser til våpenlisten over. Kolonnene svarer til scenariene i kapittel 6: Invasjonen (feb. 2022), Motoffensivene (sep. 2022), Sommeroffensiven (jun. 2023), Utmattelseskrigen (jan. 2024) og Forhandlinger under ild (nov. 2026).

### Regler

- **Opptakt (november 2021)** bruker samme tall som februar 2022, men avdelingene står i garnison og må marsjere ut.
- **Sandkasse** bruker tallene fra februar 2022, som generatoren endrer med opptil ±30 % (kapittel 6).
- **Systemer som ikke står her,** starter med 0 hvis de er allierte, og ellers med en andel av lageret i kapittel 38.
- **Ankerne er stridsvognene,** fordi de er best dokumentert: tall fra Military Balance før krigen, satellittelling av russiske lagerbaser og tapene Oryx har dokumentert. Alt annet er anslag avledet fra totalene i kapittel 38 og kjente leveranser.
- **Fangede russiske systemer** brukes av Ukraina med verdiene til systemet i våpenlisten.
- **Russisk lager** er tellingen av lagerbasene. Bare en del kan settes i stand: rundt 55 % av T-72 og T-80, rundt 40 % av T-62 og T-55, og ingen T-64 (fabrikken er i Kharkiv). Overhaling bruker verkstedskapasitet på samme måte som en produksjonslinje.
- **Ikke alle står ved fronten.** Scenarioet plasserer rundt to tredeler av de russiske avdelingene i Ukraina eller ved grensen. Resten er i Fjernøsten, til trening eller under overhaling.
- Totalen for russiske stridsvogner i februar 2022 (3 330) inkluderer marineinfanteriet og de luftbårne styrkene. Kapittel 38 viser bare landstyrkene (2 840).

### Ukraina: stridsvogner

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| T-64BV (også modell 2017) | 620 | 560 | 450 | 400 | 280 |
| T-64BM Bulat | 100 | 80 | 60 | 50 | 30 |
| T-64B (overhalt fra lager) | 0 | 80 | 120 | 110 | 70 |
| T-72AV og T-72B1 (verdiene til T-72B) | 100 | 80 | 60 | 50 | 30 |
| T-72AMT | 33 | 30 | 35 | 35 | 25 |
| T-80BV | 28 | 30 | 35 | 35 | 25 |
| T-84 Oplot | 5 | 5 | 5 | 5 | 5 |
| Fangede russiske (T-72B, T-72B3, T-80BV) | 0 | 150 | 250 | 220 | 120 |
| T-72M1 og PT-91 Twardy | 0 | 230 | 230 | 200 | 100 |
| T-72EA | 0 | 0 | 60 | 80 | 50 |
| Leopard 1A5 | 0 | 0 | 10 | 40 | 90 |
| Leopard 2A4 | 0 | 0 | 60 | 55 | 35 |
| Leopard 2A5 / Strv 122 | 0 | 0 | 10 | 8 | 5 |
| Leopard 2A6 | 0 | 0 | 21 | 15 | 8 |
| M1A1 Abrams | 0 | 0 | 0 | 31 | 40 |
| Challenger 2 | 0 | 0 | 14 | 14 | 8 |
| AMX-10 RC | 0 | 0 | 38 | 30 | 15 |
| **Sum** | **886** | **1 245** | **1 458** | **1 378** | **936** |

Ukrainsk lager av stridsvogner:

| Lager | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| T-64 | 578 | 400 | 250 | 200 | 100 |
| T-72 | 500 | 300 | 150 | 100 | 30 |
| T-80 | 34 | 20 | 10 | 5 | 0 |
| T-55 | 20 | 20 | 20 | 20 | 20 |

### Ukraina: pansrede kjøretøy

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| BMP-1 | 300 | 350 | 500 | 450 | 300 |
| BMP-2 | 650 | 550 | 500 | 450 | 300 |
| BTR-4 Bucefal | 150 | 120 | 120 | 110 | 80 |
| BTR-3 | 50 | 45 | 40 | 35 | 25 |
| BTR-80 | 300 | 250 | 230 | 200 | 150 |
| BTR-70 | 400 | 330 | 280 | 230 | 150 |
| MT-LB | 600 | 550 | 550 | 500 | 400 |
| Kozak-2 og Varta | 200 | 250 | 400 | 500 | 700 |
| Fangede russiske (BMP-2, BMP-3, BTR-82A) | 0 | 300 | 450 | 400 | 250 |
| M2 Bradley | 0 | 0 | 109 | 186 | 200 |
| CV90 | 0 | 0 | 50 | 50 | 90 |
| Marder 1A3 | 0 | 0 | 40 | 80 | 90 |
| Stryker | 0 | 0 | 90 | 189 | 150 |
| M113 | 0 | 200 | 400 | 600 | 600 |
| MRAP (alle typer) | 0 | 300 | 600 | 800 | 900 |
| Andre (BMD-1, BMD-2 og eldre spaningskjøretøy) | 220 | 180 | 150 | 120 | 80 |
| **Sum** | **2 870** | **3 425** | **4 509** | **4 900** | **4 465** |

### Ukraina: artilleri og rakettartilleri

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| 2S1 Gvozdika | 290 | 250 | 230 | 200 | 150 |
| 2S3 Akatsija | 250 | 210 | 180 | 160 | 110 |
| 2S5 Giatsint-S | 18 | 15 | 15 | 12 | 8 |
| 2S19 Msta-S | 35 | 30 | 25 | 20 | 15 |
| 2S7 Pion | 96 | 90 | 85 | 80 | 50 |
| 2A36 Giatsint-B | 70 | 60 | 55 | 50 | 35 |
| 2A65 Msta-B | 50 | 45 | 40 | 35 | 25 |
| D-20 | 128 | 110 | 100 | 90 | 60 |
| D-30 | 60 | 120 | 150 | 140 | 100 |
| DANA | 0 | 0 | 10 | 20 | 20 |
| M777 | 0 | 110 | 180 | 170 | 130 |
| M109A6 Paladin | 0 | 20 | 100 | 150 | 180 |
| PzH 2000 | 0 | 15 | 30 | 28 | 25 |
| CAESAR | 0 | 18 | 30 | 49 | 80 |
| Krab | 0 | 18 | 60 | 75 | 80 |
| AS-90 | 0 | 0 | 30 | 25 | 15 |
| Archer | 0 | 0 | 8 | 8 | 20 |
| Zuzana 2 | 0 | 8 | 16 | 16 | 30 |
| FH70 | 0 | 20 | 40 | 40 | 35 |
| M119 og L119 | 0 | 40 | 100 | 100 | 80 |
| 2S22 Bohdana | 0 | 2 | 15 | 40 | 250 |
| BM-21 Grad | 200 | 180 | 170 | 160 | 120 |
| RM-70 | 0 | 20 | 40 | 40 | 30 |
| APR-40 | 0 | 0 | 20 | 20 | 15 |
| BM-27 Uragan | 70 | 60 | 55 | 50 | 35 |
| Bureviy | 5 | 5 | 10 | 15 | 20 |
| BM-30 Smertsj | 75 | 65 | 60 | 55 | 40 |
| Vilkha-M | 10 | 10 | 15 | 20 | 30 |
| HIMARS | 0 | 16 | 38 | 39 | 45 |
| M270 MLRS | 0 | 10 | 20 | 25 | 20 |
| Bombekastere 120 mm (2B11, M120-15 Molot) | 600 | 700 | 900 | 1 000 | 1 100 |
| **Sum** | **1 957** | **2 247** | **2 827** | **2 932** | **2 953** |

### Ukraina: luftvern og fly

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Patriot (batterier) | 0 | 0 | 2 | 3 | 8 |
| SAMP/T (batterier) | 0 | 0 | 1 | 1 | 2 |
| IRIS-T SLM (batterier) | 0 | 1 | 3 | 4 | 12 |
| NASAMS (batterier) | 0 | 0 | 4 | 6 | 8 |
| Hawk (batterier) | 0 | 0 | 4 | 6 | 6 |
| S-300P (batterier) | 35 | 30 | 25 | 20 | 12 |
| Buk-M1 (batterier) | 17 | 14 | 12 | 10 | 6 |
| Osa-AKM (kjøretøy) | 20 | 18 | 16 | 14 | 10 |
| Gepard (kjøretøy) | 0 | 15 | 52 | 55 | 70 |
| MiG-29 | 50 | 35 | 35 | 30 | 20 |
| Su-27 | 30 | 20 | 18 | 15 | 12 |
| Su-24M | 14 | 10 | 10 | 8 | 5 |
| Su-25 | 17 | 12 | 12 | 10 | 6 |
| F-16 MLU | 0 | 0 | 0 | 0 | 40 |
| Mirage 2000-5F | 0 | 0 | 0 | 0 | 8 |
| Mi-24 og Mi-35 | 30 | 25 | 30 | 25 | 20 |
| Mi-8 og Mi-17 | 100 | 90 | 100 | 100 | 90 |
| Bayraktar TB2 | 12 | 20 | 10 | 5 | 0 |

### Russland: stridsvogner

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| T-72B3 og T-72B3M | 1 200 | 900 | 800 | 850 | 1 100 |
| T-72B | 900 | 500 | 350 | 350 | 150 |
| T-80BV og T-80U | 730 | 450 | 300 | 300 | 80 |
| T-80BVM | 100 | 80 | 120 | 180 | 280 |
| T-90A | 350 | 250 | 180 | 150 | 60 |
| T-90M | 50 | 60 | 120 | 200 | 500 |
| T-62M | 0 | 60 | 130 | 70 | 150 |
| T-55 | 0 | 0 | 0 | 0 | 30 |
| **Sum** | **3 330** | **2 300** | **2 000** | **2 100** | **2 350** |

Russisk lager på lagerbasene (satellittelling):

| Lager | Slutten av 2021 | Sep. 2022 | Jun. 2023 | Slutten av 2023 | Tidlig 2026 |
| --- | --- | --- | --- | --- | --- |
| T-55 | 350 | 350 | 300 | 250 | 112 |
| T-62 | 1 900 | 1 850 | 1 500 | 1 250 | 784 |
| T-64 (kan ikke overhales i Russland) | 500 | 500 | 490 | 470 | 449 |
| T-72 og T-72A | 1 250 | 1 220 | 1 050 | 900 | 452 |
| T-72B | 1 642 | 1 500 | 1 100 | 800 | 188 |
| T-80B og T-80BV | 1 500 | 1 400 | 1 100 | 800 | 141 |
| T-80U | 200 | 180 | 160 | 196 | 0 |
| **Sum** | **7 342** | **7 000** | **5 700** | **4 666** | **2 126** |

### Russland: pansrede kjøretøy

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| BMP-1 | 500 | 800 | 1 200 | 1 300 | 800 |
| BMP-2 | 3 000 | 2 400 | 2 000 | 2 000 | 1 500 |
| BMP-3 | 600 | 450 | 400 | 450 | 500 |
| BMD-2 | 700 | 500 | 400 | 400 | 300 |
| BMD-4M | 400 | 300 | 250 | 250 | 250 |
| BTR-82A | 1 600 | 1 400 | 1 300 | 1 400 | 1 500 |
| BTR-80 | 1 500 | 1 300 | 1 200 | 1 200 | 1 000 |
| MT-LB | 2 000 | 2 300 | 2 600 | 2 800 | 2 600 |
| Tigr | 600 | 550 | 500 | 500 | 450 |
| Typhoon-K | 400 | 380 | 380 | 400 | 450 |
| **Sum** | **11 300** | **10 380** | **10 230** | **10 700** | **9 350** |

### Russland: artilleri og rakettartilleri

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| 2S1 Gvozdika | 300 | 250 | 250 | 300 | 250 |
| 2S3 Akatsija | 800 | 600 | 500 | 550 | 400 |
| 2S5 Giatsint-S | 100 | 80 | 70 | 60 | 50 |
| 2S19 Msta-S og 2S19M2 | 800 | 700 | 650 | 700 | 600 |
| 2S7 Pion | 60 | 70 | 80 | 80 | 60 |
| 2S4 Tjulpan | 30 | 30 | 30 | 25 | 20 |
| 2S35 Koalitsija-SV | 0 | 0 | 0 | 0 | 10 |
| 2S43 Malva | 0 | 0 | 0 | 10 | 80 |
| 2A65 Msta-B | 750 | 650 | 600 | 800 | 900 |
| 2A36 Giatsint-B | 150 | 150 | 200 | 250 | 250 |
| D-30 | 400 | 500 | 700 | 800 | 700 |
| BM-21 Grad | 550 | 500 | 450 | 500 | 450 |
| Tornado-G | 200 | 220 | 250 | 300 | 350 |
| BM-27 Uragan | 200 | 170 | 150 | 130 | 100 |
| BM-30 Smertsj | 100 | 90 | 80 | 70 | 60 |
| Tornado-S | 50 | 60 | 80 | 100 | 150 |
| TOS-1A | 40 | 45 | 50 | 60 | 70 |
| TOS-2 | 0 | 0 | 5 | 15 | 40 |
| Bombekastere og 2S9 Nona | 170 | 200 | 300 | 400 | 500 |
| **Sum** | **4 700** | **4 315** | **4 445** | **5 150** | **5 040** |

### Russland: luftvern og fly

| System | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| S-400 (divisjoner) | 56 | 55 | 52 | 50 | 55 |
| S-300PS og PM (divisjoner) | 50 | 48 | 45 | 42 | 35 |
| S-300V4 (divisjoner) | 10 | 10 | 9 | 8 | 8 |
| Buk-M2 og M3 (batterier) | 40 | 38 | 36 | 35 | 35 |
| Tor-M2 (kjøretøy) | 120 | 115 | 110 | 115 | 130 |
| Pantsir (kjøretøy) | 200 | 195 | 190 | 190 | 210 |
| Su-34 | 125 | 110 | 105 | 100 | 95 |
| Su-35S | 110 | 105 | 102 | 100 | 110 |
| Su-30SM og SM2 | 120 | 115 | 110 | 110 | 115 |
| Su-25 | 190 | 170 | 165 | 160 | 150 |
| Su-24M | 70 | 65 | 60 | 55 | 45 |
| MiG-31BM og K | 130 | 128 | 125 | 120 | 115 |
| Su-57 | 12 | 15 | 20 | 25 | 35 |
| MiG-29SMT, Su-27 og Su-27SM3 | 200 | 190 | 185 | 180 | 170 |
| Tu-22M3 | 60 | 58 | 56 | 52 | 45 |
| Tu-95MS | 55 | 55 | 54 | 54 | 45 |
| Tu-160 | 16 | 16 | 16 | 16 | 15 |
| A-50U | 9 | 9 | 9 | 7 | 6 |
| Ka-52 | 100 | 75 | 70 | 65 | 60 |
| Mi-28N | 100 | 85 | 80 | 75 | 70 |

### Missiler på lager i februar 2022

| Missil | Side | Lager | Produksjon per måned (2023) |
| --- | --- | --- | --- |
| Iskander-M | RU | 900 | 40 |
| Iskander-K | RU | 300 | 10 |
| Kalibr | RU | 500 | 30 |
| Kh-101 | RU | 450 | 50 |
| Kh-555 | RU | 200 | 0 (bare lager) |
| Kh-22 og Kh-32 | RU | 300 | 5 |
| Kinzhal | RU | 50 | 10 |
| P-800 Oniks | RU | 300 | 10 |
| Tochka-U | RU | 200 | 0 |
| Shahed / Geran-2 | RU | 0 | Fra Iran fra høsten 2022, egen produksjon fra 2023 |
| Tochka-U | UA | 300 | 0 |
| Neptun | UA | 20 | 2 |

### Kalibrering mot tapene

I historisk modus skal simuleringen gi omtrent de samme tapene av stridsvogner som Oryx har dokumentert (±30 %). Oryx teller bare tap med bilde eller video, så de faktiske tapene er høyere. Simuleringen teller derfor også tap uten bevis, og sammenligner bare de «dokumenterte» med tabellen.

| Tidspunkt | Russiske stridsvogner tapt (Oryx) | Ukrainske stridsvogner tapt (Oryx) |
| --- | --- | --- |
| Begynnelsen av september 2022 | Rundt 1 000 | Ikke kalibrert |
| Slutten av mai 2023 | Rundt 2 000 | Ikke kalibrert |
| Januar 2024 | Rundt 2 650 | Rundt 730 |
| Begynnelsen av 2025 | Rundt 3 800 | Rundt 1 100 |
| September 2026 | Rundt 4 400 | Ikke kalibrert |

### Format

```json
{
  "scenario": "2022-02",
  "stocks": {
    "UA": { "t64bv": { "active": 620, "storage": 578 }, "bm21": { "active": 200 } },
    "RU": { "t72b3": { "active": 1200 }, "t80bv": { "active": 730, "storage": 1500 } }
  },
  "source": "estimate_anchored_on_tanks"
}
```

## Slagorden ved start (scenarios/\*.json)

Her fordeles lageret over på formasjoner, slik at kartet har enheter med riktig utstyr fra første tick. Malene bygger på bataljonene i kapittel 3, og summene stemmer med Lager ved start over. Kapittel 6 beskriver hva som står hvor, og denne seksjonen gir tallene.

### Regler

- **Hver formasjon har mal, område, bemanning og utstyrsgrad.** Bemanning gjelder menn, og utstyrsgrad gjelder kjøretøy og skyts. De er skilt fordi de russiske bataljonsgruppene i 2022 hadde fullt utstyr, men for lite infanteri.
- **Lasteren fyller utstyret fra Lager ved start.** Formasjonene ved fronten fylles først og reservene sist. Foretrukne modeller brukes først, deretter andre modeller i samme kategori.
- **Det som blir igjen, er bakre lager.** Ukraina bruker det til erstatninger. For Russland er det også avdelinger i Russland utenfor kartet, som kan flyttes inn med jernbane på 7–14 dager.
- **Russland bruker bataljonsgrupper i 2022.** Fra juni 2023 bruker Russland regimenter, brigader og divisjoner, og fokuset Fra bataljonsgrupper til divisjoner regnes som tatt i de scenariene.
- **Ukrainas korps i 2026:** brigadene i tabellen fordeles på 18 korps (2 i Nasjonalgarden), og hver korpsstab har sin sektor (kapittel 6).
- **Territorialbrigader har ingen tunge våpen,** så utstyrsgraden deres er alltid 0 %.
- **De russiskstyrte styrkene i Donetsk og Luhansk (1. og 2. armékorps)** har eget lager: rundt 300 stridsvogner, 700 pansrede kjøretøy og 500 skyts (anslag). Lageret slås sammen med det russiske når korpsene blir en del av den russiske hæren i 2023.
- **Formasjoner skrevet som «4 MEK22 (90/80)»** er fire like formasjoner med 90 % utstyr og 80 % bemanning. Navnene hentes fra eksempellisten, og deretter fra unit-names.json.
- **Alt er anslag** (source: 'estimate') og skal kvalitetssikres slik kapittel 6 sier.

### Utstyr per mal

Tallene gjelder ved 100 % utstyrsgrad. Artilleri er rørartilleri og rakettartilleri sammen. Bombekastere fordeles i tillegg med 6 per kampbataljon der lageret har nok.

| Kode | Mal | Side | Bataljoner | Stridsvogner | Pansrede | Artilleri | Luftvern | Menn |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MEK22 | Mekanisert brigade 2022 | Ukraina | 3 mek, 1 stv, 2 rør, 1 rakett, luftvern og støtte | 31 | 120 | 48 | 12 | 4 500 |
| SV22 | Stridsvognbrigade 2022 | Ukraina | 3 stv, 1 mek, 1 rør, 1 rakett (redusert), luftvern og støtte | 93 | 40 | 30 | 12 | 2 900 |
| MOT22 | Motorisert brigade 2022 | Ukraina | 3 mot, 1 stv (redusert), 1 rør, 1 rakett (redusert), luftvern | 10 | 90 | 30 | 12 | 3 000 |
| FJELL | Fjellangrepsbrigade | Ukraina | 3 mek, 1 stv, 1 rør, 1 rakett (redusert), luftvern | 31 | 120 | 30 | 12 | 3 500 |
| LA22 | Luftangrepsbrigade 2022 | Ukraina | 3 luftangrep, 1 stv (redusert), 1 rør, luftvern | 10 | 100 | 18 | 12 | 2 500 |
| MAR | Marineinfanteribrigade | Ukraina | 3 marineinfanteri, 1 stv, 1 rør, 1 rakett (redusert), luftvern | 31 | 120 | 30 | 12 | 3 000 |
| ART | Artilleribrigade | Ukraina | 3 rør, panservern | 0 | 20 | 54 | 0 | 1 500 |
| RAK | Rakettartilleribrigade | Ukraina | 4 rakett | 0 | 0 | 48 | 0 | 1 200 |
| TER | Territorialbrigade | Ukraina | 5 territorialforsvar, ingeniør, logistikk | 0 | 0 | 0 | 0 | 2 800 |
| NG | Nasjonalgarde-brigade | Ukraina | 3 mot (lette), 1 stv (redusert), 1 rør, luftvern | 10 | 60 | 18 | 4 | 2 000 |
| SVBN | Separat stridsvognbataljon | Ukraina | 1 stv | 31 | 0 | 0 | 0 | 200 |
| MEK23 | Mekanisert brigade 2023 (vestlig utstyr) | Ukraina | Som Mekanisert brigade 2022, pluss 1 drone | 31 | 120 | 48 | 12 | 4 800 |
| STORM23 | Stormbrigade 2023 | Ukraina | Se kapittel 3 | 31 | 20 | 18 | 4 | 3 000 |
| TMEK25 | Tung mekanisert brigade 2025 | Ukraina | 3 mek, 2 stv, 2 rør, 1 rakett, 2 drone, EK, luftvern | 62 | 120 | 48 | 12 | 5 000 |
| MEK25 | Mekanisert brigade 2025 | Ukraina | 3 mek (redusert), 1 stv (redusert), 1 rør, 2 drone, EK, luftvern | 10 | 60 | 18 | 6 | 3 500 |
| LA25 | Luftangrepsbrigade 2025 | Ukraina | 3 luftangrep (redusert), 1 stv (redusert), 1 rør, 2 drone | 10 | 100 | 18 | 6 | 3 500 |
| USF | Dronebrigade | Ukraina | 4 drone, EK, logistikk | 0 | 0 | 0 | 0 | 2 000 |
| BTGM | Bataljonsgruppe, motorisert | Russland | Se kapittel 3 | 10 | 40 | 12 | 4 | 800 |
| BTGS | Bataljonsgruppe, stridsvogn | Russland | 1 stv, 1 mek (redusert), 1 rør (redusert), luftvern | 31 | 14 | 6 | 4 | 600 |
| BTGL | Bataljonsgruppe, luftbåren | Russland | 1 luftangrep, 1 stv (redusert), 1 rør (redusert), luftvern | 10 | 40 | 12 | 4 | 700 |
| ARTB | Artilleribrigade | Russland | 4 rør, logistikk | 0 | 20 | 72 | 0 | 2 000 |
| RAKB | Rakettartilleribrigade | Russland | 4 rakett | 0 | 0 | 48 | 0 | 1 200 |
| DLNR | Brigade i 1. eller 2. armékorps | Russland | 3 mot (redusert), 1 stv (redusert), 1 rør | 10 | 40 | 18 | 0 | 1 500 |
| REG | Motorisert rifleregiment | Russland | Se kapittel 3 | 31 | 120 | 36 | 12 | 2 500 |
| MRD | Motorisert rifledivisjon | Russland | Se kapittel 3 | 93 | 360 | 132 | 36 | 10 000 |
| TD | Stridsvogndivisjon | Russland | 6 stv, 4 mek, 4 rør, 2 rakett, luftvern og støtte | 186 | 160 | 96 | 36 | 9 000 |
| VDVD | Luftbåren divisjon | Russland | 4 luftangrep, 1 stv, 2 rør, luftvern | 31 | 160 | 36 | 12 | 6 000 |
| MRB | Motorisert riflebrigade | Russland | 3 mek, 1 stv, 2 rør, 1 rakett, luftvern | 31 | 120 | 48 | 12 | 4 000 |
| NIB | Marineinfanteribrigade | Russland | 3 marineinfanteri, 1 stv, 2 rør | 31 | 120 | 36 | 6 | 3 000 |
| STORM | Stormavdeling | Russland | Se kapittel 3 (Storm-Z) | 0 | 0 | 18 | 0 | 1 800 |
| ROSG | Rosgvardija- eller frivilligbataljon | Russland | 1 mot (lette) | 0 | 20 | 0 | 0 | 600 |
| RUDR | Droneavdeling | Russland | 4 drone, EK | 0 | 0 | 0 | 0 | 1 500 |

### Februar 2022: Ukraina

| Formasjon | Mal | Område | Bemanning | Utstyr | Stridsvogner | Merknad |
| --- | --- | --- | --- | --- | --- | --- |
| 1. stridsvognbrigade | SV22 | Tsjernihiv oblast (Hontsjarivske) | 85 % | 100 % | 56 T-64BM, 37 T-64BV | Forsvarer Tsjernihiv |
| 4. stridsvognbrigade | SV22 | Kyiv oblast | 60 % | 60 % | 44 T-64BM, 12 T-64BV | Reserve, delvis fylt opp |
| 17. stridsvognbrigade | SV22 | Kryvyj Rih | 85 % | 100 % | 93 T-64BV |  |
| 14. mekaniserte | MEK22 | Volodymyr (Volyn) | 80 % | 100 % | 31 T-72AV/B1 | Sendes østover |
| 24. mekaniserte | MEK22 | Luhansk oblast (Zolote) | 85 % | 100 % | 31 T-64BV | I Fellesstyrkene |
| 28. mekaniserte | MEK22 | Kherson oblast | 80 % | 100 % | 31 T-64BV | Hjemmebase Tsjornomorsk |
| 30. mekaniserte | MEK22 | Zjytomyr oblast | 80 % | 100 % | 31 T-64BV | Sendes østover |
| 53. mekaniserte | MEK22 | Donetsk oblast (Vuhledar) | 85 % | 100 % | 31 T-64BV | I Fellesstyrkene |
| 54. mekaniserte | MEK22 | Donetsk oblast (Svitlodarsk) | 85 % | 100 % | 31 T-64BV | I Fellesstyrkene |
| 72. mekaniserte | MEK22 | Kyiv oblast (Bila Tserkva) | 85 % | 100 % | 31 T-64BV | Forsvarer Kyiv |
| 92. mekaniserte | MEK22 | Kharkiv oblast | 90 % | 100 % | 31 T-64BV | Forsvarer Kharkiv |
| 93. mekaniserte | MEK22 | Sumy oblast (Okhtyrka) | 85 % | 100 % | 31 T-64BV |  |
| 56. motoriserte | MOT22 | Donetsk oblast (Mariupol) | 80 % | 100 % | 10 T-64BV |  |
| 57. motoriserte | MOT22 | Luhansk oblast | 80 % | 100 % | 10 T-64BV |  |
| 58. motoriserte | MOT22 | Sumy oblast (Konotop) | 80 % | 100 % | 10 T-64BV |  |
| 59. motoriserte | MOT22 | Kherson oblast | 80 % | 100 % | 10 T-64BV |  |
| 10. fjellangrep | FJELL | Luhansk oblast | 85 % | 100 % | 31 T-72AV/B1 |  |
| 128. fjellangrep | FJELL | Zaporizjzja oblast | 85 % | 100 % | 31 T-64BV | Har med 16. stridsvognbataljon |
| 16. stridsvognbataljon | SVBN | Zaporizjzja oblast | 85 % | 100 % | 31 T-64BV | Under 128. |
| 12. stridsvognbataljon | SVBN | Donetsk oblast | 85 % | 100 % | 31 T-72AMT |  |
| 25. luftbårne | LA22 | Donetsk oblast (Avdiivka) | 90 % | 100 % | 10 T-64BV |  |
| 79. luftangrep | LA22 | Donetsk oblast (Marjinka) | 90 % | 100 % | 10 T-64BV |  |
| 80. luftangrep | LA22 | Luhansk oblast (Sjtjastja) | 90 % | 100 % | 10 T-64BV |  |
| 81. luftmobile | LA22 | Donetsk oblast (Kostjantynivka) | 90 % | 100 % | 10 T-64BV |  |
| 95. luftangrep | LA22 | Zjytomyr oblast | 90 % | 100 % | 10 T-64BV | Sendes til Kyiv |
| 35. marineinfanteri | MAR | Kherson oblast | 85 % | 90 % | 28 T-80BV | Base Odesa |
| 36. marineinfanteri | MAR | Mariupol | 85 % | 70 % | 22 T-64BV | Base Mykolajiv |
| 26., 40., 43., 44. og 55. artilleri | 5 ART | Spredt (Berdytsjiv, Pervomajsk, Perejaslav, Ternopil, Zaporizjzja) | 85 % | 100 % | 2S7, 2A65, 2A36, 2S5, D-20 | Hver brigade får 54 skyts |
| 406. artilleri | ART | Mykolajiv | 85 % | 90 % | 2A36, D-20 | Marinen |
| 27. og 107. rakettartilleri | 2 RAK | Sumy og Krementsjuk | 85 % | 100 % | BM-27 Uragan, BM-30 Smertsj |  |
| Azov-regimentet og 4. hurtigreaksjonsbrigade (Nasjonalgarden) | 2 NG | Mariupol og Kyiv oblast | 85 % | 100 % | 10 T-64BV hver |  |
| Territorialforsvaret | 25 TER | En brigade per oblast og Kyiv | 30 % | 0 % | Ingen | Vokser de første ukene (kapittel 6) |
| 3. og 5. stridsvognbrigade | 2 SV22 | Kharkiv og Odesa | 15 % | 0 % | Fra lager når de aktiveres | Kadre som kan aktiveres (kapittel 6) |
| 60., 61., 62. og 63. mekaniserte | 4 MEK22 | Hjemmebaser | 15 % | 0 % | Fra lager når de aktiveres | Kadre |
| 19. missilbrigade | Egen | Khmelnytskyj | 85 % | 100 % | Ingen (Tochka-U) | Teller ikke som artilleri |
| Bakre lager |  | Treningssentre og verksteder |  |  | 36 T-64BV, 38 T-72AV/B1, 2 T-72AMT, 5 T-84 | Brukes til erstatninger |

### Februar 2022: Russland

Rundt 122 bataljonsgrupper med 70–85 % bemanning, i tillegg til 10 artilleribrigader og 6 rakettartilleribrigader som fordeles på aksene etter antall bataljonsgrupper.

| Akse | Formasjoner | Bataljonsgrupper | Startområde | Stridsvogner |
| --- | --- | --- | --- | --- |
| Kyiv fra nord | 35. armé: 38. og 64. motoriserte riflebrigade, 69. dekningsbrigade | 5 BTGM | Gomel oblast (Belarus) | T-72B3, T-72B |
| Kyiv fra nord | 36. armé: 37. motoriserte riflebrigade og 5. stridsvognbrigade (motorisert) | 3 BTGM | Gomel oblast (Belarus) | T-72B3 |
| Kyiv fra nord | 5. stridsvognbrigade (stridsvognbataljon) | 1 BTGS | Gomel oblast (Belarus) | T-72B3 |
| Kyiv fra nord | 5. armé: 57. motoriserte riflebrigade og 127. divisjon | 4 BTGM | Gomel oblast (Belarus) | T-72B |
| Kyiv fra nord | 29. armé: 36. motoriserte riflebrigade | 2 BTGM | Gomel oblast (Belarus) | T-72B3 |
| Kyiv fra nord | 155. marineinfanteribrigade | 2 BTGM | Gomel oblast (Belarus) | T-80BV |
| Kyiv fra nord | VDV: 76. og 98. divisjon | 5 BTGL | Gomel oblast (Belarus) | BMD-2, BMD-4M, T-72B3 |
| Kyiv fra nord | VDV: 106. divisjon, 11. og 31. luftangrepsbrigade | 7 BTGL | Gomel oblast (Belarus) | BMD-2, BMD-4M, T-72B3 |
| Kyiv fra nordøst | 41. armé: 35., 55. og 74. motoriserte riflebrigade | 6 BTGM | Brjansk oblast | T-72B3, T-72B |
| Kyiv fra nordøst | 90. stridsvogndivisjon | 3 BTGS | Brjansk oblast | T-80BV, T-72B3 |
| Kyiv fra nordøst | 90. stridsvogndivisjon (228. regiment) | 1 BTGM | Brjansk oblast | T-72B3 |
| Kyiv fra nordøst | 2. gardearmé: 15., 21. og 30. motoriserte riflebrigade | 6 BTGM | Kursk oblast | T-72B3, T-72B |
| Kharkiv og Sumy | 1. gardestridsvognarmé: 4. stridsvogndivisjon | 2 BTGS | Belgorod oblast | T-80U, T-80BVM |
| Kharkiv og Sumy | 1. gardestridsvognarmé: 4. stridsvogndivisjon (motorisert) | 2 BTGM | Belgorod oblast | T-80U |
| Kharkiv og Sumy | 1. gardestridsvognarmé: 2. motoriserte riflediv. og 27. brigade | 6 BTGM | Belgorod oblast | T-72B3, T-90A |
| Kharkiv og Sumy | 6. stridsvognbrigade | 2 BTGS | Belgorod oblast | T-72B3 |
| Kharkiv og Sumy | 6. armé: 25. og 138. motoriserte riflebrigade | 4 BTGM | Belgorod oblast | T-72B3 |
| Kharkiv og Sumy | 20. armé: 3. og 144. motoriserte riflediv. | 9 BTGM | Voronezj oblast | T-72B3, T-90A |
| Kharkiv og Sumy | Nordflåten: 200. arktiske riflebrigade | 2 BTGM | Belgorod oblast | T-80BVM |
| Kharkiv og Sumy | 11. armékorps (Kaliningrad) | 2 BTGM | Belgorod oblast | T-72B3 |
| Donbas | 8. gardearmé: 150. motoriserte riflediv. | 2 BTGS | Rostov oblast | T-72B3, T-90A |
| Donbas | 8. gardearmé: 150. og 20. motoriserte riflediv. | 7 BTGM | Rostov oblast | T-72B3 |
| Donbas | 1. armékorps (Donetsk) | 8 DLNR (60 % bemanning) | Okkupert Donetsk | T-64BV, T-72B (eget lager) |
| Donbas | 2. armékorps (Luhansk) | 6 DLNR (60 % bemanning) | Okkupert Luhansk | T-64BV, T-72B (eget lager) |
| Sør fra Krim | 58. armé: 19. og 42. motoriserte riflediv., 136. brigade | 9 BTGM | Krim | T-72B3, T-90A |
| Sør fra Krim | 49. armé: 34. og 205. motoriserte riflebrigade | 4 BTGM | Krim | T-72B3 |
| Sør fra Krim | 22. armékorps: 126. kystforsvarsbrigade | 2 BTGM | Krim | T-72B |
| Sør fra Krim | 810. og 336. marineinfanteribrigade | 4 BTGM | Krim | T-80BV |
| Sør fra Krim | VDV: 7. divisjon og 56. luftangrepsbrigade | 6 BTGL | Krim | BMD-2, BMD-4M, T-72B3 |
| Reserve | Andre echelong ved Smolensk (20. og 41. armé) | 7 BTGM | Smolensk oblast | T-72B |
| Reserve | Andre echelong i Kuban (49. armé) | 7 BTGM | Krasnodar kraj | T-72B |

### September 2022

| Side | Sektor | Formasjoner (utstyr/bemanning i %) | Eksempler |
| --- | --- | --- | --- |
| Ukraina | Kharkiv oblast (Balaklija–Izium) | 4 MEK22 (90/80), 2 SV22 (90/80), 5 LA22 (90/80), 1 MOT22 (80/80), 4 TER (0/70) | 14., 92., 93. og 30. mekaniserte; 3. og 4. stridsvognbrigade; 25., 79., 80., 81. og 95.; 71. jegerbrigade; blant annet 103. og 113. |
| Ukraina | Donbas (Siversk–Bakhmut–Avdiivka) | 4 MEK22 (75/75), 3 MOT22 (75/75), 1 FJELL (75/75), 3 NG (80/75), 6 TER (0/70) | 24., 53., 54. og 110. mekaniserte; 56., 57. og 58. motoriserte; 10. fjellangrep; Nasjonalgarden |
| Ukraina | Zaporizjzja og Vuhledar | 2 MEK22 (75/75), 4 TER (0/70) | 72. og 65. mekaniserte |
| Ukraina | Kherson og Mykolajiv | 3 MEK22 (85/80), 2 MOT22 (80/80), 2 SV22 (85/80), 1 FJELL (85/80), 1 MAR (85/80), 1 LA22 (85/80), 4 TER (0/70) | 28., 60. og 63. mekaniserte; 59. motoriserte og 61. jegerbrigade; 17. og 5. stridsvognbrigade; 128. fjellangrep; 35. marineinfanteri; 46. luftmobile |
| Ukraina | Nord (Kyiv, Tsjernihiv, Sumy) | 1 SV22 (80/80), 2 NG (80/80), 8 TER (0/60) | 1. stridsvognbrigade |
| Ukraina | Bak fronten (trening) | 3 MEK22 (40/60), 6 TER (0/50) | 62., 66. og 115. mekaniserte |
| Ukraina | Artilleri | 7 ART (90/85), 2 RAK (90/85) | Blant annet 26., 40., 43., 44., 45. og 55.; 27. og 107. |
| Russland | Kharkiv oblast (nord og Balaklija–Kupjansk) | 8 BTGM (60/55), 6 ROSG (80/60), 3 DLNR (60/55) | Rosgvardija, bakre deler av 1. gardestridsvognarmé; Rosgvardija og BARS-frivillige; mobiliserte fra Luhansk |
| Russland | Izium | 14 BTGM (70/65), 2 BTGS (70/65) | 20. armé, 1. gardestridsvognarmé, 11. armékorps; 47. stridsvogndivisjon |
| Russland | Donbas | 12 BTGM (70/65), 2 BTGS (70/65), 5 STORM (100/80), 12 DLNR (60/55) | 8. gardearmé, 2. gardearmé; 150. motoriserte riflediv.; Wagner ved Bakhmut og Popasna; 1. og 2. armékorps |
| Russland | Zaporizjzja | 16 BTGM (75/65), 2 BTGS (75/65) | 58. armé, 35. og 36. armé; 5. stridsvognbrigade |
| Russland | Kherson (høyre bredd) | 14 BTGM (75/70), 12 BTGL (75/70), 2 BTGS (75/70) | 49. armé, 22. armékorps; 7., 76. og 98. VDV-divisjon |
| Russland | Grensen (Brjansk, Kursk, Belgorod) | 5 BTGM (80/70) |  |
| Russland | Under oppsetting | 6 BTGM (80/60) | 3. armékorps (frivillige) |
| Russland | Artilleri | 10 ARTB (80/80), 5 RAKB (80/80) |  |

### Juni 2023

| Side | Sektor | Formasjoner (utstyr/bemanning i %) | Eksempler |
| --- | --- | --- | --- |
| Ukraina | Zaporizjzja (offensiv) | 7 MEK23 (95/90), 2 LA22 (95/90), 1 SV22 (90/90), 1 FJELL (85/85), 3 TER (0/70) | 9. og 10. korps: 47., 33., 65., 116., 117., 118. og 21.; 82. luftangrep og 46. luftmobile; 4. stridsvognbrigade; 128. fjellangrep |
| Ukraina | Velyka Novosilka og Vuhledar | 3 MEK22 (80/80), 2 MAR (85/85) | 23., 31. og 72. mekaniserte; 35. og 37. marineinfanteri |
| Ukraina | Kherson | 1 MEK22 (70/75), 1 MAR (75/75), 4 TER (0/70) | 28. mekaniserte; 36. marineinfanteri |
| Ukraina | Bakhmut | 2 STORM23 (80/80), 3 MEK22 (75/75), 2 LA22 (75/75), 2 NG (75/75), 2 TER (0/70) | 3. og 5. stormbrigade; 24., 57. og 93.; 80. og 77.; blant annet 12. (Azov) |
| Ukraina | Kupjansk–Kreminna–Lyman | 4 MEK22 (75/75), 1 SV22 (80/80), 2 LA22 (75/75), 2 NG (75/75), 4 TER (0/70) | 14., 54., 63. og 66.; 3. stridsvognbrigade; 25. og 95. |
| Ukraina | Donetsk (Avdiivka–Marjinka) | 3 MEK22 (75/75), 1 LA22 (75/75), 2 TER (0/70) | 53., 110. og 59.; 79. luftangrep |
| Ukraina | Nord og grensen | 1 SV22 (70/75), 1 MOT22 (70/75), 10 TER (0/60) | 1. stridsvognbrigade; 58. motoriserte |
| Ukraina | Reserve (11. korps og nye brigader) | 4 MEK22 (50/60) | 60., 67., 150. og 151. |
| Ukraina | Artilleri | 10 ART (85/85), 3 RAK (85/85) |  |
| Russland | Zaporizjzja | 2 MRD (80/85), 1 VDVD (80/85), 1 NIB (80/85), 6 REG (70/85), 3 STORM (100/85) | 19. og 42. motoriserte riflediv.; 7. VDV-divisjon; 810. marineinfanteri; mobiliserte regimenter |
| Russland | Kherson (venstre bredd) | 6 REG (60/80), 1 NIB (70/80), 2 STORM (100/80) | 18. armé (ny) |
| Russland | Bakhmut | 10 STORM (100/85), 2 VDVD (70/80), 4 REG (70/80) | Wagner (til juni); 98. og 106. VDV-divisjon; 3. armékorps |
| Russland | Kupjansk–Kreminna | 2 TD (65/80), 3 MRD (65/80), 4 MRB (65/80), 1 VDVD (65/80), 4 REG (60/80) | 4. og 47. stridsvogndivisjon; 2., 3. og 144.; 6. armé og 200. brigade; 76. VDV-divisjon |
| Russland | Donetsk og Vuhledar | 2 MRD (65/80), 6 MRB (65/80), 10 DLNR (60/70), 2 REG (60/80) | 150. og 20.; Østlige militærdistrikt og 155. marineinfanteri; 1. armékorps (Donetsk) |
| Russland | Grensen | 6 REG (60/75) |  |
| Russland | Artilleri | 14 ARTB (80/85), 6 RAKB (80/85) |  |

### Januar 2024

| Side | Sektor | Formasjoner (utstyr/bemanning i %) | Eksempler |
| --- | --- | --- | --- |
| Ukraina | Kupjansk–Lyman | 6 MEK22 (65/70), 1 SV22 (70/70), 2 LA22 (70/70), 2 NG (70/70), 3 TER (0/65) | Blant annet 14., 32., 43., 63., 66. og 67.; 3. stridsvognbrigade; 25. og 95. |
| Ukraina | Bakhmut–Tsjasiv Jar | 5 MEK22 (65/65), 2 STORM23 (70/70), 2 LA22 (70/65), 2 NG (70/65), 2 TER (0/65) | Blant annet 24., 28., 41., 92. og 93.; 3. og 5. stormbrigade; 80. og 77. |
| Ukraina | Avdiivka–Marjinka | 3 MEK23 (75/70), 5 MEK22 (65/65), 1 NG (70/65), 2 TER (0/65) | 47. og 116. mekaniserte; blant annet 53., 59., 79. og 110. |
| Ukraina | Vuhledar–Velyka Novosilka | 3 MEK22 (65/65), 2 MAR (65/70), 1 TER (0/65) | 23., 31. og 72.; 37. og 40. |
| Ukraina | Zaporizjzja | 5 MEK23 (75/70), 1 SV22 (75/70), 2 LA22 (75/70), 1 FJELL (70/70), 3 TER (0/65) | 33., 65., 117., 118. og 21.; 4. stridsvognbrigade; 82. og 46.; 128. fjellangrep |
| Ukraina | Kherson (Krynky) | 3 MAR (65/70), 2 MEK22 (65/65), 4 TER (0/65) | 35., 36. og 38. |
| Ukraina | Nord og grensen | 1 SV22 (70/70), 2 MOT22 (70/70), 10 TER (0/60) | 1. stridsvognbrigade |
| Ukraina | Reserve (11. korps og 150-brigadene) | 8 MEK22 (25/55) | Nye brigader under oppsetting |
| Ukraina | Artilleri | 9 ART (70/80), 3 RAK (80/80) |  |
| Russland | Tsentr (Avdiivka) | 1 MRD (75/90), 8 MRB (75/90), 4 REG (70/90), 8 STORM (100/90) | 90. stridsvogndivisjon som motorisert; 2. gardearmé og 41. armé; Storm-Z og Storm-V |
| Russland | Zapad (Kupjansk) | 2 TD (65/90), 2 MRD (65/90), 2 MRB (65/90), 4 REG (65/90), 4 STORM (100/90) | 4. og 47. stridsvogndivisjon; 2. og 3. |
| Russland | Jug (Bakhmut–Tsjasiv Jar) | 4 MRB (70/90), 2 VDVD (70/90), 4 REG (65/90), 6 STORM (100/90), 6 DLNR (60/80) | 3. armékorps; 98. og 106.; tidligere 2. armékorps |
| Russland | Vostok (Vuhledar) | 1 MRD (70/90), 6 MRB (70/90), 2 NIB (75/90), 3 STORM (100/90) | 127. motoriserte riflediv.; 5. og 29. armé; 40. og 155. |
| Russland | Dnepr (Zaporizjzja og Kherson) | 3 MRD (70/90), 2 VDVD (70/90), 2 NIB (70/90), 6 REG (65/90), 4 STORM (100/90) | 19., 42. og 70.; 7. og 76. |
| Russland | Grensen | 6 REG (60/80) |  |
| Russland | Artilleri | 15 ARTB (85/90), 7 RAKB (85/90) |  |

### November 2026

| Side | Sektor | Formasjoner (utstyr/bemanning i %) | Eksempler |
| --- | --- | --- | --- |
| Ukraina | Nord (Kharkiv og Sumy) | 12 MEK25 (60/65), 2 LA25 (65/70), 3 NG (55/70), 8 TER (0/60) | Korps i nord; 2. korps i Nasjonalgarden (Khartija) |
| Ukraina | Øst (Kupjansk–Lyman–Sloviansk) | 16 MEK25 (60/60), 2 TMEK25 (70/70), 3 LA25 (65/65), 3 NG (55/65) | Tunge mekaniserte (tidligere stridsvognbrigader); 1. korps i Nasjonalgarden (Azov) |
| Ukraina | Donetsk (Kostjantynivka–Dobropillja) | 18 MEK25 (60/60), 2 TMEK25 (70/70), 4 LA25 (65/65), 3 NG (55/65) |  |
| Ukraina | Sør (Huliajpole–Orikhiv–Kherson) | 15 MEK25 (60/60), 1 TMEK25 (70/70), 3 LA25 (65/65), 5 MAR (50/65), 3 NG (55/65) | 30. marinekorps |
| Ukraina | Bak fronten | 15 TER (0/50) |  |
| Ukraina | Styrkene for ubemannede systemer | 12 USF (100/85) | Brigader og regimenter, blant annet Madjars fugler |
| Ukraina | Artilleri (korps) | 12 ART (70/80), 3 RAK (80/80) | Artilleribrigader under korpsene |
| Russland | Sever (Kharkiv og Sumy) | 2 MRD (55/90), 4 MRB (55/85), 4 REG (55/85), 6 STORM (100/85) |  |
| Russland | Zapad (Kupjansk–Lyman) | 2 TD (55/85), 2 MRD (55/90), 3 REG (55/85), 8 STORM (100/85) | 4. og 47. stridsvogndivisjon |
| Russland | Tsentr (Pokrovsk–Kostjantynivka) | 4 MRD (55/90), 6 MRB (55/85), 16 STORM (100/85) |  |
| Russland | Jug (Siversk–Bakhmut) | 2 MRD (55/90), 4 MRB (55/85), 2 VDVD (55/85), 10 STORM (100/85) |  |
| Russland | Vostok (Huliajpole–Velyka Novosilka) | 2 MRD (55/90), 6 MRB (55/85), 2 NIB (55/85), 10 STORM (100/85) |  |
| Russland | Dnepr (Zaporizjzja og Kherson) | 3 MRD (55/90), 2 VDVD (55/85), 2 NIB (55/85), 6 STORM (100/85) |  |
| Russland | Droner | 12 RUDR (100/90) | Blant annet Rubikon |
| Russland | Artilleri | 15 ARTB (80/85), 8 RAKB (80/85) |  |

### Avstemming mot Lager ved start

Formasjonene skal aldri trenge mer enn lageret. Tabellen viser hvor mye som står i formasjonene, og hvor mye som er igjen i bakre lager. Menn er bare menn i formasjonene, uten stab, logistikk bak fronten og flystyrker.

| Scenario | Side | Stridsvogner (i formasjoner / lager) | Pansrede | Artilleri | Menn i formasjoner |
| --- | --- | --- | --- | --- | --- |
| Februar 2022 | Ukraina | 804 / 886 | 2 714 / 2 870 | 1 279 / 1 357 | 111 000 |
| Februar 2022 | Russland | 1 430 / 3 330 | 4 820 / 11 300 | 2 412 / 4 530 | 96 000 |
| September 2022 | Ukraina | 983 / 1 245 | 3 208 / 3 425 | 1 506 / 1 547 | 175 000 |
| September 2022 | Russland | 903 / 2 300 | 3 229 / 10 380 | 1 814 / 4 115 | 90 000 |
| Juni 2023 | Ukraina | 1 065 / 1 458 | 3 812 / 4 509 | 1 882 / 1 927 | 195 000 |
| Juni 2023 | Russland | 1 641 / 2 000 | 5 970 / 10 230 | 3 289 / 4 145 | 247 000 |
| Januar 2024 | Ukraina | 1 129 / 1 378 | 4 078 / 4 900 | 1 885 / 1 932 | 212 000 |
| Januar 2024 | Russland | 1 829 / 2 100 | 6 725 / 10 700 | 3 933 / 4 750 | 318 000 |
| November 2026 | Ukraina | 804 / 936 | 4 260 / 4 465 | 1 730 / 1 853 | 273 000 |
| November 2026 | Russland | 1 569 / 2 350 | 5 784 / 9 350 | 4 199 / 4 540 | 399 000 |

Artilleri regnes uten bombekastere. For Russland står resten i avdelinger og verksteder i Russland utenfor kartet. De russiske bataljonsgruppene i februar 2022 har rundt 73 000 menn, som passer med et anslag på 72 200 fra åpne kilder.

### Format

Februar 2022 har én rad per formasjon. De senere scenariene har grupper som lasteren deler opp i like formasjoner.

```json
{
  "units": [
    { "id": "ua_92_mech", "side": "UA", "name": "92. mekaniserte brigade", "template": "MEK22",
      "province": "kharkiv", "commander": null, "manning": 90, "equipmentFill": 100,
      "prefer": { "tank": ["t64bv"] }, "experience": 2, "source": "estimate" }
  ],
  "groups": [
    { "side": "UA", "sector": "kharkiv_balakliia_izium", "template": "MEK22", "count": 4,
      "equipmentFill": 90, "manning": 80, "names": ["14", "92", "93", "30"], "source": "estimate" }
  ]
}
```

## Kontroll og frontlinje ved start (scenarios/\*.json)

Kartet er bygd av hromadaer (kapittel 5), og en tabell med over tusen hromadaer per scenario er ikke nyttig å vedlikeholde for hånd. Derfor er kontrollen gitt på tre måter: en frontlinjefil per scenario, prosent per oblast som kontroll av filen, og punkter langs fronten som gjør linjen lesbar og knytter den til sektorene i slagordenen.

### Regler

- **Frontlinjefilen** ligger i data/front/\<scenario>.geojson og tegnes fra et åpent kontrollkart for datoen, for eksempel ISWs tidsseriekart, med DeepState som kontroll. Vilkårene for bruk av kartdataene sjekkes før utgivelse (kapittel 30). Hvis dataene ikke kan brukes, tegnes linjen for hånd fra punktene under.
- **En hromada tilhører siden som holder mer enn halvparten av arealet.** Hromadaer der linjen deler arealet mellom 20 og 80 %, blir gråsone.
- **Gråsonen** er en stripe langs linjen der ingen side har forsyningsbonus, og der begge sider kan flytte inn. Bredden følger scenariet: 2 km i 2022, 3 km i 2023 og 2024, og 5–10 km i 2026 fordi dronesonen er bredere (kapittel 42).
- **Byer med bydelsprovinser** (kapittel 5) settes per bydel, slik at for eksempel Kostjantynivka kan være delt.
- **Krim og Sevastopol** er russiske i alle scenarier. **Opptakt** bruker linjen fra februar 2022. **Sandkasse** bruker linjen fra scenariet som ligger nærmest i tid.
- **Ingen side holder den andres jord ved start.** Kursk-operasjonen (august 2024 til mars 2025) ligger mellom scenariene og kan bare skje i spillet.
- **Lasteren sjekker filen mot tabellen.** Hvis andelen i en oblast avviker med mer enn 2 prosentpoeng, stopper lasteren med en feilmelding.
- **Formasjonene plasseres langs sin sektor.** Hver sektor i slagordenen hører til et avsnitt av linjen (tabellene under). Formasjonene fordeles på hromadaene langs avsnittet etter frontbredden i kapittel 8, og reserver plasseres 15–40 km bak linjen.

### Andel kontrollert av Russland per oblast (%)

Tallene for 2023 og senere bygger på DeepState og ISW. Tallene for 2022 er delvis anslag. Summen for hele landet stemmer ikke helt med summen av oblastene, fordi kildene bruker litt ulike arealgrunnlag.

| Oblast | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 | Merknad |
| --- | --- | --- | --- | --- | --- | --- |
| Krim og Sevastopol | 100 | 100 | 100 | 100 | 100 | Okkupert siden 2014 |
| Luhansk | 31 | 99,5 | 97,9 | 98,2 | 99,6 | Ukraina holder noen landsbyer ved grensen til Donetsk og Kharkiv |
| Donetsk | 33 | 58 | 57,6 | 58,1 | 79,9 | Festningsbeltet (Sloviansk, Kramatorsk, Druzjkivka, Kostjantynivka) er ukrainsk i 2026 |
| Zaporizjzja | 0 | 72,8 | 72,8 | 72,4 | 75,6 | Ukraina tok tilbake Robotyne og Staromajorske i 2023 |
| Kherson | 0 | 92 | 72 | 72 | 70–72 | Venstre bredd etter november 2022. ISW gir 70 %, DeepState 72 % |
| Kharkiv | 0 | 40 | 1,9 | 2,0 | 4,2 | 2022: Izium, Kupjansk, Balaklija og Vovtsjansk. 2026: grensesonen og Vovtsjansk |
| Mykolajiv | 0 | 4 | 0,6 | 0,6 | 0,6 | Snihurivka i 2022, deretter bare Kinburn-odden |
| Sumy | 0 | 0 | 0 | 0 | 0,8 | Russisk buffersone i nord fra 2025 |
| Dnipropetrovsk | 0 | 0 | 0 | 0 | 0,2 | Det meste tatt tilbake i Oleksandrivka-motoffensiven i 2026 |
| Alle andre oblaster | 0 | 0 | 0 | 0 | 0 |  |
| Hele Ukraina | 7,3 | 21 | 18,1 | 18,1 | 19,3 |  |

### Punkter langs fronten, fra nord til sør

RU og UA i parentes viser hvem som holder stedet. «Omstridt» betyr at byen er delt ved start.

| Scenario | Linjen | Merknad |
| --- | --- | --- |
| Februar 2022 | Stanytsja Luhanska (UA), Sjtjastja (UA), Zolote (UA), Popasna (UA), Svitlodarsk (UA), Debaltseve (RU), Horlivka (RU), Avdiivka (UA), Donetsk lufthavn (RU), Marjinka (UA), Olenivka (RU), Sjyrokyne (UA) og Azovhavet øst for Mariupol | Kontaktlinjen fra 2015. Resten av fronten er grensen mot Russland og Belarus, og Krim ved Perekop og Tsjonhar |
| September 2022 | Grensen ved Kozatsja Lopan (RU), Ruska Lozova (UA), Staryj Saltiv (UA), Balaklija (RU), Izium (RU), Dovhenke, Bilohorivka (UA), Soledar (UA), Bakhmut (UA), Horlivka (RU), Avdiivka (UA), Marjinka (UA), Vuhledar (UA), Velyka Novosilka (UA), Huliajpole (UA), Orikhiv (UA), Vasylivka (RU), Kakhovka-magasinet, Vysokopillja (RU), Davydiv Brid, Inhulets, Snihurivka (RU), Posad-Pokrovske (UA), Kherson (RU) og Kinburn-odden (RU) | Tynn russisk linje i Kharkiv oblast. Russiske styrker vest for Dnipro har bare broene og fergene ved Kherson og Kakhovka |
| Juni 2023 | Grensen ved Dvoritsjna, Synkivka (UA), Svatove (RU), Kreminna (RU), Bilohorivka (UA), Spirne, Bakhmut (RU), Klisjtsjiivka (RU), Horlivka (RU), Avdiivka (UA), Marjinka (omstridt), Vuhledar (UA), Velyka Novosilka (UA), Robotyne (RU), Orikhiv (UA), Vasylivka (RU), Dnipro til munningen og Kinburn-odden (RU) | Kakhovka-demningen står ved start, og hendelsen kan utløses |
| Januar 2024 | Synkivka (UA), Kreminna (RU), Bilohorivka (UA), Bakhmut (RU), Ivanivske (UA), Klisjtsjiivka (UA), Horlivka (RU), Avdiivka (UA, nesten omringet), Marjinka (RU), Novomykhajlivka (UA), Vuhledar (UA), Staromajorske (UA), Robotyne (UA), Verbove, Orikhiv (UA), Dnipro med brohodet ved Krynky (UA) og Kinburn-odden (RU) | Demningen er borte, og nedre Dnipro er lettere å krysse (kapittel 5) |
| November 2026 | Grensesonen i nord-Sumy (RU), nordøst for Kharkiv, Vovtsjansk (omstridt), Kupjansk (UA), Borova (UA), øst for Svjatohirsk og Lyman (UA), Siversk (omstridt), Tsjasiv Jar (RU), Kostjantynivka (UA, omstridt), sør for Dobropillja, Pokrovsk og Myrnohrad (RU), Oleksandrivka-retningen i øst-Dnipropetrovsk (UA), Huliajpole (RU), Orikhiv (UA), Dnipro til munningen med Oleshky (RU) og Kinburn-odden (RU) | Omtrentlig. Ukraina har tatt initiativet ved Kupjansk, Lyman og Oleksandrivka, og Russland angriper mot Dobropillja |

### Avsnitt av fronten og sektorer i slagordenen

| Scenario | Avsnitt | Fra og til | Ukrainske sektorer | Russiske sektorer |
| --- | --- | --- | --- | --- |
| Februar 2022 | Belarus-grensen | Volyn til Tsjernihiv oblast | Formasjoner i Kyiv, Zjytomyr og Tsjernihiv oblast | Kyiv fra nord |
| Februar 2022 | Nordøst-grensen | Tsjernihiv til Sumy oblast | Formasjoner i Tsjernihiv og Sumy oblast | Kyiv fra nordøst |
| Februar 2022 | Kharkiv-grensen | Sumy til Luhansk oblast | Formasjoner i Sumy og Kharkiv oblast | Kharkiv og Sumy |
| Februar 2022 | Donbas | Stanytsja Luhanska til Azovhavet | Fellesstyrkene i Luhansk og Donetsk oblast | Donbas |
| Februar 2022 | Krim | Perekop til Tsjonhar | Formasjoner i Kherson og Zaporizjzja oblast | Sør fra Krim |
| September 2022 | Nord | Belarus-grensen til Sumy oblast | Nord (Kyiv, Tsjernihiv, Sumy) | Grensen (Brjansk, Kursk, Belgorod) |
| September 2022 | Kharkiv nord | Kozatsja Lopan til Staryj Saltiv | Kharkiv oblast (Balaklija–Izium), en del | Kharkiv oblast (nord og Balaklija–Kupjansk) |
| September 2022 | Balaklija–Izium | Staryj Saltiv til Dovhenke | Kharkiv oblast (Balaklija–Izium) | Kharkiv oblast (nord og Balaklija–Kupjansk), Izium |
| September 2022 | Donbas | Dovhenke til Vuhledar | Donbas (Siversk–Bakhmut–Avdiivka) | Donbas |
| September 2022 | Zaporizjzja | Vuhledar til Vasylivka | Zaporizjzja og Vuhledar | Zaporizjzja |
| September 2022 | Kherson | Kakhovka til Kinburn-odden | Kherson og Mykolajiv | Kherson (høyre bredd) |
| Juni 2023 | Nord | Belarus-grensen til Kharkiv oblast | Nord og grensen | Grensen |
| Juni 2023 | Kupjansk–Kreminna | Dvoritsjna til Bilohorivka | Kupjansk–Kreminna–Lyman | Kupjansk–Kreminna |
| Juni 2023 | Bakhmut | Bilohorivka til Horlivka | Bakhmut | Bakhmut |
| Juni 2023 | Donetsk | Horlivka til Vuhledar | Donetsk (Avdiivka–Marjinka), Velyka Novosilka og Vuhledar | Donetsk og Vuhledar |
| Juni 2023 | Zaporizjzja | Velyka Novosilka til Vasylivka | Zaporizjzja (offensiv) | Zaporizjzja |
| Juni 2023 | Dnipro | Vasylivka til Kinburn-odden | Kherson | Kherson (venstre bredd) |
| Januar 2024 | Nord | Belarus-grensen til Kharkiv oblast | Nord og grensen | Grensen |
| Januar 2024 | Kupjansk–Lyman | Synkivka til Bilohorivka | Kupjansk–Lyman | Zapad (Kupjansk) |
| Januar 2024 | Bakhmut | Bilohorivka til Horlivka | Bakhmut–Tsjasiv Jar | Jug (Bakhmut–Tsjasiv Jar) |
| Januar 2024 | Avdiivka | Horlivka til Marjinka | Avdiivka–Marjinka | Tsentr (Avdiivka) |
| Januar 2024 | Vuhledar | Marjinka til Staromajorske | Vuhledar–Velyka Novosilka | Vostok (Vuhledar) |
| Januar 2024 | Zaporizjzja | Staromajorske til Vasylivka | Zaporizjzja | Dnepr (Zaporizjzja og Kherson), en del |
| Januar 2024 | Dnipro | Vasylivka til Kinburn-odden | Kherson (Krynky) | Dnepr (Zaporizjzja og Kherson), en del |
| November 2026 | Nord | Sumy-grensen til Vovtsjansk | Nord (Kharkiv og Sumy) | Sever (Kharkiv og Sumy) |
| November 2026 | Kupjansk–Lyman | Vovtsjansk til Siversk | Øst (Kupjansk–Lyman–Sloviansk) | Zapad (Kupjansk–Lyman) |
| November 2026 | Kostjantynivka | Siversk til Kostjantynivka | Øst, sør del, og Donetsk, nord del | Jug (Siversk–Bakhmut) |
| November 2026 | Dobropillja | Kostjantynivka til Oleksandrivka-retningen | Donetsk (Kostjantynivka–Dobropillja) | Tsentr (Pokrovsk–Kostjantynivka) |
| November 2026 | Huliajpole | Oleksandrivka-retningen til Huliajpole | Sør (Huliajpole–Orikhiv–Kherson), øst del | Vostok (Huliajpole–Velyka Novosilka) |
| November 2026 | Zaporizjzja og Dnipro | Huliajpole til Kinburn-odden | Sør (Huliajpole–Orikhiv–Kherson), vest del | Dnepr (Zaporizjzja og Kherson) |

Sektorer for artilleri, droner, reserver og trening har ikke eget avsnitt. De fordeles bak avsnittene etter hvor mange kampformasjoner hvert avsnitt har.

### Format

```json
{
  "scenario": "2022-09",
  "frontline": "data/front/2022-09.geojson",
  "greyZoneKm": 2,
  "calibration": { "crimea": 100, "luhansk": 99.5, "donetsk": 58, "zaporizhzhia": 72.8,
                   "kherson": 92, "kharkiv": 40, "mykolaiv": 4, "tolerancePp": 2 },
  "segments": [
    { "id": "balakliia_izium", "from": "Staryi Saltiv", "to": "Dovhenke",
      "sectors": { "UA": ["kharkiv_balakliia_izium"], "RU": ["kharkiv_north_kupiansk", "izium"] } }
  ],
  "source": "estimate"
}
```

## Kommandører ved start (scenarios/\*.json)

Hvert hovedkvarter i slagordenen får en kommandør når scenariet starter. Personene og egenskapene kommer fra kapittel 34, og tabellene under viser hvem som satt hvor på scenariodatoen. Der det ikke er kjent hvem som hadde stillingen, lager generatoren en fiktiv sjef.

### Regler

- **Bare stillinger personen hadde på datoen.** En ekte person settes bare inn i en stilling vedkommende hadde på scenariodatoen. Etter start gjelder reglene i kapittel 34: personen kan få stillinger hen hadde i virkeligheten, til et annet tidspunkt.
- **Tre nivåer har navn:** overkommandoen, aksene eller grupperingene og armeene eller korpsene. Brigader, regimenter og divisjoner får fiktive sjefer, med unntak av de som står i tabellene.
- **«Fiktiv» betyr ukjent eller ikke kvalitetssikret.** Når et navn blir kvalitetssikret, erstatter det den fiktive sjefen uten at noe annet endres.
- **Sektorene viser hvilke formasjoner kommandøren leder.** Navnene er de samme som i slagordenen og i avsnittene av fronten over.
- **Dobbeltroller beholdes.** Teplinskij leder både de luftbårne styrkene og gruppering Dnepr i 2024, og Biletskyj og Prokopenko leder både korpset sitt og en gruppering i 2026. Kommandobelastningen (kapittel 15) teller begge rollene.
- **Russland har ingen felles sjef i februar 2022.** De fire militærdistriktene leder hver sin akse. Sjefen for operasjonen kommer først i april 2022 (kapittel 34), og det gir en koordineringsstraff på −10 % mellom aksene til en sjef er utnevnt.

### Februar 2022 (også Opptakt)

| Side | Hovedkvarter | Kommandør | Sektorer i slagordenen | Merknad |
| --- | --- | --- | --- | --- |
| Ukraina | Øverstkommanderende | Valerij Zaluzjnyj | Hele hæren | Generalstabssjef: Serhij Sjaptala |
| Ukraina | Landstyrkene og forsvaret av Kyiv | Oleksandr Syrskyj | Formasjoner i Kyiv oblast |  |
| Ukraina | Fellesstyrkene (Donbas) | Oleksandr Pavljuk | Fellesstyrkene i Luhansk og Donetsk oblast | Sjef fra juli 2021. Leder forsvaret av Kyiv oblast fra mars 2022 |
| Ukraina | Operativ kommando Sør | Andrij Kovaltsjuk | Formasjoner i Kherson, Mykolajiv og Odesa oblast | Mykhajlo Drapatyj er nestkommanderende i Fellesstyrkene og kan ta Sør-gruppen |
| Ukraina | Operativ kommando Nord, Øst og Vest | Fiktive | Formasjoner i nord, i Kharkiv og Sumy, og i vest |  |
| Russland | Generalstaben | Valerij Gerasimov | Alle akser | Ingen felles sjef for operasjonen |
| Russland | Østlige militærdistrikt | Aleksandr Tsjajko | Kyiv fra nord |  |
| Russland | Sentrale militærdistrikt | Aleksandr Lapin | Kyiv fra nordøst |  |
| Russland | Vestlige militærdistrikt | Aleksandr Zjuravljov | Kharkiv og Sumy |  |
| Russland | Sørlige militærdistrikt | Aleksandr Dvornikov | Donbas og Sør fra Krim |  |
| Russland | 8. gardearmé | Andrej Mordvitsjev | Donbas |  |
| Russland | 1. gardestridsvognarmé | Sergej Kisel | Kharkiv og Sumy | Rapportert |
| Russland | Luftbårne styrker | Andrej Serdjukov | VDV-formasjonene |  |
| Russland | Wagner | Jevgenij Prigozjin | Ingen ved start | Wagner er med fra start (kapittel 6), men har ingen egne formasjoner i slagordenen før september 2022 |

### September 2022

| Side | Hovedkvarter | Kommandør | Sektorer i slagordenen | Merknad |
| --- | --- | --- | --- | --- |
| Ukraina | Øverstkommanderende | Valerij Zaluzjnyj | Hele hæren | Generalstabssjef: Serhij Sjaptala |
| Ukraina | Gruppe Khortytsia | Oleksandr Syrskyj | Kharkiv oblast (Balaklija–Izium), Donbas (Siversk–Bakhmut–Avdiivka) | Leder motoffensiven i Kharkiv |
| Ukraina | Sloboda-gruppen | Oleksandr Tarnavskyj | Kharkiv oblast (Balaklija–Izium) | Under Khortytsia |
| Ukraina | Operativ kommando Sør | Andrij Kovaltsjuk | Kherson og Mykolajiv | Leder motoffensiven mot Kherson |
| Ukraina | Kherson-gruppen | Mykhajlo Drapatyj | Kherson og Mykolajiv | Under Operativ kommando Sør |
| Ukraina | Zaporizjzja og nord | Fiktive | Zaporizjzja og Vuhledar, Nord |  |
| Russland | Sjef for operasjonen | Gennadij Zjidko | Alle sektorer | Til 7. oktober 2022 |
| Russland | Gruppering Zapad | Andrej Sytsjovoj | Kharkiv oblast (nord og Balaklija–Kupjansk), Izium, Grensen |  |
| Russland | Gruppering Tsentr | Aleksandr Lapin | Donbas (nord) |  |
| Russland | Gruppering Vostok | Rustam Muradov | Donbas (sør) |  |
| Russland | Gruppering Jug | Sergej Surovikin | Zaporizjzja, Kherson (høyre bredd) | Blir sjef for operasjonen i oktober 2022 |
| Russland | Wagner | Jevgenij Prigozjin | Donbas (Bakhmut og Popasna) |  |
| Russland | Luftbårne styrker | Mikhail Teplinskij | VDV-formasjonene |  |

### Juni 2023

| Side | Hovedkvarter | Kommandør | Sektorer i slagordenen | Merknad |
| --- | --- | --- | --- | --- |
| Ukraina | Øverstkommanderende | Valerij Zaluzjnyj | Hele hæren | Generalstabssjef: Serhij Sjaptala |
| Ukraina | Gruppe Khortytsia | Oleksandr Syrskyj | Bakhmut, Kupjansk–Kreminna–Lyman, Nord og grensen |  |
| Ukraina | Gruppe Tavria | Oleksandr Tarnavskyj | Zaporizjzja (offensiv), Velyka Novosilka og Vuhledar, Donetsk (Avdiivka–Marjinka) | Leder sommeroffensiven |
| Ukraina | 9. armékorps | Eduard Moskaljov | Zaporizjzja (offensiv), første echelong |  |
| Ukraina | 10. armékorps | Serhij Perets | Zaporizjzja (offensiv), andre echelong | Erstattes av Vasyl Zubanytsj i desember 2023 |
| Ukraina | 11. armékorps | Volodymyr Mirnojuk | Reserve (11. korps og nye brigader) |  |
| Ukraina | Kherson-gruppen | Mykhajlo Drapatyj | Kherson |  |
| Ukraina | 3. angrepsbrigade | Andrij Biletskyj | Bakhmut |  |
| Russland | Sjef for operasjonen | Valerij Gerasimov | Alle sektorer | Også generalstabssjef |
| Russland | Gruppering Zapad | Jevgenij Nikiforov | Kupjansk–Kreminna (nord), Grensen |  |
| Russland | Gruppering Tsentr | Andrej Mordvitsjev | Kupjansk–Kreminna (sør) |  |
| Russland | Gruppering Jug | Sergej Kuzovlev | Bakhmut, Donetsk og Vuhledar (nord) | Sjef for Sørlige militærdistrikt fra januar 2023 |
| Russland | Gruppering Vostok | Fiktiv | Donetsk og Vuhledar (sør) | Muradov er fjernet i april 2023 |
| Russland | Gruppering Dnepr | Oleg Makarevitsj | Zaporizjzja, Kherson (venstre bredd) | Erstattes av Teplinskij i oktober 2023 |
| Russland | 58. armé | Ivan Popov | Zaporizjzja | Rivalhendelsen med Gerasimov kan utløses (kapittel 34) |
| Russland | Wagner | Jevgenij Prigozjin | Bakhmut | Opprøret kan utløses |

### Januar 2024

| Side | Hovedkvarter | Kommandør | Sektorer i slagordenen | Merknad |
| --- | --- | --- | --- | --- |
| Ukraina | Øverstkommanderende | Valerij Zaluzjnyj | Hele hæren | Byttes ut i februar 2024 i historisk modus |
| Ukraina | Gruppe Khortytsia | Oleksandr Syrskyj | Kupjansk–Lyman, Bakhmut–Tsjasiv Jar, Nord og grensen |  |
| Ukraina | Gruppe Tavria | Oleksandr Tarnavskyj | Avdiivka–Marjinka, Vuhledar–Velyka Novosilka, Zaporizjzja |  |
| Ukraina | Kherson-gruppen | Mykhajlo Drapatyj | Kherson (Krynky) |  |
| Ukraina | 10. armékorps | Vasyl Zubanytsj | Zaporizjzja |  |
| Ukraina | 11. armékorps | Volodymyr Mirnojuk | Reserve (11. korps og 150-brigadene) |  |
| Russland | Sjef for operasjonen | Valerij Gerasimov | Alle sektorer |  |
| Russland | Gruppering Tsentr | Andrej Mordvitsjev | Tsentr (Avdiivka) |  |
| Russland | Gruppering Zapad | Jevgenij Nikiforov | Zapad (Kupjansk), Grensen |  |
| Russland | Gruppering Jug | Sergej Kuzovlev | Jug (Bakhmut–Tsjasiv Jar) |  |
| Russland | Gruppering Vostok | Fiktiv | Vostok (Vuhledar) |  |
| Russland | Gruppering Dnepr | Mikhail Teplinskij | Dnepr (Zaporizjzja og Kherson) | Leder også de luftbårne styrkene |

### November 2026

| Side | Hovedkvarter | Kommandør | Sektorer i slagordenen | Merknad |
| --- | --- | --- | --- | --- |
| Ukraina | Øverstkommanderende | Mykhajlo Drapatyj | Hele hæren | Fra 22. juli 2026. Generalstabssjef: Ihor Skybiuk |
| Ukraina | Innsatsstyrken i Kharkiv | Fiktiv | Nord (Kharkiv og Sumy) | Drapatyj ledet den til juli 2026 |
| Ukraina | 2. korps i Nasjonalgarden (Khartija) | Ihor Obolenskyj | Nord (Kharkiv og Sumy) |  |
| Ukraina | Innsatsstyrke Øst | Viktor Nikoljuk | Øst (Kupjansk–Lyman–Sloviansk) |  |
| Ukraina | 19. korps | Valerij Skred | Øst (Kupjansk–Lyman–Sloviansk) |  |
| Ukraina | Gruppering Tsentr | Andrij Biletskyj | Donetsk (Kostjantynivka–Dobropillja), nord del | Leder også 3. armékorps |
| Ukraina | Gruppering Azov | Denys Prokopenko | Donetsk (Kostjantynivka–Dobropillja), sør del | Fra 13. september 2026. Leder også 1. korps i Nasjonalgarden |
| Ukraina | Sør | Fiktiv | Sør (Huliajpole–Orikhiv–Kherson) |  |
| Ukraina | 30. marinekorps | Dmytro Deljatytskyj | Sør (Huliajpole–Orikhiv–Kherson) | Sjef per 2025, må sjekkes |
| Ukraina | Ubemannede systemer | Robert Brovdi | Styrkene for ubemannede systemer |  |
| Russland | Sjef for operasjonen | Valerij Gerasimov | Alle sektorer | Pensjonshendelsen kan komme (kapittel 34) |
| Russland | Gruppering Sever | Jevgenij Nikiforov | Sever (Kharkiv og Sumy) | Fra august 2025 |
| Russland | Gruppering Zapad | Fiktiv | Zapad (Kupjansk–Lyman) |  |
| Russland | Gruppering Tsentr | Andrej Ivanajev | Tsentr (Pokrovsk–Kostjantynivka) | Fra august 2026 |
| Russland | Gruppering Jug | Fiktiv | Jug (Siversk–Bakhmut) |  |
| Russland | Gruppering Vostok | Pjotr Bolgarev | Vostok (Huliajpole–Velyka Novosilka) | Fungerende fra august 2026 |
| Russland | Gruppering Dnepr | Fiktiv | Dnepr (Zaporizjzja og Kherson) |  |
| Russland | Ubemannede systemer | Denis Ljamin | Droner | Fra august 2026 |

### Nye personer til kapittel 34

Disse personene står i tabellene over, men ikke i listene i kapittel 34. Ferdighet og egenskaper er spillverdier.

| Person | Side | Roller i virkeligheten | Ferdighet | Egenskaper |
| --- | --- | --- | --- | --- |
| Andrij Kovaltsjuk | Ukraina | Operativ kommando Sør (2022) | 3 | Planlegger |
| Eduard Moskaljov | Ukraina | Fellesstyrkene (2022), 9. armékorps (2023) | 2 | Administrator |
| Serhij Perets | Ukraina | 10. armékorps (til desember 2023) | 2 | Ingen |
| Vasyl Zubanytsj | Ukraina | 10. armékorps (fra desember 2023) | 3 | Offensiv doktrine |
| Volodymyr Mirnojuk | Ukraina | 11. armékorps (2023) | 2 | Administrator |
| Viktor Nikoljuk | Ukraina | Innsatsstyrke Øst (2026) | 3 | Forsvarsekspert |
| Valerij Skred | Ukraina | 19. korps (2026) | 3 | Ingen |
| Denys Prokopenko | Ukraina | Azov, 1. korps i Nasjonalgarden (2025), gruppering Azov (2026) | 4 | Forsvarsekspert, Inspirerende |
| Ihor Obolenskyj | Ukraina | Khartija, 2. korps i Nasjonalgarden (2025–) | 3 | Planlegger |
| Dmytro Deljatytskyj | Ukraina | 30. marinekorps (2025) | 3 | Elvekrysser |
| Aleksandr Zjuravljov | Russland | Vestlige militærdistrikt (2018–2022) | 2 | Forsiktig |
| Aleksandr Tsjajko | Russland | Østlige militærdistrikt (2021–2022) | 2 | Systemets mann |
| Gennadij Zjidko | Russland | Sjef for operasjonen (juni–oktober 2022) | 3 | Systemets mann |
| Andrej Sytsjovoj | Russland | Gruppering Zapad (2022) | 2 | Ingen |
| Sergej Kisel | Russland | 1. gardestridsvognarmé (2022) | 2 | Ingen |
| Jevgenij Nikiforov | Russland | Zapad (2023–2024), Sever (2025–) | 3 | Forsiktig |
| Sergej Kuzovlev | Russland | Sørlige militærdistrikt og Jug (2023–2024) | 3 | Ingen |
| Oleg Makarevitsj | Russland | Gruppering Dnepr (2023) | 2 | Ingen |
| Gennadij Anasjkin | Russland | 8. gardearmé (til 2024), Jug (mai–november 2024) | 2 | Ingen |
| Aleksandr Sanchik | Russland | 35. armé (2020), Jug (fra november 2024) | 2 | Ingen |
| Andrej Ivanajev | Russland | 20. armé, Vostok (desember 2024–august 2026), Tsentr (august 2026–) | 3 | Offensiv doktrine |
| Pjotr Bolgarev | Russland | Vostok, stabssjef og deretter fungerende sjef (august 2026–) | 3 | Offensiv doktrine |

### Format

```json
{
  "scenario": "2023-06",
  "commanders": [
    { "hq": "ua_osg_tavria", "person": "ua_tarnavskyi", "sectors": ["zap_offensive", "vn_vuhledar", "avdiivka_marinka"] },
    { "hq": "ru_group_vostok", "person": null, "generate": true, "sectors": ["donetsk_vuhledar_south"] }
  ],
  "source": "estimate"
}
```

## Navnelister (unit-names.json)

Lasteren bruker disse listene når den deler opp gruppene i slagordenen, og spillet bruker dem når en side setter opp nye formasjoner (kapittel 6). Navnene står i den rekkefølgen formasjonene ble satt opp i virkeligheten, slik at en ny brigade i 2023 får et nummer som passer med 2023.

### Regler

- **Ett navn per formasjon.** Et navn brukes bare én gang per side og type. Navnene i eksempellistene i slagordenen er reservert, og lasteren fyller resten av gruppene fra listen i rekkefølge.
- **Navnet følger formasjonen.** En formasjon som bygges om til en ny mal, beholder navnet. Det gjelder for eksempel stridsvognbrigader som blir tunge mekaniserte i 2025, og motoriserte brigader som blir mekaniserte.
- **Gjenoppbygging bruker samme navn.** En formasjon som er slått ut eller trukket ut med ordren Gjenoppbygg, får navnet tilbake når den er fylt opp. Navnet går ikke til en annen formasjon.
- **Når listen er brukt opp,** får nye formasjoner neste ledige nummer etter det høyeste i listen, i samme serie. Slike navn får source: 'generated'.
- **Divisjoner fra brigader.** Når Russland gjør en brigade om til en divisjon, får divisjonen det historiske divisjonsnummeret hvis det finnes i listen, for eksempel 200. brigade til 71. divisjon.
- **Kilden for 2025** er en oversikt over den ukrainske slagordenen fra juni 2025. Nummer fra 2026 er få, og listene må utvides når det kommer nye oversikter.

### Ukraina

| Type (mal) | Navn i rekkefølge | Merknad |
| --- | --- | --- |
| Stridsvognbrigade (SV22, TMEK25) | 1, 4, 17 (før 2022). 3 og 5 (reserve, aktivert i 2022). 14 (reserve, ikke aktiv) | Alle blir tunge mekaniserte innen juli 2025 og beholder nummeret |
| Mekanisert brigade (MEK22, MEK23, MEK25) | 14, 24, 28, 30, 53, 54, 72, 92, 93 (før 2022). 60, 61, 62, 63, 15, 33 (reserve, aktivert 2022). 65, 66, 110, 115, 116, 117, 118 (2022). 21, 22, 23, 31, 32, 41, 42, 43, 44, 47, 67 (2022–2023). 141, 142, 143, 144, 150, 151, 153, 154, 155 (2023). 156, 157, 158, 159, 160 (2024). 161–170 (2025–2026) | 161–170 er nummerserien, ikke en bekreftet liste. 162. er bekreftet i 2026 |
| Motorisert brigade (MOT22) | 56, 57, 58, 59 (før 2022). 11 (reserve) | Flere blir mekaniserte i 2024–2025. 59. blir dronebrigade |
| Fjellangrepsbrigade (FJELL) | 10, 128 |  |
| Jegerbrigade (MOT22, lett) | 61, 68, 71 (2022). 152 (2023) | 61. blir mekanisert i 2022 |
| Stormbrigade (STORM23) | 3, 5 (2022–2023). 92 (blir stormbrigade) | Stormregimenter fra 2024: 225, 425 |
| Luftangrepsbrigade (LA22, LA25) | 25, 79, 80, 81, 95 (før 2022). 45, 46 (aktivert 2022). 77, 82 (2022–2023) |  |
| Marineinfanteribrigade (MAR) | 35, 36 (før 2022). 37, 38 (2022–2023) | 39. og 40. er kystforsvarsbrigader |
| Artilleribrigade (ART, RAK) | 26, 40, 43, 44, 55, 27 (rakett), 107 (rakett), 15 (artillerirekognosering), 19 (missil), 406 (marinen) før 2022. 38, 45 (reserve, aktivert 2022). 32, 47, 48, 49, 148 (2023–2025) |  |
| Nasjonalgarde-brigade (NG) | 1 Burevij, 2 Galitsjina, 3 Spartan, 4 Rubizj, 5 Slobozjansjtsjyna, 11 Hrusjevskyj, 12 Azov, 13 Khartija, 14 Tservona Kalyna, 15 Kara-Dag, 17 Poltava, 18 Sloviansk, 21 Kalnysjevskyj, 22 Kyjivska Rus, 23 Khortytsia, 25 Knjaz Askold, 31 Oleksandr Radijevskyj | Azov er regiment til 2023. 16. er artilleri |
| Territorialbrigade (TER) | 100–124 (én per oblast og Kyiv fra start). 125, 127, 128, 129, 241 (2022) | Hvilket nummer som hører til hvilken oblast, legges i unit-names.json og kvalitetssikres |
| Korps | 9, 10 (2022–2023). 11 (fra reservekorpset, 2023). 12, 7 (luftangrep), 30 (marinen) i 2024. 1 og 2 (Nasjonalgarden), 3, 8, 14, 15, 16, 17, 18, 19, 20, 21 (2025) | 18 korps i alt fra 2025 |
| Dronebrigade (USF) | 414 Madjars fugler, 59, 9, 383, 385 | Dronebataljoner og regimenter i brigadene får fiktive nummer |

### Russland

| Type (mal) | Navn i rekkefølge | Merknad |
| --- | --- | --- |
| Armé og korps | 1. gardestridsvognarmé, 2., 5., 6., 8., 20., 29., 35., 36., 41., 49. og 58. armé, 11., 14., 22. og 68. armékorps (før 2022). 1. og 2. armékorps (Donetsk og Luhansk). 3. armékorps (2022). 18. og 25. armé og 40. armékorps (2023). 44. armékorps (2024) | Korpsene fra Donetsk og Luhansk blir 51. og 3. armé |
| Motorisert rifledivisjon (MRD) | 2, 3, 18, 19, 20, 42, 127, 144, 150 (før 2022). 6, 67, 70 (2023). 27, 68, 69, 72 og flere (2024). 71 (2025). 84 (2026) | Sju nye divisjoner i 2024. De fleste nye er bygd ut fra brigader |
| Stridsvogndivisjon (TD) | 4, 90 (før 2022). 47 (2022) |  |
| Luftbåren divisjon (VDVD) | 7, 76, 98, 106 (før 2022). 104 (2023). 44 (2024) | Luftangrepsbrigadene 11, 31, 56 og 83 eier bataljonsgrupper i 2022 |
| Motorisert riflebrigade (MRB, og eier av bataljonsgrupper i 2022) | 5 og 6 (stridsvogn), 15, 21, 25, 27, 30, 34, 35, 36, 37, 38, 55, 57, 64, 74, 80, 128, 136, 138, 200, 205 (før 2022). 126 (kystforsvar, Krim). 72 (2023) | 25., 27., 138. og 200. blir divisjoner (68., 27., 69. og 71.) |
| Marineinfanteri (NIB) | 40, 61, 155, 336, 810 (brigader før 2022). 55 og 120 (divisjoner, 2025) |  |
| Motorisert rifleregiment (REG) | Nummer i 1000-serien (regimenter fra mobiliseringen 2022–2023) | Lasteren trekker nummer i rekkefølge fra 1001 |
| Stormavdeling (STORM) | Wagner (til 2023), Storm-Z (2023), Storm-V (2023–2024), Akhmat-enhetene, BARS-avdelingene (nummerert) | Storm-Z og Storm-V er kompanier i regimentene. I spillet samles de i avdelinger med regimentets nummer |
| Artilleribrigade (ARTB, RAKB) | 288, 291 og 79 (rakett) før 2022. 17 (tungt artilleri) og 52 (VDV) i 2023 | Andre artilleribrigader får fiktive nummer i 200-serien |
| Brigade i 1. eller 2. armékorps (DLNR) | Donetsk: 1, 3, 5 og 100 (brigader), 9 og 11 (regimenter). Luhansk: 2, 4 og 7 (brigader), 6 (regiment) | Blir russiske avdelinger med samme nummer i 2023 |
| Droneavdeling (RUDR) | Rubikon (2024). Styrkene for ubemannede systemer (2026) | Underavdelinger får fiktive nummer |

### Format

```json
{
  "UA": {
    "mech_brigade": {
      "pattern": "{n}. mekaniserte brigade",
      "names": [14, 24, 28, 30, 53, 54, 72, 92, 93, 60, 61, 62, 63, 15, 33, 65, 66],
      "since": { "65": "2022-04", "156": "2024-01" },
      "extendFrom": 171
    }
  },
  "RU": {
    "mr_regiment": { "pattern": "{n}. motoriserte rifleregiment", "range": [1001, 1999] }
  }
}
```

## Ammunisjon og droner ved start (scenarios/\*.json)

Tabellene viser nasjonalt lager, normalt forbruk, egen produksjon og leveranser utenfra ved start av hvert scenario. Dager med lager er lager delt på normalt forbruk. Det er tallet som gjør at Ukraina har granatsult ved Utmattelseskrigen og ikke ved Invasjonen.

### Regler

- **Enheten er stykk.** Logistikken regner om til tonn med vektene i ammunisjonstabellen over (kapittel 42).
- **Formasjonene har i tillegg 3 dagers forbruk** i egne lagre ved start. Det nasjonale lageret ligger i depoter som kan angripes.
- **Normalt forbruk** er det siden bruker ved scenariets kampintensitet. Det faktiske forbruket regnes fra kampene og ildnivået.
- **Ildnivå.** Hver side velger Full ild (100 %), Begrenset (60 %) eller Rasjonert (30 %). Artilleriets myke angrep ganges med 0,4 + 0,6 × ildnivået. AI-en går over til Rasjonert når lageret er under 30 dager.
- **Ukraina starter Utmattelseskrigen på Rasjonert.** Det gir rundt 2 000 granater per dag, som i virkeligheten.
- **Kaliber teller.** Ukrainas granater deles i sovjetisk kaliber (122 og 152 mm) og NATO-kaliber (155 og 105 mm), og et skyts kan bare bruke sitt eget (ammunisjonskolonnen i våpenlisten). Andelen sovjetisk kaliber er 100 % i februar 2022, 50 % i september 2022 og 30 % fra 2023.
- **Leveranser følger diplomatiet** (kapittel 45). Tallene er farten ved start. I januar 2024 er de amerikanske leveransene stanset (H25), og leveransene fra Nord-Korea til Russland krever pakten med Nord-Korea.
- **Missiler** bruker februar-lageret i missiltabellen over. I senere scenarier setter lasteren lageret til februar-lageret minus historisk bruk pluss produksjon. Fra januar 2024 lager Russland 40 Kh-101 og 30 Iskander-M per måned.
- **Stridsvognammunisjon og håndvåpen** spores ikke per type. De ligger i forsyningsklassene i kapittel 42.
- **Alt er anslag** (source: 'estimate'), unntatt tallene som er kalibrert mot kildene i tabellen nederst.

### Ukraina

| Type | Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- | --- |
| Artillerigranater (alle kaliber) | Lager | 1,2 mill. | 500 000 | 600 000 | 170 000 | 600 000 |
|  | Forbruk per dag | 6 000 | 6 000 | 7 000 | 6 600 | 5 000 |
|  | Produksjon per måned | 5 000 | 5 000 | 10 000 | 15 000 | 50 000 |
|  | Leveranser per måned | 0 | 100 000 | 120 000 | 60 000 | 150 000 |
|  | Dager med lager | 200 | 83 | 86 | 26 | 120 |
| Raketter, 122 mm | Lager | 150 000 | 60 000 | 80 000 | 40 000 | 100 000 |
|  | Forbruk per dag | 1 500 | 1 500 | 1 000 | 800 | 800 |
|  | Produksjon per måned | 0 | 0 | 2 000 | 3 000 | 10 000 |
|  | Leveranser per måned | 0 | 20 000 | 25 000 | 10 000 | 30 000 |
|  | Dager med lager | 100 | 40 | 80 | 50 | 125 |
| Presisjonsraketter (GMLRS) | Lager | 0 | 1 000 | 2 000 | 800 | 1 500 |
|  | Forbruk per dag | 0 | 30 | 30 | 20 | 25 |
|  | Produksjon per måned | 0 | 0 | 0 | 0 | 0 |
|  | Leveranser per måned | 0 | 500 | 600 | 300 | 500 |
|  | Dager med lager | Ingen forbruk | 33 | 67 | 40 | 60 |
| Bombekastergranater | Lager | 800 000 | 400 000 | 500 000 | 250 000 | 600 000 |
|  | Forbruk per dag | 3 000 | 3 000 | 3 500 | 3 500 | 4 000 |
|  | Produksjon per måned | 10 000 | 10 000 | 30 000 | 60 000 | 150 000 |
|  | Leveranser per måned | 0 | 40 000 | 60 000 | 40 000 | 50 000 |
|  | Dager med lager | 267 | 133 | 143 | 71 | 150 |
| FPV og små droner | Lager | 5 000 | 10 000 | 30 000 | 80 000 | 300 000 |
|  | Forbruk per dag | 50 | 200 | 1 500 | 3 000 | 15 000 |
|  | Produksjon per måned | 1 000 | 5 000 | 50 000 | 100 000 | 500 000 |
|  | Leveranser per måned | 0 | 2 000 | 5 000 | 10 000 | 20 000 |
|  | Dager med lager | 100 | 50 | 20 | 27 | 20 |
| Langtrekkende droner (Ljutyj, FP-1) | Lager | 0 | 0 | 50 | 200 | 1 500 |
|  | Forbruk per dag | 0 | 0 | 1 | 5 | 80 |
|  | Produksjon per måned | 0 | 0 | 20 | 200 | 3 000 |
|  | Leveranser per måned | 0 | 0 | 0 | 0 | 0 |
|  | Dager med lager | Ingen forbruk | Ingen forbruk | 50 | 40 | 19 |

### Russland

| Type | Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- | --- |
| Artillerigranater (alle kaliber) | Lager | 15 mill. | 10,5 mill. | 6,2 mill. | 6,3 mill. | 5 mill. |
|  | Forbruk per dag | 20 000 | 20 000 | 6 000 | 10 000 | 12 500 |
|  | Produksjon per måned | 50 000 | 80 000 | 170 000 | 190 000 | 300 000 |
|  | Leveranser per måned | 0 | 0 | 0 | 350 000 | 100 000 |
|  | Dager med lager | 750 | 525 | 1 033 | 630 | 400 |
| Raketter, 122–300 mm | Lager | 1,5 mill. | 900 000 | 500 000 | 450 000 | 500 000 |
|  | Forbruk per dag | 3 000 | 3 000 | 2 000 | 2 000 | 1 500 |
|  | Produksjon per måned | 10 000 | 15 000 | 30 000 | 40 000 | 50 000 |
|  | Leveranser per måned | 0 | 0 | 0 | 30 000 | 10 000 |
|  | Dager med lager | 500 | 300 | 250 | 225 | 333 |
| Bombekastergranater | Lager | 4 mill. | 3 mill. | 2 mill. | 1,8 mill. | 2,5 mill. |
|  | Forbruk per dag | 5 000 | 5 000 | 4 000 | 4 000 | 5 000 |
|  | Produksjon per måned | 20 000 | 40 000 | 100 000 | 150 000 | 250 000 |
|  | Leveranser per måned | 0 | 0 | 0 | 0 | 0 |
|  | Dager med lager | 800 | 600 | 500 | 450 | 500 |
| FPV og små droner | Lager | 2 000 | 3 000 | 10 000 | 50 000 | 250 000 |
|  | Forbruk per dag | 20 | 50 | 500 | 1 500 | 6 500 |
|  | Produksjon per måned | 500 | 1 000 | 20 000 | 50 000 | 350 000 |
|  | Leveranser per måned | 0 | 0 | 0 | 0 | 0 |
|  | Dager med lager | 100 | 60 | 20 | 33 | 38 |
| Shahed og Geran | Lager | 0 | 0 | 300 | 500 | 3 000 |
|  | Forbruk per dag | 0 | 0 | 13 | 26 | 180 |
|  | Produksjon per måned | 0 | 0 | 300 | 340 | 5 800 |
|  | Leveranser per måned | 0 | 400 | 0 | 0 | 0 |
|  | Dager med lager | Ingen forbruk | Ingen forbruk | 23 | 19 | 17 |

### Kalibrering mot artilleriild

I historisk modus skal ildnivået i simuleringen havne innenfor disse spennene.

| Tidspunkt | Ukraina per dag | Russland per dag |
| --- | --- | --- |
| Høsten 2022 | 6 000–10 000 | 40 000–60 000 på det meste |
| Mars 2023 | Rundt 3 600 | Rundt 10 000 |
| Sommeren 2023 | Opptil 7 000–7 500 | Rundt 5 000 |
| Januar 2024 | Rundt 2 000 | Rundt 10 000 |
| 2025–2026 | 3 000–8 000 | 10 000–15 000 (ukrainske tall er høyere) |

### Format

```json
{
  "scenario": "2024-01",
  "ammo": {
    "UA": {
      "shell_soviet": { "stock": 51000, "usePerDay": 2000, "prodPerMonth": 5000, "deliveriesPerMonth": 15000 },
      "shell_nato": { "stock": 119000, "usePerDay": 4600, "prodPerMonth": 10000, "deliveriesPerMonth": 45000 },
      "fireLevel": "rationed"
    }
  },
  "source": "estimate"
}
```

## Luftvernmissiler ved start (scenarios/\*.json)

Luftvernet er bare så sterkt som missillageret. Tabellene viser lager, tilførsel og normal bruk per system ved start av hvert scenario. Måneder til tomt er lager delt på bruk minus tilførsel. Treffsjansene står i luftverntabellen i våpenlisten, og avskjæringen regnes etter kapittel 33.

### Regler

- **Ett lager per missiltype.** Batteriene i Lager ved start står uten missiler hvis lageret er tomt. Et Patriot-batteri med tomt lager gir bare radardekning.
- **Missiler per mål.** Luftvernet skyter 2 missiler mot et ballistisk missil, 1 mot et kryssermissil og 1 mot en drone. Spilleren kan endre dette per batteri (kapittel 33).
- **Billigste våpen først.** AI-en tildeler mål etter kostnaden per nedskyting i luftverntabellen: avskjæringsdroner, kanoner og mobile grupper mot droner, IRIS-T og NASAMS mot kryssermissiler, og Patriot og SAMP/T mot ballistiske missiler.
- **Tilførsel er levering og egen produksjon samlet.** Leveransene følger diplomatiet (kapittel 45). Patriot-missiler deles med andre kunder, så tilførselen faller når andre konflikter bruker opp produksjonen, slik den gjorde i 2026.
- **Sovjetiske missiler tar slutt.** S-300 og Buk-M1 får nesten ingen nye missiler. Når lageret er tomt, kan batteriene bygges om til FrankenSAM med vestlige missiler. Det legges inn som et forskningsprosjekt i kapittel 41.
- **Russland bruker også S-300 og S-400 mot bakkemål.** Det trekker fra det samme lageret.
- **Alt er anslag** (source: 'estimate'), unntatt tallene som er kalibrert mot kildene i tabellene nederst.

### Ukraina

| System | Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- | --- |
| S-300P (5V55) | Lager | 2 000 | 1 000 | 250 | 200 | 50 |
|  | Tilførsel per måned | 0 | 20 | 20 | 10 | 5 |
|  | Normal bruk per måned | 150 | 150 | 100 | 40 | 15 |
|  | Måneder til tomt | 13 | 7,7 | 3,1 | 6,7 | 5 |
| Buk-M1 | Lager | 700 | 350 | 100 | 80 | 40 |
|  | Tilførsel per måned | 0 | 5 | 5 | 5 | 5 |
|  | Normal bruk per måned | 60 | 60 | 40 | 20 | 10 |
|  | Måneder til tomt | 12 | 6,4 | 2,9 | 5,3 | 8 |
| Patriot (PAC-2 GEM-T og PAC-3) | Lager | 0 | 0 | 150 | 200 | 80 |
|  | Tilførsel per måned | 0 | 0 | 30 | 20 | 20 |
|  | Normal bruk per måned | 0 | 0 | 30 | 40 | 65 |
|  | Måneder til tomt | Ingen bruk | Ingen bruk | Stabilt | 10 | 1,8 |
| NASAMS (AMRAAM) | Lager | 0 | 0 | 150 | 150 | 150 |
|  | Tilførsel per måned | 0 | 0 | 30 | 25 | 30 |
|  | Normal bruk per måned | 0 | 0 | 25 | 25 | 30 |
|  | Måneder til tomt | Ingen bruk | Ingen bruk | Øker | Stabilt | Stabilt |
| IRIS-T SLM og SLS | Lager | 0 | 0 | 120 | 150 | 150 |
|  | Tilførsel per måned | 0 | 0 | 25 | 30 | 40 |
|  | Normal bruk per måned | 0 | 0 | 20 | 30 | 40 |
|  | Måneder til tomt | Ingen bruk | Ingen bruk | Øker | Stabilt | Stabilt |
| Hawk | Lager | 0 | 0 | 200 | 150 | 100 |
|  | Tilførsel per måned | 0 | 0 | 20 | 10 | 10 |
|  | Normal bruk per måned | 0 | 0 | 15 | 15 | 10 |
|  | Måneder til tomt | Ingen bruk | Ingen bruk | Øker | 30 | Stabilt |
| SAMP/T (Aster 30) | Lager | 0 | 0 | 40 | 60 | 80 |
|  | Tilførsel per måned | 0 | 0 | 5 | 5 | 10 |
|  | Normal bruk per måned | 0 | 0 | 5 | 5 | 10 |
|  | Måneder til tomt | Ingen bruk | Ingen bruk | Stabilt | Stabilt | Stabilt |
| Bærbare luftvernmissiler (Igla, Stinger, Piorun og andre) | Lager | 6 000 | 8 000 | 6 000 | 4 000 | 6 000 |
|  | Tilførsel per måned | 0 | 1 500 | 500 | 300 | 500 |
|  | Normal bruk per måned | 600 | 800 | 500 | 400 | 500 |
|  | Måneder til tomt | 10 | Øker | Stabilt | 40 | Stabilt |
| Avskjæringsdroner | Lager | 0 | 0 | 0 | 0 | 20 000 |
|  | Tilførsel per måned | 0 | 0 | 0 | 0 | 30 000 |
|  | Normal bruk per måned | 0 | 0 | 0 | 0 | 15 000 |
|  | Måneder til tomt | Ingen bruk | Ingen bruk | Ingen bruk | Ingen bruk | Øker |

### Russland

| System | Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- | --- |
| S-300 og S-400 (lang rekkevidde) | Lager | 20 000 | 18 000 | 16 000 | 15 000 | 12 000 |
|  | Tilførsel per måned | 100 | 120 | 150 | 150 | 200 |
|  | Normal bruk per måned | 300 | 400 | 300 | 300 | 350 |
|  | Måneder til tomt | 100 | 64 | 107 | 100 | 80 |
| Buk, Tor og Pantsir | Lager | 15 000 | 14 000 | 13 000 | 12 000 | 14 000 |
|  | Tilførsel per måned | 300 | 400 | 500 | 600 | 800 |
|  | Normal bruk per måned | 300 | 500 | 600 | 800 | 1 500 |
|  | Måneder til tomt | Stabilt | 140 | 130 | 60 | 20 |
| Bærbare luftvernmissiler (Verba, Igla) | Lager | 10 000 | 9 000 | 9 000 | 9 000 | 10 000 |
|  | Tilførsel per måned | 200 | 300 | 400 | 500 | 600 |
|  | Normal bruk per måned | 200 | 300 | 300 | 400 | 500 |
|  | Måneder til tomt | Stabilt | Stabilt | Øker | Øker | Øker |

### Russiske angrep per måned ved start

Angrepene bestemmer hvor fort det ukrainske lageret går ned. Tallene er startverdier for den russiske AI-en i historisk modus.

| Scenario | Missiler per måned | Shahed og Geran per måned | Merknad |
| --- | --- | --- | --- |
| Februar 2022 | Rundt 1 000 | 0 | De første ukene av invasjonen |
| September 2022 | Rundt 300 | Rundt 100 | De første iranske Shahed-dronene tas i bruk |
| Juni 2023 | Rundt 150 | Rundt 400 |  |
| Januar 2024 | Rundt 300 | Rundt 800 | Store salver rundt nyttår |
| November 2026 | Rundt 180 (105 kryssermissiler og 78 ballistiske) | Rundt 5 000 | Rekord i juli 2026 med 376 missiler |

### Kalibrering mot avskjæring

| Tidspunkt | Andel skutt ned eller avverget |
| --- | --- |
| April 2023 | Rundt 75 % av missilene |
| Mai 2026 | 86 % av dronene og 57 % av missilene |
| Juli 2026 | 69 % av kryssermissilene og 28 % av de ballistiske |

I historisk modus skal avskjæringen i simuleringen havne innenfor ±10 prosentpoeng av disse tallene. Den lave andelen mot ballistiske missiler i 2026 kommer av at Patriot-lageret er nesten tomt.

### Format

```json
{
  "scenario": "2026-11",
  "airDefenceAmmo": {
    "UA": {
      "patriot": { "stock": 80, "supplyPerMonth": 20, "usePerMonth": 65, "perTarget": { "ballistic": 2, "cruise": 1, "drone": 1 } },
      "interceptor_drone": { "stock": 20000, "supplyPerMonth": 30000, "usePerMonth": 15000 }
    }
  },
  "source": "estimate"
}
```

## Sjøstyrker ved start (scenarios/\*.json)

Tabellene viser hvilke skip og sjødroner hver side har i Svartehavet og Azovhavet ved start av hvert scenario, hvor de ligger, og hvor stor kontroll Russland har i sjøsonene. Klassene og sonene er de samme som i kapittel 32.

### Regler

- **Bosporus er stengt for krigsskip fra start av Invasjonen** (kapittel 32). Skip som ligger utenfor Svartehavet, kan ikke komme inn. De står i egne rader og brukes bare hvis Tyrkia åpner strædene.
- **Skip i havn eller i sone.** Hvert skip starter i havnen som står i tabellen. Et skadet skip står i havn med 30–90 dager reparasjon igjen.
- **Flåten flyttes.** I januar 2024 og november 2026 regnes hendelsen Flytte flåten (H22) som utløst, så det meste av flåten ligger i Novorossijsk.
- **Sjødroner er forbruksvare.** De ligger på lager som ammunisjon, med produksjon per måned, og brukes opp når de angriper.
- **Ukrainsk kontroll** i Odesa-bukta, Donaumunningen, Slangeøya og Vest-Krim settes til 100 minus russisk kontroll. I de andre sonene starter Ukraina på 0.
- **Navn** står i tabellene der de er kjent. Skip uten navn i tabellen får klasse og nummer, for eksempel Missilbåt 3, til navnelistene får egne lister for skip.
- **Alt er anslag** (source: 'estimate'), unntatt tapene og antallet store krigsskip som er kalibrert mot kildene nederst.

### Russland: skip i Svartehavet

| Klasse | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Krysser | 1 (Moskva) | 0 | 0 | 0 | 0 |
| Fregatt | 4 (Admiral Essen, Admiral Makarov, Ladnyj, Pytlivyj) | 4 | 4 | 4 | 3 (Essen og Makarov er skadet) |
| Ubåt (Kilo) | 4 (Rostov-na-Donu, Staryj Oskol, Velikij Novgorod, Kolpino) | 4 | 4 | 3 (Rostov-na-Donu er skadet) | 3 (én skadet av undervannsdrone) |
| Missilkorvett (Bujan-M og Karakurt) | 4 | 4 | 5 (Tsiklon er ny) | 5 | 4 |
| Missilbåt (Tarantul og Bora) | 7 | 7 | 7 | 7 | 4 |
| Patruljeskip (Bykov-klassen) | 3 | 4 (Sergej Kotov er ny) | 4 | 4 | 2 |
| Landgangsskip | 12 (6 fra Svartehavsflåten og 6 fra Nord- og Østersjøflåten) | 11 | 11 | 9 | 5 |
| Minesveiper | 8 | 8 | 7 | 7 | 5 |
| Sjødroner (lager) | 0 | 0 | 0 | 0 | 50 |
| Sjødroner (produksjon per måned) | 0 | 0 | 0 | 0 | 12 |
| Hovedbase | Sevastopol | Sevastopol | Sevastopol og Novorossijsk | Novorossijsk | Novorossijsk |

Utenfor Svartehavet ved start av Invasjonen: fregatten Admiral Grigorovitsj og ubåtene Novorossijsk og Krasnodar.

### Ukraina: skip og sjødroner

| Type | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Fregatt (Hetman Sahajdatsjnyj) | 1 (i reparasjon i Mykolajiv) | 0 | 0 | 0 | 0 |
| Patruljebåter (Gjurza-M, Island og andre) | 12 | 6 | 8 | 10 | 15 |
| Kommandoskip (Donbas) | 1 (Mariupol) | 0 | 0 | 0 | 0 |
| Kystbatterier med Neptun | 1 | 2 | 3 | 4 | 6 |
| Kystbatterier med Harpoon | 0 | 2 | 2 | 2 | 2 |
| Sjødroner (lager) | 0 | 10 | 50 | 100 | 300 |
| Sjødroner (produksjon per måned) | 0 | 5 | 10 | 30 | 60 |
| Undervannsdroner (lager) | 0 | 0 | 0 | 0 | 10 |

Utenfor Svartehavet: minesveiperne Tsjernihiv og Tsjerkasy (Sandown-klassen) og korvetten Hetman Ivan Mazepa i Tyrkia. De kan ikke komme inn så lenge Bosporus er stengt.

### Russisk kontroll i sjøsonene ved start (%)

| Sone | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Odesa-bukta | 70 | 40 | 50 | 15 | 5 |
| Donaumunningen | 40 | 20 | 20 | 10 | 5 |
| Slangeøya | 80 | 30 | 30 | 10 | 5 |
| Vest-Krim | 100 | 90 | 85 | 50 | 20 |
| Sør-Krim | 100 | 95 | 90 | 60 | 30 |
| Kertsjstredet | 100 | 100 | 95 | 80 | 60 |
| Nordlige Azovhav | 60 | 100 | 100 | 90 | 80 |
| Sørlige Azovhav | 100 | 100 | 100 | 95 | 85 |
| Novorossijsk | 100 | 100 | 100 | 90 | 70 |
| Sentrale Svartehavet | 90 | 70 | 60 | 30 | 15 |

Kornavtalen (H10) er aktiv i september 2022 og juni 2023. Fra januar 2024 er fokuset Egen kornkorridor tatt, og ukrainsk eksport går uten avtale.

### Kalibrering mot tap

| Tidspunkt | Hva kildene sier |
| --- | --- |
| Juni 2024 | 22 russiske skip og båter ødelagt og 20 skadet i Svartehavet |
| Tidlig 2026 | Rundt 30 % av Svartehavsflåtens kampskip ødelagt eller alvorlig skadet |
| April 2026 | Rundt 7 store krigsskip igjen |

I historisk modus skal tapene i simuleringen havne innenfor ±30 % av disse tallene.

### Format

```json
{
  "scenario": "2024-01",
  "naval": {
    "RU": {
      "ships": [
        { "class": "frigate", "name": "Admiral Essen", "port": "novorossiysk", "damagedDays": 0 },
        { "class": "submarine", "name": "Rostov-na-Donu", "port": "sevastopol", "damagedDays": 90 }
      ],
      "outsideBlackSea": ["Admiral Grigorovich", "Novorossiysk", "Krasnodar"]
    },
    "UA": { "seaDrones": { "stock": 100, "prodPerMonth": 30 } }
  },
  "seaControlRU": { "odesa_bay": 15, "western_crimea": 50, "kerch": 80 },
  "source": "estimate"
}
```

## Økonomi og politikk ved start (scenarios/\*.json)

Tabellene gir de økonomiske, politiske og diplomatiske startverdiene for hvert scenario etter Opptakt. Opptakt bruker verdiene i kapittel 38 og 40. Beløp er i USD, som i kapittel 40. Politiske verdier er spillverdier fra 0 til 100 med samme navn som i kapittel 38.

### Regler

- **Øyeblikksbilde.** Verdiene gjelder bare ved start. Etter det følger alt modellen i kapittel 40 og spillernes valg.
- **Krigsstøtte regnes fra målinger.** Ukraina: andelen som avviser territorielle innrømmelser i KIIS sine målinger, rundet ned til nærmeste 5. Russland: (støtte til hærens handlinger + andelen som vil fortsette krigen) / 2 i Levada sine målinger, rundet ned til nærmeste 5. For Invasjonen finnes ingen slik måling, og verdien er satt.
- **Taket fra krigstrettheten gjelder.** Krigsstøtten ved start er aldri høyere enn 100 − krigstretthet × 0,5 (kapittel 38).
- **Krigstretthet er satt, ikke regnet.** Startverdiene bygger på målinger og hendelser. Formelen i kapittel 38 ble kalibrert mot disse verdiene i november 2026 og treffer innen 8 poeng når den regnes fra 2022. Den finjusteres i fase 10.
- **Valg like etter start er telegrammer.** Frysing av russiske reserver etter 24. februar 2022, delvis mobilisering og annektering høsten 2022 er hendelser spillerne velger, ikke startverdier.
- **Vedtatt, men ikke i kraft.** En sanksjon som er vedtatt, men ikke trer i kraft før etter startdatoen, ligger som en planlagt hendelse med dato.
- Tall merket **anslag** er usikre (source: 'estimate').

### Ukraina: økonomi

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| BNP per år (mrd USD) | 200 | 162 | 181 | 191 | 225 (anslag) |
| Forsvarsutgifter per år (mrd USD) | Rundt 7 (anslag) | Rundt 44 (anslag) | Rundt 65 (anslag) | 64,7 (34 % av BNP) | Rundt 97 (rundt 43 % av BNP) |
| Egne inntekter per måned (mrd USD) | 3,9 (anslag) | 2,5 (anslag) | 3,3 (anslag) | 4,2 (anslag) | 5,4 (anslag) |
| Utgifter per måned (mrd USD) | 4,4 (anslag) | 7,5 | 6,8 (anslag) | 6,9 (anslag) | 8,9 (anslag) |
| Underskudd per måned (mrd USD) | 0,5 | 5,0 | 3,5 | 2,7 | 3,5 |
| Utenlandsk budsjettstøtte per måned (mrd USD) | 0,3 (anslag) | 2,6 | 3,5 | 2,5 ved start (amerikansk støtte stoppet, H25) | 4,2, pluss 2,7 til forsvar fra EU-lånet |
| Valutareserver (mrd USD) | 27 (anslag) | 22 (anslag) | 38 (anslag) | 38,5 | 49,1 |
| Inflasjon | 10 % | 24 % | 15 % | 5,1 % | 10 % |
| Styringsrente | 10 % | 25 % | 25 % | 15 % | 16,5 % |
| Hryvnia per USD | 29 | 36,6 (fast kurs) | 36,6 (fast kurs) | 38 | 45,3 |
| Gjeldsgrad | 50 % | 70 % (anslag) | 80 % (anslag) | 84 % (anslag) | 106 % |
| Folkeinnsamling per måned (mill. USD) | 5 (anslag) | 50 (anslag) | 30 (anslag) | 20 (anslag) | 20 (anslag) |
| Skattegrad | Normal | Normal | Normal | Normal | Krigsskatt (militæravgift på 5 % fra desember 2024) |

### Russland: økonomi

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| BNP per år (mrd USD) | 1 800 | 2 200 (anslag) | 2 000 (anslag) | 2 000 (anslag) | 2 800 (anslag) |
| Forsvarsutgifter per år (mrd USD) | 66 | 86 (anslag) | 109 (anslag) | 149 (7,1 % av BNP) | Rundt 150 i budsjettet, rundt 200 i realiteten (anslag) |
| Inntekter per måned (mrd USD) | 26 (anslag) | 33 (anslag) | 30 (anslag) | 34 (anslag) | 42 |
| Utgifter per måned (mrd USD) | 26 (anslag) | 37 (anslag) | 33 (anslag) | 37 (anslag) | 50 |
| Underskudd per måned (mrd USD) | 0 | 4 | 3 | 3 | 8 (3,2 % av BNP) |
| Olje og gass i føderale inntekter | 36 % (anslag) | 42 % (anslag) | 30 % (anslag) | 30 % (anslag) | Rundt 20 % |
| Brent (USD per fat) | 97 | 93 | 73 | 77 | 95 |
| Urals-rabatt (USD per fat) | 3 (anslag) | 22 (anslag) | 18 (anslag) | 13 (anslag) | 23 |
| Valutareserver totalt / frosset (mrd USD) | 630 / 0 | 560 / 280 (anslag) | 590 / 280 (anslag) | 600 / 280 (anslag) | 700 / 280 (anslag) |
| Velferdsfondet, likvid del (mrd USD) | 113,5 | 125 (anslag) | 60 (anslag) | 55 (anslag) | 52 |
| Inflasjon | 8,7 % | 14 % | 2,5 % | 7,4 % | 7 % |
| Styringsrente | 9,5 % | 8 % | 7,5 % | 16 % | 14 % |
| Rubler per USD | 80 | 60 | 81 | 90 | 81 |
| Statsgjeld (% av BNP) | 17 % | 17 % (anslag) | 18 % (anslag) | 15 % (anslag) | 20 % |
| Vervebonus per kontrakt, føderal og regional (USD) | 2 000 | 3 500 (anslag) | 4 000 (anslag) | 5 000 (anslag) | 15 000 (anslag) |
| Skattegrad | Normal | Normal | Normal | Normal | Høy (høyere selskapsskatt og trinnskatt fra 2025, moms 22 % fra 2026) |

### Sanksjoner i kraft ved start

| Pakke (kapittel 13) | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| EU-pakker vedtatt | 1 (23. februar) | 7 | 10 | 12 | 21 |
| Utestengelse fra SWIFT | Nei | Ja | Ja | Ja | Ja |
| Frysing av sentralbankens reserver | Nei | Ja | Ja | Ja | Ja |
| Eksportforbud for teknologi og mikrobrikker | Nei | Ja | Ja | Ja | Ja |
| Importforbud for olje til EU | Nei | Vedtatt, i kraft 5. desember 2022 | Ja | Ja | Ja |
| Pristak på olje | Nei | Nei | Ja | Ja | Ja (tilpasningen er satt på pause til juli 2027) |
| Sanksjoner mot skyggeflåten | Nei | Nei | Nei | Ja | Ja |
| Sanksjoner mot banker i tredjeland | Nei | Nei | Nei | Ja | Ja |
| Reiseforbud og frysing for eliten | Delvis | Ja | Ja | Ja | Ja |
| Forbud mot luksusvarer | Nei | Ja | Ja | Ja | Ja |
| Avkastningen fra frosne midler til Ukraina | Nei | Nei | Nei | Nei | Ja |
| Amerikanske sanksjoner mot Rosneft og Lukoil (kapittel 35) | Nei | Nei | Nei | Nei | Ja |

### Politikk

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| **Ukraina** |  |  |  |  |  |
| Krigsstøtte | 55 | 85 | 80 | 70 | 60 |
| Stabilitet | 50 | 60 | 60 | 50 | 40 |
| Politisk kapital | 100 | 120 | 130 | 100 | 90 |
| Korrupsjon | 55 | 50 | 50 | 50 | 50 |
| Elitesamhold | 50 | 70 | 65 | 45 | 40 |
| Vestlig vilje | 40 | 65 | 70 | 45 | 50 |
| Krigstretthet | 5 | 15 | 25 | 40 | 60 |
| Støtte i parlamentet | 55 % | 75 % | 65 % | 55 % | 50 % |
| EU-fremdrift | 15 | 35 (kandidat) | 40 | 58 (forhandlinger vedtatt) | 70 (fire klynger åpnet) |
| Krav om dimittering | 0 | 5 | 20 | 45 | 60 |
| Krigslov og mobilisering | Nei | Ja | Ja | Ja | Ja |
| Mobiliseringsalder | 27 | 27 | 27 | 27 | 25 |
| **Russland** |  |  |  |  |  |
| Krigsstøtte | 45 | 55 | 60 | 55 | 50 |
| Stabilitet | 70 | 65 | 60 | 65 | 55 |
| Politisk kapital | 150 | 130 | 120 | 140 | 130 |
| Korrupsjon | 65 | 65 | 65 | 65 | 65 |
| Elitesamhold | 65 | 60 | 50 | 60 | 55 |
| Krigstretthet | 0 | 15 | 25 | 30 | 45 |
| Misnøye blant krigsbloggere | 10 | 40 | 60 | 45 | 50 |
| Krigslov og mobilisering | Nei | Nei (delvis mobilisering er et valg) | Delvis mobilisering gjennomført, krigslov i de annekterte oblastene | Som juni 2023 | Som juni 2023 |
| **Felles** |  |  |  |  |  |
| Eskalering (0–7) | 1,0 | 2,0 | 2,5 | 2,5 | 3,0 |
| Legitimitet i det globale sør, Ukraina / Russland | 50 / 50 | 60 / 40 | 55 / 45 | 50 / 50 | 50 / 55 |

### Russlands maktgrupper (tilfredshet / makt)

| Gruppe (kapittel 16) | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Sikkerhetseliten | 70 / 80 | 60 / 80 | 60 / 80 | 70 / 85 | 65 / 85 |
| Militærledelsen | 70 / 60 | 45 / 55 | 40 / 55 | 55 / 55 | 55 / 55 |
| Oligarker og storselskaper | 50 / 50 | 35 / 40 | 40 / 40 | 45 / 40 | 40 / 35 |
| Teknokrater | 60 / 50 | 50 / 50 | 55 / 50 | 50 / 50 | 40 / 50 |
| Regionale ledere | 60 / 30 | 50 / 30 | 55 / 30 | 60 / 30 | 50 / 30 |
| Private hærer (Wagner) | 60 / 15 | 60 / 30 | 20 / 45 | Oppløst / 5 | Oppløst / 0 |
| Kadyrov og Tsjetsjenia | 70 / 30 | 65 / 35 | 70 / 35 | 70 / 35 | 60 / 30 |

Wagner har lav tilfredshet i juni 2023 fordi striden med forsvarsledelsen er på topp. Opprøret kan da utløses etter reglene i kapittel 16.

### Holdning hos aktørene i mellomscenariene (Ukraina / Russland)

Kapittel 35 har verdiene for Invasjonen (2022) og november 2026. Verdiene under gjelder Opptakt og de tre scenariene imellom, og følger regelen i kapittel 35 om hvem som styrte på startdatoen. Alle er anslag.

| Aktør | Nov. 2021 | Sep. 2022 | Jun. 2023 | Jan. 2024 |
| --- | --- | --- | --- | --- |
| USA, presidenten | +40 / −40 | +70 / −75 | +70 / −75 | +60 / −70 |
| USA, Kongressen | +45 / −50 | +70 / −75 | +60 / −70 | +40 / −60 (støtten stoppet, H25) |
| EU som blokk | +35 / −30 | +65 / −70 | +65 / −70 | +60 / −70 |
| Tyskland | +20 / −15 | +45 / −50 | +55 / −55 | +60 / −60 |
| Frankrike | +25 / −15 | +45 / −45 | +55 / −55 | +55 / −60 |
| Storbritannia | +65 / −60 | +85 / −85 | +85 / −85 | +80 / −80 |
| Polen | +75 / −80 | +90 / −90 | +80 / −90 | +75 / −90 |
| Tsjekkia | +60 / −65 | +85 / −85 | +85 / −85 | +85 / −85 |
| Slovakia | +40 / −30 | +60 / −55 | +60 / −55 | −10 / +10 (Fico) |
| Ungarn | −10 / +25 | −15 / +20 | −15 / +20 | −15 / +20 |
| Tyrkia | +20 / +15 | +25 / +10 | +20 / +10 | +20 / +10 |
| Kina | −15 / +40 | −20 / +45 | −20 / +50 | −20 / +50 |
| India | 0 / +30 | 0 / +30 | 0 / +25 | 0 / +25 |
| Det globale sør | −5 / +15 | 0 / +10 | 0 / +10 | −5 / +15 |

### Diplomati ved start

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Frosne russiske midler (kapittel 45) | Ikke frosset | Holdes frosset | Holdes frosset | Holdes frosset | Avkastningen brukes, lån med midlene som sikkerhet er stoppet |
| Bruksrestriksjoner, USA | 0 | 0 | 0 | 0 | 1 (anslag) |
| Bruksrestriksjoner, Storbritannia og Frankrike | 0 | 0 | 0 | 0 | 2 (anslag) |
| Bruksrestriksjoner, Tyskland | 0 | 0 | 0 | 0 | 3 (anslag) |
| Bruksrestriksjoner, andre givere | 0 | 0 | 0 | 0 | 1 (anslag) |
| EU-veien (kapittel 45) | Ikke søkt | Kandidatstatus | Kandidatstatus | Forhandlinger vedtatt | Klynge 1, 2, 3 og 6 åpnet |
| Forhandlingsskjermen | Lukket | Lukket | Lukket | Lukket | Åpen (kapittel 31) |

### Kalibrering

| Mål | Fasit | Brukes til |
| --- | --- | --- |
| Ukrainere mot territorielle innrømmelser | 82–87 % fra mai 2022 til mai 2023, 74 % i desember 2023 | Ukrainsk krigsstøtte |
| Ukrainere mot å gi fra seg Donbas | Rundt 60 % sommeren 2026 | Ukrainsk krigsstøtte i 2026 |
| Russere som støtter hærens handlinger | 73 % i juni 2023, 77 % i juni 2024 og sommeren 2026 | Russisk krigsstøtte |
| Russere som vil ha forhandlinger | 64 % i juni 2026 | Russisk krigsstøtte og aksept i forhandlinger |
| Budsjettstøtte til Ukraina | 31,1 mrd i 2022, 42,5 mrd i 2023, 41,7 mrd i 2024 | Utbetalinger i historisk modus, ±30 % |
| Det russiske velferdsfondet | Fra 113,5 til rundt 52 mrd USD i likvide midler | Budsjettkrise og F09 |
| Russisk underskudd i 2026 | 3,2 % av BNP | Underskuddet i Statskassen |

### Format

```json
{
  "scenario": "2026-11",
  "economy": {
    "UA": { "gdpUsdBn": 225, "revenueMonthBn": 5.4, "spendingMonthBn": 8.9, "aidMonthBn": 4.2,
            "reservesBn": 49.1, "inflation": 0.10, "policyRate": 0.165, "fxPerUsd": 45.3, "debtToGdp": 1.06 },
    "RU": { "gdpUsdBn": 2800, "revenueMonthBn": 42, "spendingMonthBn": 50, "oilGasShare": 0.20,
            "brent": 95, "uralsDiscount": 23, "nwfLiquidBn": 52, "frozenBn": 280,
            "inflation": 0.07, "keyRate": 0.14, "fxPerUsd": 81, "debtToGdp": 0.20 }
  },
  "sanctions": ["swift", "cbr_freeze", "tech", "eu_oil_ban", "price_cap", "shadow_fleet", "third_country_banks", "elite", "luxury", "frozen_proceeds", "us_rosneft_lukoil"],
  "politics": {
    "UA": { "warSupport": 60, "stability": 40, "politicalCapital": 90, "corruption": 50, "eliteCohesion": 40,
            "westernWill": 50, "warWeariness": 60, "radaSupport": 0.5, "euProgress": 70, "demobPressure": 60 },
    "RU": { "warSupport": 50, "stability": 55, "politicalCapital": 130, "corruption": 65, "eliteCohesion": 55,
            "warWeariness": 45, "milbloggerDiscontent": 50,
            "factions": { "security": [65, 85], "military": [55, 55], "wagner": null } }
  },
  "escalation": 3.0,
  "source": "estimate"
}
```

## Befolkning og strømnett ved start (population.json og scenarios/\*.json)

Tabellene gir befolkning, flukt, holdning og strømnett ved start av hvert scenario etter Opptakt. Opptakt bruker verdiene i kapittel 43 og 44 og tabellen Holdning per oblast ved start over.

### Regler

- **Holdning per oblast** = landsdelens verdi i tabellen under, med de samme justeringene per oblast som i Holdning per oblast ved start.
- **Samlingseffekten er allerede regnet med** fra september 2022. I Invasjonen kommer den som en regel i de første ukene (kapittel 43).
- **Okkupert fra 2014 og okkupert etter 2022 er to grupper.** De har ulik holdning, integrering og motstand.
- **Frigjorte områder** (Kharkiv øst og Kherson vest for Dnipro) starter med reintegreringen ferdig i juni 2023.
- **Strøm regnes som tilgjengelig kapasitet**, det vil si det som faktisk kan kjøres. Installert kapasitet som er okkupert eller ødelagt, ligger i spillet som skadede anlegg som kan repareres.
- Tall merket **anslag** er usikre (source: 'estimate'). Kildene spriker mest for folketallet i de okkuperte områdene.

### Befolkning og flukt (millioner)

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Bor i områder Ukraina kontrollerer | 35,2 | 31 (anslag) | 31 (anslag) | 31 (anslag) | 28,5 |
| Bor i okkuperte områder | 6,0 (anslag) | 8 (anslag) | 7 (anslag) | 7 (anslag) | 6 (anslag, kildene sier 3 til 7) |
| Flyktninger i utlandet | 0 | 6,6 | 6,3 (anslag) | 6,4 | 5,8 |
| Internt fordrevne | 1,5 (fra 2014) | 6,6 | 5,1 (anslag) | 3,7 | 3,6 |
| Hjemønske blant flyktningene | 80 % | 80 % | 70 % | 65 % | 50 % |
| Tjenester i byene (strøm, vann, varme) | 100 | 85 (anslag) | 85 (anslag) | 85 (anslag) | 60 (anslag) |

### Holdning per landsdel (−100 til +100)

| Landsdel | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Vest | +71 | +85 | +85 | +80 | +75 |
| Sentrum | +42 | +65 | +65 | +60 | +55 |
| Sør (kontrollert) | +8 | +45 | +45 | +40 | +35 |
| Øst (kontrollert) | −6 | +40 | +40 | +35 | +30 |
| Donbas (kontrollert) | −15 | +20 | +20 | +15 | +10 |
| Frigjorte områder | – | – | +30 | +30 | +30 |
| Krim og Sevastopol | −40 / −50 | −40 / −50 | −40 / −50 | −45 / −50 | −45 / −55 |
| Folkerepublikkene (okkupert fra 2014) | −30 | −30 | −30 | −35 | −35 |
| Okkupert etter 2022 | – | +20 | +10 | +5 | −5 |

Alle verdiene etter februar 2022 er anslag. Kalibreringen i kapittel 43 holder: Sør og Øst ligger over +30 tre måneder etter invasjonen. Fallet mot 2026 følger krigstrettheten. I områdene som er okkupert etter 2022, synker holdningen fordi mange som var imot okkupasjonen har flyktet og nye innbyggere er flyttet inn.

### Okkuperte områder: integrering og motstand (0–100)

| Område | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Krim, integrering / motstand | 70 / 10 | 70 / 15 | 72 / 15 | 75 / 15 | 80 / 10 |
| Folkerepublikkene, integrering / motstand | 50 / 15 | 55 / 15 | 60 / 15 | 65 / 10 | 70 / 10 |
| Okkupert etter 2022, integrering / motstand | – | 10 / 40 | 25 / 35 | 35 / 30 | 50 / 20 |
| Sikkerhetsnivå (kapittel 43) | Middels | Høyt | Høyt | Høyt | Høyt |
| Rekruttering av innbyggere | Frivillig | Mobilisering | Mobilisering | Mobilisering | Mobilisering |

Alle verdiene er anslag.

### Strømnettet i Ukraina

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Tilgjengelig kapasitet som kan styres (GW) | 38 | 26 (anslag) | 19 (anslag) | 21 (anslag) | 14 (anslag) |
| Atomkraft i drift (GW) | 13,8 | 7,7 (Zaporizjzja okkupert) | 7,7 | 7,7 | 7,7 |
| Varmekraft ødelagt eller okkupert | 0 % | 30 % (anslag) | 50 % (anslag) | 50 % (anslag) | Opptil 90 % |
| Vannkraft ødelagt eller okkupert | 0 % | 5 % (anslag) | 5 % (Kakhovka er fortsatt hendelsen H20) | 25 % | Over 40 % |
| Toppbehov om vinteren (GW) | 22 (anslag) | 18 (anslag) | 17 (anslag) | 18 | 18 |
| Importkapasitet fra EU (GW) | 0 | 0,7 | 1,0 (anslag) | 1,2 (anslag) | 2,45 |
| Nett | Koblet til Russland og Belarus | Synkronisert med Europa | Synkronisert | Synkronisert | Synkronisert |
| Desentral produksjon og batterier (GW) | 0 | 0 | 0,3 (anslag) | 0,5 (anslag) | 2,0 (anslag) |
| Reservedeler og utstyr på lager | Lite | Lite | Middels | Middels | Strategisk reserve |

September 2022 er før den første store angrepsbølgen mot nettet. Juni 2023 er etter vinteren 2022–23 og før Kakhovka-demningen sprenges 6. juni, så i det scenariet ligger Kakhovka fortsatt som hendelsen H20. November 2026 er etter den tyngste vinteren i krigen, med reparasjonene fra sommeren regnet med.

### Gass og russisk energi

| Verdi | Feb. 2022 | Sep. 2022 | Jun. 2023 | Jan. 2024 | Nov. 2026 |
| --- | --- | --- | --- | --- | --- |
| Ukrainsk gassproduksjon (mrd m³ per år) | 20 | 19 (anslag) | 19 (anslag) | 19 (anslag) | 15 (anslag) |
| Transitt av russisk gass gjennom Ukraina | Ja | Ja | Ja | Ja | Stoppet 1. januar 2025 |
| Russisk raffineringskapasitet ute av drift | 0 % | 0 % | 0 % | 3 % (anslag) | 15 % (anslag) |

### Kalibrering

| Mål | Fasit | Brukes til |
| --- | --- | --- |
| Fordrevne seks måneder inn i krigen | 6,6 millioner flyktet og 6,6 millioner internt fordrevne | Flukt i Invasjonen |
| Slutten av 2023 | 6,4 millioner flyktninger og 3,7 millioner internt fordrevne | Flukt og retur |
| 2026 | Rundt 5,8 millioner flyktninger og 3,6 millioner internt fordrevne | Startverdier for november 2026 |
| Folketall i kontrollert område | 28,5 millioner i midten av 2026 | Arbeidskraft og mannskapsreserve |
| Vinteren 2025–26 | Rundt 9 GW skadet, 11 GW tilgjengelig i januar mot et behov på 18 GW | Energikampanjen (kapittel 22) |
| Import fra EU | Økt fra 1,7 til 2,45 GW vinteren 2025–26 | Importkapasitet |

### Format

```json
{
  "scenario": "2026-11",
  "population": {
    "controlledM": 28.5, "occupiedM": 6.0, "refugeesAbroadM": 5.8, "idpM": 3.6, "returnWish": 0.5,
    "attitudeByRegion": { "west": 75, "center": 55, "south": 35, "east": 30, "donbas": 10,
                          "liberated": 30, "crimea": -45, "sevastopol": -55, "dlnr": -35, "occupied2022": -5 },
    "occupied": { "occupied2022": { "integration": 50, "resistance": 20 }, "security": "high" }
  },
  "grid": { "availableGw": 14, "nuclearGw": 7.7, "importGw": 2.45, "synced": true, "distributedGw": 2.0 },
  "gas": { "productionBcm": 15, "transit": false },
  "source": "estimate"
}
```

## Kontrolliste for datafilene (scripts/validate-data.ts)

Seksjonene over er skrevet hver for seg. Kontrollisten sier hvilke tall som må stemme med hverandre på tvers av seksjoner og kapitler. Alle punktene blir automatiske tester i fase 1, så en feil i en JSON-fil stopper bygget i stedet for å dukke opp som en rar kamp i fase 6.

### Hva som allerede er sjekket

| Sjekk | Resultat |
| --- | --- |
| Formasjonene i slagordenen trenger ikke mer utstyr enn lageret har | Stemmer i alle scenarier etter justering av malene |
| Hver sektor i slagordenen hører til et frontsegment | Stemmer |
| Navnene i slagordenen finnes i navnelistene | Stemmer, unntatt 228. regiment, som er en underavdeling |
| Ukraina har under 30 dager med granater i januar 2024 | Stemmer (26 dager) |
| Krigsstøtten er under taket fra krigstrettheten | Stemmer i alle scenarier |
| Budsjettet går opp: utgifter minus inntekter er lik underskuddet | Stemmer for begge sider i alle scenarier |
| Politisk kapital ved start i kapittel 38 og 45 | Rettet. Kapittel 45 sier nå 100 og 150, som kapittel 38 |

### Regler som må holde

| # | Regel | Filer |
| --- | --- | --- |
| K01 | Hver formasjon bruker en mal som finnes, og utstyret i malen finnes i utstyrslisten | scenarios, unit-templates, equipment |
| K02 | Sum utstyr i formasjonene pluss lager er lik totalen i Lager ved start, ±1 % | scenarios |
| K03 | Hver formasjon står i en provins som siden kontrollerer, eller i gråsonen langs fronten | scenarios, front |
| K04 | Frontlinjen er sammenhengende fra grensen mot Belarus eller Russland i nord til Dnipro-munningen eller Azovhavet i sør | front |
| K05 | Kontrollert andel per oblast regnet fra frontlinjen ligger innenfor ±2 prosentpoeng av tabellen i Kontroll og frontlinje ved start | front, scenarios |
| K06 | Hver kommandør finnes i kapittel 34 eller i Kommandører ved start, og har bare egenskaper som finnes i kapittel 34 | scenarios |
| K07 | Ingen person leder to formasjoner, og ingen er både i stab og felt samtidig | scenarios |
| K08 | Hvert enhetsnavn finnes i navnelisten for riktig side, og datoen since er før startdatoen | scenarios, unit-names |
| K09 | Dager med ammunisjon er lager delt på bruk per dag ved fullt ildnivå, og ildnivået ved start følger reglene i Ammunisjon og droner ved start | scenarios |
| K10 | Luftvernmissiler finnes bare for systemer siden har ved start | scenarios, equipment |
| K11 | Skip i havn ligger i en havn siden kontrollerer, og ingen skip er i Svartehavet hvis de står som utenfor | scenarios, sea-zones |
| K12 | Russisk og ukrainsk kontroll i en sjøsone er til sammen høyst 100 | scenarios, sea-zones |
| K13 | Krigsstøtte ≤ 100 − krigstretthet × 0,5 for begge sider | scenarios |
| K14 | Utgifter − inntekter = underskudd, ±0,1 mrd | scenarios |
| K15 | En sanksjon som er i kraft, finnes i listen i kapittel 13 eller er en egen post med kildehenvisning | scenarios |
| K16 | Holdning per oblast ligger fra −100 til +100, og okkuperte oblaster har en verdi for integrering og motstand | population, scenarios |
| K17 | Befolkning i kontrollert område + okkupert område + flyktninger er høyst folketallet i 2022 (41,2 millioner + Krim), og gapet forklares av tap og naturlig endring | population, scenarios |
| K18 | Tilgjengelig strømkapasitet er høyst installert kapasitet minus okkuperte og ødelagte anlegg | scenarios |
| K19 | En hendelse som allerede har skjedd på startdatoen (for eksempel H13 annektering eller H22 flåten flyttes), er merket som utløst og kan ikke komme igjen | scenarios, events |
| K20 | En hendelse som ligger etter startdatoen (for eksempel H20 Kakhovka i juni 2023), er ikke utløst, og effekten ligger ikke i startverdiene | scenarios, events |
| K21 | Alle tall med source: 'estimate' listes i en rapport, så de kan kvalitetssikres før utgivelse | alle |

### Kjente punkter å følge med på

- **Krigstretthet.** Løst i november 2026. Formelen i kapittel 38 er kalibrert og gir Ukraina rundt 36 i januar 2024 (mål 40) når den regnes fra 2022. Startverdiene er fortsatt satt fra målinger. Koeffisientene finjusteres i fase 10 med kalibreringstestene.
- **Folketall i okkuperte områder.** Kildene spriker fra 3 til 7 millioner. K17 skal gi en advarsel, ikke en feil.
- **Bruksrestriksjoner i 2026 og holdninger i mellomscenariene** er anslag og bør sjekkes mot nyere kilder før utgivelse.

### Prompt til Claude Code

```text
Lag scripts/validate-data.ts og tests/data.test.ts (Vitest).

Les alle filer i src/data: scenarios/*.json, unit-templates.json, unit-names.json,
equipment.json, sea-zones.json, population.json, balance.json, events.json og
data/front/<scenario>.geojson. Lag Zod-skjemaer for hver fil først, og stopp med
tydelig feilmelding hvis en fil ikke passer skjemaet.

Implementer reglene K01 til K21 fra seksjonen Kontrolliste for datafilene i
designdokumentet. Hver regel er en egen funksjon som returnerer en liste med
funn: { regel, alvor: 'feil' | 'advarsel', fil, sti, melding }.
K17 og K21 gir advarsler. Resten gir feil.

Kjør alle reglene for hvert scenario. Skriv en rapport til
reports/data-validation.md med én tabell per scenario og en liste over alle
anslag (source: 'estimate'). Avslutt med kode 1 hvis det finnes feil.

Legg til npm run validate-data, og kjør det i CI før testene. Testene i
tests/data.test.ts skal ha én test per regel med en liten fil som bryter regelen,
og én test som kjører alle reglene på de ekte datafilene.

Ikke endre datafilene for å få testene grønne. List avvikene i rapporten, så
bestemmer jeg hva som skal rettes.
```

## Plass til flere lister

Hendelsene (over 200), fokusene (120–150 per side) og provinslisten legges her etter hvert. Våpenlisten over har rundt 270 systemer og kan utvides etter samme skjema, slik at fanen Spilldesign i detalj holder seg til regler og formler.
