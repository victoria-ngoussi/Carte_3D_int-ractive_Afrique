import { useEffect, useLayoutEffect, useRef } from 'react'
import Experience from '../scene/Experience.js'

// Monte la scène Three.js une seule fois et expose l'instance via `expRef`.
// Les callbacks passent par une ref pour toujours lire leur dernière version.
export default function Stage({ expRef, ...callbacks }) {
  const mountRef = useRef(null)
  const cbRef = useRef(callbacks)
  useLayoutEffect(() => { cbRef.current = callbacks })

  useEffect(() => {
    const exp = new Experience(mountRef.current, {
      onHover: info => cbRef.current.onHover?.(info),
      onSelect: id => cbRef.current.onSelect?.(id),
      onRequestAfrica: () => cbRef.current.onRequestAfrica?.(),
    })
    expRef.current = exp
    if (import.meta.env.DEV) window.__exp = exp // inspection en développement
    let alive = true
    exp.load()
      .then(() => alive && cbRef.current.onReady?.())
      .catch(err => alive && cbRef.current.onError?.(err))
    return () => {
      alive = false
      exp.dispose()
      expRef.current = null
    }
  }, [expRef])

  return <div ref={mountRef} className="stage" />
}
