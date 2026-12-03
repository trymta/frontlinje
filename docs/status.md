# Status mellom øktene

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
