// Small artificial examples check the WSM rules independently of the real data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rank, presets } from "../src/engine.ts";
import type { Country } from "../src/engine.ts";
const c = (
  name: string,
  prices: number | null,
  jobs = 5,
  housing = 5,
  climate = 15,
): Country => ({
  code: name,
  name,
  cities: [],
  lat: 0,
  lon: 0,
  values: { prices, jobs, housing, climate },
  flags: {},
});
test("hand calculated weighted result", () => {
  const r = rank(
    [c("A", 50, 10), c("B", 100, 0)],
    { prices: 75, jobs: 25, housing: 0, climate: 0 },
    15,
  );
  assert.equal(r[0].name, "A");
  assert.equal(r[0].score, 75);
  assert.equal(r[1].score, 25);
});
test("weight scale invariance", () => {
  const a = [c("A", 10), c("B", 20)];
  assert.deepEqual(
    rank(a, presets.student, 15),
    rank(a, { prices: 400, jobs: 100, housing: 300, climate: 200 }, 15),
  );
});
test("invalid weights and target rejected", () => {
  for (const prices of [-1, NaN, Infinity])
    assert.throws(() => rank([], { ...presets.student, prices }, 15));
  assert.throws(() => rank([], { prices: 0, jobs: 0, housing: 0, climate: 0 }, 15));
  assert.throws(() => rank([], presets.student, NaN));
});
test("missing active criterion excluded; inactive missing allowed", () => {
  assert.equal(rank([c("A", null)], presets.student, 15)[0].score, null);
  assert.equal(
    rank([c("A", null)], { prices: 0, jobs: 100, housing: 0, climate: 0 }, 15)[0]
      .score,
    100,
  );
});
test("climate distance clamped and deterministic ties", () => {
  const r = rank(
    [c("B", 10, 5, 5, 15), c("A", 10, 5, 5, 15), c("C", 10, 5, 5, -10)],
    { prices: 0, jobs: 0, housing: 0, climate: 1 },
    15,
  );
  assert.equal(r[0].name, "A");
  assert.equal(r[2].score, 0);
});
test("constant criteria and empty input", () => {
  assert.equal(rank([c("A", 10)], presets.student, 15)[0].score, 100);
  assert.deepEqual(rank([], presets.student, 15), []);
});
test("contributions sum to score within range", () => {
  for (const r of rank(
    [c("A", 20, 6, 9, 8), c("B", 90, 3, 6, 20)],
    presets.student,
    12,
  )) {
    assert.ok(r.score! >= 0 && r.score! <= 100);
    assert.equal(
      Object.values(r.contributions).reduce((a, b) => a + b, 0),
      r.score,
    );
  }
});
