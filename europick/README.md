# Europick

A browser-only European destination explorer using verified Eurostat and Open-Meteo data and a transparent Weighted Sum Model (WSM).

**New to the project?** Open [START_HERE.md](START_HERE.md) for VS Code setup, then follow [the code tour](docs/CODE_TOUR.md) from raw data to the final recommendation. The source is formatted and commented, with the interface split into named components. [Readability checks](docs/READABILITY_CHECKS.md) record how the existing results and behavior were checked.

## Run

For Docker, run `docker compose up --build -d` and open http://localhost:8081. See [Docker, GitHub and Render setup](docs/DOCKER_AND_RENDER.md) for the full workflow and local checks.

Requires Node.js 22.18+ (or Node 24) and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The build output is `dist/`. No database, secret, login, or paid API is required. Preferences and saved countries are local to the visitor's browser. Google Fonts is the only external page resource; system fonts are the fallback. Scoring uses bundled snapshots, so API availability does not affect visitors.

## Included

- 16 countries and researched-city suggestions from the supplied brief.
- Exactly two modes: Study (16 countries, including Erasmus exchanges) and Relocation (38 cities; 27 rankable with the default priorities).
- Study criteria: consumer price levels, unemployment, housing overburden, reference-city temperature. Relocation criteria: city unemployment (2023) and local ERA5 temperature (2020–2024).
- Selectable Europe map, top five results, search, saved destinations, comparison, score contributions, JSON export.
- Source years, definitions, source links, flags, and limitations in the UI.
- Raw data snapshots, reproducible preparation script, typed matching engine, regression tests, production build.

## Data refresh

Windows: run `pwsh -File scripts/download.ps1`, then `python scripts/prepare_data.py`, then `pwsh -File scripts/download_cities.ps1` and `python scripts/prepare_cities.py`, then `npm test && npm run build`. Python uses only its standard library. Downloads retain TLS verification. If running Python through the Codex bundled runtime, use its full executable path.

Country economic indicators use 2024; city unemployment uses 2023. Changing these years requires checking comparable coverage and updating metadata. Climate uses 2020–2024 daily ERA5 means. Raw snapshots are retained under `data/raw`. The scripts never substitute demo values. Review changes to the clean JSON before deployment.

## Deployment

Upload `dist/` to a static host, or connect the repository with build command `npm ci && npm run build` and output directory `dist`. Cloudflare Pages can use `public/_headers`; other hosts may need equivalent configuration. The downloadable project omits the existing site's hosting identity. Never add credentials to the repository. Source updates should be built, tested, and published as a new version. Keep the previous successful version for rollback.

## Scope and limits

This is a working country-comparison MVP, not a completed integration of every optional dataset mentioned in the brief. City rankings are implemented with unemployment and climate only. Air quality, public transport, EUROSTUDENT expenses, tuition fees and Erasmus mobility/eligibility are not scored. See `docs/PROJECT.md` for phase status and acceptance evidence. Budget is a planning note, not an affordability determination. A match score is not a probability.
