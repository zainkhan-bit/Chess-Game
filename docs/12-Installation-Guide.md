# 12. Installation and Setup Guide

**Royal Gambit – Chess Game Application** · Team: Zain Khan (66157), Sameer Abdullah (64860)

## 12.1 Requirements

| Item | Version |
|---|---|
| Node.js | 20.19 or newer (22 LTS recommended) – <https://nodejs.org> |
| npm | Comes with Node.js |
| Browser | Current Chrome, Edge, Firefox or Safari |
| Disk space | About 450 MB for `node_modules` (including test tools) |
| Internet | Only for `npm install`. The game itself runs offline |

Check your versions:

```bash
node -v
npm -v
```

## 12.2 Install

```bash
# 1. Get the project (unzip the submitted folder, or clone the repository)
cd chess-game

# 2. Install dependencies
npm install
```

## 12.3 Run in development mode

```bash
npm run dev
```

Open the address printed in the terminal (normally <http://localhost:5173>). The `predev` step automatically copies the Stockfish engine files (`stockfish-19-lite-single.js` and `.wasm`) from `node_modules/stockfish` into `public/engine/`.

## 12.4 Build for production

```bash
npm run build      # type-checks and writes static files to dist/
npm run preview    # serves dist/ at http://localhost:4173
```

`dist/` is a fully static site. Because the app uses relative paths, you can upload the folder to any static host (GitHub Pages, Netlify, a university web server) or open it from a sub-folder. No server-side code or special headers are required.

> Opening `dist/index.html` directly with `file://` is not supported, because browsers block Web Workers and WebAssembly from local files. Use `npm run preview` or any static web server (e.g. `npx serve dist`).

## 12.4a Deploy to Vercel (public link for online play)

The repository includes `vercel.json`, so Vercel needs no extra settings.

1. Sign in at <https://vercel.com> with your GitHub account (the free Hobby plan is enough).
2. Click **Add New… → Project**, choose the `Chess-Game` repository and click **Import**.
3. Leave the detected settings (Framework: Vite, Build Command: `npm run build`, Output Directory: `dist`) and click **Deploy**.
4. After about a minute Vercel shows the public address, e.g. `https://chess-game-xxxx.vercel.app`. Share it: anyone can open it, create an online game and send the join code to a friend.
5. Every push to the `main` branch deploys automatically.

Online play uses two free public matchmaking routes at the same time (the PeerJS server and several Nostr relays) to introduce the two browsers, so nothing else needs to be deployed. To use your own servers instead, set these environment variables in Vercel (Project → Settings → Environment Variables), then redeploy:

| Variable | Example |
|---|---|
| `VITE_PEER_HOST` | `peer.example.com` |
| `VITE_PEER_PORT` | `443` |
| `VITE_PEER_PATH` | `/` |
| `VITE_PEER_SECURE` | `true` |
| `VITE_NOSTR_RELAYS` | `wss://relay.example.com,wss://relay2.example.com` |
| `VITE_RELAY_BROKERS` | `wss://mqtt.example.com:8084/mqtt` (MQTT-over-WebSocket brokers for the relay route) |

## 12.5 Run the tests

```bash
npm test                 # 83 unit + integration tests (Vitest)
npm run test:coverage    # same, with coverage report in coverage/index.html
npm run typecheck        # TypeScript
npm run lint             # oxlint
```

Browser tests (Playwright) need a Chromium browser once:

```bash
npx playwright install chromium
npm run test:e2e         # UI, system, online and performance tests (builds the app and starts a local PeerJS server)
npm run screenshots      # re-captures docs/screenshots/*.png from the running app
```

If you already have Google Chrome installed and prefer to use it, set `CHROME_PATH` instead of installing Playwright's browser:

```bash
# Linux / macOS
CHROME_PATH=/usr/bin/google-chrome npm run test:e2e
# Windows (PowerShell)
$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"; npm run test:e2e
```

## 12.6 Regenerate the diagrams (optional)

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagrams/class.mmd -o docs/diagrams/class.png -b white -s 2
```

## 12.7 Troubleshooting

| Problem | Cause / solution |
|---|---|
| `npm install` fails with an engine error | Node.js is too old. Install Node 22 LTS |
| Game screen says "the built-in engine is playing" | `public/engine/` is missing. Run `npm run copy-engine`, then restart `npm run dev` |
| Port 5173 already in use | Vite picks the next free port; use the address it prints |
| Playwright says the browser is missing | Run `npx playwright install chromium` or set `CHROME_PATH` |
| Blank page from `dist/index.html` opened by double-click | Serve it with `npm run preview` (see §12.4) |
