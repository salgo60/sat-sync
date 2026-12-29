# SAT Sync
* live [SAT POI](https://salgo60.github.io/sat-sync/sat_poi_dashboard.html?lang=sv&lat=59.30516&lon=18.49823&z=8)
   * [OSM-egenskaper per kategori](https://salgo60.github.io/sat-sync/sat_osm_ref_report.html)
   * [OSM-egenskaper på leden](https://salgo60.github.io/sat-sync/sat_osm_trail_report.html)
   * [Hiking use cases: current support, gaps and priorities](https://salgo60.github.io/sat-sync/sat_use_cases.html?lang=en)
   * [Evergreen identity findings pilot](https://salgo60.github.io/sat-sync/evergreen_report.html)
* [SAT Fly By](https://salgo60.github.io/sat-sync/flyby/#lang=sv&stage=grinda)

<img width="1597" height="919" alt="image" src="https://github.com/user-attachments/assets/07e6edde-d3b3-4236-afea-5abe46023a4f" />


Both OSM reports have an **English / Svenska** button and support `?lang=en`
and `?lang=sv` (Swedish by default). Switching languages preserves active filters
and expanded details; navigation between the reports and About carries the language.
Controls, category labels, captions and OSM Wiki links follow the selected language.
Source names and tag values are unchanged, and text inside existing infographic
images remains Swedish. Shared presentation helpers live in `report_i18n.py`.

In the dashboard's **Alla POI** table, missing SAT names fall back to the linked
OSM object's `description:sv`, then `description`. Existing names are retained.
The fallback uses explicit `ref:stockholmarchipelagotrail` links in
`osm_postpass_data.json`, refreshed by the scheduled dashboard workflow.

For **OSM candidates**, missing names use `description:sv`, then `description`,
then an object-defining tag such as `emergency=defibrillator` or
`tourism=viewpoint`. The OSM ID is the final fallback. This changes display
labels only, not OSM names or the candidate category.

**SAT Sync is an identity reconciliation framework for loosely coupled open-data platforms.**

The [use-case assessment](https://salgo60.github.io/sat-sync/sat_use_cases.html)
maps all 43 personas from the
[original SAT dashboard](https://salgo60.github.io/Stockholm_Archipelago_Trail/Notebook/output/dashboard.html#UC-1)
to 16 concrete tasks. It distinguishes existing tools from partial support and
unimplemented flyer visions, with evidence, proposed owners and acceptance criteria.
Edit `use_cases_data.py` and regenerate with `python3 generate_use_cases.py`.
The assessment date and source-code baseline are editorial: update them only
after reassessing capabilities, not just because the page was regenerated.

It helps maintain identity links across independent datasets such as:

- Stockholm Archipelago Trail (SAT)
- OpenStreetMap (OSM)
- Wikidata

Rather than copying or synchronizing data, SAT Sync builds a local identity cache and produces audit reports that make differences between platforms visible.

![Architecture](SATsync.png)

---

## Why?

Open-data platforms evolve independently.

Each has its own:

- community
- governance
- release cycle
- data model
- priorities

There is no central authority coordinating changes between them.

Most of the time there is **no communication at all**. Occasionally, contributors communicate through GitHub issues, OpenStreetMap changesets, Wikidata discussions or bug reports.

SAT Sync supports this ecosystem by helping contributors discover differences that deserve human attention.

### 🎯 SSOT Initiative

We are establishing **OpenStreetMap as the Single Source of Truth (SSOT)** for operator data, with Wikidata providing persistent identifiers. See [SSOT Operator Status Report](SSOT_OPERATOR_STATUS.md) for current coverage and roadmap.

**Current Status (599 SAT POIs):**
- 🟢 17% have operator tags
- 🟡 9% linked to Wikidata
- 🔴 83% missing operator data

**Help us crowdsource:** Pick any POI from the [TODO-list with Organisation filter](https://salgo60.github.io/sat-sync/sat_todo_list.html?lang=sv&category=&operator=Skärgårdsstiftelsen) or start with [Issue #73](https://github.com/salgo60/sat-sync/issues/73) which has clickable OSM edit links.

---

## Design principles

SAT Sync never assumes that all sources should agree.

Every platform remains the **Source of Truth** for its own domain.

Instead of forcing consistency, SAT Sync preserves each platform's perspective while making differences explicit and auditable.

Examples include:

- a place exists in SAT but not yet in OpenStreetMap
- an OSM object is tagged `ref:stockholmarchipelagetrail=unknown`
- Wikidata uses **some value** because the identifier is known to exist but is not yet known
- one SAT object corresponds to multiple OSM objects
- platforms intentionally model different levels of detail (for example a hostel versus its toilets and showers)

These are not necessarily errors.

They are often the natural consequence of independent communities maintaining independent datasets.

---

## Architecture

```
             Independent Communities

      SAT          OSM          Wikidata
       │            │               │
       │            │               │
       └────────────┼───────────────┘
                    │
             Source Adapters
                    │
                    ▼
          Local Identity Cache
                    │
                    ▼
        Identity Reconciliation
                    │
                    ▼
             Audit Reports
                    │
                    ▼
      GitHub • OSM • Wikidata • SAT
      discussions and improvements
```

SAT Sync acts as an **identity broker** rather than a synchronization engine.

Its primary output is **knowledge**, not modified data.

The manually refreshed [Evergreen pilot](EVERGREEN.md) adds versioned,
read-only findings for SAT POIs and their OSM `ref:stockholmarchipelagotrail`
and Wikidata P14545 links. It complements, rather than replaces, the existing
coverage dashboards and quality-history reports.

---

## Goals

- Build and maintain a local identity cache.
- Preserve identity mappings across independent platforms.
- Detect missing, unknown and duplicate identities.
- Highlight differences in modelling.
- Produce audit reports for human review.
- Support collaboration between open-data communities.

---

## Philosophy

Linked data is not just about linked identifiers.

> **Linked data needs linked people.**

Software can discover inconsistencies.

People decide whether those differences represent:

- an error
- a modelling choice
- different scope
- or an intentional divergence.

SAT Sync exists to make those conversations easier.

[![Regenerate SAT POI Dashboard](https://github.com/salgo60/sat-sync/actions/workflows/regen-dashboard.yml/badge.svg)](https://github.com/salgo60/sat-sync/actions/workflows/regen-dashboard.yml)
