# Smart Guardian 2.0 – PWA demo (UI only, seeded mock data)

React 19 + Vite 6 progressive web app that demonstrates the whole Smart Guardian 2.0 product (Phase 2 paper) without a backend.
All data comes from one file: `src/data/mock.json` (regenerate with `npm run mock`). Everything marked "paper" is a simulation result from the paper; the rest (accounts, alerts, notifications) is invented demo data.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview   # production build with the service worker (installable PWA)
```

## Demo accounts (password `demo123`, or use the one-click role buttons on the login page)
| Role | E-mail | Sees |
|---|---|---|
| User | ananya@demo.sg | SOS, live monitor, contacts, history, privacy |
| Emergency contact | meera@demo.sg | Alert inbox, live location, respond, settings |
| Admin | admin@demo.sg | Overview, users, incidents, notifications, system, config, audit |
| ML engineer | ml@demo.sg | Models, simulator, features, calibration, policy, analysis, explanations |

## 3-minute demo flow
1. Sign in as **User** → *Live monitor* → pick **Route detour** → Start → answer *I'm safe* on the prompt (a false alarm absorbed).
2. Pick **Followed by a stranger**, set "Ignore (timeout)" → the SOS fires and contacts are notified.
3. Switch role (top-right menu) to **Emergency contact** → the SOS is pinned with live map, SMS text, call / acknowledge / 112.
4. Switch to **Admin** → the new incident, notification log, audit trail; change thresholds in *Config* (Phase 1 0.35/0.70 vs Phase 2 0.29/0.34) and replay.
5. Switch to **ML engineer** → model table, calibration, policy trade-off, explanations.
6. *Project* page (all roles): pitch, Phase 1 vs 2, architecture, research comparison, limits.

State is stored in `localStorage` (`sg.demo.state.v2`) so it flows between roles; *Config → Reset demo data* restores the seed.
Offline: after the first load the app shell is cached by `public/sw.js`.
