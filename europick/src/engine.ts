/**
 * This is the calculation part of Europick.
 * It does not know anything about React, buttons, or the map.
 * The same data, weights, and temperature always give the same result.
 */
export const keys = ["prices", "jobs", "housing", "climate"] as const;
export type Key = (typeof keys)[number];

// A weight is the importance the user gives to one criterion.
export type Weights = Record<Key, number>;

/**
 * One destination from our prepared JSON files.
 * The original name "Country" is also used for cities so the saved data format
 * stays compatible. countryCode and geography are extra city information.
 */
export type Country = {
  code: string;
  name: string;
  cities: string[]; // City suggestions in Study; parent country name in Relocation.
  lat: number;
  lon: number;
  values: Record<Key, number | null>; // null means missing, never zero.
  countryCode?: string;
  geography?: string;
  flagLabels?: Record<string, string>;
  flags: Record<string, string>;
};

// Metadata lets the interface explain a number's source, unit, and year.
export type Criterion = {
  label: string;
  stat: string;
  unit: string;
  year: string;
  source: string;
  dataset: string;
  url: string;
  description: string;
};

export type Dataset = {
  version: number;
  retrievedAt: string;
  countries: Country[]; // This existing field contains cities in cities.json too.
  criteria: Record<Key, Criterion>;
};

// These are starting preferences, not weights learned from training data.
// Relocation has no verified city price/housing scores, so those weights are 0.
export const presets: Record<string, Weights> = {
  student: { prices: 40, jobs: 10, housing: 30, climate: 20 },
  relocation: { prices: 0, jobs: 70, housing: 0, climate: 30 },
};

/** Rank destinations with the Weighted Sum Model (WSM). */
export function rank(
  destinations: Country[],
  weights: Weights,
  targetTemperature: number,
) {
  // 1. Stop early when the inputs cannot produce a meaningful score.
  if (!Number.isFinite(targetTemperature)) {
    throw new Error("Choose a valid temperature.");
  }
  if (
    keys.some(
      (criterion) => !Number.isFinite(weights[criterion]) || weights[criterion] < 0,
    )
  ) {
    throw new Error("Priorities must be finite and non-negative.");
  }
  const totalWeight = keys.reduce((sum, criterion) => sum + weights[criterion], 0);
  if (totalWeight === 0) {
    throw new Error("Set at least one priority above zero.");
  }

  // 2. Find the range of each criterion across the FULL selected dataset.
  // Search and saved-only filtering happen later, so they cannot change scores.
  const bounds = {} as Record<Key, [number, number]>;
  for (const criterion of keys) {
    const availableValues = destinations
      .map((destination) => destination.values[criterion])
      .filter(
        (value): value is number =>
          typeof value === "number" && Number.isFinite(value),
      );
    bounds[criterion] = [Math.min(...availableValues), Math.max(...availableValues)];
  }

  // 3. Convert every raw observation to a 0–1 score, then apply its weight.
  const results = destinations.map((destination) => {
    const missing = keys.filter((criterion) => {
      const value = destination.values[criterion];
      return (
        weights[criterion] > 0 &&
        (typeof value !== "number" || !Number.isFinite(value))
      );
    });
    const normalized = {} as Weights;
    const contributions = {} as Weights;

    for (const criterion of keys) {
      const value = destination.values[criterion];
      const [minimum, maximum] = bounds[criterion];
      let criterionScore: number;

      if (value === null || !Number.isFinite(value)) {
        // This is only an internal placeholder. Missing ACTIVE data makes the
        // final score null below; it is never presented as a genuine zero value.
        criterionScore = 0;
      } else if (criterion === "climate") {
        // Closer to the preferred annual temperature is better.
        // 20°C is our documented tolerance; clamp the score so it cannot go negative.
        criterionScore = Math.max(0, 1 - Math.abs(value - targetTemperature) / 20);
      } else if (maximum === minimum) {
        // All destinations tie on this criterion, so all receive the same score.
        criterionScore = 1;
      } else {
        // Prices, unemployment and housing overburden are "lower is better".
        criterionScore = (maximum - value) / (maximum - minimum);
      }

      normalized[criterion] = criterionScore;
      // Keep this operation order to preserve the existing floating-point results.
      contributions[criterion] =
        (100 * criterionScore * weights[criterion]) / totalWeight;
    }

    // 4. Add the points, unless a criterion the user cares about is missing.
    const score =
      missing.length > 0
        ? null
        : keys.reduce((sum, criterion) => sum + contributions[criterion], 0);
    return { ...destination, normalized, contributions, missing, score };
  });

  // 5. Best scores first; unranked destinations last; alphabetical order for ties.
  return results.sort(
    (first, second) =>
      (second.score ?? -1) - (first.score ?? -1) ||
      first.name.localeCompare(second.name),
  );
}

// Components use this type so they receive the engine's actual result shape.
export type RankedDestination = ReturnType<typeof rank>[number];
