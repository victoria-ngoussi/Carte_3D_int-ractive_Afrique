import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Rosace adire (oniko) : anneaux de points et de « coutures » qui tournent lentement
// derrière le titre, comme les cercles laissés par les liens sur un tissu teint.
function Rosace() {
  const dots = (n, r, size) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    return <circle key={i} cx={200 + r * Math.cos(a)} cy={200 + r * Math.sin(a)} r={size} />
  })
  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <g className="ring-a">
        <circle cx="200" cy="200" r="196" strokeWidth=".6" strokeDasharray="5 7" opacity=".5" />
        <g fill="currentColor" stroke="none" opacity=".45">{dots(72, 184, 1.3)}</g>
        <circle cx="200" cy="200" r="170" strokeWidth=".5" opacity=".25" />
      </g>
      <g className="ring-b">
        <circle cx="200" cy="200" r="150" strokeWidth=".5" strokeDasharray="2 6" opacity=".45" />
        <g strokeWidth=".6" opacity=".35">{dots(24, 136, 4)}</g>
        <circle cx="200" cy="200" r="120" strokeWidth=".4" strokeDasharray="8 5" opacity=".25" />
      </g>
    </svg>
  )
}

// Calque de texte posé sur le ciel étoilé 3D (les étoiles sont rendues par la scène).
export default function Intro({ ready, onEnter }) {
  const rootRef = useRef(null)

  useEffect(() => {
    const q = gsap.utils.selector(rootRef)
    const tl = gsap.timeline({ delay: 0.4 })
    tl.fromTo(q('.intro-motif'), { opacity: 0, scale: 0.85 }, { opacity: 0.32, scale: 1, duration: 2.4, ease: 'power2.out' })
      .fromTo(q('.intro-kicker'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.3)
      .fromTo(q('.intro-title'), { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }, 0.5)
      .fromTo(q('.intro-sub'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.6')
      .fromTo(q('.intro-cta'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.4')
    return () => tl.kill()
  }, [])

  const handleEnter = () => {
    if (!ready) return
    const q = gsap.utils.selector(rootRef)
    gsap.to(q('.intro-motif'), { scale: 1.6, opacity: 0, duration: 1.1, ease: 'power2.in' })
    gsap.to(rootRef.current, {
      opacity: 0, y: -40, duration: 0.9, ease: 'power3.in',
      onComplete: onEnter,
    })
  }

  return (
    <div ref={rootRef} className="intro">
      <div className="intro-motif"><Rosace /></div>
      <p className="intro-kicker">54 pays · un continent</p>
      <h1 className="intro-title">
        Africa<br /><em>Interactive</em>
      </h1>
      <p className="intro-sub">Fleuves, reliefs, langues, peuples et données : l'Afrique en 3D, pays par pays.</p>
      <button className="btn btn-primary intro-cta" onClick={handleEnter} disabled={!ready} data-hover>
        {ready ? 'Découvrir le continent →' : 'Tissage de la carte…'}
      </button>
      <p className="intro-foot">Africa Interactive · DevS Solutions</p>
    </div>
  )
}
