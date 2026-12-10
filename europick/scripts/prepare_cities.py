"""Prepare Relocation data from city unemployment and local weather snapshots.

Run prepare_data.py first: we reuse its country names and metadata,
not its national values. Output: public/data/cities.json.
"""

import datetime
import json
import pathlib
import statistics

root = pathlib.Path(__file__).resolve().parents[1]


def read_json(path):
    return json.loads((root / path).read_text("utf-8-sig"))


# Read existing snapshots. The order of city_locations matches the weather batch.
job_data = read_json("data/raw/city_jobs.json")
weather_data = read_json("data/raw/city_climate.json")
city_locations = read_json("data/city_locations.json")
country_data = read_json("public/data/countries.json")
countries_by_code = {country["code"]: country for country in country_data["countries"]}
cities = []
for location_index, (code, name, lat, lon) in enumerate(city_locations):
    flat_index = 0
    for dimension_name, dimension_size in zip(job_data["id"], job_data["size"]):
        category_positions = job_data["dimension"][dimension_name]["category"]["index"]
        # Use the same reference year for every city; do not mix latest years.
        if dimension_name == "cities":
            choice = code
        elif dimension_name == "time":
            choice = "2023"
        else:
            choice = next(iter(category_positions))
        flat_index = flat_index * dimension_size + category_positions[choice]
    # An absent observation stays None (JSON null). The engine decides whether
    # it can rank the city based on the user's active priorities.
    unemployment_rate = job_data["value"].get(str(flat_index))
    daily_temperatures = weather_data[location_index]["daily"]["temperature_2m_mean"]
    assert len(daily_temperatures) == 1827 and all(
        value is not None for value in daily_temperatures
    )
    parent_country = countries_by_code[code[:2]]
    source_geography = job_data["dimension"]["cities"]["category"]["label"][code]
    cities.append(
        dict(
            code=code,
            name=name,
            countryCode=code[:2],
            cities=[parent_country["name"]],
            lat=lat,
            lon=lon,
            geography=source_geography,
            # These city costs are unavailable; never copy national values here.
            values=dict(
                prices=None,
                housing=None,
                jobs=unemployment_rate,
                climate=round(statistics.mean(daily_temperatures), 2),
            ),
            flags={"jobs": job_data.get("status", {}).get(str(flat_index), "")},
            flagLabels=job_data.get("extension", {}).get("status", {}).get("label", {}),
        )
    )
# Reuse the metadata structure, then replace the city-specific descriptions.
criteria = country_data["criteria"].copy()
criteria["jobs"] = dict(
    label="Employment",
    stat="City unemployment rate",
    unit="%",
    year="2023",
    source="Eurostat · Urban Audit",
    dataset="urb_clma / EC1020I",
    url="https://ec.europa.eu/eurostat/databrowser/view/urb_clma/default/table",
    description="City or greater-city unemployment rate, as defined by Eurostat. A common 2023 reference year is used for all cities. Missing observations are not replaced by national statistics; local definitions can differ.",
)
criteria["climate"] = {
    **criteria["climate"],
    "description": "Mean of 1,827 daily ERA5 temperatures for this city location (2020–2024). A historical local average, not a 30-year climate normal or country average.",
}
# Preserve the existing schema: the array is named countries even for cities.
result = dict(
    version=2,
    retrievedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),
    countries=cities,
    criteria=criteria,
)
(root / "public/data/cities.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(
    "City count",
    len(cities),
    "with employment",
    sum(c["values"]["jobs"] is not None for c in cities),
)
