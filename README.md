# Leonida Explorer

An unofficial, interactive map of Leonida, the state in Grand Theft Auto VI.

**[Open the map](https://leonida-explorer-indol.vercel.app/)**. It is free, needs no account, and works on phones and computers.

![Leonida Explorer showing pins across Leonida](docs/screenshot.jpg)

> **Spoilers:** the map shows safe codes, story locations and secrets. Use the chapter filter to hide what you haven't reached.

## What it does

- More than 10,000 locations: safes and codes, vehicles, weapons, collectibles, easter eggs, shops and activities
- Search by place, item or code
- Filters by category, area and story chapter
- Directions and a trip planner
- Play Mode, for following a route while you play
- A 100% completion tracker with all 35 targets, filled in from the places you've found
- The whole state in 3D: about 6,100 buildings on their real outlines, 118 of them measured landmarks
- Street view that lets you walk, run or fly anywhere in the state
- Robbery tracking, pin photos, and how each location was confirmed
- Map areas you can download for offline use

Locations come from community sources and can be approximate or out of date. Some codes change with every save.

## Run it yourself

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install --ignore-scripts
npm run build
npx serve dist
```

| Folder | What's in it |
| --- | --- |
| `src/` | The app: plain HTML, CSS and JavaScript |
| `assets/` | Map data, room images and icons |
| `api/` | Vercel function for progress sync and map reports |
| `tools/` | Scripts that build the search pages, the backup copies, the road data and the 3D buildings |
| `tests/` | Checks that run on every change |

The map works without a server. Sync and map reports need Vercel, with these environment variables:

| Variable | Used for |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage for sync and reports |
| `LEONIDA_REVIEW_HASH` | SHA-256 of the key that opens the report review screen |

### Test it

```bash
node tests/unit.js
npm run build
python3 tests/smoke.py
```

The browser tests need Google Chrome or Chromium and Python 3.9 or newer. They fake every outside site, so they never contact one. `tests/sources.py` is the exception: it checks once a week that the community sources still answer.

If a source goes down, the map falls back to the copies in `assets/pins.json`, `assets/map-day.bin` and `assets/map-night.bin`. `tools/backup.py` refreshes them.

### Rebuild the 3D buildings

The scripts in `tools/blender/` run in [Blender](https://www.blender.org/) 5.3. Each one starts with its command and where its input comes from.

| Script | Makes |
| --- | --- |
| `landmarks.py` | `assets/landmarks.bin`, the measured landmarks |
| `trace.py`, then `shops.py` | `assets/shops.bin`, the gas stations, shops, banks, bars and garages |
| `footprints.py` | `assets/footprints.bin`, every other building outline and the metro tracks |
| `heights.py` | `assets/heights.json`, heights for buildings that copy a real one in Miami |

The map has no building heights. 118 landmarks have measured heights. 700 more buildings copy a real one in Miami and use its height, which usually lands within about 10% of heights measured in the game. Some use community figures and the rest are estimates. There is no data for hills, so the ground is flat.

## Report a mistake

Open the pin on the map and choose **Report a map issue**, or [open an issue here](https://github.com/Maine2387/leonida-explorer/issues). Saying what you saw in the game, and where, helps most.

## Credits

This map depends on work the community has shared:

- **Map tiles, and the road data made from them:** [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) by fbritoferreira and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The road data in `assets/roads.bin`, the coastal image in `assets/coastal.webp` and the building outlines in `assets/footprints.bin` and `assets/shops.bin` are adapted from it.
- **Locations:** [GTA6Help](https://gta6help.com/map/data/), including [GTAVIMap](https://jeanropke.github.io/GTAVIMap/) by jeanropke and [GTADB.ORG](https://map.gtadb.org) landmarks (CC BY 4.0). These load from GTA6Help when you open the map.
- **Measured landmarks and in-game photos:** GTA VI Landmarks Data, [GTADB.ORG](https://map.gtadb.org) ([source](https://github.com/rolux/gtadb.org)), CC BY 4.0. `assets/landmarks.bin` is adapted from its building shapes. The surface colors are ours. Chain stores in `assets/shops.bin` were modeled from its photos.
- **Other landmark positions and heights:** [gtamaplib-vc](https://github.com/rolux/gtamaplib-vc) by Robert Luxemburg (public domain).
- **Real building heights:** `assets/heights.json` is adapted from [Miami-Dade County's](https://gis-mdc.opendata.arcgis.com/) 2015 building scan.
- **Field notes:** compiled from community guides, which are listed under **More > Sources** in the app.
- **Libraries:** [Leaflet](https://leafletjs.com/), [MapLibre GL JS](https://maplibre.org/), [three.js](https://threejs.org/), and QR Code Generator by Kazuhiko Arase (MIT).

Room images are original 3D renders. Interiors and the older street scenes are illustrations, not game assets.

## Legal

This is a fan project. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and its names, places and trademarks belong to their owners.
