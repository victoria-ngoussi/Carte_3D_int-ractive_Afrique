import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Calque de texte posé sur le ciel étoilé 3D (les étoiles sont rendues par la scène).
export default function Intro({ ready, onEnter }) {
  const rootRef = useRef(null)

  useEffect(() => {
    const q = gsap.utils.selector(rootRef)
    const tl = gsap.timeline({ delay: 0.4 })
    tl.fromTo(q('.intro-line'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power3.out' })
      .fromTo(q('.intro-title'), { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }, '-=0.5')
      .fromTo(q('.intro-sub'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.6')
      .fromTo(q('.intro-cta'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, '-=0.4')
    return () => tl.kill()
  }, [])

  const handleEnter = () => {
    if (!ready) return
    gsap.to(rootRef.current, {
      opacity: 0, y: -40, duration: 0.9, ease: 'power3.in',
      onComplete: onEnter,
    })
  }

  return (
    <div ref={rootRef} className="intro">
      <div className="intro-line" />
      <h1 className="intro-title">
        Africa<br /><em>Interactive</em>
      </h1>
      <p className="intro-sub">54 pays · Culture · Nature · Histoire · Data</p>
      <button className="btn btn-primary intro-cta" onClick={handleEnter} disabled={!ready} data-hover>
        {ready ? 'Découvrir le continent →' : 'Chargement des cartes…'}
      </button>
      <p className="intro-foot">Africa Interactive · DevS Solutions</p>
    </div>
  )
}
