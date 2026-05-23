import { useCallback, useEffect, useRef, useState } from 'react'
import { createBurst, createHeart } from './heartHelpers'
import { HeartShape } from './HeartShape'

const MAX_HEARTS = 70
const MAX_BURSTS = 14
const SPAWN_MS = 320

export default function App() {
  const [hearts, setHearts] = useState([])
  const [bursts, setBursts] = useState([])
  const [score, setScore] = useState(() => {
    const stored = Number(localStorage.getItem('heartfall.score'))
    return Number.isFinite(stored) ? stored : 0
  })
  const [soundOn, setSoundOn] = useState(false)
  const heartIdRef = useRef(1)
  const burstIdRef = useRef(1)
  const audioCtxRef = useRef(null)

  // Persist score.
  useEffect(() => {
    localStorage.setItem('heartfall.score', String(score))
  }, [score])

  // Spawn loop — interval-driven, capped, paused when tab hidden.
  useEffect(() => {
    let cancelled = false
    let timer = null

    const tick = () => {
      if (cancelled) return
      if (document.visibilityState === 'visible') {
        setHearts((prev) => {
          if (prev.length >= MAX_HEARTS) return prev
          // Sometimes spawn two at once for a richer feel.
          const next = [...prev, createHeart(heartIdRef.current++)]
          if (Math.random() < 0.35 && next.length < MAX_HEARTS) {
            next.push(createHeart(heartIdRef.current++))
          }
          return next
        })
      }
      timer = setTimeout(tick, SPAWN_MS + Math.random() * 220)
    }

    // Prime a few hearts immediately so the screen isn't empty.
    setHearts((prev) => {
      const seed = []
      for (let i = 0; i < 12; i++) seed.push(createHeart(heartIdRef.current++))
      return [...prev, ...seed]
    })
    timer = setTimeout(tick, SPAWN_MS)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  const playPop = useCallback(() => {
    if (!soundOn) return
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === 'suspended') ctx.resume()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.connect(gain)
      gain.connect(ctx.destination)
      const start = ctx.currentTime
      const freq = 520 + Math.random() * 380
      osc.frequency.setValueAtTime(freq, start)
      osc.frequency.exponentialRampToValueAtTime(180, start + 0.16)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)
      osc.start(start)
      osc.stop(start + 0.2)
    } catch {
      // best-effort — never break the toy if audio fails
    }
  }, [soundOn])

  const popHeart = useCallback(
    (heart, clientX, clientY) => {
      setHearts((prev) => prev.filter((h) => h.id !== heart.id))
      setBursts((prev) => {
        const next = [...prev, createBurst(burstIdRef.current++, clientX, clientY, heart)]
        // Cap to avoid runaway particle count.
        return next.length > MAX_BURSTS ? next.slice(next.length - MAX_BURSTS) : next
      })
      setScore((s) => s + 1)
      playPop()
    },
    [playPop],
  )

  const onPointer = useCallback(
    (heart) => (event) => {
      event.preventDefault()
      event.stopPropagation()
      const target = event.currentTarget
      const rect = target.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      popHeart(heart, cx, cy)
    },
    [popHeart],
  )

  const removeHeart = useCallback((id) => {
    setHearts((prev) => prev.filter((h) => h.id !== id))
  }, [])

  const removeBurst = useCallback((id) => {
    setBursts((prev) => prev.filter((b) => b.id !== id))
  }, [])

  const handleReset = useCallback(() => setScore(0), [])

  return (
    <div className="app">
      <div className="bg-gradient" />
      <div className="bg-blobs">
        <span className="blob blob-a" />
        <span className="blob blob-b" />
        <span className="blob blob-c" />
      </div>

      <header className="ui">
        <div className="title">
          <span className="title-icon" aria-hidden="true">💖</span>
          <h1>Heartfall</h1>
        </div>
        <div className="counter" aria-live="polite">
          <span className="score">{score.toLocaleString()}</span>
          <span className="label">popped</span>
        </div>
        <div className="controls">
          <button
            type="button"
            className="ctrl"
            onClick={() => setSoundOn((v) => !v)}
            aria-pressed={soundOn}
            title={soundOn ? 'Mute' : 'Unmute'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
          <button type="button" className="ctrl ctrl-reset" onClick={handleReset} title="Reset counter">
            reset
          </button>
        </div>
      </header>

      <div className="play-area" aria-label="Falling hearts. Tap them to pop.">
        {hearts.map((h) => (
          <FallingHeart key={h.id} heart={h} onPop={onPointer(h)} onEnd={() => removeHeart(h.id)} />
        ))}
        {bursts.map((b) => (
          <Burst key={b.id} burst={b} onEnd={() => removeBurst(b.id)} />
        ))}
      </div>

      <footer className="footnote">tap the hearts · they pop · that's it</footer>
    </div>
  )
}

function FallingHeart({ heart, onPop, onEnd }) {
  const style = {
    left: `${heart.x}vw`,
    fontSize: `${heart.size}px`,
    color: heart.color,
    opacity: heart.opacity,
    zIndex: heart.z,
    '--fall-duration': `${heart.duration}s`,
    '--wobble-duration': `${heart.wobbleDuration}s`,
    '--wobble': `${heart.wobble}px`,
    '--rotate-start': `${heart.rotateStart}deg`,
    '--rotate-end': `${heart.rotateEnd}deg`,
    '--glow': heart.glow,
  }
  return (
    <button
      type="button"
      className={`heart heart--${heart.style}`}
      style={style}
      onPointerDown={onPop}
      onAnimationEnd={(e) => {
        if (e.animationName === 'fall') onEnd()
      }}
      aria-label="pop heart"
    >
      <HeartShape
        style={heart.style}
        color={heart.color}
        glow={heart.glow}
        accent={heart.accent}
        emoji={heart.emoji}
      />
    </button>
  )
}

function Burst({ burst, onEnd }) {
  const endedRef = useRef(0)
  const total = burst.particles.length

  const handleEnd = () => {
    endedRef.current += 1
    if (endedRef.current >= total) onEnd()
  }

  return (
    <div className="burst" style={{ left: burst.x, top: burst.y }} aria-hidden="true">
      {burst.particles.map((p) => {
        const style = {
          color: p.color,
          fontSize: `${p.size}px`,
          '--dx': `${p.dx}px`,
          '--dy': `${p.dy}px`,
          '--rotate-start': `${p.rotateStart}deg`,
          '--rotate-end': `${p.rotateEnd}deg`,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
        }
        return (
          <span key={p.id} className="particle" style={style} onAnimationEnd={handleEnd}>
            {p.style === 'emoji' ? (
              <span className="particle-emoji">{p.emoji}</span>
            ) : (
              <svg viewBox="0 0 32 32" className="particle-svg">
                <path
                  d="M16 28 C16 28 4 20.5 4 12.5 C4 7.8 8 4 12.5 4 C14.6 4 16 5.5 16 5.5 C16 5.5 17.4 4 19.5 4 C24 4 28 7.8 28 12.5 C28 20.5 16 28 16 28 Z"
                  fill="currentColor"
                />
              </svg>
            )}
          </span>
        )
      })}
    </div>
  )
}
