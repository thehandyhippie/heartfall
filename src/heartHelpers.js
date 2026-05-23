// Palettes — soft, pretty, with rare gold/white accents.
const PALETTES = [
  { name: 'pink',     main: '#ff6fa5', glow: '#ffd0e0', accent: '#fff1f6' },
  { name: 'rose',     main: '#ff4d6d', glow: '#ffb3c1', accent: '#fff0f3' },
  { name: 'red',      main: '#e63946', glow: '#ffadad', accent: '#fff5f5' },
  { name: 'peach',    main: '#ff8c61', glow: '#ffd2b6', accent: '#fff5ee' },
  { name: 'coral',    main: '#ff7a85', glow: '#ffc8cf', accent: '#fff0f1' },
  { name: 'purple',   main: '#b06ad9', glow: '#e0c3fc', accent: '#f6efff' },
  { name: 'lavender', main: '#a78bfa', glow: '#d6c8ff', accent: '#f3eeff' },
  { name: 'magenta',  main: '#e056b8', glow: '#f7c8e6', accent: '#fff0f8' },
]

const RARE_PALETTES = [
  { name: 'gold',  main: '#f6c453', glow: '#ffe7a3', accent: '#fffaf0' },
  { name: 'white', main: '#ffffff', glow: '#fce7f1', accent: '#ffe6f0' },
]

export const HEART_STYLES = ['solid', 'outline', 'sparkle', 'puffy', 'cluster', 'emoji']

const EMOJI_HEARTS = ['❤️', '💗', '💖', '💕', '💝', '💜', '💞', '🩷', '🧡', '💛', '🤍']

const rand = (min, max) => Math.random() * (max - min) + min
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function createHeart(id) {
  const palette = Math.random() < 0.08 ? pick(RARE_PALETTES) : pick(PALETTES)
  const style = pick(HEART_STYLES)
  const size = Math.round(rand(28, 78))
  const depth = rand(0, 1) // 0 = far/small/slow, 1 = near/big/fast
  return {
    id,
    style,
    palette,
    color: palette.main,
    glow: palette.glow,
    accent: palette.accent,
    emoji: style === 'emoji' ? pick(EMOJI_HEARTS) : null,
    size,
    x: rand(-2, 100), // vw, slightly off-edge ok
    duration: rand(8, 16) - depth * 3, // seconds — bigger = a touch faster
    delay: 0,
    wobble: rand(20, 80) * (Math.random() < 0.5 ? -1 : 1),
    wobbleDuration: rand(2.4, 4.8),
    rotateStart: rand(-25, 25),
    rotateEnd: rand(-220, 220),
    opacity: rand(0.78, 1),
    z: Math.floor(rand(1, 20)),
  }
}

export function createBurst(id, x, y, heart) {
  const count = Math.floor(rand(14, 28))
  const particles = []
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2)
    const distance = rand(60, 180)
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance - rand(0, 40) // slight upward bias
    particles.push({
      id: i,
      dx,
      dy,
      size: Math.round(rand(10, 26)),
      rotateStart: rand(-90, 90),
      rotateEnd: rand(-540, 540),
      duration: rand(0.65, 1.15),
      delay: rand(0, 0.05),
      // Each particle picks one of the palette colors for variety.
      color: Math.random() < 0.7 ? heart.color : (Math.random() < 0.5 ? heart.glow : heart.accent),
      style: Math.random() < 0.6 ? 'solid' : 'emoji',
      emoji: heart.emoji || pick(['❤️', '💗', '💖', '💕', '💝']),
    })
  }
  return {
    id,
    x,
    y,
    palette: heart.palette,
    particles,
    duration: 1.2,
  }
}
