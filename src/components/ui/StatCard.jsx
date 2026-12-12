const TONES = {
  default: { color: 'var(--turquoise-deep)', glow: 'rgba(20,184,166,.24)', tile: 'linear-gradient(135deg,#2DD4BF,#0F766E)' },
  warn: { color: '#B45309', glow: 'rgba(245,158,11,.24)', tile: 'linear-gradient(135deg,#FBBF24,#D97706)' },
  danger: { color: '#B91C1C', glow: 'rgba(220,38,38,.18)', tile: 'linear-gradient(135deg,#F87171,#B91C1C)' },
  good: { color: '#15803D', glow: 'rgba(34,197,94,.22)', tile: 'linear-gradient(135deg,#4ADE80,#15803D)' },
}

export default function StatCard({ label, value, sub, tone = 'default', icon: Icon }) {
  const t = TONES[tone] || TONES.default
  return (
    <div className="stat-card glass rounded-2xl p-4 sm:p-5" style={{ '--stat-glow': t.glow }}>
      <div className="flex items-start justify-between gap-2 relative z-[1]">
        <p className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-soft">{label}</p>
        {Icon && (
          <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0" style={{ background: t.tile, boxShadow: '0 8px 16px rgba(15,118,110,.2)' }}>
            <Icon size={15} />
          </span>
        )}
      </div>
      <p className="display text-[24px] sm:text-[26px] font-extrabold mt-2 relative z-[1]" style={{ color: t.color }}>
        {value}
      </p>
      {sub && <p className="text-[11.5px] text-ink-soft mt-1 relative z-[1]">{sub}</p>}
    </div>
  )
}
