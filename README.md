# Heartfall 💖

A silly, satisfying toy. Hearts fall from the top of the screen. You tap them. They burst into tiny matching hearts. That's it.

No login. No backend. No database. No secrets. No tracking. Just hearts.

## What it does

- Hearts spawn continuously from the top of the viewport with randomized size, color, style, speed, rotation, wobble, opacity, and depth.
- Six heart styles: solid SVG, outline, sparkle, puffy gradient, cluster (3 hearts in one), and emoji.
- Pastel pink/red/purple/peach/lavender palette, with rare gold + white accents.
- Tap or click a heart to pop it. It explodes into 14–28 small heart-shaped confetti particles in matching colors.
- Particles fly outward, rotate, fade, and clean themselves up.
- A "popped" counter increments. It persists across reloads via `localStorage`. A reset button clears it.
- A sound toggle synthesizes a small "pop" via the WebAudio API — no audio files, no network calls.
- Mobile-friendly. Touch is the primary input. Respects `prefers-reduced-motion`.

## Tech

- React 18 + Vite 5
- Plain CSS (all animations are CSS keyframes)
- SVG + emoji hearts, no image assets
- WebAudio for the pop sound
- `serve` to serve the production build in production

No env vars. No third-party services. No backend.

## Local setup

```bash
# 1. Install deps
npm install

# 2. Run the dev server (Vite, hot reload)
npm run dev

# 3. Open the printed URL (usually http://localhost:5173)
```

## Available scripts

| Script           | What it does                                                |
|------------------|-------------------------------------------------------------|
| `npm run dev`    | Vite dev server with hot reload at http://localhost:5173    |
| `npm run build`  | Production build to `dist/`                                 |
| `npm run preview`| Preview the production build locally on `$PORT`             |
| `npm start`      | Serve the built `dist/` (used by Railway in production)     |

## Push to a brand-new GitHub repo

These commands assume you have the [GitHub CLI](https://cli.github.com/) (`gh`) authenticated. If not, run `gh auth login` first.

```bash
cd heartfall

# Initialize a fresh git repo
git init
git add .
git commit -m "Initial commit: Heartfall toy app"

# Create a brand-new public GitHub repo and push
gh repo create heartfall --public --source=. --remote=origin --push

# Or, if you prefer the manual route:
#   1. Create an empty repo at github.com/new (do NOT add a README or .gitignore)
#   2. git remote add origin https://github.com/<your-user>/heartfall.git
#   3. git branch -M main
#   4. git push -u origin main
```

## Deploy to a brand-new Railway project

This app is a static Vite build served by `serve`. Railway's Nixpacks builder will detect Node, run `npm install`, then `npm run build`, then `npm start`.

### Option A — via the Railway web UI (easiest)

1. Sign in at https://railway.app.
2. Click **New Project → Deploy from GitHub repo**.
3. Pick the `heartfall` repo you just created.
4. Railway auto-detects Node. It will run:
   - install: `npm install`
   - build: `npm run build`
   - start: `npm start`
5. Once the build finishes, open the service's **Settings → Networking** and click **Generate Domain**. Railway gives you a `*.up.railway.app` URL.
6. Open the URL. Hearts fall. Tap them.

The `railway.json` in this repo already pins the build and start commands so Railway doesn't have to guess.

### Option B — via the Railway CLI

```bash
npm i -g @railway/cli
railway login
railway init               # create a new project
railway up                 # build + deploy current directory
railway domain             # generate a public URL
```

### What Railway needs

- **Build command:** `npm run build` (set in `railway.json`)
- **Start command:** `npm start` (set in `railway.json`)
- **Port:** Railway injects `$PORT`. `npm start` reads it: `serve -s dist -l ${PORT:-3000}`
- **Env vars:** **none.** This app has no secrets.

## Project layout

```
heartfall/
├── index.html
├── package.json
├── railway.json            # Railway build + start commands
├── vite.config.js
├── README.md
├── .gitignore
├── public/
│   └── heart.svg           # favicon
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # game logic, state, HUD, spawn loop, pop handler
    ├── App.css             # all animations (fall, wobble, spin, burst, ring)
    ├── HeartShape.jsx      # SVG/emoji renderers for the six heart styles
    └── heartHelpers.js     # randomized heart + burst factories, palettes
```

## How the animation and cleanup work

**Falling hearts.** Each heart is a positioned `<button>` whose CSS `animation` runs two keyframes simultaneously:

- `fall` translates the heart from above the viewport to `115vh` over a randomized duration (6–16s).
- `wobble` shifts `margin-left` left and right for organic drift.
- A nested element runs a `spin` keyframe so rotation is independent of fall.

CSS custom properties (`--fall-duration`, `--wobble`, `--rotate-start`, etc.) are set inline per-heart so every heart is unique without any per-frame JS work. The browser handles the animation natively, off the main thread where possible.

When `fall` finishes, the heart's `onAnimationEnd` fires and React filters it out of state — no DOM leak, no zombie nodes. A `MAX_HEARTS` cap (70) protects against spawn-loop runaways. A spawn timer pauses when the tab is hidden so nothing accumulates in the background.

**Burst.** On `pointerdown`, the clicked heart is removed from state and a `Burst` is added at the click's screen coordinates. The burst spawns 14–28 small heart particles, each with:

- a randomized angle and distance (`--dx`, `--dy`)
- a randomized rotation arc (`--rotate-start`, `--rotate-end`)
- a randomized duration (0.65–1.15s)
- a color drawn from the source heart's palette

A single CSS keyframe (`particle-fly`) animates each particle outward while rotating, scaling down, and fading. A soft `::before` ring on the burst container provides the flash. Each particle's `onAnimationEnd` increments a counter; when all particles finish, the burst is removed from state. A `MAX_BURSTS` cap (14) drops the oldest burst if a frenzy of taps somehow outruns the cleanup.

**Score.** `score` lives in React state and persists to `localStorage`. The reset button sets it back to 0.

**Sound.** When enabled, each pop creates a fresh `OscillatorNode` that ramps from a randomized high frequency to a low one over ~180ms, with a quick gain envelope. No audio files. The audio context is created lazily on first user gesture (the toggle), satisfying mobile autoplay policies.

## Standalone guarantee

This project does not connect to any external service. It has:

- no database
- no backend
- no API keys
- no environment variables
- no analytics or tracking
- no auth
- no payment integration
- no external image or audio assets

You can drop it into a new folder, push it to a new GitHub repo, deploy it as a new Railway project, and nothing else in your workspace will be touched.
