export default function EmptyState({ label = 'Aucune donnée.', icon = '🦷' }) {
  return (
    <div className="glass rounded-2xl p-12 text-center anim-up">
      <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-[28px]" style={{ background: 'radial-gradient(circle at 30% 30%, #fff, rgba(167,243,208,.5))', boxShadow: '0 12px 30px rgba(15,118,110,.14)' }}>
        {icon}
      </div>
      <p className="text-[13.5px] text-ink-soft">{label}</p>
    </div>
  )
}
