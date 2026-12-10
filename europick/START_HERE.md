# Start here — Europick on your computer

This is the readable source version of the existing Europick application. The calculation rules, data, screen text and design are preserved. Comments explain the decisions and the connection between files.

## 1. Open the project in VS Code

1. Extract the ZIP completely; do not open files inside the ZIP viewer.
2. Open Visual Studio Code and choose **File → Open Folder**.
3. Select the extracted **europick** folder, the one containing package.json.
4. Open **Terminal → New Terminal**. The terminal should be in that folder.

This is a React/TypeScript web project. Visual Studio Code is the easiest editor for it. If you use full Visual Studio instead, use its folder/terminal workflow; there is no .sln project.

## 2. Install and start

**Docker option:** If Docker Desktop is installed and running, use `docker compose up --build -d` in this folder and open http://localhost:8081. Docker installs dependencies and builds the app for you. See [DOCKER_AND_RENDER.md](docs/DOCKER_AND_RENDER.md). The instructions below are for running directly with Node while editing.

Install Node.js 24 LTS from the official Node.js website if you do not already have it. Node includes npm. Restart VS Code after installation so its terminal sees Node.

Check the installation:

```powershell
node --version
npm --version
```

Then run these commands, one at a time:

```powershell
npm ci
npm run dev
```

Open the Local address printed in the terminal, usually http://127.0.0.1:5173/. Keep the terminal running while using the website. Press Ctrl+C in that terminal to stop it.

If PowerShell says npm.ps1 cannot be loaded, use `npm.cmd ci` and `npm.cmd run dev`. This avoids needing to change your computer's script-execution policy.

Do not double-click index.html. The project needs Vite to load TypeScript and serve the data paths correctly.

No API key, account, database or Python installation is needed to RUN the website. Prepared datasets are included. An internet connection is needed for the first npm install. Google Fonts can fall back to system fonts when unavailable.

## 3. Read the code in this order

1. **docs/CODE_TOUR.md** — the diagram explained using actual filenames.
2. **index.html** — the HTML container and entry script.
3. **src/main.tsx** — mounts the React application.
4. **src/App.tsx** — loads data, holds preferences, calls WSM and connects screens.
5. **src/engine.ts** — the complete commented scoring calculation.
6. **src/components/PreferencesPanel.tsx** — how slider changes reach App.
7. **src/components/DiscoveryResults.tsx** — how the calculated results become map markers and cards.
8. **src/components/DestinationDetails.tsx** — how raw observations and contributions are shown.
9. **src/components/ComparisonView.tsx** and **MethodologyView.tsx** — comparison and explanation pages.
10. **scripts/prepare_data.py** and **prepare_cities.py** — how raw data becomes the JSON the website reads.

In VS Code, Ctrl+click an imported function or component to jump to its definition. Ctrl+Shift+F searches the whole project. Markdown files can be previewed with Ctrl+Shift+V.

## 4. Check that it works

Run in another terminal while the development server is open:

```powershell
npm test
npm run build
npm run format:check
```

- Tests check the formulas, edge cases and supplied datasets.
- Build checks TypeScript and creates the deployable website in dist/.
- Format check confirms the readable layout is consistent.

To preview the built version, run `npm run preview` and open the address it prints.

## 5. Try a small learning exercise

Open App.tsx and find `rank(data.countries, weights, target)`. This line connects the loaded data and current preferences to the scoring engine.

Run the site, choose Relocation and compare Berlin with Hamburg. Leave the weights at 70/30 and target at 15°C. Berlin is approximately 75.8; Hamburg is 83.3. Follow the example in CODE_TOUR.md to explain each part of Berlin's score.

Next, change Employment to zero. Cities missing unemployment can now rank because only climate is active. This demonstrates that missing data and a genuine zero are different.

## 6. Refresh data only when you intend to

The existing files are snapshots. Merely running the app does not download new observations. To reproduce the prepared files from the INCLUDED raw snapshots, install Python 3.10+ and run:

```powershell
python scripts/prepare_data.py
python scripts/prepare_cities.py
```

On Windows, `py` can be used instead of `python` if that is how Python is installed. No extra Python packages are needed for those scripts.

To download fresh responses first, use PowerShell 7 (`pwsh`):

```powershell
pwsh -File scripts/download.ps1
python scripts/prepare_data.py
pwsh -File scripts/download_cities.ps1
python scripts/prepare_cities.py
npm test
npm run build
```

Downloads can fail because of network access or provider changes. Review the output before publishing. The scripts deliberately keep the same reference years (countries 2024, city employment 2023, weather 2020–2024); a refresh is not automatically a move to the latest year.

## 7. What is included in the ZIP

Source code, tests, package-lock.json, prepared data, raw snapshots, data scripts, guides, your diagram and optional VS Code workspace settings.

node_modules is omitted because npm ci installs the right dependencies on your computer. dist is omitted because npm run build generates it. Git history, hosting identity, credentials and temporary verification tools are omitted. The ZIP runs independently of the existing private hosted site.

## 8. Before explaining it to your team or professor

Work through CODE_TOUR.md and try the exercises. The comments are written in plain project language for learning and maintenance. The demonstration checklist gives you a sequence to walk through with your team or professor.

The existing hosted site is not changed by this local-source handover. The next collaboration step can be a branch in the group's GitHub repository after you have inspected the code locally.
