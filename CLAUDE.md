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
