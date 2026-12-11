# Algfolded

A timer-based trainer for **blindfolded (BLD) speedcubing algorithms**.

Algfolded is a general BLD **algset** trainer: it hosts several algorithm sets side by side, each with its own cases, scrambles and independent progress. Pick a set, select the cases you want, and drill them with a timer, spaced-repetition-style case selection, per-case notes and optional smart-cube tracking.

This repository is a fork of [tobipch's Algfolded](https://github.com/tobipch/algfolded). Algfolded itself was forked from [Roman Strakhov's ZBLL Trainer](https://github.com/Roman-/zbll), originally adapted with permission from the original author. The original sets use [blddb](https://github.com/nbwzx/blddb) data. The 4-style and 5-style sets use the Speffz data files in this repository.

## Changes in this fork

Compared with the upstream snapshot at [`73db2fe`](https://github.com/tobipch/algfolded/commit/73db2fe54c7e131d072d99facc5bea091dcff7ee), this fork includes:

- **D-face corner buffers:** changed the configurable buffers from `RDF` / `FDL` to `DFR` / `DFL`, and the parity fallback buffer from `LDB` to `DBL`. Case targets and displayed letters are expressed from the new stickers. Existing saved `RDF` / `FDL` buffer orders migrate automatically while retaining their priority. Sticker definitions in the letter scheme remain intact.
- **Refreshed algorithm data:** re-fetched all eight algsets from BLDDB, regenerated corner-commutator buffer targets, and restored commutator notation. Case IDs and existing scrambles are preserved, so selections, notes and history continue to refer to the same cases. A refresh does not necessarily change every data file.
- **Recap selection fix:** deselecting a completed case during a recap no longer switches to Practice or resets the remaining progress. The current case stays in place if still pending, deselected cases leave the queue, and newly selected cases join the recap. Completing all remaining selected cases still ends the recap normally.
- **Visible upstream credit:** added a link to tobipch's repository in the page footer, with English, German, French and Italian translations.
- **Configurable Flow page size:** choose 1–100 cases per page on the Flow selection panel (default 5). The setting is saved locally; progress and manual timing summaries use the selected size. Historical runs are compared only when selection, page count and total case count match, so existing five-case pages remain compatible.
- **Regression coverage:** updated buffer-label tests and added checks for D-face target geometry, saved-setting migration and changes to the selection during Recap.

Practice, Recap, Flow, smart-cube support and cloud sync were already present upstream.

### GitHub Pages

The frontend is published at https://i-stole-your-potato.github.io/algfolded/ by `.github/workflows/pages.yml` on pushes to `master`. The workflow builds with the Pages base path and deploys `dist/`. In repository Settings → Pages, select **GitHub Actions** as the source. A deployment can also be started manually from the Actions tab.

Pages hosts only the static frontend: practice, Recap, Flow and browser-local data work without a backend. WCA login and cloud sync require the separate API and database described below; they are not hosted by Pages.

Validation of these changes: type checking passes; the test suite has 364 passing tests and two pre-existing failures in `src/views/legal.test.ts` that assume operator details are unfilled. The data checks also identify 11 pre-existing parity cases without pre-generated scrambles; the trainer uses its inverse-algorithm fallback for those cases.

## Algsets

Switch between sets from the picker on the selection page. Each set keeps its **own** selection, session, statistics, spaced-repetition history, notes and presets — nothing bleeds across sets.

| Set | Cases | Description |
| --- | ----- | ----------- |
| **Corner Commutators** | 1008 | Every corner 3-cycle (3-style), grouped by buffer → second letter → case |
| **Edge Commutators** | 1760 | Every edge 3-cycle (3-style), grouped by buffer → second letter → case |
| **Corner 2-Twists** | 56 | Two twisted corners, grouped by buffer → case (`UFR/N`) |
| **Edge 2-Flips** | 66 | Two flipped edges, grouped by buffer → case (`UF-UB`) |
| **3-Twists** | 112 | Three corners twisted in the same direction, grouped by buffer |
| **LTCT** (Last Target Corner Twist) | 252 | The final corner-twist case at the end of a corners BLD solve |
| **T2C** (Twisted 2 Corners) | 126 | "Two corners left and your buffer is twisted": LTCT cases of the non-UFR buffers whose twisted corner is UFR, solved as a 3-target sequence from the next buffer |
| **Parities** | 813 | Corner parity algs that swap the corner buffer with a target and two edges with each other (memo swap / pseudo swap), grouped by buffer → edge swap → target letter |
| **Corner 4 Style (ZBLL & PLL)** | 162 | UFR corner 4-cycles with a UF↔UR edge swap, grouped by first target letter |
| **Corner 4 Style (2 gen F2Ls)** | 14 | Two-generator UFR corner 4-cycles with a UF↔UR edge swap, grouped by first target letter |
| **Edge 5 Style (4 Mover)** | 96 | Edge 5-cycles with a four-move STM solution, grouped by edge buffer |
| **Edge 5 Style (6 Mover)** | 1728 | Edge 5-cycles with a six-move STM solution using outer and slice turns, with wide-turn alternatives where available, grouped by edge buffer |

The two Edge 5 Style counts refer to distinct physical permutations. Each permutation is listed under all five of its eligible buffers, with targets starting at the selected buffer. The Corner 4 Style and Edge 5 Style sets use the inverse of the first algorithm as their scramble.

Because the app is set-agnostic, adding a new set is essentially "a data file + a small descriptor" (see `src/algsets/`).

## Core features

- **Case selection UI** — expand groups/subgroups, select individual cases or whole branches, and see each case's letters at a glance. For the commutator sets, a **"+ Inverses"** button also selects the inverse of every selected case (AB → BA).
- **Command palette** (`Alt+K` or the ⌘ navbar button) — a PowerToys-style quick-action box: navigate, switch algset, toggle settings/theme/language, load presets, connect the smart cube, and run **wildcard selections**. Type a pattern with `*` (e.g. `UU*E`, several space-separated), `+`/`-` to add/remove from the selection, or `#`/`@`/`>` to filter to algsets/presets/commands.
- **Timer with stats** — per-solve history, inline notes, delete/inspect individual results, and a session summary (solve count, unique cases, total/mean time, sparkline, slowest cases with one-click re-practice).
- **Custom letter scheme** — edit your sticker→letter mapping (Speffz by default) in settings, for **both corners and edges**. The scheme drives the letters shown everywhere, including the 3-twists and commutator letters, so the whole app speaks your lettering.
- **WCA account & cloud sync** — sign in with your WCA account; solves are stored in a database so your history follows you across devices.
- **Statistics overview** — a mobile-friendly grid of all cases with average time and repetition count, searchable with `*`/`?` wildcards.
- **Your alg per case** — pick the algorithm you actually use for each case (click it in any case detail); with a smart cube the executed alg is recognized automatically.
- **Presets** — save named case selections (plus a starred quick-list) to jump between practice sets. Signed in, presets belong to the account and follow you to every device.
- **Notes** — attach a personal note to any case.
- **Interactive 3D cube** — touch/drag to rotate; configurable solving orientation.
- **Unified light/dark theme** and **four languages** (EN, DE, FR, IT).

### Buffer order

Most sets are grouped by **buffer**. In settings you can reorder the buffer priority — by **drag-and-drop** or the up/down buttons — and the sets **re-partition live**: each case is assigned to its highest-priority buffer, so the grouping and the case letters follow your preferred buffer order.

There are two buffer lists: a **corner** order (3-twists, corner commutators, corner 2-twists, parities, T2C) and a separate **edge** order (edge commutators, edge 2-flips). The D-layer corner buffers are named by their tracked sticker (`DFR`, `DFL`), and case targets are expressed from that sticker. A case only shows up under its highest-priority buffer — later buffers list only the cases their earlier buffers don't already cover, so the corner commutator set counts down 378 → 270 → 180 → 108 → 54 → 18 across the default order and the edge set 440 → 360 → … → 8.

Some cases consist only of never-configured pieces: the 2-piece sets can pair exactly the two back pieces (`DBR`+`DBL`, or `BR`+`BL`), and the parity set contains cases whose buffer corner is `DBL` (tracked from its D-face sticker). Those get an implicit lowest-priority fallback buffer so every case is still reachable.

### Smart case selection

When enabled (default), cases are picked with a weighted-random algorithm inspired by spaced repetition:

- **Slowness weight** — slower cases come up more often.
- **Recency weight** — cases you haven't seen in a while are prioritized.

Turn it off in settings for plain uniform-random practice.

### "Didn't know" button

After a solve, mark a case as forgotten — its estimated time is temporarily set to 5× the median so it returns much sooner. The penalty clears automatically after the next successful solve.

### Recap mode

Go through every selected case exactly once (Alt+R) — a counter shows how many remain. Normal weighted selection resumes once all cases are covered.

### Smart cube (Bluetooth)

For Flow, select **Flow** on the selection screen and set **Cases per page** next to the page count. The default is **5**. The chosen size applies when starting the next run; longer pages scroll to keep the current case visible.

Connect a Bluetooth smart cube for hands-free scramble tracking. Supported brands: **GAN** (Gen2/Gen3/Gen4, via `gan-web-bluetooth`) and **MoYu / QiYi** (via `btcube-web`). Click the Bluetooth button and pick your cube's brand.

- **Real-time tracking** — completed moves turn green; wrong moves show in red as corrections to undo.
- **Automatic solved detection** — recognizes when the cube returns to solved after scrambling + solving.
- **State-based reconciliation** — handles slice moves (M/S/E), out-of-order commuting moves and other noise by comparing the physical cube state against the expected state.
- **Pause / resume tracking** (Alt+Y) — temporarily ignore moves, e.g. while adjusting grip.
- **Reset virtual cube** (Alt+M) — re-sync when the physical cube is back to solved.
- **Letterpair mode** — practice straight from the letter pair: the bar shows the case's letters instead of a scramble, the virtual cube starts already scrambled, and the timer stops the moment you solve it. Only relative moves are tracked, so the physical cube can stay scrambled between cases — no re-scrambling, no doubt about whether your alg was correct. Enable it in settings.
- **Fresh measurement after mistakes** — if you turn wrong, undo your moves: as soon as the cube is back at the case's start position (or you reset with a full D/U-layer spin, D4/U4), the timing restarts from zero on your next move.
- **Alg recognition** — when a smart-cube solve finishes, the executed move sequence is matched against the case's algorithm collection (rotations, slice and wide moves are translated to what the cube physically reports). A recognized alg is recorded with the solve and saved as *your* alg for that case.
- **Keyboard simulator** for testing without a physical cube (`window.btSim.connect()` in the browser console).

## WCA login, cloud sync & statistics

Sign in via the account button in the navbar (WCA OAuth). While signed in:

- every solve is stored in the database (an offline queue in `localStorage` buffers solves when you're offline or logged out and drains after the next login),
- deleting a result also deletes it from the database,
- your per-case alg choices sync across devices,
- your presets sync across devices — the account copy wins, and presets a device already had are uploaded on first login instead of being dropped,
- the **statistics page** (bar-chart icon) aggregates over your whole account history.

Logged out, the statistics page falls back to the locally stored per-case data, so it works without an account too.

### Backend & deployment

The frontend stays a static Vite SPA; the API lives in **Vercel serverless functions** (`api/`) that talk to a **MariaDB**:

1. Create a MySQL database and allow remote access for its user
2. Create a WCA OAuth application (redirect URI `https://<domain>/api/auth/wca/callback`; the scope field can stay blank — the default scope is `public`).
3. Configure the environment variables from `.env.example` in Vercel.
4. Create the tables once — either run the **"Setup database"** GitHub Action (needs the `MYSQL_*` repository secrets, see `.github/workflows/setup-db.yml`) or locally `npm run setup-db` with the `MYSQL_*` variables set.

For local development run `vercel dev` (serves the functions on port 3000) next to `npm run dev` — the Vite dev server proxies `/api` there. Without a backend the app simply behaves as logged out.

## Development

```bash
npm install
npm run dev        # dev server
npm run build      # production build to dist/
npm run preview    # preview the production build
npm run test       # unit tests (Vitest)
npm run typecheck  # vue-tsc
```

**Stack:** Vue 3 (`<script setup>`) · Pinia · vue-router · vue-i18n · Bootstrap 5 · Vite. State is persisted to `localStorage`, namespaced per algset.

### Regenerating algorithm data

Algorithm and scramble data live in `src/assets/` and are produced by the scripts in `scripts/`:

```bash
# LTCT + T2C
node scripts/fetch_blddb_algs.mjs    # refreshes ltct_map.json algs + regenerates t2c_map.json from blddb
node scripts/generate_scrambles.mjs
node scripts/verify_scrambles.mjs
node scripts/generate_t2c_scrambles.mjs
node scripts/verify_t2c_scrambles.mjs

# 3-Twists
node scripts/generate_twists.mjs
node scripts/fetch_blddb_twist_algs.mjs     # refreshes the algs from blddb (matched by cube geometry)
node scripts/generate_twist_scrambles.mjs

# Commutators (edges & corners)
node scripts/fetch_blddb_comm_algs.mjs      # builds/refreshes corner_comms.json + edge_comms.json from blddb
node scripts/generate_comm_scrambles.mjs    # adds scrambles (idempotent/resumable)

# 2-Flips (edges) & 2-Twists (corners)
node scripts/fetch_blddb_flip_twist_algs.mjs   # builds/refreshes edge_flips.json + corner_twists2.json from blddb
node scripts/generate_flip_twist_scrambles.mjs # adds scrambles (idempotent/resumable)

# Parities
node scripts/fetch_blddb_parity_algs.mjs    # (re)generates parities_map.json from blddb (keeps scrambles)
node scripts/generate_parity_scrambles.mjs
node scripts/verify_parity_scrambles.mjs
```

The original sets are data-driven from [blddb](https://github.com/nbwzx/blddb): every case is decoded by cube geometry and re-expressed from each configurable buffer, so the `fetch_blddb_*.mjs` scripts double as importers (they only update `algs`/`buffers`, leaving scrambles intact).

A GitHub Action (`.github/workflows/update-algs.yml`) refreshes the BLDDB sets weekly and opens a PR when they change. The 4-style and 5-style sets are read directly from their checked-in source files.
