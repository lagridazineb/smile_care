export const TOOTH_PATH =
  'M20 6c-4.5 0-7 2.6-9.4 2.6C7.4 8.6 5 11.8 5 16.4c0 6.7 3.3 12.3 5.6 16.4 1.1 1.9 2.1 3.6 3.7 3.6 1.8 0 2.2-2.4 2.9-5.4.6-2.6 1.3-5.6 2.8-5.6s2.2 3 2.8 5.6c.7 3 1.1 5.4 2.9 5.4 1.6 0 2.6-1.7 3.7-3.6C31.7 28.7 35 23.1 35 16.4c0-4.6-2.4-7.8-5.6-7.8C27 8.6 24.5 6 20 6z'

/** Pastille de marque : dent blanche sur dégradé turquoise. */
export function LogoMark({ size = 34 }) {
  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{
        width: size, height: size, borderRadius: size * 0.32,
        background: 'linear-gradient(135deg,#2DD4BF,#0F766E)',
        boxShadow: '0 8px 18px rgba(15,118,110,.35), 0 1px 0 rgba(255,255,255,.45) inset',
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 40 40" fill="none">
        <path d={TOOTH_PATH} fill="#fff" />
      </svg>
    </span>
  )
}
