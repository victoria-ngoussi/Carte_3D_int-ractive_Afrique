import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef = useRef(null)
  const circleRef = useRef(null)
  const pos = useRef({ x: 0, y: 0 })
  const delayed = useRef({ x: 0, y: 0 })
  const rafRef = useRef(null)

  useEffect(() => {
    const dot = dotRef.current
    const circle = circleRef.current

    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY }
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }

    const animate = () => {
      delayed.current.x += (pos.current.x - delayed.current.x) * 0.08
      delayed.current.y += (pos.current.y - delayed.current.y) * 0.08
      circle.style.transform = `translate(${delayed.current.x}px, ${delayed.current.y}px)`
      rafRef.current = requestAnimationFrame(animate)
    }

    // Délégation : fonctionne aussi pour les boutons qui apparaissent plus tard.
    const onOver = (e) => {
      const hit = e.target.closest?.('a, button:not(:disabled), [data-hover]')
      circle.classList.toggle('hovered', Boolean(hit))
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseover', onOver)
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <>
      <style>{`
        #cursor-dot {
          position: fixed;
          top: -4px; left: -4px;
          width: 8px; height: 8px;
          background: #efe7d4;
          box-shadow: 0 0 10px rgba(63,109,255,.9);
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          will-change: transform;
        }
        #cursor-circle {
          position: fixed;
          top: -20px; left: -20px;
          width: 40px; height: 40px;
          border: 1px dashed rgba(239,231,212,0.45);
          border-radius: 50%;
          pointer-events: none;
          z-index: 9998;
          will-change: transform;
          transition: width 0.3s ease, height 0.3s ease,
                      top 0.3s ease, left 0.3s ease,
                      border-color 0.3s ease, background 0.3s ease;
        }
        @media (hover: none) { #cursor-dot, #cursor-circle { display: none; } }
        body.cursor-country #cursor-circle,
        #cursor-circle.hovered {
          width: 64px; height: 64px;
          top: -32px; left: -32px;
          border-color: #8fd8ff;
          background: rgba(63,109,255,0.12);
        }
      `}</style>
      <div id="cursor-dot" ref={dotRef} />
      <div id="cursor-circle" ref={circleRef} />
    </>
  )
}