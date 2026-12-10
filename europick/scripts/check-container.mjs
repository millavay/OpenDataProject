// Check the actual HTTP server after Docker starts, rather than only the source.
// Usage: npm run test:container -- http://127.0.0.1:8081
import assert from "node:assert/strict";

const baseUrl = process.argv[2] || "http://127.0.0.1:8081";
const request = (path) =>
  fetch(new URL(path, baseUrl), {
    signal: AbortSignal.timeout(10000),
  });

const health = await request("/healthz");
assert.equal(health.status, 200);
assert.equal((await health.text()).trim(), "ok");

const home = await request("/");
assert.equal(home.status, 200);
assert.match(home.headers.get("content-type"), /text\/html/);
assert.equal(home.headers.get("x-content-type-options"), "nosniff");
assert.equal(home.headers.get("x-frame-options"), "SAMEORIGIN");
const html = await home.text();
assert.match(html, /Europick/);

// Follow the build's actual JS/CSS filenames, which change with each build.
const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)].map(
  (match) => match[1],
);
assert.ok(assets.some((path) => path.endsWith(".js")));
assert.ok(assets.some((path) => path.endsWith(".css")));
for (const path of assets) {
  const asset = await request(path);
  assert.equal(asset.status, 200, path);
  assert.doesNotMatch(asset.headers.get("content-type"), /text\/html/, path);
}

for (const [file, count] of [
  ["countries", 16],
  ["cities", 38],
]) {
  const response = await request(`/data/${file}.json`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);
  const data = await response.json();
  assert.equal(data.countries.length, count);
  assert.ok(data.criteria.jobs.source);
}
const map = await request("/data/map.json");
assert.equal(map.status, 200);
assert.ok((await map.json()).length > 0);

for (const path of [
  "/data/missing.json",
  "/assets/missing.js",
  "/.git/config",
  "/_headers",
]) {
  assert.equal((await request(path)).status, 404, path);
}
console.log(
  `Container HTTP checks passed at ${baseUrl}: health, HTML, assets, datasets, headers and 404s.`,
);
