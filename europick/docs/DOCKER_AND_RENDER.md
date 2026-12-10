# Run Europick with Docker, then deploy from GitHub to Render

## What Docker does in this project

The Dockerfile has two stages:

1. Node installs the versions in package-lock.json, runs formatting checks and the 14 tests, then builds the website.
2. Nginx serves the resulting HTML, JavaScript, CSS and prepared JSON files. It runs without root privileges.

The scoring engine still runs in the visitor's browser. Docker does not change the WSM formula, data or interface. It does not refresh Eurostat or weather data. Python and the raw research snapshots are unnecessary in the running container; regenerate the prepared files before rebuilding if you update the data.

## Run locally

Install and start Docker Desktop with Linux containers enabled. Open a terminal in the europick folder, beside Dockerfile and compose.yaml:

```powershell
docker compose up --build -d
docker compose ps
```

Open http://localhost:8081. Docker performs the installation, tests and build, so you do not need a separate npm install to run this container.

The local port is bound only to your computer. Port 8081 avoids the existing app on port 8080. If needed, set `$env:EUROPICK_PORT = "8082"` before the compose command, then open localhost:8082. Inside the container, Nginx still uses port 8080.

Useful commands:

```powershell
docker compose logs --tail 50 web
docker compose down
```

Run the first command to inspect server logs. Run the second when you want to stop and remove this project's local container. Neither command deletes your source files.

The production image serves a built snapshot. After editing code, run docker compose up --build -d again. For automatic updates while editing, the existing npm run dev workflow is still available.

## Check the running container

With Node 24 installed, run:

```powershell
npm run test:container
```

This checks the actual HTTP service: health, homepage, built assets, country/city/map JSON, response headers, and missing-file handling. It needs no additional npm packages. To test another address:

```powershell
npm run test:container -- http://127.0.0.1:8082
```

Then use the browser to switch between Study and Relocation, change a priority, search for Berlin, and compare destinations. Docker health is also visible in docker compose ps. The health endpoint is /healthz.

## Files added for deployment

| File | Purpose |
|---|---|
| Dockerfile | Builds the app and defines the final Nginx image |
| .dockerignore | Sends only necessary build inputs to Docker |
| docker/default.conf.template | Serves the app, preserves headers, handles missing data and uses PORT |
| compose.yaml | Starts the local container on localhost:8081 |
| render.yaml | Defines a Docker web service in Render |
| scripts/check-container.mjs | Checks the running service over HTTP |

The base-image tags track Node 24 Alpine and stable unprivileged Nginx Alpine. A future fresh build can receive base-image updates. npm dependencies remain fixed by the lockfile. Review and test new image builds before deployment.

## Put it in the group's GitHub repository

Recommended layout: place the CONTENTS of europick at the repository root, so Dockerfile, package.json and render.yaml are next to one another.

If the group repository already contains work, clone it into a separate folder and use a new branch. Copy the project files into that checkout without copying the old .git folder. Review changes and open a pull request; do not overwrite teammates' work or force-push.

Include src, public, scripts, tests, data, docs, Docker configuration, package.json and package-lock.json. The raw snapshots can stay in Git for reproducibility even though .dockerignore excludes them from Docker builds. Include the hidden .dockerignore and .gitignore files too.

Do not upload node_modules, dist, the old .git directory, .openai hosting identity, .env files, or temporary verification/output folders. The downloadable Docker source ZIP is prepared without these items.

If the repository must keep Europick in a subfolder, set the Render service's Root Directory to that folder. For Blueprint deployment, place render.yaml at the repository root and add rootDir: europick to the service, adjusting the name if the folder differs. Its Docker paths remain relative to that service root.

## Deploy on Render after the GitHub merge

The supplied render.yaml defines one Docker web service, in Frankfurt, with the free plan and /healthz health check. Review the plan in Render before creating the service. Free service availability and limits are controlled by Render; see its current pricing for production needs.

Option A — Blueprint:

1. Connect the group repository to your Render account with access to that repository.
2. Choose New > Blueprint and select the repository and intended branch.
3. Let Render read render.yaml, review the service, then create it.
4. Wait for the build and health check, then open the onrender.com address.

Option B — Web Service:

1. Choose New > Web Service and connect the repository.
2. Select Docker as the language/runtime and the intended branch.
3. Use Dockerfile path ./Dockerfile and context ., relative to the project root.
4. Set health check path to /healthz. Leave the Docker command override empty.
5. Use the PORT supplied by Render; the image defaults to 8080 locally and accepts Render's port at startup. The supplied Blueprint explicitly uses 10000.
6. Choose the plan, review the settings and deploy.

The server listens on all container interfaces. No database, persistent disk, API key, Python runtime or separate start command is needed. Render handles public HTTPS. The default configuration deploys new commits on the linked branch; use your group's review/merge process before changes reach that branch.

The Render deployment is a separate public website; it does not inherit the previous ChatGPT Site's private access control. Browser preferences are local to each website address, so saved choices from localhost or the previous hosted site do not automatically appear on Render.

Official references: [Docker on Render](https://render.com/docs/docker), [Blueprint configuration](https://render.com/docs/blueprint-spec), [health checks](https://render.com/docs/health-checks).

## Local verification — 10 December 2026

- Built successfully with Docker Desktop's Linux engine on Windows.
- All 14 existing tests and the formatting check passed inside the build stage.
- TypeScript and the production Vite build passed inside the container.
- Nginx configuration check passed; the server ran as user 101 (non-root).
- The final image was approximately 25.9 MB by Docker's reported image size.
- Local Compose service on localhost:8081 became healthy.
- HTTP checks passed for health, HTML, JS/CSS assets, all three prepared datasets, headers and missing-file responses.
- A separate temporary container using PORT=10000 passed the same HTTP checks and became healthy; this checked Render's port convention locally.
- Browser checks passed for Study, Relocation, Berlin search, priority changes and Berlin/Hamburg comparison. Default comparison scores remained 75.8 and 83.3.

The temporary port-test container was stopped after verification. The local Compose service is available for inspection. No GitHub push or Render deployment was performed during this preparation; a successful local port test does not claim that a Render deployment has already happened.
