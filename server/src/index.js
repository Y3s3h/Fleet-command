const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/telemetry' });

// ---------------------------------------------------------------------------
// Domain: Fleet / Vehicle Telemetry Dashboard
// ---------------------------------------------------------------------------

const VEHICLE_IDS = ['TRK-104', 'TRK-207', 'TRK-311', 'VAN-052', 'VAN-089'];
const EVENT_TYPES = ['UPDATE', 'ALERT', 'RECOVERY'];
const STATUSES = ['OK', 'WARN', 'CRITICAL'];

// In-memory session store (dummy auth)
const sessions = new Map(); // token -> { username, createdAt }
const VALID_USER = { username: 'dispatcher', password: 'fleet123' };

function makeToken() {
  return 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Unauthorized. Session missing or expired.' });
  }
  // simulate 10-minute session expiry
  const session = sessions.get(token);
  if (Date.now() - session.createdAt > 10 * 60 * 1000) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
  req.session = session;
  next();
}

// -- Auth endpoints ----------------------------------------------------------

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === VALID_USER.username && password === VALID_USER.password) {
    const token = makeToken();
    sessions.set(token, { username, createdAt: Date.now() });
    return res.json({ token, username, expiresInMs: 10 * 60 * 1000 });
  }
  return res.status(401).json({ error: 'Invalid username or password.' });
});

app.post('/api/auth/logout', authMiddleware, (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.slice(7);
  sessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/auth/session', authMiddleware, (req, res) => {
  res.json({ username: req.session.username, createdAt: req.session.createdAt });
});

// -- Live telemetry state (also used to derive periodic aggregates) --------

const vehicleState = {};
VEHICLE_IDS.forEach((id) => {
  vehicleState[id] = {
    vehicleId: id,
    speed: 40 + Math.random() * 30,
    fuel: 50 + Math.random() * 40,
    engineTemp: 85 + Math.random() * 10,
    status: 'OK',
    lat: 28.6 + (Math.random() - 0.5) * 0.5,
    lng: 77.2 + (Math.random() - 0.5) * 0.5,
  };
});

const recentHistory = []; // rolling buffer of live ticks, used to build aggregates
const HISTORY_LIMIT = 300;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function tick() {
  const now = Date.now();
  const events = [];

  VEHICLE_IDS.forEach((id) => {
    const v = vehicleState[id];
    v.speed = clamp(v.speed + (Math.random() - 0.5) * 8, 0, 120);
    v.fuel = clamp(v.fuel - Math.random() * 0.3, 0, 100);
    v.engineTemp = clamp(v.engineTemp + (Math.random() - 0.5) * 3, 70, 130);
    v.lat = clamp(v.lat + (Math.random() - 0.5) * 0.01, -90, 90);
    v.lng = clamp(v.lng + (Math.random() - 0.5) * 0.01, -180, 180);

    let status = 'OK';
    let eventType = 'UPDATE';
    if (v.engineTemp > 115 || v.fuel < 10) {
      status = 'CRITICAL';
      eventType = 'ALERT';
    } else if (v.engineTemp > 100 || v.fuel < 25 || v.speed > 100) {
      status = 'WARN';
      eventType = 'ALERT';
    } else if (v.status !== 'OK' && status === 'OK') {
      eventType = 'RECOVERY';
    }
    v.status = status;

    const payload = {
      vehicleId: id,
      timestamp: now,
      speed: Number(v.speed.toFixed(1)),
      fuel: Number(v.fuel.toFixed(1)),
      engineTemp: Number(v.engineTemp.toFixed(1)),
      status,
      eventType,
      lat: Number(v.lat.toFixed(4)),
      lng: Number(v.lng.toFixed(4)),
    };
    events.push(payload);
    recentHistory.push(payload);
  });

  while (recentHistory.length > HISTORY_LIMIT) recentHistory.shift();

  const message = JSON.stringify({ type: 'telemetry_batch', timestamp: now, events });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(message);
  });
}

setInterval(tick, 2000);

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'telemetry_batch', timestamp: Date.now(), events: recentHistory.slice(-5) }));
});

// -- Periodic polling endpoints (aggregated / derived) -----------------------

let lastWindowAverages = null;

app.get('/api/dashboard/summary', authMiddleware, (req, res) => {
  const windowData = recentHistory.slice(-50);
  if (windowData.length === 0) {
    return res.json({ timestamp: Date.now(), vehicles: [], fleetAverages: null, trend: null });
  }

  const byVehicle = {};
  windowData.forEach((e) => {
    if (!byVehicle[e.vehicleId]) byVehicle[e.vehicleId] = [];
    byVehicle[e.vehicleId].push(e);
  });

  const vehicles = Object.entries(byVehicle).map(([id, arr]) => {
    const avgSpeed = arr.reduce((s, e) => s + e.speed, 0) / arr.length;
    const avgFuel = arr.reduce((s, e) => s + e.fuel, 0) / arr.length;
    const avgTemp = arr.reduce((s, e) => s + e.engineTemp, 0) / arr.length;
    const latest = arr[arr.length - 1];
    return {
      vehicleId: id,
      avgSpeed: Number(avgSpeed.toFixed(1)),
      avgFuel: Number(avgFuel.toFixed(1)),
      avgEngineTemp: Number(avgTemp.toFixed(1)),
      currentStatus: latest.status,
      distanceEstKm: Number((avgSpeed * (arr.length * 2) / 3600).toFixed(2)),
    };
  });

  const fleetAvgSpeed = vehicles.reduce((s, v) => s + v.avgSpeed, 0) / vehicles.length;
  const fleetAvgFuel = vehicles.reduce((s, v) => s + v.avgFuel, 0) / vehicles.length;
  const fleetAvgTemp = vehicles.reduce((s, v) => s + v.avgEngineTemp, 0) / vehicles.length;

  const currentAverages = {
    avgSpeed: Number(fleetAvgSpeed.toFixed(1)),
    avgFuel: Number(fleetAvgFuel.toFixed(1)),
    avgEngineTemp: Number(fleetAvgTemp.toFixed(1)),
  };

  let trend = null;
  if (lastWindowAverages) {
    trend = {
      speedDelta: Number((currentAverages.avgSpeed - lastWindowAverages.avgSpeed).toFixed(1)),
      fuelDelta: Number((currentAverages.avgFuel - lastWindowAverages.avgFuel).toFixed(1)),
      tempDelta: Number((currentAverages.avgEngineTemp - lastWindowAverages.avgEngineTemp).toFixed(1)),
    };
  }
  lastWindowAverages = currentAverages;

  res.json({
    timestamp: Date.now(),
    windowSize: windowData.length,
    vehicles,
    fleetAverages: currentAverages,
    trend,
    totalVehicles: VEHICLE_IDS.length,
    activeAlerts: vehicles.filter((v) => v.currentStatus !== 'OK').length,
  });
});

app.get('/api/dashboard/alerts', authMiddleware, (req, res) => {
  const windowData = recentHistory.slice(-80);
  const alerts = windowData
    .filter((e) => e.status !== 'OK')
    .slice(-25)
    .reverse()
    .map((e, i) => ({
      id: `${e.vehicleId}-${e.timestamp}-${i}`,
      vehicleId: e.vehicleId,
      severity: e.status,
      eventType: e.eventType,
      message:
        e.status === 'CRITICAL'
          ? e.engineTemp > 115
            ? `Engine temperature critical at ${e.engineTemp}°C`
            : `Fuel critically low at ${e.fuel}%`
          : e.engineTemp > 100
          ? `Engine temperature elevated at ${e.engineTemp}°C`
          : e.fuel < 25
          ? `Fuel low at ${e.fuel}%`
          : `Speed threshold exceeded at ${e.speed} km/h`,
      timestamp: e.timestamp,
    }));

  res.json({
    timestamp: Date.now(),
    count: alerts.length,
    alerts,
  });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Fleet telemetry server listening on port ${PORT}`);
});
