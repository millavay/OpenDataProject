import { ArrowUpRight, MapPin, Download, Heart } from "lucide-react";
import { keys } from "../engine";
import type { Dataset, Key, Weights, RankedDestination } from "../engine";
import { colors } from "../presentation";
import type { MapFeature } from "../presentation";

// Draw the map and the first five matching cards using results already
// calculated by engine.ts. Nothing in this component changes the WSM formula.
interface Props {
  data: Dataset;
  countryData: Dataset;
  isCity: boolean;
  map: MapFeature[];
  ranked: RankedDestination[];
  visible: RankedDestination[];
  winner: RankedDestination | undefined;
  activeKeys: Key[];
  weights: Weights;
  search: string;
  onlySaved: boolean;
  saved: string[];
  savedCount: number;
  rankError: string;
  setSearch: (text: string) => void;
  setOnlySaved: (value: boolean) => void;
  setSelected: (code: string) => void;
  toggleSave: (code: string) => void;
  exportResults: () => void;
}
export function DiscoveryResults({
  data,
  countryData,
  isCity,
  map,
  ranked,
  visible,
  winner,
  activeKeys,
  weights,
  search,
  onlySaved,
  saved,
  savedCount,
  rankError,
  setSearch,
  setOnlySaved,
  setSelected,
  toggleSave,
  exportResults,
}: Props) {
  // Convert longitude/latitude into our existing SVG display coordinates.
  const point = (longitude: number, latitude: number) => [
    (longitude + 13) * 11,
    (72 - latitude) * 16,
  ];
  return (
    <section className="discovery">
      <div className="scopeBanner">
        <b>{isCity ? "Relocation · City matches" : "Study · Country matches"}</b>
        <p>
          {isCity
            ? `${ranked.filter((destination) => destination.score !== null).length} of ${data.countries.length} cities rankable with these priorities. City unemployment: 2023 · Local weather: 2020–2024. Rent and air quality are not scored.`
            : "Compare national conditions for full-degree study or an exchange. Erasmus partner agreements and grants are separate checks."}
        </p>
      </div>
      <div className="mapPanel">
        <div className="mapHead">
          <span className="pill">
            <i /> YOUR EUROPE, AT A GLANCE
          </span>
          <span>Explore a destination ↗</span>
        </div>
        <svg
          viewBox="0 0 650 610"
          role="group"
          aria-label="Map of Europe with selectable destination markers"
        >
          {map.map((feature, index) => (
            <path
              key={index}
              d={feature.rings
                .map(
                  (ring) =>
                    "M" +
                    ring
                      .map(([longitude, latitude]) =>
                        point(longitude, latitude).join(","),
                      )
                      .join("L") +
                    "Z",
                )
                .join("")}
              className={
                countryData.countries.some(
                  (destination) => destination.name === feature.name,
                )
                  ? "mapCountry covered"
                  : "mapCountry"
              }
            />
          ))}
          {ranked.map((destination, index) => {
            const [longitude, latitude] = point(destination.lon, destination.lat);
            return (
              <g
                key={destination.code}
                tabIndex={0}
                role="button"
                aria-label={`Explore ${destination.name}`}
                onClick={() => setSelected(destination.code)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(destination.code);
                  }
                }}
              >
                <circle
                  cx={longitude}
                  cy={latitude}
                  r={index < 3 ? 13 : 7}
                  fill={index < 3 ? "#215d4e" : "#fff"}
                  stroke="#215d4e"
                  strokeWidth="2"
                />
                {index < 3 && (
                  <text
                    x={longitude}
                    y={latitude + 4}
                    textAnchor="middle"
                    fill="white"
                    fontSize="11"
                  >
                    {index + 1}
                  </text>
                )}
                <title>
                  {destination.name}: {destination.score?.toFixed(1) ?? "unranked"}
                </title>
              </g>
            );
          })}
        </svg>
        <div className="mapLegend">
          <span>
            <i /> Your top matches
          </span>
          <span>○ Other destinations</span>
        </div>
        {winner && (
          <button className="mapWinner" onClick={() => setSelected(winner.code)}>
            <span className="winnerIcon">
              <MapPin size={22} />
            </span>
            <span>
              <small>YOUR STRONGEST MATCH</small>
              <b>{winner.name}</b>
              <span>{winner.cities.slice(0, 3).join(" · ")}</span>
            </span>
            <strong>
              {winner.score?.toFixed(0)}
              <small>/100</small>
            </strong>
            <ArrowUpRight size={20} />
          </button>
        )}
      </div>
      <div className="resultsHead">
        <div>
          <h2>
            Your best matches{" "}
            <span>
              {visible.filter((destination) => destination.score !== null).length}
            </span>
          </h2>
          <p>Calculated with your priorities. Updated instantly.</p>
        </div>
        <button
          className="textButton"
          onClick={exportResults}
          disabled={!!rankError}
        >
          <Download size={16} /> Export
        </button>
      </div>
      <div className="filters">
        <input
          aria-label={isCity ? "Search cities" : "Search countries"}
          placeholder={isCity ? "Search a city or country…" : "Search a country…"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className={onlySaved ? "selected" : ""}
          onClick={() => setOnlySaved(!onlySaved)}
        >
          <Heart size={15} /> Saved ({savedCount})
        </button>
      </div>
      {rankError && (
        <p role="alert" className="alert">
          {rankError}
        </p>
      )}
      {!rankError && visible.length === 0 && (
        <p className="empty">
          No destinations match this view. Try a different search or turn off Saved.
        </p>
      )}
      <div className="cards">
        {visible.slice(0, 5).map((destination, index) => {
          const best = keys
            .filter((criterion) => weights[criterion] > 0)
            .sort(
              (firstCriterion, secondCriterion) =>
                destination.contributions[secondCriterion] -
                destination.contributions[firstCriterion],
            )[0];
          const weak = keys
            .filter((criterion) => weights[criterion] > 0)
            .sort(
              (firstCriterion, secondCriterion) =>
                destination.normalized[firstCriterion] -
                destination.normalized[secondCriterion],
            )[0];
          return (
            <article className="matchCard" key={destination.code}>
              <div className="cardTop">
                <span className="countryCode">
                  {destination.countryCode ?? destination.code}
                </span>
                <span className="rank">
                  {destination.score === null
                    ? "UNRANKED"
                    : search || onlySaved
                      ? "MATCH"
                      : `0${index + 1} MATCH`}
                </span>
                <button
                  className="iconButton save"
                  aria-label={`${saved.includes(destination.code) ? "Unsave" : "Save"} ${destination.name}`}
                  aria-pressed={saved.includes(destination.code)}
                  onClick={() => toggleSave(destination.code)}
                >
                  <Heart
                    size={18}
                    fill={saved.includes(destination.code) ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <div className="cardTitle">
                <h3>{destination.name}</h3>
                <b>
                  {destination.score?.toFixed(1) ?? "—"}
                  <small>/100</small>
                </b>
              </div>
              <p className="cities">{destination.cities.slice(0, 3).join(" · ")}</p>
              <div className="stackBar">
                {activeKeys.map((criterion) => (
                  <i
                    key={criterion}
                    style={{
                      width: `${destination.contributions[criterion]}%`,
                      background: colors[criterion],
                    }}
                  />
                ))}
              </div>
              <p className="explain">
                {destination.missing.length ? (
                  "Missing data prevents ranking."
                ) : (
                  <>
                    <b>{data.criteria[best].label}</b> contributes most to this
                    match. Watch the trade-off in{" "}
                    {data.criteria[weak].label.toLowerCase()}.
                  </>
                )}
              </p>
              <button
                className="detailButton"
                onClick={() => setSelected(destination.code)}
              >
                Explore the match <ArrowUpRight size={17} />
              </button>
            </article>
          );
        })}
      </div>
      <p className="fine">
        Showing your top {Math.min(5, visible.length)} results.{" "}
        {isCity
          ? "City-level indicators. Cities missing an active criterion remain unranked; search or use the map to inspect them."
          : "Country-level indicators, not city rankings."}{" "}
        Scores are relative to the {data.countries.length}{" "}
        {isCity ? "cities" : "countries"} in this mode.
      </p>
    </section>
  );
}
