# Refresh the city snapshots. prepare_cities.py turns these into app data.
$ErrorActionPreference = 'Stop'
$locations = Get-Content "$PSScriptRoot/../data/city_locations.json" -Raw | ConvertFrom-Json

# Rows are [city code, name, latitude, longitude]. InvariantCulture keeps decimal
# dots in the API URL even on a computer that normally writes numbers with commas.
$latitudes = ($locations | ForEach-Object { $_[2].ToString([Globalization.CultureInfo]::InvariantCulture) }) -join ','
$longitudes = ($locations | ForEach-Object { $_[3].ToString([Globalization.CultureInfo]::InvariantCulture) }) -join ','
$weatherUrl = "https://archive-api.open-meteo.com/v1/archive?latitude=$latitudes&longitude=$longitudes&start_date=2020-01-01&end_date=2024-12-31&daily=temperature_2m_mean&models=era5&timezone=GMT"
Invoke-WebRequest $weatherUrl -OutFile "$PSScriptRoot/../data/raw/city_climate.json"

$apiBase = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
# Each row is [saved filename, Eurostat dataset, indicator code]. Rent and air
# are retained for research only: the current city score uses jobs and climate.
$queries = @(
    @('city_jobs', 'urb_clma', 'EC1020I'),
    @('city_rent', 'urb_clivcon', 'SA1049V'),
    @('city_air', 'urb_cenv', 'EN2027V')
)
foreach ($query in $queries) {
    $url = $apiBase + $query[1] + '?lang=EN&sinceTimePeriod=2020&indic_ur=' + $query[2]
    $outputFile = "$PSScriptRoot/../data/raw/" + $query[0] + '.json'
    Invoke-WebRequest $url -OutFile $outputFile
}
