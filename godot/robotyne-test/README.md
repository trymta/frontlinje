# Robotyne-test i Godot 4

Testprosjekt for 72.7 i docs/spilldesign2.md: samme utsnitt ved Robotyne som nærvisningen i
nettleseren, for å sammenligne bilde og bildefrekvens på samme maskin. Ikke en del av spillet.

## Kjøre
1. Last ned Godot 4.3 eller nyere (standardversjonen, ikke .NET).
2. Åpne Godot, velg Import og pek på `godot/robotyne-test/project.godot`.
3. Trykk F5.

Prosjektet leser høydedata og teksturer rett fra repoet (`public/slices/robotyne-dem.png` og
`public/assets/terrain/`), så kjør `npm run assets:import` først hvis `public/assets` mangler.

## Hva scenen har
1000 soldater som går fram, 100 kjøretøy, 60 000 gresstrå, tre skogbelter med 1200 trær, seks
røyksøyler og sol med skygger. Kamera på 45 grader, ned til 40 meter.

Taster: WASD flytter, hjulet zoomer, Q/E roterer. F1 skygger, F2 gress, F3 figurer av og på.

## Sammenligne med nettleseren
Kjør `npm run dev`, åpne `http://localhost:5173/?debug`, zoom inn ved Robotyne og les
bildefrekvensen i konsollen med `__frontlinje.renderer.closeView.stats()`. Grafikknivå Høy i
Visning-menyen gir omtrent samme last (3000 soldater, 250 kjøretøy).
Noter fps for begge på samme utsnitt og samme vindusstørrelse.
