import Panel from '../components/Panel';
import { useSettingsStore } from '../store/settingsStore';

export default function SettingsPage() {
  const {
    livePaused, togglePause, pollIntervalMs, setPollInterval,
    speedThreshold, setSpeedThreshold, tempThreshold, setTempThreshold,
  } = useSettingsStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640 }}>
      <div>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Preferences</div>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Console Settings</h1>
      </div>

      <Panel title="Live Stream" eyebrow="Real-time ingestion">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 3 }}>Live updates</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Pause or resume the telemetry stream on the overview page.</div>
          </div>
          <Toggle checked={!livePaused} onChange={togglePause} />
        </div>
      </Panel>

      <Panel title="Polling Interval" eyebrow="Periodic fetch">
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          How often Analytics and Alerts pages refresh from the backend.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <input
            type="range"
            min={5000}
            max={15000}
            step={1000}
            value={pollIntervalMs}
            onChange={(e) => setPollInterval(Number(e.target.value))}
            style={{ flex: 1, accentColor: 'var(--accent)' }}
          />
          <span
            className="mono"
            style={{
              fontSize: 13, fontWeight: 700, color: 'var(--accent-bright)', width: 50, textAlign: 'right',
              background: 'var(--accent-dim)', border: '1px solid var(--accent-border)', borderRadius: 6, padding: '4px 0',
            }}
          >
            {pollIntervalMs / 1000}s
          </span>
        </div>
      </Panel>

      <Panel title="Alert Thresholds" eyebrow="Console display thresholds">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
              <span style={{ fontWeight: 500 }}>Speed threshold</span>
              <span className="mono" style={{ color: 'var(--status-warn)', fontWeight: 700 }}>{speedThreshold} km/h</span>
            </div>
            <input
              type="range" min={60} max={120} step={5}
              value={speedThreshold}
              onChange={(e) => setSpeedThreshold(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--status-warn)' }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
              <span style={{ fontWeight: 500 }}>Engine temp threshold</span>
              <span className="mono" style={{ color: 'var(--status-critical)', fontWeight: 700 }}>{tempThreshold}°C</span>
            </div>
            <input
              type="range" min={90} max={130} step={2}
              value={tempThreshold}
              onChange={(e) => setTempThreshold(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--status-critical)' }}
            />
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--text-tertiary)', paddingTop: 4, borderTop: '1px solid var(--border-hair)' }}>
            Note: thresholds visually annotate this console. Server-side alerting uses its own fixed thresholds for this demo.
          </div>
        </div>
      </Panel>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 42, height: 24, borderRadius: 999,
        border: `1px solid ${checked ? 'var(--accent-border)' : 'var(--border-hair-bright)'}`,
        background: checked ? 'var(--accent-dim)' : 'var(--bg-panel-raised)',
        position: 'relative', transition: 'all 0.2s ease', flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute', top: 2, left: checked ? 20 : 2,
          width: 18, height: 18, borderRadius: '50%',
          background: checked ? 'var(--accent)' : 'var(--text-tertiary)',
          transition: 'all 0.2s ease',
        }}
      />
    </button>
  );
}
