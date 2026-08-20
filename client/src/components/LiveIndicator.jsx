import { motion } from 'framer-motion';

export default function LiveIndicator({ active = true, label = 'LIVE' }) {
  const color = active ? 'var(--status-critical)' : 'var(--text-disabled)';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        padding: '5px 10px 5px 8px',
        borderRadius: 999,
        background: active ? 'var(--status-critical-dim)' : 'var(--bg-panel-raised)',
        border: `1px solid ${active ? 'rgba(242, 73, 92, 0.28)' : 'var(--border-hair-bright)'}`,
      }}
    >
      <span style={{ position: 'relative', width: 8, height: 8, display: 'inline-block' }}>
        <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: color }} />
        {active && (
          <motion.span
            style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: color }}
            animate={{ scale: [1, 2.4], opacity: [0.55, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
      </span>
      <span className="mono" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color }}>
        {label}
      </span>
    </div>
  );
}
