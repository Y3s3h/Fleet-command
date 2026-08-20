# Fleet Command — Real-Time Fleet Telemetry Dashboard

A full-stack fleet/vehicle telemetry dashboard built for the Multi-Modal
Real-Time Dashboard assessment. Live WebSocket telemetry, periodic REST
polling for aggregated analytics and alerts, session-based auth, 6 routed
pages, and a consistent dark "dispatch console" theme.

## Stack

- **Backend:** Node.js, Express, `ws` (WebSocket server), in-memory dummy
  telemetry generator, token-based session auth.
- **Frontend:** React (Vite), React Router, Zustand (state management),
  Recharts (charts), Framer Motion (animation), lucide-react (icons).

## Project structure

```
dashboard-app/
  server/         Express + WebSocket backend
    src/index.js
  client/         React frontend (Vite)
    src/
      pages/      LoginPage, DashboardPage, AnalyticsPage, AlertsPage,
                   SettingsPage, ProfilePage
      components/ AppShell, ProtectedRoute, Panel, MetricTile,
                   StatusBadge, LiveIndicator
      hooks/      useLiveTelemetry (WebSocket), usePolling (REST polling)
      store/      authStore (session mgmt), settingsStore (prefs)
```

## Running it

**1. Start the backend** (port 4000):

```bash
cd server
npm install
node src/index.js
```

**2. Start the frontend** (port 5173), in a separate terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Log in with:

- **Username:** `dispatcher`
- **Password:** `fleet123`

(Credentials are pre-filled on the login screen.)

## How each requirement is met

**1. Live real-time ingestion** — The backend runs a `setInterval` tick
every 2s that mutates in-memory state for 5 vehicles and pushes JSON
batches to all connected clients over a WebSocket at `/ws/telemetry`. The
Dashboard Overview page consumes this via `useLiveTelemetry`, showing a
pulsing **LIVE** indicator, "last update" timestamp, a live vehicle status
grid, and a scrolling raw event feed — all updating without a page refresh.

**2. Periodic API polling** — `usePolling` hits `GET
/api/dashboard/summary` and `GET /api/dashboard/alerts` on an interval
(default 8s, adjustable 5–15s in Settings). These endpoints compute
**aggregates** (rolling averages, estimated distance) and **derived
alerts/trend deltas** from a server-side rolling history buffer — logically
distinct from the raw per-tick stream. Analytics and Alerts pages show
their own "last updated" timestamps.

**3. Theming** — All colors/typography are defined once as CSS variables in
`index.css` (dark graphite-navy background, cyan for live/telemetry data,
amber/red for warnings/critical, green for healthy/recovery) and reused
consistently across login, dashboard, analytics, alerts, settings, and
profile pages.

**4. Session management** — Login issues a bearer token stored in
`sessionStorage` via Zustand (`authStore`). `ProtectedRoute` redirects
unauthenticated users to `/login`. The backend expires sessions after 10
minutes; any API call returning 401 triggers `expireSession()`, which
clears state and bounces the user back to login with a visible "session
expired" message — including if it happens mid-poll. Logout calls a
backend endpoint to invalidate the token immediately.

**5. Six pages** — Login, Dashboard Overview, Analytics, Alerts, Settings,
Profile/Session Activity — all routed with React Router and reachable via
a persistent sidebar.

**6. Coherent domain** — Fleet/vehicle telemetry throughout: vehicle IDs,
speed/fuel/engine-temp metrics, OK/WARN/CRITICAL status, and
UPDATE/ALERT/RECOVERY event types are consistent across the live stream,
polling payloads, UI labels, and copy.

**7. Multi-modal interactivity** — Pause/resume the live stream (Settings
and Dashboard), click a vehicle card to open a details modal, filter alerts
by severity + free-text search, sort the analytics table by column, and
adjustable threshold/poll-interval sliders in Settings — all of which
change what's rendered.

## Notes

- Data is entirely synthetic/in-memory (resets on server restart) — no
  database required, per the assessment's "dummy data" scope.
- The backend allows CORS from any origin for local dev convenience.
