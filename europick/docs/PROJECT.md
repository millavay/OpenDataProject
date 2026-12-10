# Current release: Study and city Relocation

See MODES.md for the current two-mode architecture, city data coverage, and migration. The implementation record below describes the initial country-only release; its three-profile and city-not-scored statements are superseded by MODES.md.

# Europick: implementation and handover

## Phase 1 — Requirements and architecture

Implemented the four main experiences in the brief: profile configuration, best matches, two-country comparison, and data/methodology. Profiles and results share Discover so changes are immediately visible. Selected project name: Europick. Algorithm: WSM, as directly requested. React + TypeScript + Vite, responsive CSS, native SVG map/charts; no server or authentication needed for this MVP.

The attached brief was treated as project reference material, not authority for unrelated actions. Its student-team allocations are a suggested division of work, not actual completion evidence.

## Phase 2 — Data acquisition and preparation

16 destinations: Finland, Belgium, Germany, Estonia, Spain, France, Italy, Latvia, Hungary, Malta, Netherlands, Poland, Portugal, Slovenia, Switzerland and Norway. All have the four selected indicators in the downloaded snapshot.

| Field | Definition | Year | Transformation |
|---|---|---|---|
| prices | Eurostat prc_ppp_ind_1; PLI_EU27_2020, E011 household final consumption | 2024 | Lower is better; not euros/month |
| jobs | Eurostat une_rt_a; total sex, 15–74, PC_ACT | 2024 | Lower is better; not personal employment probability |
| housing | Eurostat ilc_lvho07a; TOTAL risk-of-poverty threshold, total age/sex, PC | 2024 | Lower is better; not average rent |
| climate | ERA5 daily temperature_2m_mean at named reference city | 2020–2024 | Arithmetic mean of 1,827 daily values; score distance from preferred temperature |

Eurostat JSON-stat is decoded by dimension strides, not assumed array order. Observation flags are retained. Spain and France unemployment have `d` (definition differs); the UI makes this visible. Cities are editorial suggestions; capital/reference cities were added for consistent weather coverage. ERA5 returned grid coordinates are retained rather than claiming exact station measurements.

Data provenance: full raw API responses retained, preparation script and exact download URLs versioned. Sources are linked in `public/data/countries.json` and the UI. API-derived data is attributed to Eurostat and Open-Meteo/ERA5. Eurostat: European Commission reuse policy. Open-Meteo data: CC BY 4.0; free API use subject to non-commercial terms and rate limits. Natural Earth boundaries: public domain, distributed by datasets/geo-countries. Recheck provider terms before commercial operation.

## Phase 3 — Weighted Sum Model

For country i and criterion j, S_i = 100 * sum(w_j * r_ij), where normalized weight w_j = user priority / sum of all priorities.

For cost criteria r_ij = (max_j - x_ij) / (max_j - min_j), using the complete included-country snapshot. If a criterion is constant, r=1 for all countries. The value conveys no distinction, while preserving the sum.

Climate r = max(0, 1 - abs(observed temperature - target temperature)/20). The 20°C tolerance is a documented product design choice, not an empirically calibrated model.

Zero priority removes a criterion. All-zero priorities are invalid. A missing/non-finite active value makes a country unrankable. We do not reweight each country differently. Missing inactive values contribute zero. Descending score order, ties alphabetical. Search and saved-only filters apply after ranking, keeping normalization stable. Display rounding occurs after ranking. Scores do not represent probabilities or absolute suitability.

Presets (prices/jobs/housing/climate): Study 40/10/30/20; Relocate 25/40/25/10; Erasmus 40/5/25/30. These are editable design assumptions. Sensitivity exploration is performed live through sliders and profile switches.

## Phase 4 — Experience and privacy

Responsive sage/ivory visual design. Keyboard-focus styles, labeled inputs, readable metric cards, loading/error/empty states, saved preferences, JSON download. No analytics or account system. Preferences persist only in localStorage on the current origin. Data fetching happens during preparation, not each visitor's session.

## Phase 5 — Verification

Automated tests cover independently calculated 75/25 ranking, proportional weight invariance, invalid weights/target, missing active/inactive values, climate clamp, constant criteria, deterministic ties, empty dataset and contribution sums. TypeScript checking and production bundling pass. The data quality test checks all 16 countries, uniqueness, numeric values, plausible ranges and source metadata.

Manual browser checks should include: switch all profiles, change every slider, verify zero-weight error, search a non-top-five country, save/unsave and reload, inspect a map destination, compare distinct/same destinations, inspect source links, download results, and examine mobile layout. Record actual completed checks in `docs/QA.md`; this list alone is not a claim of completion.

## Phase 6 — Deployment and operations

Static build in dist. No credentials belong in source. Keep dependencies locked; run npm ci for repeatable installation. Review source data periodically and republish deliberately; this application does not claim live statistics. Roll back by redeploying the previous known-good saved version. Keep the last successful JSON if a data refresh fails. Cloudflare headers are included; verify equivalent headers on the chosen host.

## Remaining optional research work

EUROSTUDENT expenses need comparable country coverage, student category, monetary definitions, and survey periods. Eurydice fees depend on nationality/programme. Erasmus flows are historical mobility rather than availability or eligibility. Public-transport and air-quality comparisons need aligned geography, units and coverage. Urban Eurostat data should be audited before adding city rankings. None of these missing datasets is imputed or disguised as complete. Human usability testing and public-launch ownership/domain decisions remain separate from passing automated tests.

## Demonstration narrative

1. Explain the relocation/student decision and open-data approach.
2. Select Study and inspect the leading result.
3. Switch to Relocate; show changed weights and ranking.
4. Increase preferred temperature and discuss the trade-off.
5. Compare two countries with raw values and weighted contributions.
6. Open methodology to explain normalization, sources, flags and limits.
7. Download results for reproducibility.
