// App connects the prepared data, user preferences, scoring engine and screens.
// Read this file from top to bottom, then follow the component imports below.
import { PreferencesPanel } from "./components/PreferencesPanel";
import { DiscoveryResults } from "./components/DiscoveryResults";
import { ComparisonView } from "./components/ComparisonView";
import { MethodologyView } from "./components/MethodologyView";
import { DestinationDetails } from "./components/DestinationDetails";
import { useState, useEffect } from "react";

import { ArrowUpRight, ArrowRight, Compass } from "lucide-react";
import { keys, presets, rank } from "./engine";
import type { Dataset, Key, Weights } from "./engine";

const labels = ["Discover", "Compare", "Data & method"];
export default function App() {
  // React state holds the data and choices that can change on screen.
  // Each setter (for example setWeights) asks React to redraw with the new value.
  const [countryData, setCountryData] = useState<Dataset | null>(null);
  const [cityData, setCityData] = useState<Dataset | null>(null);
  const [map, setMap] = useState<{ name: string; rings: number[][][] }[]>([]);
  const [error, setError] = useState("");
  // Page numbers are 0 = Discover, 1 = Compare, 2 = Data & method.
  // target is the preferred annual temperature; budget is only a planning note.
  const [page, setPage] = useState(0);
  const [profile, setProfile] = useState("student");
  const [weights, setWeights] = useState<Weights>(presets.student);
  const [target, setTarget] = useState(15);
  const [budget, setBudget] = useState("1000");
  const [compare, setCompare] = useState(["PL", "PT"]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  // Run once when the app opens: load our LOCAL prepared JSON, not the source APIs.
  // All three requests start together; calculations wait until data is available.
  useEffect(() => {
    Promise.all([
      fetch("/data/countries.json").then((response) => {
        if (!response.ok) {
          throw Error("Data could not be loaded.");
        }
        return response.json();
      }),
      fetch("/data/map.json").then((response) => response.json()),
      fetch("/data/cities.json").then((response) => {
        if (!response.ok) {
          throw Error("City data could not be loaded.");
        }
        return response.json();
      }),
    ])
      .then(([loadedCountries, loadedMap, loadedCities]) => {
        setCountryData(loadedCountries);
        setMap(loadedMap);
        setCityData(loadedCities);
      })
      .catch((e) => setError(e.message));
    // Restore preferences from this browser, including older saved formats.
    try {
      const storedPreferences = JSON.parse(
        localStorage.getItem("europick-v2") ||
          localStorage.getItem("europick-v1") ||
          "null",
      );
      if (storedPreferences?.profile === "erasmus") {
        storedPreferences.profile = "student";
        storedPreferences.weights = presets.student;
      }
      if (
        storedPreferences?.profile === "relocation" &&
        storedPreferences.version !== 2
      ) {
        storedPreferences.weights = presets.relocation;
      }
      if (storedPreferences) {
        if (storedPreferences.profile in presets) {
          setProfile(storedPreferences.profile);
        }
        if (
          keys.every(
            (criterion) =>
              typeof storedPreferences.weights?.[criterion] === "number" &&
              storedPreferences.weights[criterion] >= 0 &&
              storedPreferences.weights[criterion] <= 100,
          )
        ) {
          setWeights(
            storedPreferences.profile === "relocation"
              ? { ...storedPreferences.weights, prices: 0, housing: 0 }
              : storedPreferences.weights,
          );
        }
        if (
          Number.isFinite(storedPreferences.target) &&
          storedPreferences.target >= 0 &&
          storedPreferences.target <= 25
        ) {
          setTarget(storedPreferences.target);
        }
        if (typeof storedPreferences.budget === "string") {
          setBudget(storedPreferences.budget);
        }
        if (Array.isArray(storedPreferences.saved)) {
          setSaved(
            storedPreferences.saved.filter((v: unknown) => typeof v === "string"),
          );
        }
      }
    } catch {
      // Damaged or blocked browser storage should not stop someone using the app.
    }
    setReady(true);
  }, []);
  // Save changes only AFTER restoration, so defaults do not overwrite old choices.
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(
          "europick-v2",
          JSON.stringify({
            version: 2,
            profile,
            weights,
            target,
            budget,
            saved,
          }),
        );
      } catch {
        // Some browsers disable storage. The current session can still work.
      }
    }
  }, [profile, weights, target, budget, saved, ready]);
  // Show loading/failure messages before trying to use any missing data.
  if (error) {
    return (
      <main className="loading">
        <h1>We couldn’t load your destinations.</h1>
        <p>{error}</p>
        <button onClick={() => location.reload()}>Try again</button>
      </main>
    );
  }
  const isCity = profile === "relocation";
  const data = isCity ? cityData : countryData;
  const activeKeys: Key[] = isCity ? ["jobs", "climate"] : [...keys];
  if (!data || !countryData) {
    return <main className="loading">Loading your next chapter…</main>;
  }
  // This is the link from the interface to WSM. A slider change reruns App,
  // so we calculate again with the current weights and temperature preference.
  let ranked: ReturnType<typeof rank> = [];
  let rankError = "";
  try {
    ranked = rank(data.countries, weights, target);
  } catch (e) {
    rankError = (e as Error).message;
  }
  // Filter AFTER ranking: typing a search must not change normalization bounds.
  const total = keys.reduce((sum, criterion) => sum + weights[criterion], 0);
  const visible = ranked.filter(
    (destination) =>
      (destination.name + " " + (isCity ? destination.cities.join(" ") : ""))
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!onlySaved || saved.includes(destination.code)),
  );
  const chosen = ranked.find((destination) => destination.code === selected);
  const winner = ranked.find((destination) => destination.score !== null);
  // A previously selected country is not a valid city ID (and vice versa).
  // Use valid fallback destinations when the selected mode changes.
  const comparison = compare.map((code, index) =>
    data.countries.some((destination) => destination.code === code)
      ? code
      : data.countries[index].code,
  );
  const savedCount = data.countries.filter((destination) =>
    saved.includes(destination.code),
  ).length;
  // Switching mode restores that mode's defaults and clears the open detail/search.
  const chooseProfile = (nextProfile: string) => {
    setProfile(nextProfile);
    setWeights({ ...presets[nextProfile] });
    setSearch("");
    setSelected("");
    setCompare(nextProfile === "relocation" ? ["DE001C", "DE002C"] : ["PL", "PT"]);
  };
  const toggleSave = (code: string) => {
    setSaved((savedCodes) => {
      if (savedCodes.includes(code)) {
        return savedCodes.filter((savedCode) => savedCode !== code);
      }
      return [...savedCodes, code];
    });
  };
  // Export the calculation inputs and full results, not just the five visible cards.
  // Blob creates a downloadable file in this browser; no server upload is needed.
  const exportResults = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            dataRetrievedAt: data.retrievedAt,
            profile,
            geography: isCity ? "city" : "country",
            criteria: data.criteria,
            weights,
            target,
            budgetNote: budget,
            method: "WSM; min-max cost normalization; climate distance / 20",
            results: ranked,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = "europick-results.json";
    downloadLink.click();
    URL.revokeObjectURL(downloadLink.href);
    setNotice("Your results have been downloaded.");
  };

  // Each component below receives values (props) and callbacks from App.
  // The markup and CSS classes are kept the same to preserve the existing design.
  return (
    <>
      <header>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setPage(0);
          }}
        >
          <span>
            <Compass size={23} />
          </span>
          europick<span className="brandDot">.</span>
        </a>
        <nav aria-label="Main navigation">
          {labels.map((label, index) => (
            <button
              key={label}
              className={page === index ? "active" : ""}
              onClick={() => setPage(index)}
            >
              {label}
              {index === 1 && <small>2</small>}
            </button>
          ))}
        </nav>
        <span className="headerNote">
          <i /> Open data. Open possibilities.
        </span>
      </header>
      <main>
        <div className="eyebrow">
          <span /> YOUR NEXT CHAPTER, BETTER INFORMED
        </div>
        <div className="hero">
          <div>
            <h1>
              {page === 0 ? (
                <>
                  A place that feels
                  <br />
                  like <em>you.</em>
                </>
              ) : page === 1 ? (
                <>
                  Different places.
                  <br />
                  <em>Clearer choices.</em>
                </>
              ) : (
                <>
                  Good decisions start
                  <br />
                  with <em>open data.</em>
                </>
              )}
            </h1>
            <p>
              {page === 0
                ? "Your priorities. European possibilities. Discover where you fit, with transparent data and a little direction."
                : page === 1
                  ? "See the numbers, understand the trade-offs, and find what matters to you."
                  : "No black box. Explore the sources and calculations behind every recommendation."}
            </p>
          </div>
          <div className="heroAside">
            <span className="largeNumber">{data.countries.length}</span>
            <span>
              {isCity ? "cities" : "countries"} to explore
              <br />
              <b>One next chapter.</b>
            </span>
            <div className="miniLine" />
          </div>
        </div>
        {page === 0 ? (
          <div className="workspace">
            <PreferencesPanel
              profile={profile}
              weights={weights}
              total={total}
              target={target}
              budget={budget}
              activeKeys={activeKeys}
              data={data}
              isCity={isCity}
              chooseProfile={chooseProfile}
              setTarget={setTarget}
              setBudget={setBudget}
              setSearch={setSearch}
              setOnlySaved={setOnlySaved}
              setWeights={setWeights}
            />
            <DiscoveryResults
              data={data}
              countryData={countryData}
              isCity={isCity}
              map={map}
              ranked={ranked}
              visible={visible}
              winner={winner}
              activeKeys={activeKeys}
              weights={weights}
              search={search}
              onlySaved={onlySaved}
              saved={saved}
              savedCount={savedCount}
              rankError={rankError}
              setSearch={setSearch}
              setOnlySaved={setOnlySaved}
              setSelected={setSelected}
              toggleSave={toggleSave}
              exportResults={exportResults}
            />
          </div>
        ) : page === 1 ? (
          <ComparisonView
            comparison={comparison}
            data={data}
            ranked={ranked}
            rankError={rankError}
            activeKeys={activeKeys}
            isCity={isCity}
            setCompare={setCompare}
            setPage={setPage}
          />
        ) : (
          <MethodologyView data={data} activeKeys={activeKeys} isCity={isCity} />
        )}
        <footer>
          <a className="brand" href="#" onClick={() => setPage(0)}>
            europick.
          </a>
          <p>Made for curious minds and new beginnings.</p>
          <button onClick={() => setPage(2)}>
            Open data & methodology <ArrowUpRight size={14} />
          </button>
        </footer>
      </main>
      {notice && (
        <div role="status" className="toast">
          {notice}
          <button onClick={() => setNotice("")}>Dismiss</button>
        </div>
      )}
      {chosen && (
        <div className="modalBackdrop" onClick={() => setSelected("")}>
          <dialog
            ref={(node) => {
              if (node && !node.open) {
                node.showModal();
              }
            }}
            aria-label={`${chosen.name} details`}
            onCancel={() => setSelected("")}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" onClick={() => setSelected("")} autoFocus>
              Close ×
            </button>
            <DestinationDetails
              destination={chosen}
              data={data}
              activeKeys={activeKeys}
              isCity={isCity}
            />
            <button
              className="primary"
              onClick={() => {
                setCompare([
                  chosen.code,
                  ranked.find((destination) => destination.code !== chosen.code)!
                    .code,
                ]);
                setSelected("");
                setPage(1);
              }}
            >
              Compare this destination <ArrowRight size={16} />
            </button>
          </dialog>
        </div>
      )}
    </>
  );
}
