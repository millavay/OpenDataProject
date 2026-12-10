"""Prepare Study data and map outlines from the downloaded source snapshots.

Run from the project folder: python scripts/prepare_data.py
This script writes public/data/countries.json and public/data/map.json.
It does not call the scoring engine or download anything.
"""

import datetime
import json
import pathlib
import statistics

ROOT = pathlib.Path(__file__).resolve().parents[1]


def read_raw_json(filename):
    """Read a saved API response; utf-8-sig also handles a Windows BOM."""
    return json.loads((ROOT / "data/raw" / filename).read_text("utf-8-sig"))


# The order must match the weather coordinates in download.ps1.
# The first named city supplies the country's reference weather.
country_selection = [
    ("FI", "Finland", "Helsinki,Turku,Tampere"),
    ("BE", "Belgium", "Brussels,Antwerp,Ghent"),
    ("DE", "Germany", "Berlin,Hamburg,Munich"),
    ("EE", "Estonia", "Tallinn,Tartu,Narva"),
    ("ES", "Spain", "Madrid,Málaga,Barcelona,Seville"),
    ("FR", "France", "Paris,Marseille,Nice,Lyon"),
    ("IT", "Italy", "Rome,Milan,Florence,Venice"),
    ("LV", "Latvia", "Riga,Liepāja"),
    ("HU", "Hungary", "Budapest"),
    ("MT", "Malta", "Valletta"),
    ("NL", "Netherlands", "Amsterdam,Almelo"),
    ("PL", "Poland", "Warsaw,Poznań,Kraków"),
    ("PT", "Portugal", "Lisbon"),
    ("SI", "Slovenia", "Ljubljana,Maribor"),
    ("CH", "Switzerland", "Bern,Zurich,Geneva,Winterthur"),
    ("NO", "Norway", "Oslo"),
]


def read_country_observation(dataset, country_code):
    flat_index = 0
    for dimension_name, dimension_size in zip(dataset["id"], dataset["size"]):
        category_positions = dataset["dimension"][dimension_name]["category"]["index"]
        # Eurostat stores multidimensional data in a flat array/dictionary.
        # Pick our country, the total population group, and the downloaded
        # category for the other dimensions (already filtered by the API query).
        if dimension_name == "geo":
            choice = country_code
        elif dimension_name == "rskpovth":
            choice = "TOTAL"
        else:
            choice = next(iter(category_positions))
        if choice not in category_positions:
            return None, ""
        # Move along this dimension to build the observation's flat position.
        flat_index = flat_index * dimension_size + category_positions[choice]
    return dataset["value"].get(str(flat_index)), dataset.get("status", {}).get(
        str(flat_index), ""
    )


# Build one clean record per country, keeping the provider's quality flags.
climate = read_raw_json("climate.json")
countries = []
for location_index, (code, name, cities) in enumerate(country_selection):
    values = {}
    flags = {}
    for dimension_name in ["prices", "jobs", "housing"]:
        values[dimension_name], flags[dimension_name] = read_country_observation(
            read_raw_json(dimension_name + ".json"), code
        )
    # 2020–2024 contains 1,827 days, including two leap days.
    # Fail instead of silently averaging an incomplete weather series.
    daily = climate[location_index]["daily"]["temperature_2m_mean"]
    assert len(daily) == 1827 and all(temperature is not None for temperature in daily)
    values["climate"] = round(statistics.mean(daily), 2)
    countries.append(
        dict(
            code=code,
            name=name,
            cities=cities.split(","),
            lat=climate[location_index]["latitude"],
            lon=climate[location_index]["longitude"],
            values=values,
            flags=flags,
        )
    )
# The interface reads these descriptions and units alongside the numbers.
criteria_metadata = {
    "prices": dict(
        label="Affordability",
        stat="Consumer price level",
        unit="EU = 100",
        year="2024",
        source="Eurostat",
        dataset="prc_ppp_ind_1",
        url="https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table",
        description="Household final consumption expenditure price level (E011). Lower is preferred. Relative prices, not monthly living expenses.",
    ),
    "jobs": dict(
        label="Employment",
        stat="Unemployment rate",
        unit="%",
        year="2024",
        source="Eurostat",
        dataset="une_rt_a",
        url="https://ec.europa.eu/eurostat/databrowser/view/une_rt_a/default/table",
        description="Total labour force, ages 15–74. Lower is preferred. Not a personal job-finding probability.",
    ),
    "housing": dict(
        label="Housing comfort",
        stat="Housing cost overburden",
        unit="%",
        year="2024",
        source="Eurostat",
        dataset="ilc_lvho07a",
        url="https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho07a/default/table",
        description="Share of population in households spending more than 40% of disposable income on housing. Total population, total poverty status. Lower is preferred. Not rent.",
    ),
    "climate": dict(
        label="Climate fit",
        stat="Mean annual temperature",
        unit="°C",
        year="2020–2024",
        source="Open-Meteo / ERA5",
        dataset="ERA5 daily mean",
        url="https://open-meteo.com/en/docs/historical-weather-api",
        description="Mean of 1,827 daily temperatures at the first named city, using ERA5. A five-year historical average, not a 30-year climate normal or national average.",
    ),
}
# Keep the existing output schema. retrievedAt is the processing timestamp
# used by the current app; it is not a new source observation date.
output = dict(
    version=1,
    retrievedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),
    countries=countries,
    criteria=criteria_metadata,
)
(ROOT / "public/data/countries.json").write_text(
    json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8"
)
world = read_raw_json("world.geojson")
print(world["features"][0]["properties"])
# Simplify only for a small illustrative map; source geometry remains retained.
features = []
for feature in world["features"]:
    polygons = (
        feature["geometry"]["coordinates"]
        if feature["geometry"]["type"] == "MultiPolygon"
        else [feature["geometry"]["coordinates"]]
    )
    rings = []
    for poly in polygons:
        # Keep the outer boundary, restrict it to our Europe display area,
        # and sample points to keep the browser map small.
        ring = poly[0]
        if all(
            -25 < longitude < 45 and 32 < latitude < 72
            for longitude, latitude, *_ in ring
        ):
            sampled = ring[:: max(1, len(ring) // 100)]
            rings.append(sampled + [sampled[0]])
    if rings:
        features.append(dict(name=feature["properties"].get("name"), rings=rings))
(ROOT / "public/data/map.json").write_text(json.dumps(features), encoding="utf-8")
print(json.dumps(countries, ensure_ascii=False))
