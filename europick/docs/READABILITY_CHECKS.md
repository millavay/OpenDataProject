# Readability handover — 19 November 2026

This update makes the implementation easier to read without intentionally changing its data, scoring rules, interface text, design or interactions.

## What changed

- Formatted TypeScript, JSX, CSS, tests and configuration.
- Replaced short local variable names with names describing their purpose.
- Explained the WSM calculation in numbered steps with comments.
- Split the former main.tsx interface into App.tsx and five named components.
- Added comments to the download and preparation scripts, preserving their outputs.
- Added START_HERE.md, CODE_TOUR.md, the supplied diagram and optional VS Code settings.
- Added Prettier as a development dependency and format commands.
- Removed the obsolete one-off update_modes.py migration script; it is not part of startup or data refresh.

## Checks performed

| Check | Result |
|---|---|
| Existing automated tests | All 14 passed |
| Original versus readable engine | 2,000 deterministic scenarios matched exactly: 1,000 country cases and 1,000 city cases |
| Compared engine outputs | Destination order, raw fields, normalized values, contributions, missing lists and total scores |
| Original versus readable interface | 32 server-rendered HTML states matched exactly, including both modes, the three pages, search, saved filtering, details, zero priorities, loading and failure |
| Stylesheet | Identical after removing comments and whitespace through the same CSS minifier |
| Original versus readable Python pipeline | countries.json, cities.json and map.json matched after excluding only the generated retrievedAt timestamp |
| Bundled prepared data | Byte-for-byte unchanged from the pre-update snapshot |
| Formatting | npm run format:check passed |
| Production build | TypeScript check and Vite build passed |
| Portable download | Extracted into a separate folder; npm ci, all 14 tests, build and format check passed without relying on the original node_modules |
| ZIP integrity | Every archived file was compared byte-for-byte with its source |
| Browser smoke checks | Study and Relocation, Berlin search, saving, persistence after reload, detail contributions, comparison selection, all-zero validation and reset worked |

The browser showed Berlin at 75.8 and Hamburg at 83.3 with the default Relocation priorities. Its zero-priority state displayed the existing message and disabled Export. The final desktop layout was visually inspected.

The one-time before/after tools used a local copy of the previous source and are not included in the portable project. The 14 maintained tests are included under tests/ and can be rerun with npm test. Rendered HTML comparisons check output; the separate browser checks exercise selected interactions. These checks do not establish exhaustive cross-browser or accessibility coverage.

The live hosted site was not published or changed during this local-source handover. Data refresh was checked from retained snapshots; external APIs were not refreshed as part of this readability work.
