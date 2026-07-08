import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Intro({ onEnter }) {
  const containerRef = useRef(null)
  const titleRef = useRef(null)
  const subtitleRef = useRef(null)
  const btnRef = useRef(null)
  const lineRef = useRef(null)
  const canvasRef = useRef(null)
  const frameRef = useRef(null)

  useEffect(() => {
    // Stars background
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5,
      alpha: Math.random(),
      speed: Math.random() * 0.005 + 0.001,
      phase: Math.random() * Math.PI * 2
    }))

    let t = 0
    const drawStars = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      stars.forEach(s => {
        s.alpha = 0.2 + Math.sin(t * s.speed * 100 + s.phase) * 0.4
        ctx.fillStyle = `rgba(180,220,255,${Math.max(0, s.alpha)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      })
      t += 0.016
      frameRef.current = requestAnimationFrame(drawStars)
    }
    drawStars()

    const tl = gsap.timeline({ delay: 0.3 })
    tl.fromTo(lineRef.current,
      { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power3.out' }
    )
    .fromTo(titleRef.current,
      { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }, '-=0.5'
    )
    .fromTo(subtitleRef.current,
      { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.6'
    )
    .fromTo(btnRef.current,
      { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.4'
    )

    return () => cancelAnimationFrame(frameRef.current)
  }, [])

  const handleEnter = () => {
    gsap.to(containerRef.current, {
      opacity: 0, y: -40, duration: 0.8,
      ease: 'power3.in', onComplete: onEnter
    })
  }

  return (
    <div ref={containerRef} style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#020818', gap: '2rem'
    }}>
      <canvas ref={canvasRef} style={{
        position: 'absolute', inset: 0, pointerEvents: 'none'
      }} />

      {/* Nébuleuse background */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `
          radial-gradient(ellipse 60% 40% at 20% 50%, rgba(0,80,160,0.15) 0%, transparent 70%),
          radial-gradient(ellipse 50% 60% at 80% 30%, rgba(0,60,120,0.12) 0%, transparent 70%),
          radial-gradient(ellipse 40% 50% at 60% 80%, rgba(0,100,180,0.1) 0%, transparent 70%)
        `
      }} />

      <div ref={lineRef} style={{
        width: '60px', height: '1px',
        background: 'linear-gradient(90deg, transparent, #00b4d8)',
        transformOrigin: 'left', marginBottom: '1rem',
        position: 'relative', zIndex: 1
      }} />

      <div style={{ textAlign: 'center', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
        <h1 ref={titleRef} style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(3.5rem, 10vw, 9rem)',
          fontWeight: 300, lineHeight: 0.9,
          letterSpacing: '-0.02em', color: '#e8f4ff', opacity: 0
        }}>
          Africa<br />
          <em style={{ color: '#00b4d8', fontStyle: 'italic' }}>Interactive</em>
        </h1>
      </div>

      <p ref={subtitleRef} style={{
        fontFamily: 'DM Mono, monospace', fontSize: '0.65rem',
        letterSpacing: '0.2em', color: 'rgba(0,180,216,0.6)',
        textTransform: 'uppercase', opacity: 0,
        position: 'relative', zIndex: 1
      }}>
        54 pays · Culture · Nature · Histoire · Data
      </p>

      <button
        ref={btnRef}
        onClick={handleEnter}
        data-hover
        style={{
          marginTop: '1rem', position: 'relative', zIndex: 1,
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.65rem', letterSpacing: '0.15em',
          textTransform: 'uppercase', color: '#020818',
          background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
          border: 'none', padding: '0.9rem 2rem',
          borderRadius: '2px', cursor: 'none',
          opacity: 0, transition: 'opacity 0.3s, box-shadow 0.3s',
          boxShadow: '0 0 30px rgba(0,180,216,0.3)'
        }}
        onMouseEnter={e => e.target.style.boxShadow = '0 0 50px rgba(0,180,216,0.6)'}
        onMouseLeave={e => e.target.style.boxShadow = '0 0 30px rgba(0,180,216,0.3)'}
      >
        Découvrir le continent →
      </button>

      <div style={{
        position: 'absolute', bottom: '2rem', zIndex: 1,
        fontFamily: 'DM Mono, monospace', fontSize: '0.55rem',
        letterSpacing: '0.2em', color: 'rgba(0,180,216,0.3)',
        textTransform: 'uppercase'
      }}>
        Africa Interactive · DevS Solutions · 2025
      </div>
    </div>
  )
}