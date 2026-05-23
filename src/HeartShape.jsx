// Renders one of the heart visual styles. All shapes scale with parent font-size.
// Path data is a classic heart curve; styles layer extras on top.

const HEART_PATH = 'M16 28 C16 28 4 20.5 4 12.5 C4 7.8 8 4 12.5 4 C14.6 4 16 5.5 16 5.5 C16 5.5 17.4 4 19.5 4 C24 4 28 7.8 28 12.5 C28 20.5 16 28 16 28 Z'

export function HeartShape({ style, color, glow, accent, emoji }) {
  if (style === 'emoji') {
    return <span className="heart-emoji" aria-hidden="true">{emoji}</span>
  }
  if (style === 'cluster') {
    return (
      <span className="heart-cluster" aria-hidden="true">
        <svg viewBox="0 0 32 32" className="heart-svg cluster-a">
          <path d={HEART_PATH} fill={color} />
        </svg>
        <svg viewBox="0 0 32 32" className="heart-svg cluster-b">
          <path d={HEART_PATH} fill={glow} />
        </svg>
        <svg viewBox="0 0 32 32" className="heart-svg cluster-c">
          <path d={HEART_PATH} fill={accent} />
        </svg>
      </span>
    )
  }
  return (
    <svg viewBox="0 0 32 32" className="heart-svg" aria-hidden="true">
      {style === 'puffy' && (
        <defs>
          <radialGradient id={`puffy-${color.replace('#', '')}`} cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor={accent} />
            <stop offset="55%" stopColor={glow} />
            <stop offset="100%" stopColor={color} />
          </radialGradient>
        </defs>
      )}
      {style === 'outline' ? (
        <path d={HEART_PATH} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      ) : style === 'puffy' ? (
        <path d={HEART_PATH} fill={`url(#puffy-${color.replace('#', '')})`} />
      ) : (
        <path d={HEART_PATH} fill={color} />
      )}
      {style === 'sparkle' && (
        <g>
          <circle cx="11" cy="11" r="1.4" fill={accent} />
          <circle cx="20" cy="9"  r="0.9" fill={accent} />
          <circle cx="22" cy="16" r="1.1" fill={accent} />
          <path d="M14 8 L15 10 L17 11 L15 12 L14 14 L13 12 L11 11 L13 10 Z" fill={accent} opacity="0.9" />
        </g>
      )}
      {style === 'solid' && (
        <ellipse cx="12" cy="11" rx="3" ry="2" fill={accent} opacity="0.55" />
      )}
    </svg>
  )
}
