# Grensesnitt og menyer

Denne fanen beskriver hvordan alt utenom selve kartet skal se ut: hovedmenyen, panelene i spillet, hendelsesvinduer, tabeller og knapper. Den eksporteres til docs/ui.md og leses av Claude Code i alle faser som lager grensesnitt.

## 1. Ideen: stabens saksmappe

Grensesnittet skal se ut som arbeidsbordet i en stab: papir, mapper, stempler, skrivemaskinskrift, blyantstreker og et kartbord. Det skal bære preg av å ha vært i bruk lenge. Samtidig skal det være ryddig, med fast rutenett, tydelige tall og ingen støy der spilleren skal lese.

Tre ord styrer alt: **slitt, ryddig, lesbart.**

| Skal være | Skal ikke være |
| --- | --- |
| Papir, kartong, lerret, matt metall | Glass, glød, neon, blanke flater |
| Rette kanter, maks 2 px avrunding | Store avrundede kort som i mobilapper |
| Skrivemaskin og trykt skrift | Tynne, moderne skrifter og ikoner med gradienter |
| Lett slitasje i kanter og bakgrunn | Slitasje over tekst og tall |
| Dempede farger fra papir, blekk og uniformer | Mettede farger og fargeoverganger |
| Faste rutenett og tabeller | Fritt flytende kort og tilfeldig plassering |
| Korte, saklige overganger | Sprettende og elastiske animasjoner |

**Hovedregel:** slitasjen ligger i rammer, bakgrunner og pynt. Alt spilleren skal lese eller trykke på er rent og skarpt.

## 2. Farger

Alle farger ligger som variabler i src/ui/theme.ts. Ingen farge skrives direkte i en komponent.

| Navn | Farge | Brukes til |
| --- | --- | --- |
| papir | #E9E2D0 | Bakgrunn i paneler og dokumenter |
| papir-lys | #F4EFE3 | Felter, valgte rader, inndata |
| papir-mørk | #D8CDB4 | Overskriftsfelt, faner som ikke er valgt |
| kartong | #B9A887 | Mapperygger, skillelinjer, rammer |
| blekk | #1F2421 | All hovedtekst og alle tall |
| blekk-dempet | #4E534D | Forklaringer og sekundær tekst |
| blyant | #7A7A72 | Hjelpelinjer, notater, deaktivert tekst |
| kartbord | #2B2E2A | Toppfelt, bunnfelt og rammen rundt kartet |
| kartbord-lys | #3B3F38 | Knapper og felt på kartbordet |
| messing | #A8894A | Valgt fane, fokusramme, viktige knapper |
| stempelrød | #A3352C | Advarsler, Hemmelig-stempler, kritiske hendelser |
| grønn | #5E7D3A | Kampmåler og verdier i spillerens favor |
| gul | #B8912F | Kampmåler i balanse, varsler som ikke haster |
| rød | #9E3A2E | Kampmåler og verdier mot spilleren |
| ukraina | #3E5F8A | Ukrainsk side i tabeller og på kartet |
| russland | #8A4A3C | Russisk side i tabeller og på kartet |

Kontrasten mellom tekst og bakgrunn skal være minst 4,5:1 for vanlig tekst og 3:1 for store tall og overskrifter. Det sjekkes av et skript (seksjon 11).

## 3. Skrift

Alle skriftene er gratis (SIL Open Font License) og har kyrillisk, slik at ukrainske og russiske stedsnavn kan vises riktig.

| Bruk | Skrift | Størrelse ved 1080p |
| --- | --- | --- |
| Overskrifter i paneler og menyer | PT Serif, fet, store bokstaver med litt sperring | 18 til 28 px |
| Brødtekst, knapper, tabeller | PT Sans | 14 til 16 px |
| Tall, datoer, koder, stempeltekst | IBM Plex Mono | 13 til 16 px |
| Smale kolonner og etiketter på kartet | PT Sans Narrow | 12 til 14 px |

- Tall står alltid i IBM Plex Mono, slik at kolonner står rett under hverandre.
- Datoer skrives som 14.06.2023 05:40.
- Ingen tekst er mindre enn 12 px ved 100 % skalering.
- Skriftene pakkes med spillet, ikke hentes fra nett.

## 4. Materialer og slitasje

Alle teksturer lages av Claude Code med skript (støy og filtre), ikke kjøpt eller hentet fra bildebaser. De ligger i assets/ui/ og føres i assets/LICENSES.md som egenprodusert.

| Materiale | Hvor | Slitasje |
| --- | --- | --- |
| Papir | Paneler, dokumenter, hendelser | Fin fiberstruktur, svakt gulnet mot kantene, en og annen brett |
| Kartong | Mapper, faner, rammer | Slitte hjørner, litt lysere langs kanter som er tatt i mye |
| Lerret | Bakgrunn i hovedmenyen | Grov vev, svake flekker |
| Matt metall | Kartbordet, toppfeltet | Riper, slitt maling ved knappene |
| Stempel | Statusmerker, Hemmelig, Godkjent | Ujevn farge, litt skjev, som et ekte stempel |
| Blyant | Notater, ruter, markeringer | Grå strek med litt variasjon |

**Grenser for slitasjen:**

- Teksturen er aldri sterkere enn 8 % over flater med tekst.
- Kanter og hjørner kan ha sterkere slitasje, opp til 25 %.
- Ingen flekker, riper eller bretter krysser tekst, tall eller knapper.
- Samme panel ser alltid likt ut. Slitasjen er fast per panel, ikke tilfeldig hver gang det åpnes.
- Innstilling for slitasje: Av, Lett (standard) og Full. Av gir rene flater med samme farger.
- Grensesnittet holder seg rent: ingen blodflekker, kulehull eller brannskader i papir og rammer. Volden hører hjemme på slagmarken (seksjon 28 i fanen Kampsystem og animasjon), ikke i menyene.

## 5. Rutenett og oppsett

- Rutenett på 8 px. Alle avstander er 4, 8, 16, 24 eller 32 px.
- Paneler legger seg i faste plasser langs kanten av skjermen: venstre for lister, høyre for detaljer, bunn for hendelser og logg. Kartet er alltid synlig i midten.
- Maks to paneler åpne samtidig, pluss hendelsesvinduet.
- Hvert panel har samme oppbygging: overskriftsfelt, faner om nødvendig, innhold og handlingsknapper nederst til høyre.
- Viktigst øverst til venstre. Tall som skal sammenlignes står i samme kolonne.
- Skalering av grensesnittet fra 80 til 150 %. Alt skal fungere fra 1366 x 768 til 3840 x 2160.

## 6. Komponenter

| Komponent | Utseende | Oppførsel |
| --- | --- | --- |
| Knapp | Rektangel i kartong eller kartbord-lys, 1 px mørkere kant, tekst i PT Sans med store bokstaver | Ved trykk flyttes den 1 px ned og blir litt mørkere. Ingen glød |
| Hovedknapp | Som knapp, men med messingkant | Bare én per panel |
| Fane | Mappefane i kartong som stikker opp over panelet | Valgt fane får papirfarge og messingstrek øverst |
| Tabell | Linjer som på et skjema, annenhver rad litt mørkere | Klikk på kolonneoverskrift sorterer. Valgt rad i papir-lys med blekkstrek til venstre |
| Verdi med endring | Tall i IBM Plex Mono med pil og endring siden forrige uke | Grønn eller rød etter om det er bra eller dårlig for spilleren, alltid med pil, ikke bare farge |
| Måler | Smal stolpe med skala som på et instrument | Viser tallet ved siden av. Markering for terskler |
| Stempel | Rektangel eller sirkel med tekst i store bokstaver | Brukes for status: Godkjent, Avslått, Hemmelig, Haster |
| Verktøytips | Liten lapp i papir-lys med tynn ramme | Vises etter 300 ms. Forklarer hvor tallet kommer fra, med formel der det finnes |
| Inndatafelt | Linje som på et skjema, tekst i IBM Plex Mono | Markør som en skrivemaskinlinje |
| Bryter | To posisjoner som en vippebryter på et panel | Tydelig PÅ og AV |
| Glidebryter | Skala med streker og en knott i metall | Viser verdien i tall |
| Ikon | Enkle strektegninger i blekkfarge, 1,5 px strek | Alltid med tekst ved første bruk eller i verktøytips |

## 7. Hovedmenyen

Hovedmenyen er et kartbord sett ovenfra. Et stort papirkart over Ukraina ligger på bordet, med blyantstreker for fronten ved valgt startdato. Rundt kartet ligger mapper, en feltlampe og en linjal. Lyset kommer fra lampen og flytter seg sakte.

| Valg | Hva som skjer |
| --- | --- |
| Nytt spill | En mappe glir inn med valg av side og scenario |
| Fortsett | Laster siste lagring direkte |
| Last inn | Mappe med lagringer som kort med dato, side og miniatyrkart |
| Innstillinger | Mappe med faner for grafikk, lyd, grensesnitt, kontroller og språk |
| Kilder og lisenser | Liste over datakilder og ressurser fra assets/LICENSES.md |
| Avslutt | Bekreftelse som et lite skjema |

Menyvalgene står som en enkel liste på et ark til venstre, skrevet med skrivemaskin. Valgt linje får en blyantstrek under seg. Ingen store knapper midt på skjermen.

## 8. Valg av side og scenario

To mapper ligger ved siden av hverandre, én for Ukraina og én for Russland. Hver har et personalkort i SVG uten foto (som i kapittel 27 i Spilldesign i detalj), flagget i et lite felt, og en kort tekst om utgangspunktet.

- Mappene er like store og har samme oppsett. Ingen side framstilles som helten.
- Scenarioene står som faner på mappen med dato, for eksempel 24.02.2022, 06.2023 og 11.2026.
- Hvert scenario viser en kort tabell med styrker, økonomi og støtte ved start, hentet fra docs/data.md.
- Vanskelighetsgrad og valg velges på et skjema nederst, med Start som hovedknapp.

## 9. Skjermen i spillet

### Toppfeltet

Et smalt felt i kartbord over hele bredden, som instrumentpanelet i en stabsbil.

| Fra venstre | Innhold |
| --- | --- |
| Side | Flagg og navnet på lederen |
| Ressurser | Politisk kapital, budsjett, mannskap, ammunisjon, strøm, med endring per uke |
| Krigsstøtte | Måler 0 til 100 |
| Midten | Dato og klokkeslett i IBM Plex Mono, hastighet og pause |
| Høyre | Varsler som små stempler, meny |

### Panelene

| Panel | Utseende |
| --- | --- |
| Politikk og beslutninger | En mappe med faner for innenriks, lover og personer |
| Økonomi | Regnskapsark med kolonner for inntekt, utgift og endring |
| Diplomati og støtte | Liste over land som kartotekkort med forhold, støtte og leveranser |
| Produksjon og innkjøp | Bestillingsskjema med kø og leveringsdato |
| Forskning og doktrine | Tre av kort festet på en tavle med tråd mellom dem, men med rette linjer og fast rutenett |
| Hæren | Oversikt over enheter som et styrkeoppsett i tabell |
| Kamppanelet | Som i seksjon 8 i Kampsystem og animasjon, i samme stil |
| Etterretning | Rapporter med stempel for kilde og pålitelighet |

### Hendelsesvinduer

- Et ark legger seg over kartet, litt skrått først og så rett, med overskrift, dato og sted.
- Bilde øverst er en enkel tegning i blekk og blyant av stedet eller situasjonen, laget av Claude Code som SVG. Ingen fotografier. Tegningene kan vise sårede, falne og ødeleggelse nøkternt. Aldri barn.
- Teksten er saklig og kort, som en melding.
- Valgene står som avkrysningsbokser nederst, med virkningene listet under hvert valg.
- Hastegrad vises med stempel: Til orientering, Viktig, Haster.

### Logg og meldinger

En smal strimmel nederst som en telexrull, med de siste meldingene. Klikk på en melding flytter kartet til stedet.

## 10. Bevegelse og lyd i menyene

| Handling | Bevegelse | Lyd |
| --- | --- | --- |
| Åpne panel | Glir inn fra kanten på 150 til 200 ms | Papir eller mappe |
| Bytte fane | Ingen bevegelse, bare bytte | Lett papirlyd |
| Trykke knapp | 1 px ned | Mekanisk klikk |
| Hendelse kommer | Arket legger seg på 250 ms | Telex eller skrivemaskin |
| Godkjenne | Stempel slås på på 100 ms | Stempellyd |
| Lukke | Glir ut på 150 ms | Ingen |

- Ingen bevegelse er lengre enn 300 ms.
- Innstillingen Redusert bevegelse slår av all glidning.
- Lydene lages av Claude Code med lydsyntese eller hentes ferdige med lisens som er godkjent i 72.2 i docs/spilldesign2.md, og føres i assets/LICENSES.md.

## 11. Lesbarhet og tilgjengelighet

- Grønt og rødt vises aldri alene. Kampmåleren har tall, verdier har piler, og det finnes en fargeblindmodus som bytter til blå og oransje.
- Alt kan styres med tastatur, med synlig fokusramme i messing.
- Alle tall har verktøytips som forklarer hvor de kommer fra.
- Språk: norsk og engelsk. Stedsnavn kan vises på ukrainsk translitterasjon, med russisk navn i verktøytips der det er vanlig.
- Et skript sjekker kontrasten i alle fargepar i theme.ts.

## 12. Teknisk

- React med CSS-variabler fra src/ui/theme.ts. Ingen komponentbibliotek med egen stil.
- Komponentene ligger i src/ui/components/ og har en side med alle komponenter i alle tilstander (src/ui/gallery), som brukes til å se over stilen.
- Teksturene lages av scripts/make-ui-textures.ts og lagres som WebP i assets/ui/.
- Skjermbildetester med Playwright for hovedmenyen, valg av side, toppfeltet og hvert panel, med og uten slitasje.
- Grensesnittet leser bare fra GameState og sender ordrer. Det endrer aldri tilstanden direkte.

## 13. Prompt til Claude Code: grensesnitt og menyer

```text
Les CLAUDE.md og docs/ui.md. Lag stilen og komponentene for grensesnittet.

1. src/ui/theme.ts med fargene, skriftene og avstandene i seksjon 2, 3 og 5.
2. Pakk skriftene PT Serif, PT Sans, PT Sans Narrow og IBM Plex Mono med spillet
   og før dem i assets/LICENSES.md.
3. scripts/make-ui-textures.ts som lager papir, kartong, lerret, metall, stempel og
   blyant med støy og filtre. Ingen kjøpte eller nedlastede bilder.
4. Komponentene i seksjon 6 i src/ui/components/, og en galleriside med alle
   komponenter i alle tilstander.
5. Slitasje etter grensene i seksjon 4, med innstillingen Av, Lett og Full.
6. Hovedmenyen, valg av side og scenario, toppfeltet, panelene, hendelsesvinduet
   og loggen etter seksjon 7, 8 og 9.
7. Bevegelse og lyd etter seksjon 10, og Redusert bevegelse.
8. Tastaturstyring, fargeblindmodus og skript som sjekker kontrasten.
9. Skjermbildetester med Playwright.

Regler: ingen glass, glød, gradienter eller store avrundinger. Slitasje aldri over
tekst eller tall. Følg seksjon 28 i docs/kamp.md. Aldri barn.

Ferdig når: galerisiden viser alle komponenter, kontrastskriptet passerer,
skjermbildetestene passerer, og hovedmenyen og et panel er godkjent av meg.
```
