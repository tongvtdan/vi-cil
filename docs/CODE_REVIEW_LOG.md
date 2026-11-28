# Code Review Log

Record of `/code-review` findings and how each was resolved.

| Round | Findings | Fix commit | Status |
|-------|----------|------------|--------|
| 1 | 10 | `68ee239` | All fixed |
| 2 | 8 (4 important, 4 nit) | `f5ee467` | All fixed |

Verification for both rounds: `npm run build` passes; `python pipeline/validate_data.py` reports `PASSED 100%`.
Round 1 also regenerated `web/public/data/*` via `pipeline/03_build_hex_grid.py` (Huế multiplier removed).

---

## Round 1 — commit `68ee239`

| # | Location | Finding | Resolution | Status |
|---|----------|---------|------------|--------|
| 1 | `web/src/App.tsx` (admin toggle) | Side effects (setters, `localStorage`) ran inside the `setAdminMode` updater; impure under StrictMode. | Compute `next` from current `adminMode`, then call setters and write storage sequentially. | Fixed |
| 2 | `web/src/App.tsx` (`hashchange`) | Handler did not restore `homeProvince`; fell back to `'34'` while initial load used saved mode. | Re-resolve `homeProvince` for the new mode on hashchange; fallback aligned (superseded by round 2 #4). | Fixed |
| 3 | `pipeline/02c_fetch_gso_stats.py` | Parser took only the first wikitext table; breaks on infobox or nested tables. | Added `_split_top_level_tables` (nesting-aware) and `_pick_data_table` (table with most province matches), used by both parsers. | Fixed |
| 4 | `pipeline/02c_fetch_gso_stats.py` | Urban rate and HDI extracted positionally/by range with no validation. | Read by column position (blank cells keep slot), range-validated, left unset if implausible. `validate_data.py` now checks `urbanRatePct` and `hdi`. | Fixed |
| 5 | `pipeline/02c_fetch_gso_stats.py` | Cache validity required `urban_rate_pct` though it is optional, forcing refetches. | Cache check requires only `population`, `area_km2`, `grdp_billion_usd`. | Fixed |
| 6 | `pipeline/02c_fetch_gso_stats.py` | vi-locale `parse_number` read `4.680` as 4680 (1000x error). | Leading `0.` is always a decimal; GRDP parser cross-checks the VND/USD ratio (~15k-35k) and corrects a 1000x misread or skips the row. | Fixed |
| 7 | `pipeline/03_build_hex_grid.py` | Huế 1.20 multiplier in `CENTRALLY_GOVERNED` inflated 63-province scores. | Removed Huế from the multiplier table; data regenerated. | Fixed |
| 8 | `web/src/data/quests.ts` | Central-trade quest hardcoded targets and used `targets[0]` for rank/score. | Leader derived from `provinceMap` (best trade rank among accepted targets). | Fixed |
| 9 | `web/src/components/TopEmpireBar.tsx` | 1-2 char search queries matched many provinces via substring/region. | Queries under 3 chars match only by exact/prefix. | Fixed |
| 10 | `web/src/data/admin2025.ts` | 34-province re-rank had no tie-break (order depended on Map iteration). | Tie-break by `maxYields`, then province name. | Fixed |

---

## Round 2 — commit `f5ee467`

| # | Severity | Location | Finding | Resolution | Status |
|---|----------|----------|---------|------------|--------|
| 1 | Important | `web/src/data/admin2025.ts`, `web/src/components/ProvinceCompare.tsx` | Province/region average elevation diluted by archipelago tiles (elev=0); Khánh Hòa about 131 m vs about 380 m mainland. | Skip tiles with `archipelago` in both averages. | Fixed |
| 2 | Important | `web/src/data/airports.ts` | Hoàng Sa plan routed to VCL while the note said DAD. | Force DAD for Hoàng Sa and CXR for Trường Sa; distance/bearing recomputed. | Fixed |
| 3 | Important | `web/src/App.tsx` | Selecting a site (or tour step) under a non-matching era filter left its marker hidden. | `historyEra` reset to `'all'` when it would hide the site, in `handleSelectSite` and `applyTourStep`. | Fixed |
| 4 | Important | `web/src/utils/mapMeta.ts`, `web/src/App.tsx` | Hash omitted `adm` for 34, so shared links opened in 63 for recipients with that saved preference. | Always write `adm=34\|63`; a hash without `adm` is read as 34; saved preference used only when no hash exists; hashchange persists the mode. | Fixed |
| 5 | Nit | `web/src/data/quests.ts` | Hardcoded elevation fallbacks, rank claims and the `'44,5'` score; fixed target lists. | Elevation leaders, values and national ranks computed from `provinceMap`; central-trade targets derived from top Trung Bộ trade ranks; static fallback only when data is empty. | Fixed |
| 6 | Nit | `web/src/components/HistogramLegend.tsx` | Elevation tile mixed a >200 m share with an ">50m ~3/4" note; sea tiles in denominator. | Single metric: share of land tiles above 200 m, archipelago excluded; textbook note removed. | Fixed |
| 7 | Nit | `web/src/components/TopEmpireBar.tsx` | Dropdown stayed open on null `relatedTarget`; Escape was swallowed while focus was elsewhere. | Close on null/outside `relatedTarget`; Escape swallowed only when focus is inside the search container. | Fixed |
| 8 | Nit | `web/src/data/admin2025.ts`, `pipeline/03_build_hex_grid.py` | 63-to-34 mapping duplicated with no sync check. | `validate_data.py` parses both copies and fails on any difference. | Fixed |

---

## Open items / notes

- Nothing outstanding from rounds 1 and 2.
- Not run against live Wikipedia: `02c_fetch_gso_stats.py` was tested only on synthetic wikitext.
- The mapping is still duplicated in two files; it is now guarded by validation rather than generated from one source.
- Quest behavior now depends on data (elevation and central-trade targets); re-check these quests in both 34 and 63 modes after data refreshes.
