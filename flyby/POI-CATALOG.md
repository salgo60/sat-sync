# POI catalog — 2026-12-31

FlyBy 1.8.0. Published snapshot: [SAT GeoJSON](https://map.stockholmarchipelagotrail.com/data/geojson/pois.geojson) (generated 2026-12-28T13:21:08.345Z), [OSM](https://wiki.openstreetmap.org/wiki/Sv:Key:ref:stockholmarchipelagotrail) (Overpass base 2026-12-31T10:45:35Z) and [Wikidata P14545](https://www.wikidata.org/wiki/Property:P14545) (2026-12-31). Source-specific coverage overlaps; it is not a sum.

- 1164 distinct place keys, 1164 with coordinates.
- SAT: 765 geographic features; OSM: 1160 raw tagged objects, 16 section relations excluded from POI, 1130 place keys with OSM matches. 302 raw objects have exactly `unknown`; unknown/SHR/malformed refs retain separate OSM IDs unless SAT explicitly links the same OSM object.
- Wikidata: 402 unique valid POI/pier P14545 values. 29 keys have multiple or contradictory source records; do not infer equality solely from names.
- 524 places have website links; 23 have explicit heritage links (OSM website/ref:SE:raa or Wikidata P1260). No nearby heritage matches guessed.
- Exact SAT POI/pier ID is the primary join; unique exact SAT `sameAs` OSM object link can reconcile an OSM record without a valid SAT ID. A conflicting valid OSM ref is not overridden. Non-SAT keys `osm:node:...` etc. are local view keys, never advertised as SAT IDs. Save comments with actual OSM object ID / QID or actual SAT ID.
- Coordinate priority: SAT point, unambiguous OSM point/center, single Wikidata P625 coordinate. SAT section retained; otherwise nearest route vertex, a straight-line approximation, not an official SAT stage assignment.

## Source queries

```overpass
[out:json][timeout:35];nwr["ref:stockholmarchipelagotrail"];out center;
```

```sparql
SELECT DISTINCT ?item ?id ?coord ?label ?en ?pic WHERE {
 ?item wdt:P14545 ?id .
 FILTER(REGEX(?id,"^sat:(poi|pier):[a-z0-9]+$"))
 OPTIONAL{?item wdt:P625 ?coord}
 OPTIONAL{?item rdfs:label ?label FILTER(LANG(?label)="sv")}
 OPTIONAL{?item rdfs:label ?en FILTER(LANG(?en)="en")}
 OPTIONAL{?item wdt:P18 ?pic}
}
```

Website and heritage links: same ID filter, optional `wdt:P856` and `wdt:P1260`. SAT website and OSM website/contact:website are also included. Direct RAÄ/Kulturarvsdata links are labelled separately.

Attribution: © OpenStreetMap contributors, ODbL 1.0; Wikidata CC0; SAT GeoJSON identifies its upstream data and licences in metadata (OSM ODbL / Wikidata CC0 / SAT passport CC BY 4.0). Image licences remain per image; open data does not imply free photographs. The merged OSM-derived data is made available under ODbL; this is a snapshot, not an authoritative live service. The source times are deliberately separate.
