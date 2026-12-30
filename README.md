# RoK Crystal Tech Simulator — Unified

Version 2.2.2 · Patch 1.1.14. UI and applicable planning, export and building features ported from [rok_crystal3](https://github.com/Vincent-Michael/rok_crystal3) at 77587dc5c6b35eb3aca22d58f9d7b13a305b972b. The legacy research data remains exclusively Schema 234 (51 technologies, 407 levels, 136,910,000 raw crystals, 500,000 season coins). The common entry page provides a top-level schema selector. Awakening, Tough Skin, Drawn Blades and schema-specific quest rewards are excluded. Max Expert replaces Max Surprise Strike: all four Experts are targeted at Lv. 10; Surprise Strike is not selected. All 492 active numeric effects and English labels verified directly against the original game data and research localization. Expert secondary effects are Damage Bonus vs the corresponding troop type; Karaku Reports label order corrected. Building schema 122 and bundle/Kau Karuak tables are reference data, not independently confirmed for this KvK. Shared original artwork is matched by game asset key; all 33 unique icons are now available, covering all 51 technologies. Local saves and share links are isolated by schema; the existing Schema 234 save key and legacy share URLs remain compatible. Tests: node tests/reference.test.cjs; Pages deploys site/ after tests.

Performance: bounded cost-ranked prerequisite search (four distinct routes per frontier), cached research order and reusable image URLs. Valid paths are checked; a global minimum is not guaranteed. All ten quick presets have regression and browser timing tests.

The four previously missing legacy health icons (Research72, Research76, Research78, Research75) are supplied as original 200 × 200 WebP files by the project owner. They are also embedded in the icon map for offline use.

Buff audit: `site/data/schema234-buff-audit.json`. Runecraft's raw parameter 3 is preserved, but the game contains different daily-limit tooltips and the applicable rule is not proven. Rapid Retreat parameter 4 is not interpreted as a Gem cost. Stacking is estimated, not battle-tested.

Prerequisite audit: all 407 source rows and 198 technology requirement entries match the decoded Schema 234 table. Popup descriptions explicitly label AND/OR and distinguish no additional technology from no requirements at all. Previous levels and Research Center remain mandatory; status includes completed research.

Smart Research Planner: choose Raw (default) or Reduced crystal budget. Both include selected building costs; raw mode excludes research discounts from the budget constraint while still reporting estimated reduced costs. The separate dashboard budget is reduced-only and is not overwritten by raw mode.

Fix: ignore asynchronous image load/error events on detached technology icons when the research popup is rapidly rerendered. Browser regression includes detached image events and both smart budget modes.

Smart Research Planner includes every quick research preset, plus the existing troop-stat optimization. Discount-only goal stops after Cutting Corners and its prerequisites; all other goals retain the Max Eco First policy.

Guide visual export: accepts the local Blob URLs used by technology cards, preserving original icons in PNG, PNG ZIP and PDF. Browser regression checks all 51 technologies (33 unique artwork keys), resource icons, canvas pixels and all three export formats.

Guide readability: larger 44 px original technology icons, 58 px rows, larger type, wrapped technology labels, clearer raw/reduced crystal columns and numbered page ranges. A4 pagination accounts for the taller header and rows; PNG and PDF share the same layout.

Guide design parity: restored the Schema 300 research guide table styles and adopted the reference renderer, layout and 46 px page rows/header from rok_crystal3 index.html (blob f573af160927456e8b2843c1b8babd3dd513d7f2). The original Schema 234 data and local Blob image fix remain intact; all 51 original technology artwork references continue to be tested.

Release version check: the reference test requires the visible simulator header and README version to match package.json, preventing stale version labels from reaching GitHub Pages.

Design alignment: Max Eco Tech is the initial Smart Research Planner goal; prerequisite typography and colors and attribution placement match Schema 300. Schema 234 research data, algorithms and guide export labels are unchanged.

Guide visual export: renamed BASE CRYSTALS to RAW CRYSTALS to match Schema 300. Values and research data are unchanged.

Research Guide: standardized raw and reduced crystal labels in the totals, research-order table and Discord/Markdown preview. Research values, CSV structure and calculations remain unchanged.

Research Guide interface and Discord/Markdown preview now use Base Crystals and Reduced Crystals. The previously requested RAW CRYSTALS visual PDF/PNG export label remains unchanged.

Research Guide export labels: Base Crystals and Reduced Crystals now also appear in PDF, PNG, PNG ZIP and recorded-guide CSV. Only headings changed; values, data and calculations are unchanged. CSV consumers should use the renamed column headers.

## Unified schema selector (v2.2.0)

The main Pages URL supports `?schema=234`, `?schema=300`, and `?schema=400` (default: 234). Each view loads a separate original planner document, with a matching top selector and common branding. Schema 300 incorporates the source planner v1.4.202, its original 45 technologies / 421 levels / 150,600,900 base Crystals / 500,000 Season Coins, and its own save key. New Schema 300 share links point to the unified URL. Existing rok_crystal3 links still work because that repository is unchanged. The two sites share the same origin, so existing schema-specific browser storage remains available. Schema 400 is available from the directly decoded Patch 1.1.15 data; its research IDs are 1101–1145 and its separate save key and share codec keep plans isolated from Schema 300.

## Schema 400 (Patch 1.1.15)

Source: `RoK_1.1.15_New_DAT_BIN.zip / exceldata.bin` (XLSC v3), SHA-256 `dc74c914ca11d663e915956d64e6b7de5f5d76b0577d32ed5a0ea68ba2eebf0a`. Decoder was cross-checked against all 9,364 research rows of the earlier Patch 1.1.14 CSV. `site/data/schema400-source.json` contains all 421 original rows, 410 quest reward mappings and 50 reference building rows; the test suite checks every field used by the planner. 45 technologies, 421 levels, 150,600,900 base Crystals, 500,000 Season Coins, and 42,487,600 raw research seconds. Every technology Type ID is +100 relative to Schema 300. Changes after normalizing IDs: Cultural Exchange Lv.8: Call to Arms II Lv.7 instead of 8; Lv.10: ANY of the four Starmetal defense techs at Lv.11 instead of Call to Arms II Lv.10; Lv.12: Call to Arms I Lv.10; Lv.15: Barbarian Bounties Lv.15. Runecraft raw parameter 5 → 7, Rapid Retreat raw unlock parameter 6 → 8. The OR semantics follow the same localization-based interpretation used by Schema 300; the actual in-game limit, paid/free split, prices, and Schema 400 story assignment remain unverified. Shared icons and layout match the corresponding Schema 300 technologies. The new schema-specific share codec rejects Schema 300 links accidentally opened under Schema 400 (and vice versa).


## v2.2.1

Removed the visible Data Quality panel from all schema views; verification details remain in this README and the original source/audit files. No data or calculation changes.

## v2.2.2

- Max Hospital targets Emergency Support only, automatically adding the minimum Call to Arms prerequisites instead of explicitly maximizing unrelated unit capacity. Schema 234 now requires Call to Arms I/II Lv. 8 rather than Lv. 10 from empty progress; Schema 300/400 still require Lv. 10.
- Added regression checks for all 32 quick presets and Max All across the three schemas at Research Center Lv. 25, using an independent minimum prerequisite and discount-order audit.
