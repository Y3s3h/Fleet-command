import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Panel from '../components/Panel';
import { usePolling } from '../hooks/usePolling';
import { useSettingsStore } from '../store/settingsStore';

function timeAgo(ts) {
  if (!ts) return '—';
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 2) return 'just now';
  if (secs < 60) return `${secs}s ago`;
  return `${Math.floor(secs / 60)}m ago`;
}

function TrendChip({ delta, suffix = '' }) {
  if (delta === null || delta === undefined) return <span className="mono" style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>—</span>;
  const flat = Math.abs(delta) < 0.05;
  const up = delta > 0;
  const Icon = flat ? Minus : up ? TrendingUp : TrendingDown;
  const color = flat ? 'var(--text-tertiary)' : up ? 'var(--status-warn)' : 'var(--accent-bright)';
  return (
    <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 600, color }}>
      <Icon size={13} />
      {delta > 0 ? '+' : ''}{delta}{suffix}
    </span>
  );
}

export default function AnalyticsPage() {
  const pollIntervalMs = useSettingsStore((s) => s.pollIntervalMs);
  const [sortBy, setSortBy] = useState('vehicleId');
  const { data, lastUpdated, error, loading } = usePolling('/api/dashboard/summary', pollIntervalMs);

  const vehicles = useMemo(() => {
    const list = data?.vehicles ? [...data.vehicles] : [];
    list.sort((a, b) => (sortBy === 'vehicleId' ? a.vehicleId.localeCompare(b.vehicleId) : b[sortBy] - a[sortBy]));
    return list;
  }, [data, sortBy]);

  const chartData = vehicles.map((v) => ({ name: v.vehicleId, speed: v.avgSpeed, fuel: v.avgFuel }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Analytics &amp; Trends</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Fleet Aggregates</h1>
        </div>
        <div className="mono" style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
          Updated {timeAgo(lastUpdated)} · every {pollIntervalMs / 1000}s
        </div>
      </div>

      {error && <div className="mono" style={{ fontSize: 12, color: 'var(--status-critical)' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        <StatCard label="Fleet avg speed" value={data?.fleetAverages ? `${data.fleetAverages.avgSpeed}` : '—'} unit="km/h" trend={<TrendChip delta={data?.trend?.speedDelta} suffix=" km/h" />} />
        <StatCard label="Fleet avg fuel" value={data?.fleetAverages ? `${data.fleetAverages.avgFuel}` : '—'} unit="%" trend={<TrendChip delta={data?.trend?.fuelDelta} suffix="%" />} />
        <StatCard label="Fleet avg engine temp" value={data?.fleetAverages ? `${data.fleetAverages.avgEngineTemp}` : '—'} unit="°C" trend={<TrendChip delta={data?.trend?.tempDelta} suffix="°C" />} />
      </div>

      <Panel title="Average Speed by Vehicle" eyebrow="Derived from windowed telemetry">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barCategoryGap="28%">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hair)" vertical={false} />
            <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={11} tickLine={false} axisLine={{ stroke: 'var(--border-hair)' }} />
            <YAxis stroke="var(--text-tertiary)" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ fill: 'var(--bg-panel-raised)' }}
              contentStyle={{ background: 'var(--bg-panel-raised)', border: '1px solid var(--border-hair-bright)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: 4 }}
            />
            <Bar dataKey="speed" fill="var(--accent)" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel
        title="Vehicle Summary"
        eyebrow="Sortable table"
        right={
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={selectStyle}>
            <option value="vehicleId">Sort: Vehicle ID</option>
            <option value="avgSpeed">Sort: Avg Speed</option>
            <option value="avgFuel">Sort: Avg Fuel</option>
            <option value="avgEngineTemp">Sort: Avg Temp</option>
          </select>
        }
        noPad
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-hair)' }}>
              {['Vehicle', 'Avg Speed', 'Avg Fuel', 'Avg Temp', 'Est. Distance', 'Status'].map((h) => (
                <th key={h} className="eyebrow" style={{ textAlign: 'left', padding: '11px 20px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v, i) => (
              <tr
                key={v.vehicleId}
                style={{
                  borderBottom: '1px solid var(--border-hair)',
                  background: i % 2 === 1 ? 'var(--bg-inset)' : 'transparent',
                }}
              >
                <td className="mono" style={{ padding: '11px 20px', fontWeight: 600 }}>{v.vehicleId}</td>
                <td className="mono" style={{ padding: '11px 20px', color: 'var(--text-secondary)' }}>{v.avgSpeed} km/h</td>
                <td className="mono" style={{ padding: '11px 20px', color: 'var(--text-secondary)' }}>{v.avgFuel}%</td>
                <td className="mono" style={{ padding: '11px 20px', color: 'var(--text-secondary)' }}>{v.avgEngineTemp}°C</td>
                <td className="mono" style={{ padding: '11px 20px', color: 'var(--text-secondary)' }}>{v.distanceEstKm} km</td>
                <td style={{ padding: '11px 20px' }}>{v.currentStatus}</td>
              </tr>
            ))}
            {vehicles.length === 0 && !loading && (
              <tr><td className="mono" style={{ padding: 20, color: 'var(--text-tertiary)' }}>No data yet.</td></tr>
            )}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

function StatCard({ label, value, unit, trend }) {
  return (
    <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-hair)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span className="eyebrow">{label}</span>
        {trend}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span className="mono" style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>{value}</span>
        <span className="mono" style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>{unit}</span>
      </div>
    </div>
  );
}

const selectStyle = {
  background: 'var(--bg-panel-raised)',
  border: '1px solid var(--border-hair-bright)',
  color: 'var(--text-primary)',
  borderRadius: 7,
  padding: '7px 10px',
  fontSize: 12,
};
