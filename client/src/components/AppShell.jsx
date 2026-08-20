import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutGrid, LineChart, Siren, Settings, UserCircle2, Truck, LogOut, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/alerts', label: 'Alerts', icon: Siren },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/profile', label: 'Session', icon: UserCircle2 },
];

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const username = useAuthStore((s) => s.username);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          background: 'var(--bg-panel)',
          borderRight: '1px solid var(--border-hair)',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 12px',
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px 22px' }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'linear-gradient(135deg, var(--accent), #4b57d6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(109,123,255,0.35)',
            }}
          >
            <Truck size={15} color="#0a0b10" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: '-0.01em' }}>Fleet Command</div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--text-tertiary)', letterSpacing: '0.04em' }}>
              v1.0 · dispatch
            </div>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
          <div className="eyebrow" style={{ padding: '0 10px', marginBottom: 6 }}>Menu</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 10px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--bg-panel-hover)' : 'transparent',
                transition: 'background 0.12s ease, color 0.12s ease',
                position: 'relative',
              })}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        left: -12,
                        top: '20%',
                        bottom: '20%',
                        width: 3,
                        borderRadius: 3,
                        background: 'var(--accent)',
                      }}
                    />
                  )}
                  <Icon size={16} strokeWidth={2} color={isActive ? 'var(--accent-bright)' : 'currentColor'} />
                  {label}
                  {isActive && <ChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--text-tertiary)' }} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border-hair)', paddingTop: 12, marginTop: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 10px',
              marginBottom: 8,
              borderRadius: 8,
              background: 'var(--bg-panel-raised)',
              border: '1px solid var(--border-hair)',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: 'var(--accent-dim)',
                border: '1px solid var(--accent-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--accent-bright)',
                flexShrink: 0,
              }}
            >
              {username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {username}
              </div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Dispatcher</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              width: '100%',
              padding: '9px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontSize: 13,
              fontWeight: 500,
              transition: 'background 0.12s ease, color 0.12s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--status-critical-dim)';
              e.currentTarget.style.color = 'var(--status-critical)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, padding: '32px 40px', maxWidth: 1400 }}>{children}</main>
    </div>
  );
}
