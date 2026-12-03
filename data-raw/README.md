# data-raw

Raw map data that `npm run build-map` reads. These files are not in git (except this file
and `terrain-overrides.json`). Download them and put them here:

| Folder | File | Source | Licence |
| --- | --- | --- | --- |
| `ocha/` | The admin 3 file (hromadas) and the admin 2 file (raions, used for Crimea), GeoJSON or shapefile, named like `ukr_admin3.geojson` / `ukr_admin2.geojson` (`adm3`/`adm2` also works) | OCHA COD-AB Ukraine on HDX: https://data.humdata.org/dataset/d23f529f-31e4-4021-a65b-13987e5cfb42 | CC BY-IGO |
| `geoboundaries/` | `geoBoundaries-RUS-ADM1.geojson`, `geoBoundaries-RUS-ADM2.geojson`, `geoBoundaries-BLR-ADM1.geojson` | https://www.geoboundaries.org | CC BY 4.0 |
| `natural-earth/` | `ne_10m_admin_1_states_provinces`, `ne_10m_admin_0_countries`, `ne_10m_rivers_lake_centerlines`, `ne_10m_rivers_europe`, `ne_10m_lakes`, `ne_10m_coastline`, `ne_10m_populated_places_simple` (all `.geojson`) | https://github.com/nvkelso/natural-earth-vector/tree/master/geojson | Public domain |

Without the OCHA file the script builds a placeholder map with Ukraine at oblast level from
Natural Earth, so the rest of the game can be developed. Without geoBoundaries it uses
Natural Earth oblasts for Russia and Belarus.

`terrain-overrides.json` overrides the simple terrain rule per province id:

```json
{ "provinces": { "UA1408005": "urban" } }
```

`river-overrides.json` flags neighbour pairs whose border crosses a rule river that the
automatic check misses, such as hromadas facing each other across a Dnipro reservoir:

```json
{ "pairs": [{ "a": "UA3204007", "b": "UA3212013", "river": "Dnipro" }] }
```

Borders through the Dnipro reservoirs (Natural Earth lakes that the Dnipro lake centreline
runs through) count as Dnipro crossings automatically. Crossings inside a city province that
spans both banks, and over dams, stay free: those are the bridges.
