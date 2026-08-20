const MAP = {
  OK: { fg: 'var(--status-ok)', bg: 'var(--status-ok-dim)', border: 'rgba(62, 207, 142, 0.28)' },
  WARN: { fg: 'var(--status-warn)', bg: 'var(--status-warn-dim)', border: 'rgba(240, 169, 78, 0.28)' },
  CRITICAL: { fg: 'var(--status-critical)', bg: 'var(--status-critical-dim)', border: 'rgba(242, 73, 92, 0.28)' },
  UPDATE: { fg: 'var(--accent-bright)', bg: 'var(--accent-dim)', border: 'var(--accent-border)' },
  ALERT: { fg: 'var(--status-critical)', bg: 'var(--status-critical-dim)', border: 'rgba(242, 73, 92, 0.28)' },
  RECOVERY: { fg: 'var(--status-ok)', bg: 'var(--status-ok-dim)', border: 'rgba(62, 207, 142, 0.28)' },
};

export default function StatusBadge({ status, dot = true }) {
  const c = MAP[status] || MAP.OK;
  return (
    <span
      className="mono"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 9px 3px 8px',
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.03em',
        color: c.fg,
        background: c.bg,
        border: `1px solid ${c.border}`,
        lineHeight: 1.4,
      }}
    >
      {dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: c.fg, flexShrink: 0 }} />}
      {status}
    </span>
  );
}
