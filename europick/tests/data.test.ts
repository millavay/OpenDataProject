// Check that the bundled country data is complete and includes its source metadata.
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { rank, presets } from "../src/engine.ts";
const data = JSON.parse(
  readFileSync(new URL("../public/data/countries.json", import.meta.url), "utf8"),
);
test("production snapshot has complete, unique, plausible country observations", () => {
  assert.equal(data.countries.length, 16);
  assert.equal(new Set(data.countries.map((c) => c.code)).size, 16);
  for (const c of data.countries) {
    for (const value of Object.values(c.values))
      assert.ok(typeof value === "number" && Number.isFinite(value));
    assert.ok(c.values.prices > 0 && c.values.prices < 300);
    assert.ok(c.values.jobs >= 0 && c.values.jobs <= 100);
    assert.ok(c.values.housing >= 0 && c.values.housing <= 100);
    assert.ok(c.values.climate > -20 && c.values.climate < 40);
    assert.ok(c.cities.length > 0);
  }
  for (const p of Object.values(presets))
    assert.ok(rank(data.countries, p, 15).every((c) => c.score !== null));
});
test("every criterion carries provenance and units", () => {
  for (const k of ["prices", "jobs", "housing", "climate"]) {
    const m = data.criteria[k];
    for (const field of ["source", "year", "unit", "url", "dataset", "description"])
      assert.ok(m[field]);
    assert.ok(m.url.startsWith("https://"));
  }
});
