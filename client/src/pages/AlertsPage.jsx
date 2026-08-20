import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShieldCheck } from 'lucide-react';
import Panel from '../components/Panel';
import StatusBadge from '../components/StatusBadge';
import { usePolling } from '../hooks/usePolling';
import { useSettingsStore } from '../store/settingsStore';

export default function AlertsPage() {
  const pollIntervalMs = useSettingsStore((s) => s.pollIntervalMs);
  const { data, lastUpdated, error } = usePolling('/api/dashboard/alerts', pollIntervalMs);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  const alerts = data?.alerts || [];

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      const matchesSeverity = severityFilter === 'ALL' || a.severity === severityFilter;
      const matchesQuery =
        query.trim() === '' ||
        a.vehicleId.toLowerCase().includes(query.toLowerCase()) ||
        a.message.toLowerCase().includes(query.toLowerCase());
      return matchesSeverity && matchesQuery;
    });
  }, [alerts, severityFilter, query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Alerts &amp; Events</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Threshold Alerts</h1>
        </div>
        <div className="mono" style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
          {data ? `${data.count} active in window` : '—'}
        </div>
      </div>

      {error && <div className="mono" style={{ fontSize: 12, color: 'var(--status-critical)' }}>{error}</div>}

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220, maxWidth: 320 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 10, color: 'var(--text-tertiary)' }} />
          <input
            placeholder="Search vehicle or message…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 34px',
              borderRadius: 8,
              border: '1px solid var(--border-hair-bright)',
              background: 'var(--bg-panel)',
              color: 'var(--text-primary)',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['ALL', 'WARN', 'CRITICAL'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.01em',
                border: `1px solid ${severityFilter === sev ? 'var(--accent-border)' : 'var(--border-hair-bright)'}`,
                background: severityFilter === sev ? 'var(--accent-dim)' : 'var(--bg-panel)',
                color: severityFilter === sev ? 'var(--accent-bright)' : 'var(--text-secondary)',
              }}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <Panel title="Alert Log" eyebrow={`Updated ${lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : '—'}`} noPad>
        <div style={{ maxHeight: 540, overflowY: 'auto' }}>
          <AnimatePresence initial={false}>
            {filtered.map((a) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--border-hair)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <StatusBadge status={a.severity} />
                  <div style={{ minWidth: 0 }}>
                    <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{a.vehicleId}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{a.message}</div>
                  </div>
                </div>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-tertiary)', flexShrink: 0 }}>
                  {new Date(a.timestamp).toLocaleTimeString()}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center' }}>
              <div
                style={{
                  width: 40, height: 40, borderRadius: 10, background: 'var(--status-ok-dim)',
                  border: '1px solid rgba(62,207,142,0.28)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', margin: '0 auto 12px',
                }}
              >
                <ShieldCheck size={18} color="var(--status-ok)" />
              </div>
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>
                No alerts match the current filters. Fleet is nominal.
              </div>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
