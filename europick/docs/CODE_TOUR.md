# Code tour: follow one recommendation from data to screen

![Europick data-to-result diagram](images/Europick_Dev_Diagram.png)

## A. The two halves of the diagram

The top half runs when preparing data. PowerShell downloads the source responses; Python selects and organizes observations; JSON files hold the prepared result.

The bottom half runs inside the visitor's browser. React loads the JSON, stores the user's preferences, calls the Weighted Sum Model and shows its output.

Python does not run every time a user moves a slider. There is no server request to calculate a score.

## B. Where each box is implemented

| Diagram box | Files | Responsibility |
|---|---|---|
| Download raw data | scripts/download.ps1, scripts/download_cities.ps1 | Request fixed indicators and save the original API responses |
| Python: select, clean and organize | scripts/prepare_data.py, scripts/prepare_cities.py | Select locations and years, decode values, average daily weather, preserve missing data and flags |
| Country and city JSON files | public/data/countries.json, public/data/cities.json | Supply observations and their metadata to the website |
| Website loads the data | src/App.tsx, first useEffect | Fetch the three local JSON files when the page starts |
| Your preferences | src/components/PreferencesPanel.tsx and App state | Turn clicks and sliders into updated values |
| Weighted Sum Model | src/engine.ts → rank() | Normalize criteria, apply weights, calculate contributions and sort |
| Ranked destinations | ranked, visible and winner variables in App.tsx | Keep the full ranking, apply display filters, select the leading rankable result |
| Map and cards | src/components/DiscoveryResults.tsx | Draw the prepared geographic outlines and calculated results |
| Detail and comparison | DestinationDetails.tsx, ComparisonView.tsx | Show the same raw observations and contributions consistently |

## C. Startup: index.html → main.tsx → App.tsx

index.html contains `<div id="root">` and loads src/main.tsx. main.tsx tells React to render App inside that container and loads style.css.

App is the coordinator. Its first state variables hold countries, cities, map shapes and loading errors. Other variables hold the current mode, weights, preferred temperature, saved destinations, search and comparison choices.

`useState` gives us a current value and a function to change it. For example:

```tsx
const [target, setTarget] = useState(15);
```

This starts the preferred annual temperature at 15. Calling setTarget with another number asks React to render the screen again with that new value.

`useEffect(..., [])` runs after the component first appears. Here it starts JSON requests and restores browser preferences. A second effect saves changed preferences to localStorage. The `ready` flag prevents saving defaults before restoration has finished.

## D. What happens when I move a slider?

1. The slider's onChange handler receives an event.
2. event.target.value is the new slider value. It is text, so `+` converts it to a number.
3. `setWeights({ ...weights, [criterion]: value })` copies the current weights and changes one entry.
4. App renders again with the updated weights.
5. App calls `rank(data.countries, weights, target)`.
6. rank returns new scores, normalized values, contributions and missing-data lists.
7. App passes those results to the display components through props.

**Props** are the inputs a parent component gives a child. The preferences panel receives weights to display and setters to report changes. It does not maintain a competing copy of the scoring logic.

## E. Study versus Relocation

Study selects countries.json and four active criteria. Its default priorities are prices 40, jobs 10, housing 30 and climate 20.

Relocation selects cities.json and two active criteria. Its default priorities are jobs 70 and climate 30. City prices/housing are null with zero weights; we do not copy country figures into city scores.

There are 16 countries and 38 cities. For the common city employment year, 27 cities have a value. The remaining 11 are inspectable but unranked whenever employment has positive weight.

The old type name `Country` and JSON array name `countries` are intentionally retained for compatibility. In city mode that array contains city destinations. Similarly, `cities` contains city suggestions in a country record but the parent country's name in a city record. These historical names are documented rather than silently changing the saved-data contract during this readability update.

## F. Work through Berlin's WSM score

Use Relocation, Employment = 70, Climate = 30 and preferred temperature = 15°C.

Berlin's city unemployment is 6.5%. The available city values range from 3.07% to 16.27%. Lower unemployment is preferred, so:

```text
employment score = (16.27 - 6.5) / (16.27 - 3.07)
                 = 0.7401515...
```

Berlin's average temperature is 11.02°C:

```text
climate score = max(0, 1 - abs(11.02 - 15) / 20)
              = 0.801
```

Divide the priorities by their sum to get weights of 0.70 and 0.30:

```text
employment contribution = 100 × 0.7401515... × 0.70 = 51.8106...
climate contribution    = 100 × 0.801 × 0.30       = 24.03
final score             = 75.8406... → displayed as 75.8
```

The UI rounds for display only. Sorting uses the unrounded score. The score describes this model and candidate set, not a probability of happiness or job eligibility.

## G. Missing data, weights and filters

- null means unavailable, not zero.
- A missing criterion with positive weight makes the destination unranked.
- A zero-weight criterion does not prevent ranking.
- All-zero priorities cause an error message.
- A constant criterion gives every destination the same normalized score of 1.
- Ties sort alphabetically.
- Search and saved-only filters run AFTER scoring; they cannot change normalization bounds.
- Adding a new destination to the source dataset can change min/max bounds and therefore scores.

The default weights and 20°C climate tolerance are product assumptions, not results of training. Budget is saved as a planning note and does not enter rank().

## H. Data preparation details

Eurostat's JSON-stat format describes dimensions such as location, year and indicator separately from its values. The scripts build a flat observation index by walking those dimensions. For a simple table with two countries and three years, country index 1 and year index 2 gives position `1 × 3 + 2 = 5`.

The API queries fix most dimensions. The country script selects the country and total poverty-status group where applicable. The city script selects the city code and year 2023. The scripts preserve provider quality flags such as `e` for estimated observations.

Weather is the arithmetic mean of 1,827 daily ERA5 values from 2020 through 2024. The scripts require all days rather than silently averaging an incomplete sequence. Locations are linked to weather responses by array order, so keep city_locations.json and download order aligned. This is an existing assumption to strengthen in a future data-validation change.

The field named retrievedAt is currently generated during preparation. It is useful as the app's processing timestamp but is not a separately recorded API-download timestamp. Improving that distinction is future provenance work, not part of this behavior-preserving change.

## I. How the map and explanations work

prepare_data.py simplifies source boundary coordinates into map.json. DiscoveryResults converts longitude and latitude into SVG coordinates using the existing display formula. This is an illustrative map, not a routing or distance calculation. Geography does not enter the WSM score.

Cards show the highest weighted contribution and the lowest normalized active criterion. These can be the same criterion: a heavily weighted factor can contribute the most points even when its normalized fit is relatively weak. The text follows rules rather than calling an AI model.

## J. What is stored, and where?

- Raw observations: data/raw, retained for reproducibility.
- Prepared browser data: public/data.
- Preferences and saved IDs: localStorage in the current browser and origin.
- Export: a JSON file created in the browser with the inputs and full calculated results.
- Deployable website: dist, generated by npm run build.

Different local ports have different browser storage. The live private hosting service controls access separately from this browser-only application.

## K. How to make a safe change later

1. Decide whether the change concerns data, formula, behavior or appearance.
2. Open the responsible file from the table above.
3. Make one small change and run npm test and npm run build.
4. Check the affected interaction in the browser.
5. Use npm run format to keep the layout readable.
6. Explain changed assumptions in methodology/docs if a score can change.

Current source organization intentionally uses straightforward components and callbacks. No state-management framework, database or backend has been introduced.

## L. Demonstration checklist

- Explain why Study ranks countries while Relocation ranks cities.
- Follow Berlin's 75.8 score through engine.ts.
- Change a weight and explain why a contribution changes.
- Search for a destination and show that its score remains stable.
- Inspect an unranked city and explain the missing-data rule.
- Open comparison and identify the raw units, years and source flags.
- Explain that budget, rent, tuition and transport are not currently scored.

Use this guide to understand the implementation, then describe it in your own words.
