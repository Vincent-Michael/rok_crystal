# RoK Crystal Tech Simulator — Unified

Version 2.1.0 · Patch 1.1.14. UI and applicable planning, export and building features ported from [rok_crystal3](https://github.com/Vincent-Michael/rok_crystal3) at 77587dc5c6b35eb3aca22d58f9d7b13a305b972b. The legacy research data remains exclusively Schema 234 (51 technologies, 407 levels, 136,910,000 raw crystals, 500,000 season coins). The common entry page provides a top-level schema selector. Awakening, Tough Skin, Drawn Blades and schema-specific quest rewards are excluded. Max Expert replaces Max Surprise Strike: all four Experts are targeted at Lv. 10; Surprise Strike is not selected. All 492 active numeric effects and English labels verified directly against the original game data and research localization. Expert secondary effects are Damage Bonus vs the corresponding troop type; Karaku Reports label order corrected. Building schema 122 and bundle/Kau Karuak tables are reference data, not independently confirmed for this KvK. Shared original artwork is matched by game asset key; all 33 unique icons are now available, covering all 51 technologies. Local saves and share links are isolated by schema; the existing Schema 234 save key and legacy share URLs remain compatible. Tests: node tests/reference.test.cjs; Pages deploys site/ after tests.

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

## Unified schema selector (v2.1.0)

The main Pages URL supports `?schema=234`, `?schema=300`, and `?schema=400` (default: 234). Each view loads a separate original planner document, with a matching top selector and common branding. Schema 300 incorporates the source planner v1.4.202, its original 45 technologies / 421 levels / 150,600,900 base Crystals / 500,000 Season Coins, and its own save key. New Schema 300 share links point to the unified URL. Existing rok_crystal3 links still work because that repository is unchanged. The two sites share the same origin, so existing schema-specific browser storage remains available. Schema 400 is explicitly marked data pending; the 1.1.14 source table did not contain schema 400, and no placeholder calculation or guessed data is included.
