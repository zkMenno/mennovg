# Automated Demo Video Pipeline (`scripts/record-demos/`)

Records short, looping demo videos (8–15 s) of the local project apps (**DungeonTracker**, **GardenLayer**, and **EV Shortlist**) using headless Chromium + Chrome DevTools Protocol (`Page.startScreencast`) and encodes them with Python + `ffmpeg` into `src/assets/videos/*.mp4` (≤ 300 KB) + `.webp` posters.

All recordings run against **local servers with fixture/seed data only** — never production, never real user accounts, and all third-party requests and analytics are blocked.

## Prerequisites

- Node.js 22+ and `npm --prefix scripts/record-demos install` (installs `playwright-core`)
- Chromium / Google Chrome (`/usr/bin/google-chrome`, or set `CHROME_PATH`)
- Python 3 and `ffmpeg` / `ffprobe` (`sudo apt-get install ffmpeg`)

## How it works

1. **`lib.mjs`** — Launches headless Chromium with SwiftShader WebGL, pins `Math.random` with a seeded PRNG for repeatable takes, blocks third-party hosts and analytics, injects a 44 px soft white tap dot before every click, and captures every painted frame via CDP `Page.startScreencast` (JPEG quality 95, `everyNthFrame: 1`) into `/tmp/clips/<name>/` alongside `frames.json` (`{ frames: [[file, timestamp]], marks }`).
2. **`encode.py`** — Filters frames between `marks.start` and `marks.end`, builds an `ffmpeg` concat file using each frame's real inter-frame duration, and encodes `scale=<width>:-2:flags=lanczos,fps=30,format=yuv420p` with `libx264 -preset veryslow -crf 35 -profile:v high -level 4.0 -movflags +faststart -an`. If the MP4 exceeds 300 KB, CRF is raised in steps of 2 until it fits. Exports frame 1 as a WebP poster (quality 80).

## Re-recording commands

### 1. DungeonTracker (phone preset: 390 px CSS × 1.395 = 544 px wide, dark)

```bash
# Terminal 1 — start local DungeonTracker server with D&D Beyond fixtures
cd ../DungeonTracker
node tools/build.js
PB_WORK=/tmp/dt-pb PB_BIN=/tmp/dt-pb/pocketbase DT_TEST_NO_LIMITS=1 \
  bash tools/devserver.sh reset fixtures

# Terminal 2 — record & encode
cd ../mennovg
rm -rf /tmp/clips/dungeontracker*
node scripts/record-demos/record-dungeontracker.mjs
python3 scripts/record-demos/encode.py dungeontracker --stills /tmp/stills
```

### 2. EV Shortlist (desktop preset: 1280 × 800, light)

```bash
# Terminal 1 — serve EV Shortlist from local release data (e.g. release 8)
cd ../EV-Shortlist/apps/web
CATALOGUE_SOURCE=local CATALOGUE_RELEASE=8 ./node_modules/.bin/next dev -p 3100 -H 127.0.0.1

# Terminal 2 — record & encode
cd ../../mennovg
node scripts/record-demos/record-evshortlist.mjs
python3 scripts/record-demos/encode.py evshortlist --stills /tmp/stills
```

### 3. GardenLayer (desktop preset: 1280 × 800, light)

```bash
# Terminal 1 — start a throwaway local PostGIS container + GardenLayer dev server
docker run -d --name gl-demo-pg \
  -e POSTGRES_USER=garden -e POSTGRES_PASSWORD=garden -e POSTGRES_DB=garden_demo_e2e \
  -p 55432:5432 postgis/postgis:16-3.4-alpine

cd ../GardenLayer
DATABASE_URL=postgres://garden:garden@localhost:55432/garden_demo_e2e \
  BETTER_AUTH_SECRET=demo-secret-demo-secret-demo-secret-0123 \
  BETTER_AUTH_URL=http://127.0.0.1:4173 \
  node scripts/migrate.js

DATABASE_URL=postgres://garden:garden@localhost:55432/garden_demo_e2e \
  BETTER_AUTH_SECRET=demo-secret-demo-secret-demo-secret-0123 \
  BETTER_AUTH_URL=http://127.0.0.1:4173 \
  ORIGIN=http://127.0.0.1:4173 \
  PLANTDB_FIXTURE_DIR=$PWD/tests/fixtures/plantdb \
  npx vite dev --port 4173 --host 127.0.0.1

# Terminal 2 — record & encode
cd ../mennovg
node scripts/record-demos/record-gardenlayer.mjs
python3 scripts/record-demos/encode.py gardenlayer --stills /tmp/stills
```

## Verification

Inspect `/tmp/stills/<name>-{start,mid,end}.jpg` after each encode to confirm:
- Start and end frames match visually for a seamless loop.
- No first-run popups, dev badges, or broken images appear.
- MP4 file size is ≤ 300 KB and duration is 8–15 s.
