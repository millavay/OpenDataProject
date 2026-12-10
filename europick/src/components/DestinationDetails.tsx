import type { Dataset, Key, RankedDestination } from "../engine";
import { colors } from "../presentation";

// Shared detail view: raw observations first, weighted contributions underneath.
// A null score must remain visibly unranked even when some observations exist.
interface Props {
  destination: RankedDestination;
  data: Dataset;
  activeKeys: Key[];
  isCity: boolean;
}
export function DestinationDetails({
  destination: destination,
  data,
  activeKeys,
  isCity,
}: Props) {
  return (
    <>
      <div className="countryTitle">
        <span className="countryCode">
          {destination.countryCode ?? destination.code}
        </span>
        <div>
          <h2>{destination.name}</h2>
          <p>{destination.cities.join(" · ")}</p>
        </div>
        <strong className="score">
          {destination.score?.toFixed(1) ?? "—"}
          <small>/100</small>
        </strong>
      </div>
      <p className="muted">
        {isCity
          ? `City statistics · Eurostat geography: ${destination.geography}`
          : `Country statistics · Weather at ${destination.cities[0]} only`}
      </p>
      {destination.missing.length > 0 && (
        <p className="alert">
          Unranked:{" "}
          {destination.missing
            .map((criterion) => data.criteria[criterion].stat)
            .join(", ")}{" "}
          unavailable. No national substitute is used.
        </p>
      )}
      <div className="metricGrid">
        {activeKeys.map((criterion) => (
          <div key={criterion}>
            <small>{data.criteria[criterion].stat}</small>
            <strong>
              {destination.values[criterion] ?? "Unavailable"}{" "}
              <span>
                {destination.values[criterion] === null
                  ? ""
                  : data.criteria[criterion].unit}
              </span>
            </strong>
            <small>
              {data.criteria[criterion].year}
              {destination.flags[criterion]
                ? ` · ${destination.flags[criterion]} (${destination.flagLabels?.[destination.flags[criterion]] ?? (destination.flags[criterion] === "d" ? "definition differs" : "source quality flag")})`
                : ""}
            </small>
          </div>
        ))}
      </div>
      <h3>
        {destination.score === null
          ? "Available criteria (not a total score)"
          : "Your score, explained"}
      </h3>
      {activeKeys.map((criterion) => (
        <div className="contribution" key={criterion}>
          <span>{data.criteria[criterion].label}</span>
          <div>
            <i
              style={{
                width: `${destination.contributions[criterion]}%`,
                background: colors[criterion],
              }}
            />
          </div>
          <b>{destination.contributions[criterion].toFixed(1)} pts</b>
        </div>
      ))}
      <p className="muted">
        {destination.score === null
          ? "Incomplete observations are not scored as a recommendation."
          : "Contributions add up to the WSM score."}{" "}
        This is a relative preference score, not a probability of happiness or
        eligibility.
      </p>
    </>
  );
}
