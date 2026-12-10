// Protect the Study/Relocation separation and the rules for missing city data.
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { rank, presets } from "../src/engine.ts";
const cities = JSON.parse(
  readFileSync(new URL("../public/data/cities.json", import.meta.url), "utf8"),
);
test("only Study and Relocation presets remain", () =>
  assert.deepEqual(Object.keys(presets), ["student", "relocation"]));
test("city records have unique IDs and never inherit national cost values", () => {
  assert.equal(cities.countries.length, 38);
  assert.equal(new Set(cities.countries.map((c) => c.code)).size, 38);
  for (const c of cities.countries) {
    assert.equal(c.values.prices, null);
    assert.equal(c.values.housing, null);
    assert.ok(c.geography);
    assert.ok(c.countryCode);
    assert.ok(Number.isFinite(c.values.climate));
    assert.ok(c.values.jobs === null || Number.isFinite(c.values.jobs));
  }
});
test("default relocation excludes missing city unemployment", () => {
  const results = rank(cities.countries, presets.relocation, 15);
  assert.equal(results.filter((c) => c.score !== null).length, 27);
  assert.equal(results.filter((c) => c.score === null).length, 11);
  for (const c of results) {
    assert.equal(c.contributions.prices, 0);
    assert.equal(c.contributions.housing, 0);
    if (c.values.jobs === null) assert.deepEqual(c.missing, ["jobs"]);
  }
});
test("climate-only prioritization permits all cities without fabricated employment", () => {
  const results = rank(
    cities.countries,
    { prices: 0, jobs: 0, housing: 0, climate: 100 },
    15,
  );
  assert.equal(results.filter((c) => c.score !== null).length, 38);
  assert.ok(results.some((c) => c.values.jobs === null));
});
test("cities within Germany use distinct source observations", () => {
  const berlin = cities.countries.find((c) => c.code === "DE001C");
  const hamburg = cities.countries.find((c) => c.code === "DE002C");
  assert.equal(berlin.values.jobs, 6.5);
  assert.equal(hamburg.values.jobs, 5);
  assert.notEqual(berlin.values.climate, hamburg.values.climate);
  assert.equal(cities.criteria.jobs.year, "2023");
});
