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

It can also set the bank of a hromada with land on both sides of the Dnipro and no road across
inside it (`dniproBanks`), where the larger part is not the side the town is on.

Dnipro crossings are found from the banks: the land 3 km into each side of a border is tested
against the Dnipro line (Natural Earth, plus the Dnipro–Bug estuary). A river border is only
open where a road from OpenStreetMap crosses it (a bridge or a dam).

| Folder | File | Source | Licence |
| --- | --- | --- | --- |
| `osm/` | `roads.geojson`, made by `python3 scripts/fetch-osm-roads.py` (main roads and bridges) | OpenStreetMap via Overture Maps (transportation theme on S3) | ODbL |

`center-overrides.json` sets the centre (lon, lat) of a large province where the middle of its
area is a poor place for units, such as Gomel oblast.

`bridge-names.json` names the bridges and dams that `build-map` finds where a main road from
OpenStreetMap crosses the Dnipro (or another rule river), and gives them fixed ids such as
`inf_paton_bridge`. A name matches the OSM road name (`osm`, an empty string matches unnamed
crossings) and optionally the provinces on each side. Bridges without an entry get numbered ids
from north to south, such as `inf_br_dnipro_3`. Game text for the names lives in the
translation files under `bridge.<id>`.

`extra-crossings.json` adds crossings that the rule rivers and roads do not find, such as the
Kerch bridge between Crimea and Krasnodar krai: a neighbour pair, the river, the road class and
a bridge id.
