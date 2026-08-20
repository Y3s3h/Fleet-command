import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gauge, Fuel, Thermometer, Pause, Play, X, MapPin } from 'lucide-react';
import Panel from '../components/Panel';
import MetricTile from '../components/MetricTile';
import LiveIndicator from '../components/LiveIndicator';
import StatusBadge from '../components/StatusBadge';
import { useLiveTelemetry } from '../hooks/useLiveTelemetry';
import { useSettingsStore } from '../store/settingsStore';

function timeAgo(ts) {
  if (!ts) return '—';
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 2) return 'just now';
  if (secs < 60) return `${secs}s ago`;
  return `${Math.floor(secs / 60)}m ago`;
}

export default function DashboardPage() {
  const livePaused = useSettingsStore((s) => s.livePaused);
  const togglePause = useSettingsStore((s) => s.togglePause);
  const { events, connected, lastUpdate } = useLiveTelemetry(livePaused);
  const [selected, setSelected] = useState(null);
  const [, forceTick] = useState(0);

  useMemo(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const latestByVehicle = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      if (!map[e.vehicleId] || e.timestamp > map[e.vehicleId].timestamp) map[e.vehicleId] = e;
    });
    return Object.values(map).sort((a, b) => a.vehicleId.localeCompare(b.vehicleId));
  }, [events]);

  const fleetSpeed = latestByVehicle.length
    ? (latestByVehicle.reduce((s, v) => s + v.speed, 0) / latestByVehicle.length).toFixed(1)
    : '—';
  const fleetFuel = latestByVehicle.length
    ? (latestByVehicle.reduce((s, v) => s + v.fuel, 0) / latestByVehicle.length).toFixed(1)
    : '—';
  const activeCount = latestByVehicle.filter((v) => v.status !== 'OK').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Fleet Overview</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Live Vehicle Telemetry</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="mono" style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
            Updated {timeAgo(lastUpdate)}
          </div>
          <LiveIndicator active={connected && !livePaused} label={livePaused ? 'PAUSED' : connected ? 'LIVE' : 'CONNECTING'} />
          <button onClick={togglePause} style={pauseBtnStyle}>
            {livePaused ? <Play size={13} /> : <Pause size={13} />}
            {livePaused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        <MetricTile label="Fleet Avg Speed" value={fleetSpeed} unit="km/h" accent="var(--accent-bright)" icon={Gauge} sub="Across 5 active vehicles" />
        <MetricTile label="Fleet Avg Fuel" value={fleetFuel} unit="%" accent="var(--status-ok)" icon={Fuel} sub="Rolling live average" />
        <MetricTile
          label="Active Alerts"
          value={activeCount}
          unit="vehicles"
          accent={activeCount > 0 ? 'var(--status-warn)' : 'var(--status-ok)'}
          icon={Thermometer}
          sub={activeCount > 0 ? 'Needs attention' : 'Fleet nominal'}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16, alignItems: 'start' }}>
        <Panel
          title="Vehicle Status Grid"
          eyebrow="Real-time · updates every 2s"
          right={<span className="mono" style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Click a card for detail</span>}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(154px, 1fr))', gap: 12 }}>
            {latestByVehicle.map((v) => (
              <motion.button
                key={v.vehicleId}
                onClick={() => setSelected(v)}
                whileHover={{ y: -2, borderColor: 'var(--border-focus)' }}
                whileTap={{ scale: 0.98 }}
                style={{
                  textAlign: 'left',
                  background: 'var(--bg-panel-raised)',
                  border: '1px solid var(--border-hair)',
                  borderRadius: 10,
                  padding: 14,
                  cursor: 'pointer',
                  color: 'inherit',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>{v.vehicleId}</span>
                  <StatusBadge status={v.status} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <StatRow label="Speed" value={`${v.speed} km/h`} />
                  <StatRow label="Fuel" value={`${v.fuel}%`} />
                  <StatRow label="Temp" value={`${v.engineTemp}°C`} />
                </div>
              </motion.button>
            ))}
            {latestByVehicle.length === 0 && (
              <div className="mono" style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Waiting for telemetry…</div>
            )}
          </div>
        </Panel>

        <Panel title="Event Feed" eyebrow="Raw stream" noPad>
          <div style={{ maxHeight: 440, overflowY: 'auto' }}>
            <AnimatePresence initial={false}>
              {events.slice(0, 25).map((e) => (
                <motion.div
                  key={`${e.vehicleId}-${e.timestamp}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    padding: '11px 20px',
                    borderBottom: '1px solid var(--border-hair)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <StatusBadge status={e.eventType} />
                    <span className="mono" style={{ fontSize: 12, fontWeight: 500 }}>{e.vehicleId}</span>
                  </div>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--text-tertiary)', flexShrink: 0 }}>
                    {new Date(e.timestamp).toLocaleTimeString()}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
            {events.length === 0 && (
              <div className="mono" style={{ padding: 20, fontSize: 12, color: 'var(--text-tertiary)' }}>No events yet…</div>
            )}
          </div>
        </Panel>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(6,7,10,0.65)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 380,
                background: 'var(--bg-panel)',
                border: '1px solid var(--border-hair-bright)',
                borderRadius: 16,
                padding: 24,
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 4 }}>Vehicle Detail</div>
                  <div style={{ fontSize: 21, fontWeight: 700 }}>{selected.vehicleId}</div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  style={{ background: 'var(--bg-panel-raised)', border: '1px solid var(--border-hair-bright)', borderRadius: 7, padding: 6, color: 'var(--text-secondary)' }}
                >
                  <X size={15} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <DetailRow label="Status" value={<StatusBadge status={selected.status} />} />
                <DetailRow label="Speed" value={`${selected.speed} km/h`} />
                <DetailRow label="Fuel level" value={`${selected.fuel}%`} />
                <DetailRow label="Engine temp" value={`${selected.engineTemp}°C`} />
                <DetailRow label="Coordinates" value={<span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><MapPin size={12} />{selected.lat}, {selected.lng}</span>} />
                <DetailRow label="Last event" value={selected.eventType} />
                <DetailRow label="Reported" value={new Date(selected.timestamp).toLocaleTimeString()} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatRow({ label, value }) {
  return (
    <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
      <span style={{ color: 'var(--text-tertiary)' }}>{label}</span>
      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="mono" style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}

const pauseBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '7px 13px',
  borderRadius: 8,
  border: '1px solid var(--border-hair-bright)',
  background: 'var(--bg-panel-raised)',
  color: 'var(--text-primary)',
  fontSize: 12.5,
  fontWeight: 500,
};
