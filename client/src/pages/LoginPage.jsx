import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, ArrowRight, Activity, Radio, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const [username, setUsername] = useState('dispatcher');
  const [password, setPassword] = useState('fleet123');
  const navigate = useNavigate();
  const { login, loading, error, isAuthenticated, sessionExpired } = useAuthStore();

  if (isAuthenticated()) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(username, password);
    if (ok) navigate('/dashboard', { replace: true });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Left: brand panel */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          background: 'var(--bg-panel)',
          borderRight: '1px solid var(--border-hair)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(var(--border-hair) 1px, transparent 1px), linear-gradient(90deg, var(--border-hair) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 700px 500px at 20% 20%, black 0%, transparent 70%)',
            opacity: 0.6,
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: 'linear-gradient(135deg, var(--accent), #4b57d6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Truck size={16} color="#0a0b10" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: 15, fontWeight: 700 }}>Fleet Command</span>
        </div>

        <div style={{ position: 'relative', maxWidth: 440 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Dispatch Console</div>
          <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: 16 }}>
            Real-time visibility into every vehicle in your fleet.
          </h1>
          <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 28 }}>
            Live telemetry, threshold alerts, and fleet-wide trends — streamed
            straight from the road to your console.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <FeatureRow icon={Activity} text="Live speed, fuel, and engine telemetry" />
            <FeatureRow icon={Radio} text="Sub-3-second push updates, no refresh" />
            <FeatureRow icon={ShieldCheck} text="Session-protected dispatcher access" />
          </div>
        </div>

        <div className="mono" style={{ fontSize: 11, color: 'var(--text-tertiary)', position: 'relative' }}>
          © 2026 Fleet Command · Internal Dispatch Tooling
        </div>
      </div>

      {/* Right: form panel */}
      <div style={{ width: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{ width: '100%', maxWidth: 340 }}
        >
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Sign in</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Enter your dispatcher credentials to continue.</p>
          </div>

          {sessionExpired && (
            <div
              className="mono"
              style={{
                fontSize: 12,
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--status-warn-dim)',
                border: '1px solid rgba(240,169,78,0.3)',
                color: 'var(--status-warn)',
                marginBottom: 18,
              }}
            >
              Your session expired. Please sign in again.
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-secondary)' }}>Username</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={inputStyle}
                autoComplete="username"
                onFocus={(e) => (e.target.style.boxShadow = 'var(--shadow-focus)', e.target.style.borderColor = 'var(--accent)')}
                onBlur={(e) => (e.target.style.boxShadow = 'none', e.target.style.borderColor = 'var(--border-hair-bright)')}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-secondary)' }}>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                autoComplete="current-password"
                onFocus={(e) => (e.target.style.boxShadow = 'var(--shadow-focus)', e.target.style.borderColor = 'var(--accent)')}
                onBlur={(e) => (e.target.style.boxShadow = 'none', e.target.style.borderColor = 'var(--border-hair-bright)')}
              />
            </label>

            {error && (
              <div className="mono" style={{ fontSize: 12, color: 'var(--status-critical)' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 8,
                padding: '11px 16px',
                borderRadius: 9,
                border: 'none',
                background: 'var(--accent)',
                color: '#0a0b10',
                fontWeight: 600,
                fontSize: 13.5,
                opacity: loading ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 14px rgba(109,123,255,0.28)',
                transition: 'transform 0.1s ease',
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.98)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>

          <div
            className="mono"
            style={{
              marginTop: 22,
              fontSize: 11,
              color: 'var(--text-tertiary)',
              padding: '10px 12px',
              borderRadius: 8,
              background: 'var(--bg-panel)',
              border: '1px solid var(--border-hair)',
            }}
          >
            Demo credentials — dispatcher / fleet123
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function FeatureRow({ icon: Icon, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: 6,
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={12} color="var(--accent-bright)" />
      </div>
      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{text}</span>
    </div>
  );
}

const inputStyle = {
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--border-hair-bright)',
  background: 'var(--bg-panel)',
  color: 'var(--text-primary)',
  fontSize: 13.5,
  outline: 'none',
  transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
};
