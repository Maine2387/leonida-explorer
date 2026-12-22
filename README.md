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
- Progress tracking for the places you've found
- 3D city, street and interior views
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
| `tools/` | Script that rebuilds the road data for directions |

The map works without a server. Sync and map reports need Vercel, with these environment variables:

| Variable | Used for |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage for sync and reports |
| `LEONIDA_REVIEW_HASH` | SHA-256 of the key that opens the report review screen |

## Report a mistake

Open the pin on the map and choose **Report a map issue**, or [open an issue here](https://github.com/Maine2387/leonida-explorer/issues). Saying what you saw in the game, and where, helps most.

## Credits

This map depends on work the community has shared:

- **Map tiles, and the road data made from them:** [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) by fbritoferreira and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The road data in `assets/roads.bin` and the coastal image in `assets/coastal.webp` are adapted from it.
- **Locations:** [GTA6Help](https://gta6help.com/map/data/), including [GTAVIMap](https://jeanropke.github.io/GTAVIMap/) by jeanropke and [GTADB.ORG](https://map.gtadb.org) landmarks (CC BY 4.0). These load from GTA6Help when you open the map.
- **3D buildings:** [gtamaplib-vc](https://github.com/rolux/gtamaplib-vc) by Robert Luxemburg (public domain), with heights measured by the GTA VI mapping community.
- **Field notes:** compiled from community guides, which are listed under **More > Sources** in the app.
- **Libraries:** [Leaflet](https://leafletjs.com/), [MapLibre GL JS](https://maplibre.org/), [three.js](https://threejs.org/), and QR Code Generator by Kazuhiko Arase (MIT).

Room and skyline images are original 3D renders. Layouts are illustrations, not game assets.

## Legal

This is a fan project. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and its names, places and trademarks belong to their owners.
