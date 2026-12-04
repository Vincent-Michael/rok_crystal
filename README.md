# RoK Crystal Tech Simulator — Legacy Edition

Current / previous 51-technology tree, **not schema 300**. Vanilla HTML/CSS/JS, no external dependencies. Made by Vinc69cmAløT#1689.

## Source and variants

- Patch 1.1.14, `exceldata_1114.bin`, SHA-256 `127cd0c054ef42aeafbe7cf1212367240b9af1e2890eb6242caab6dcdf31d9b4`.
- Data from the previously decoded `technique_crystaltechnique` CSV table, verified against the source hash recorded in its companion JSON; 814 rows imported. English technology names and visible layout mapped from the provided in-game screenshots and video.
- Schema 224: 51 technologies, 407 levels, 129,460,000 raw crystals, 500,000 coins.
- Schema 234: 51 technologies, 407 levels, 136,910,000 raw crystals, 500,000 coins.
- Both match the visible tree. 234 has two Expert buffs and is selected as a provisional default. The current KvK's active schema cannot be proven from tree screenshots alone.
- Per-level original costs, base seconds, Research Center level, buff codes/values and prerequisites are included. DependRelation 0/1 is interpreted as AND/OR. OR branches choose the least raw incremental cost among individually feasible alternatives, not a global optimum.
- Reduced costs estimate additive Center and Cutting Corners discounts, rounded to the nearest crystal. Center discount is editable (default 5%); research speed defaults to 98%. These are assumptions, not verified live-game calculations. Building costs, alliance helps, localized detailed buff descriptions are not included in v1.0.0. 29 original shared game icons were reused by exact asset key from the existing project; the 8 unmatched legacy icons have symbolic placeholders. No schema 300 research data was imported.
- Research guide shows a prerequisite-valid sequence, prioritizing economy targets when requested. All data is static; no game login required.

## Run locally

```sh
npm test
python -m http.server 8000 --directory site
```
Open http://localhost:8000. Plans persist in local storage and can be exported/imported as JSON or shared via URL fragment. CSV export includes the planned sequence.

## GitHub Pages

In repository Settings > Pages, choose **GitHub Actions** as source if not already enabled. The Pages workflow runs Node tests before deploying the `site` directory on pushes to main or manual dispatch. The target site is https://vincent-michael.github.io/rok_crystal/ .
