import { useImperativeHandle, useRef } from 'react'
import { AFRICA } from '../data/africa.js'

// Mis à jour directement dans le DOM (pas de re-rendu React à chaque mouvement).
export default function Tooltip({ ref }) {
  const el = useRef(null)
  useImperativeHandle(ref, () => ({
    show(info) {
      const node = el.current
      if (!node) return
      if (!info) { node.classList.remove('visible'); return }
      const c = AFRICA[info.id]
      node.textContent = info.kind === 'language'
        ? `${info.name} · ${info.family}`
        : info.mode === 'globe' ? 'Afrique · cliquer pour explorer' : c?.nom ?? ''
      node.style.transform = `translate(${info.x + 18}px, ${info.y - 12}px)`
      node.classList.add('visible')
    },
  }), [])
  return <div ref={el} className="tooltip" role="status" aria-live="polite" />
}
