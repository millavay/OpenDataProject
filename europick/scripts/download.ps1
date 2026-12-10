# Download the original country statistics, weather and map boundaries.
# Run this only to refresh snapshots; npm run dev already uses bundled data.
# Stop on a failed request so we do not report a successful refresh by mistake.
$ErrorActionPreference = 'Stop'
$apiBase = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
$rawDirectory = "$PSScriptRoot/../data/raw"

# Each query fixes the year and the population/indicator definition we use.
$queries = @{
    prices = 'prc_ppp_ind_1?lang=EN&time=2024&indic_ppp=PLI_EU27_2020&ppp_cat18=E011'
    jobs = 'une_rt_a?lang=EN&time=2024&sex=T&age=Y15-74&unit=PC_ACT'
    housing = 'ilc_lvho07a?lang=EN&time=2024&sex=T&age=TOTAL&unit=PC'
}
New-Item -ItemType Directory -Force $rawDirectory | Out-Null
foreach ($indicator in $queries.Keys) {
    $url = $apiBase + $queries[$indicator]
    Invoke-WebRequest $url -OutFile "$rawDirectory/$indicator.json"
    Write-Output "Downloaded $indicator"
}

# These paired coordinates follow the exact country order in prepare_data.py.
$latitudes = '60.17,50.85,52.52,59.44,40.42,48.86,41.90,56.95,47.50,35.90,52.37,52.23,38.72,46.06,46.95,59.91'
$longitudes = '24.94,4.35,13.41,24.75,-3.70,2.35,12.50,24.11,19.04,14.51,4.90,21.01,-9.14,14.51,7.45,10.75'
$weatherUrl = "https://archive-api.open-meteo.com/v1/archive?latitude=$latitudes&longitude=$longitudes&start_date=2020-01-01&end_date=2024-12-31&daily=temperature_2m_mean&models=era5&timezone=GMT"
Invoke-WebRequest $weatherUrl -OutFile "$rawDirectory/climate.json"

# Geometry is for drawing the map; it does not influence destination scores.
Invoke-WebRequest 'https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson' -OutFile "$rawDirectory/world.geojson"
Write-Output 'Downloaded climate and map'
