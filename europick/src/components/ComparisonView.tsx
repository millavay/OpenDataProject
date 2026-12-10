import { ArrowRight } from "lucide-react";

import type { Dataset, Key, RankedDestination } from "../engine";

import { DestinationDetails } from "./DestinationDetails";

// Both columns use the same detail component as the popup, so the numbers
// and explanations stay consistent wherever the user opens a destination.
interface Props {
  comparison: string[];
  data: Dataset;
  ranked: RankedDestination[];
  rankError: string;
  activeKeys: Key[];
  isCity: boolean;
  setCompare: (codes: string[]) => void;
  setPage: (page: number) => void;
}
export function ComparisonView({
  comparison,
  data,
  ranked,
  rankError,
  activeKeys,
  isCity,
  setCompare,
  setPage,
}: Props) {
  return (
    <section className="comparison">
      <div className="compareSelectors">
        {comparison.map((code, columnIndex) => (
          <label key={columnIndex}>
            Destination {columnIndex + 1}
            <select
              aria-label={`Destination ${columnIndex + 1}`}
              value={code}
              onChange={(event) =>
                setCompare(
                  comparison.map((existingCode, otherColumnIndex) =>
                    otherColumnIndex === columnIndex
                      ? event.target.value
                      : existingCode,
                  ),
                )
              }
            >
              {data.countries.map((destination) => (
                <option key={destination.code} value={destination.code}>
                  {destination.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {rankError ? (
        <p role="alert">{rankError} Adjust priorities in Discover.</p>
      ) : (
        <div className="compareGrid">
          {comparison.map((code, columnIndex) => {
            const destination = ranked.find(
              (destination) => destination.code === code,
            )!;
            return (
              <article key={columnIndex}>
                <DestinationDetails
                  destination={destination}
                  data={data}
                  activeKeys={activeKeys}
                  isCity={isCity}
                />
              </article>
            );
          })}
        </div>
      )}
      {comparison[0] === comparison[1] && (
        <p className="alert">
          Choose different destinations to see their trade-offs.
        </p>
      )}
      <button className="primary" onClick={() => setPage(0)}>
        Adjust my priorities <ArrowRight size={16} />
      </button>
    </section>
  );
}
