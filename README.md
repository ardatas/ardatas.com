# Portfolio Website

My portfolio website, built with a custom static site generator

## Dependencies

Run `nvm install` from the repository root to use the pinned Node.js version for both the portfolio and Studyplan.
If you use Node.js 26, use [26.15.1 or later](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability) for the `JSON.parse()` security fix.

```sh
pnpm install --frozen-lockfile
uv sync
```

The MacBook PDF previews use Poppler (`brew install poppler` on macOS or `apt install poppler-utils` on Debian/Ubuntu). Place published PDFs in `macbook-home/` and rebuild to update the terminal.

## Development
```sh
pnpm dev
```

## Production
```sh
pnpm build
```

Preview the generated site at `http://127.0.0.1:4173` with `pnpm preview`.
This uses Python's local HTTP server and does not download a preview package.

The decorative footer is a deferred, standalone WebGL script in
`public/footer-plane.js`; it does not load React. Image conversion uses at most
four encoders and fails the build before rewriting HTML if any conversion fails.
Focused regressions can be run with:

```sh
node --test tests/footer-plane.test.mjs
PYTHONPATH=src python3 -m unittest discover -s tests -p 'test_*.py'
```

## Social profile

Edit `src/data/me.json` in display order and run `pnpm build`. Keep each
`id` stable for reporting. An optional `short` creates a root shortcut
for an HTTPS destination. The initial shortcuts are `/ig`, `/in`, `/gh`
and `/tt`. The profile itself is at `https://ardatas.com/me`.

The QR download is `public/me/qr.png` and the 1200 × 630 sharing image
is `public/me/preview.jpg`. The QR encodes `https://ardatas.com/me?utm_source=qr`.
Use `?utm_source=instagram`, `?utm_source=tiktok` or `?utm_source=x` in bios
when the app hides its referrer. Without either signal, clicks count as direct.

On cPanel, PHP with PDO SQLite creates `~/.ardatas-profile/clicks.sqlite`
outside the web root on the first click. The app stores UTC daily totals
by link, platform and channel (profile or shortcut). It stores no visitor
identifiers, IP addresses or raw referrers. Counts are approximate. Script
blocking can hide profile clicks, and automated visits can count as redirects.
To view totals on the host or on a downloaded copy, run

```sh
sqlite3 -header -column ~/.ardatas-profile/clicks.sqlite \
  'SELECT link, platform, channel, SUM(clicks) AS clicks FROM clicks GROUP BY link, platform, channel ORDER BY clicks DESC'
```

For local click testing, run `PROFILE_PRIVATE_DIR="$(mktemp -d)" php -S 127.0.0.1:4173 -t dist`.
Static previews support the links and QR code without recording clicks.
The cPanel deployment copies files over the old build, so retire the old
shortcut directory on the host if you remove or rename a shortcut.

## Saved links

The navbar opens the public saved-links board at `/links`. Adding, editing, and removing notes requires the board password. The endpoint requires PHP 8.5.13 or newer with PDO SQLite. Both hosted domains inherit the cPanel account’s PHP 8.5 selection. On cPanel,
the board stores `board.sqlite` and `password.hash` in
`/home/ardatas/.ardatas-links/`, outside `public_html`. Create the directory
with mode 0700 and install a PHP `password_hash` (bcrypt) verifier as
`password.hash` with mode 0600. The PHP process needs write access to the
directory. Back up this directory to preserve the live notes across hosts.

For a local preview, use an empty private directory outside the checkout,
place a test password verifier in it, then run:

```sh
LINKS_PRIVATE_DIR=/absolute/path/to/private-dir php -S 127.0.0.1:4173 -t dist
```

The static preview serves the portfolio. The PHP preview also supports signing
in and saving shared notes. The board loads its PaperCrumple bundle on demand.

## 3D homepage

On a direct visit, Arda waves above the clouds and drops into Istanbul.
The camera tracks past İstanbul Erkek Lisesi before the map opens for exploration.
Tap, click or press Enter to start the drop with sound. The animation also
starts automatically, though browsers may mute it until the first interaction.
Esc skips the opening. Use **?** → **Replay intro with sound** to return to
Istanbul and play it again. Destination links and reduced motion skip the intro.

The opening uses the live character and map camera. Its timing and the
recorded effects in `public/world/arrival.mp3` are linked in `src/world/intro.js`.
`src/world/sky.js` draws the clouds and particles. Regenerate the initial
and fallback pose with `node scripts/render-hero.mjs` after changing the avatar.

Choose **Fly to Munich** to follow the jet from the Bosphorus to TUM.
The flight ends on the Munich campus. Walk across the bridge to the TUM lab
or take the return flight to Istanbul. **Skip** and Esc end the current
scene. The sky and location captions use the same timeline as the 3D camera
in `src/world/cinema.js`. The layers in `src/world/horizon.js` switch from
the Istanbul waterfront to the Alps at cruising altitude. The aircraft sound
is in `public/world/flyby.mp3` and plays when browser permissions allow.

Select a neighboring island or a stop on the minimap to travel there. Selecting a
stop during a journey lands there immediately. Reduced motion skips travel
animations.

Hold **WASD** or the arrow keys to walk. Combine two directions to move
diagonally. Press **Space** to jump in place or while walking. Select **Walk**
for on-screen arrows and a **Jump** button.

In **Munich** (**2**), walk left toward the blue MyRadl between the flower beds.
Press **E** or tap **Ride MyRadl** to get on. Luna hops into the front basket.
Steer with the walking controls and use **Space** to jump. Press **E** or tap
**Dismount** on an island to park. Walk back to the bike to ride again.
**R** returns the bike to TUM and puts you back on foot.

Walk along an island's edge freely. Step out onto the first plank of a bridge
and Arda and Luna will finish crossing even if you release the controls.
Reverse direction to turn back, or steer as soon as you clear the rails.
Walk onto a striped runway to board the plane.
In **The studio** (**7**), select the play badge or the camera for a close-up.
Walk onto the double arrows or choose **Jump to trail** to leap across the
last gap with Luna. The opposite pad takes you back to the studio.
Scroll, swipe vertically or press Page Up or Page Down to travel between
stops. Drag sideways to rotate and pinch or use + and − to zoom. Select a blue
marker or a character for details. M opens the map, R resets the camera and
your position on the current island, and Esc closes a panel or the arrows.

Walk left to the AIS computer (**3**) or the Uhrwerk.AI couch (**4**), or
right to my laptop at **My desk** (**6**). Select **Sit down** or press
**E** to see the lab project overview, watch TV or see my AI tools. **Stand up**
or **Esc** returns you to the same spot. You can also select the lab monitor,
couch or TV directly. The blue marker on my laptop opens the project folders.

Select the trophy at TUM Blockchain Club (**5**) for a preview of MercaTUM.
The demo opens in a new tab because the app blocks embedding.

Edit `src/world/stops.js` for the route, marker positions, stories and links.
The Three.js models live beside it. `src/world/scene.js` handles the camera
and travel. `src/world/crossings.js` builds the boardwalks and flight paths.
Keep the walkable areas in `src/world/navigation.js` aligned with the models.
`src/world/walker.js` handles keyboard and touch movement for both renderers.
The project folders in `src/templates/world.html` use the
published and listed Markdown files in `posts/projects/`. Use `project:<slug>`
for story actions that open a note in the map's reader. Keep legacy pages out
of the map, including links inside shared Markdown. The `legacy` branch
preserves the pre-3D homepage with the shortened TUM AIS overview.

Run `node --test tests/navigation.test.mjs` to check movement and collisions.
With the build running under `pnpm preview`, run `node tests/world.mjs`
using Playwright and Chromium. Set `PLAYWRIGHT_MODULE` to an external module
path and `CHROMIUM_PATH` to a browser executable if needed. After changing
the models or the default camera, run `node tests/world.mjs --thumbnails`
with `cwebp` installed, then rebuild. Use `node tests/world.mjs --panorama`
to refresh just the background after reordering stops. The WebP images in `public/world/`
serve both the full map and the interactive fallback for browsers without WebGL 2.
The build produces 165 × 125 previews for the minimap. Browsers without WebGL 2
skip the Three.js renderer and use the same controls with the still map.
The `--thumbnails` command renders `route.webp` for the background and the higher-resolution
`gear.webp`, `pack.webp`, `datasets.webp`, `lounge.webp`, `award.webp`, `vlogs.webp` and `tools.webp` for close-ups. Regenerate
`walkers.webp`, `parked.webp` and `riding.webp` with `node scripts/render-walkers.mjs` after changing
the characters, the bicycle or the default camera angle.

## Text portfolio portrait

The text portfolio renders `components/ui/starry-nights.tsx` to static HTML during
the build. A local animated WebP loops automatically over a 240 × 320 tile grid.
To update the artwork, replace
`public/assets/arda-portrait.jpg`, run `node scripts/render-starry-portrait.mjs`
with FFmpeg and img2webp installed, then run `pnpm build`.

The portfolio uses TypeScript and Tailwind CSS 3. Its stylesheet is
`src/index.css`. The root `components.json` sets the shadcn UI destination to
`components/ui`, so the CLI and imports such as `@/components/ui/starry-nights`
resolve to the same folder. To add a registry component, run
`pnpm dlx shadcn@latest add <component>` from the repository root. Run
`pnpm typecheck` to check the React components and their aliases.

## Map
```
portfolio-website
├── README.md                     # this file
├── dist                          # output directory
├── LICENSE                       # MIT License
├── package.json                  # JS dependencies & dev server target
├── yarn.lock
├── tailwind.config.js
├── pyproject.toml                # Python dependencies
├── poetry.lock
├── build.sh                      # prod build script, called by yarn build
├── posts                         # contains categories of posts
│   └── projects
│       └── *.md                  # project posts
├── public
│   ├── assets/                   # static assets, images optimized
│   └── photography/              # unoptimized images
├── src
│   ├── build.py                  # main entrypoint
│   ├── dev-server.py             # live reload server
│   ├── index.css                 # just tailwind imports
│   ├── optimize-images.sh        # image optimization script
│   └── templates
│       ├── components            # reusable components
│       │   ├── button.html
│       │   └── fieldset.html
│       ├── index.html            # landing page
│       ├── layout.html           # base layout
│       └── posts                 # corresponds to posts directory
│           └── projects
│               ├── list.html     # renders list of posts in index.html
│               └── page.html     # renders the actual post page
```

## Travel globe

The disabled travel globe uses a sample dataset. Edit
`src/data/travel.json` to add places; coordinates are city-centre latitude and
longitude in degrees. Country and place totals are generated from that data.
Bielefeld is a separate
easter egg and is excluded from the visited-place count.

Run `pnpm build` to include the globe and all its assets in `dist/travel/`.
No map API key, runtime geocoding, or external map service is required. The
renderer loads when the section approaches the viewport and only draws while
its view changes. Higher-detail imagery loads when cities are revealed.

- Scroll forward over the globe to zoom in; scroll back to zoom out. Drag to rotate.
- Country buttons zoom to a region. Select a city pin to move closer.
- Arrow keys rotate the focused globe; `+` / `-` zoom; `Home` resets.
- `Escape` releases page scrolling. Scrolling outside the panel always scrolls the page.
- On touchscreens, tap **Explore globe** for drag/pinch controls, then **Done exploring**
  to resume page scrolling. Country and zoom buttons also work without entering this mode.
- **All the places** remains available without JavaScript or WebGL.

Asset provenance and license details are in `public/travel/ATTRIBUTION.md`.

Exploration percentages are calculated at build time by `src/travel_stats.py`.
They count unique visited countries, using 195 UN member/observer states for the
world and UN M49 regional assignments for continents (Türkiye is in Asia).
Only continents with at least one visited country are shown. Every country in
`src/data/travel.json` has a `continent` field; use Africa, Asia, Europe,
North America, South America, or Oceania when adding a new country.
The displayed fractions show countries visited out of the total; these values
do not estimate land area or the completeness of a visit.

## Julia set explorer

The Projects folder on the 3D desk links to the interactive explorer.
`/julia/` provides the standalone, shareable explorer. Its defaults come from
`ardatas/gra26capsproject`: `c=-0.5125+0.5213i`, top-left `-2+1.5i`, 800×600,
pixel spacing `0.005`, 100 iterations, grayscale.

The original C renderer is vendored at a pinned commit in `src/julia/vendor/`;
see `src/julia/UPSTREAM.md` for attribution and the one portability patch.
`bridge.c` adapts its pixel buffer to RGBA. Compiled SIMD and scalar WebAssembly
artifacts live in `public/julia/`. A module worker renders short row batches,
discards superseded requests, and transfers completed images to the canvas.
The scalar build is used if SIMD is unavailable or cannot load.

Sliders and numeric fields update the image immediately. Previews preserve the
view while reducing pixel count; a full-resolution render follows when input
settles. Animation starts paused, uses an adaptive preview targeting 30 fps,
and pauses when the explorer or tab is hidden. Actual speed depends on the
device, view, and iteration count. Images are capped at 2048×2048 and 2000
iterations. Float precision limits deep zoom; pixel spacing is bounded at 1e-7.

- Click the canvas, then scroll to zoom around the pointer. Drag to pan.
- Focus the canvas for arrow-key panning, `+`/`-` zoom, and `Home` to reset the view.
- `Escape` releases scrolling. On touchscreens, tap **Explore image**, then use
  drag/pinch gestures. **Done exploring** restores page scrolling.
- **Download PNG** pauses animation and renders the selected full resolution.
- **Copy link** encodes all rendering parameters in a `/julia/` URL.
- **Reset defaults** restores the original project parameters and pauses animation.

`pnpm build` copies the precompiled files into `dist/julia/` and versions their
URLs, including worker and Wasm dependencies. No server computation, special
isolation headers, or Emscripten installation is needed to build/deploy the site.
When changing C code, install Emscripten **4.0.15**, activate its environment, and
run `bash scripts/build-julia.sh` before building the website.

Validation:

```sh
node tests/julia-renderer.mjs  # requires a native C compiler; byte-for-byte parity
pnpm build
python3 -m http.server 8766 --bind 127.0.0.1 --directory dist
# In another terminal, with Playwright and its Chromium/WebKit browsers installed:
node tests/julia-browser.mjs
```

The browser test accepts `JULIA_TEST_URL` and `PLAYWRIGHT_MODULE` overrides.
Tests cover default and edge-case parity, scalar/SIMD builds, input validation,
sharing, animation, cancellation, PNG export, fallback, and mobile layout.
