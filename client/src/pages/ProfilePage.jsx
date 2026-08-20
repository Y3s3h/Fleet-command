import { useState, useEffect } from 'react';
import { UserCircle2, Clock, ShieldCheck, Info } from 'lucide-react';
import Panel from '../components/Panel';
import { useAuthStore } from '../store/authStore';

function formatDuration(ms) {
  const totalSecs = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export default function ProfilePage() {
  const { username, expiresAt } = useAuthStore();
  const [, forceTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const remaining = expiresAt ? expiresAt - Date.now() : 0;
  const low = remaining < 60000;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640 }}>
      <div>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Session Activity</div>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Dispatcher Profile</h1>
      </div>

      <Panel>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 54, height: 54, borderRadius: 14,
              background: 'var(--accent-dim)', border: '1px solid var(--accent-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 700, color: 'var(--accent-bright)',
            }}
          >
            {username?.[0]?.toUpperCase() || <UserCircle2 size={26} />}
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{username}</div>
            <div className="mono" style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Fleet dispatcher · Zone North</div>
          </div>
        </div>
      </Panel>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-hair)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', boxShadow: 'var(--shadow-sm)' }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Session status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} color="var(--status-ok)" />
            <span style={{ fontSize: 17, fontWeight: 700 }}>Active</span>
          </div>
        </div>
        <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-hair)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', boxShadow: 'var(--shadow-sm)' }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Time until expiry</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color={low ? 'var(--status-critical)' : 'var(--status-warn)'} />
            <span className="mono" style={{ fontSize: 17, fontWeight: 700, color: low ? 'var(--status-critical)' : 'var(--text-primary)' }}>
              {formatDuration(remaining)}
            </span>
          </div>
        </div>
      </div>

      <Panel title="About this session" eyebrow="Demo behavior">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <InfoLine text="Sessions are issued by the backend on login and expire automatically after 10 minutes." />
          <InfoLine text="All dashboard API calls send the session token; an expired or missing token returns 401 and signs you out." />
          <InfoLine text="Logging out immediately invalidates the token on the server." />
        </div>
      </Panel>
    </div>
  );
}

function InfoLine({ text }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <Info size={14} color="var(--text-tertiary)" style={{ marginTop: 2, flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{text}</span>
    </div>
  );
}
