# Endringslogg for balansen

Hver endring i `src/data/balance.json` får en linje her med hva, hvorfor og tallene før og etter,
og `balanceVersion` økes (kapittel 60.5 i docs/spilldesign2.md).

| balanceVersion | Dato | Hva | Hvorfor | Før | Etter |
| --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-03 | Startverdier for bevegelse fra Formler og startverdier i docs/design.md | Fase 2 | – | Terreng, vei (god 1,0, dårlig 0,7, utenfor 0,5), årstid, elv +48 t |
| 2 | 2026-12-03 | Veifaktor for hovedveier fra OpenStreetMap: motorway og trunk, primary | Avvik fra designet («god vei 1,0», fart 30–70 km per døgn på vei). Motoriserte enheter skal bruke få døgn fra Kyiv til Poltava på hovedvei, som trym ba om. Med 1,0 tok det rundt 6 døgn om sommeren og 7 om vinteren. Secondary er fortsatt 1,0, lokale veier høyst 0,7 | Alle veier høyst 1,0 | motorway 2,0, trunk 2,0, primary 1,5, secondary 1,0. Kyiv–Poltava for mekanisert: rundt 3 døgn om sommeren og 3,5 om vinteren |
| 3 | 2026-12-03 | Kamp, broer, forsvarslinjer, dronesone, vær, etterretning og hvile (fase 3) | Nye systemer. Tallene fra Formler og startverdier, kapittel 4, 5 og 8 er brukt der de finnes. Anslag der designet ikke har tall: halv frontbredde og 0,5 org per time ved angrep over elv, halvt org-tap for forsvarere i by, hvor mye av skyttergravsbonusen infiltrasjon og forberedt gjennombrudd møter, mine- og hindringsbygging med 5 poeng per ingeniørbataljon, fast dronebonus per side, konsentrasjonsstraff, værsjanser, hvile, utmattelse og moral. Hver verdi har en kommentar i balance.json | – | Se `combat`, `bridges`, `fortifications`, `droneZone`, `weather`, `intel` og `recovery` i balance.json |
