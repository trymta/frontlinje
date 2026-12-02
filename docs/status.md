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

### Port for fase 1

| Krav | Status |
| --- | --- |
| Kartet laster under 3 s | 0,2 s i Chromium uten GPU (`npm run perf`) |
| 60 fps ved zoom | Ikke målt på ekte maskinvare. Uten GPU gir programvaregjengivelse rundt 9 fps. Kjør `npm run perf` på din maskin |
| Alle provinser har minst én nabo | Test grønn |
| Naboskapet er symmetrisk | Test grønn |
| Summen av arealene ≈ Ukrainas areal | 597 222 km² mot 603 628 km² (−1,1 %), test grønn |
| K04, K05, K16, K21 | Grønne. K05 innenfor ±2 prosentpoeng i alle oblaster og datoer |

### Gjenstår

- **Det ekte kartet.** OCHA- og geoBoundaries-filene må lastes ned til `data-raw/` (se
  `data-raw/README.md`). Til da er Ukraina på oblastnivå fra Natural Earth. Kjør så
  `npm run build-data` og `npm run check`, og se på frontlinjene igjen (K05).
- Bydelsprovinser for store byer (kapittel 5) krever egne polygoner. Ikke laget.
- Jernbane og veier fra OpenStreetMap (feltene `hasRail` og `roadQuality` har standardverdier).
- Kameraet vipper ikke ennå ved zoom (kapittel 27). Kommer med 3D-terrenget.
- Frontlinjene er anslag og bør sjekkes mot ISW og DeepState før utgivelse.

### Bør sjekkes av et menneske

- At kartet holder 60 fps på en vanlig maskin.
- Frontlinjene for 2026, som bygger på punktene i docs/data.md og ikke på et kart.
