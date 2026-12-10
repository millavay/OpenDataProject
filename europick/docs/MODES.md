# Study and Relocation — current release

## Product behavior

Exactly two categories: Study and Relocation. Erasmus study exchanges are a study pathway rather than a third scoring profile. Study covers national conditions for degree study and exchange; it does not establish exchange eligibility or grant availability.

Study ranks the existing 16 countries with four criteria and unchanged 40/10/30/20 defaults. Relocation ranks 38 cities from the brief with city unemployment and city weather, default priorities 70/30. Country price and housing statistics do not enter city scores. Mode switches reset comparison to destinations of the correct type and clear search/detail state. Saved IDs remain unique (country ISO codes versus Eurostat city codes), and only saves in the current mode are counted.

Legacy Erasmus preferences migrate to Study defaults. Legacy relocation weights migrate to the new city defaults; saved destinations and budget notes are retained. Valid current preferences persist with schema version 2. Study and relocation scores are not directly comparable.

## City dataset

- Selection: 38 city locations defined in data/city_locations.json. Eurostat identifiers validated against the actual downloaded cities dimension. City names normalized for display, original geography labels retained.
- Employment: urb_clma, EC1020I, common reference year 2023. 27 cities have observations; 11 do not. Source quality flags and their descriptions are retained, including estimated values.
- Weather: all 38 locations have 1,827 daily ERA5 means for 2020–2024. Arithmetic mean computed separately for each location. Coordinates in the selection file are approximate city centers; ERA5 samples a model grid.
- Missing values: no national fallback, no invented rent, no per-city weight renormalization. A missing active indicator excludes that city from ranking. It remains searchable, on the map and selectable in comparison. Removing the Employment priority allows climate-only ranking of all 38 cities, clearly reflecting the new priorities.
- Normalization: separate city candidate set for relocation; unchanged cost min-max and climate target-distance WSM. Search/saves do not change bounds.
- Rent/air audit: recent urb_cenv EN2027V extract has no observations. urb_clivcon SA1049V is sparse and the annual-rent label needs reconciliation with some source values before it is safe to score. These snapshots are retained for audit, not used in recommendations.

2023 was chosen over 2024 to improve comparable coverage (27 versus 18 cities) while keeping one reference year; no latest-year mixing is performed. 2022 has 30 observations but is older. Historical city measures should not be presented as current job or rent offers.

## Refresh

Run scripts/download_cities.ps1, then python scripts/prepare_cities.py. Refresh the country dataset first if both are being refreshed. Run npm test and npm run build before publishing. Raw files, selection, transformations and cleaned JSON are retained. Public outputs: data/cities.json and data/countries.json. Exported results include the current mode, geography, source criteria, data retrieval time, weights and full per-destination values/contributions.

## Verification

14 automated tests pass, including city IDs, absence of national-value inheritance, 27/11 default completeness, all-38 climate-only behavior, and independently checked Berlin/Hamburg unemployment observations. Browser verification confirms only Study/Relocation controls, distinct city result names, Berlin/Hamburg comparison (6.5% versus 5.0%, 2023), and a missing-data notice for Warsaw rather than a fabricated score.

Sources: https://ec.europa.eu/eurostat/cache/metadata/EN/urb_esms.htm ; https://ec.europa.eu/eurostat/databrowser/view/urb_clma/default/table ; https://open-meteo.com/en/docs/historical-weather-api ; https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/studying-abroad
