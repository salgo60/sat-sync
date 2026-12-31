# Väntkur / Waiting shelter

FlyBy 1.8.4. Toggle **Lager → Väntkur** (or URL flag `waiting=1`). No shortcut or summary in the map's quick bar. Separate from other wind shelters / camping shelters.

Source: [SAT OSM reference report](https://github.com/salgo60/sat-sync/blob/main/osm_ref_report.json), generated 2026-12-31 04:32:22 UTC. Filter exact OSM tags:

```overpass
[out:json];
nwr["ref:stockholmarchipelagotrail"]["amenity"="shelter"]["shelter_type"="public_transport"];
out center tags;
```

All 24 matching tagged OSM objects have valid map coordinates and a matching FlyBy POI (by exact OSM ID). No inference based on name. All 24 are within 212 m of a mapped ferry stop in the report; nearest-stop distances are straight-line estimates, not verified relations or a promise of service. Two objects can overlap; retain their distinct OSM IDs. The source supplies a wheelchair tag for 2 (one yes, one no); missing tags are not interpreted as no. 

List grouped by current and other stages; open a marker to see existing POI photo, OSM and comments, tag facts, and nearest mapped terminal. OpenStreetMap data © contributors, ODbL 1.0; photographs carry individual licenses. 

To refresh the snapshot, filter the current OSM ref report on the two exact tags, join to the POI catalog by `osmType:osmId`, retain available tags and coordinate center, recompute nearest mapped ferry terminal (no identity merge), and update source date.

[Arholma brygga väntkur](https://salgo60.github.io/sat-sync/flyby/?v=1.8.4#lang=sv&stage=arholma&m=0&waiting=1&poi=osm%3Away%3A1422792958).
