import languages from '../data/generated/languages.json'
import geoMeta from '../data/generated/geo-meta.json'
import { FAMILY_COLORS, EXAGGERATION, HYPSO } from '../scene/overlays.js'

const ICONS = {
  rivers: <path d="M2 6c2-2 4 2 6 0s4 2 6 0M2 10c2-2 4 2 6 0s4 2 6 0" />,
  relief: <path d="M1 13l4.5-7 3 4 2-3 4.5 6z" />,
  languages: <><circle cx="4" cy="5" r="1.6" /><circle cx="11" cy="4" r="1.6" /><circle cx="7.5" cy="10" r="1.6" /><circle cx="13" cy="11" r="1.6" /></>,
}

const LAYERS = [
  { id: 'rivers', label: 'Fleuves & lacs' },
  { id: 'relief', label: 'Relief' },
  { id: 'languages', label: 'Langues' },
]

const fmt = new Intl.NumberFormat('fr-FR')

export default function LayersPanel({ overlays, loading, onToggle, langFilter, setLangFilter }) {
  const maxElev = 4000
  const hypso = `linear-gradient(90deg, ${HYPSO.map(([m, c]) => `${c} ${(m / 4000) * 100}%`).join(', ')})`
  return (
    <aside className="layers cloth cloth-sewn fade-in" aria-label="Couches de la carte">
      <p className="layers-title">Couches</p>
      {LAYERS.map(l => (
        <button
          key={l.id}
          className={`layer-btn ${overlays[l.id] ? 'on' : ''}`}
          aria-pressed={overlays[l.id]}
          onClick={() => onToggle(l.id)}
          data-hover
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">{ICONS[l.id]}</svg>
          <span>{l.label}</span>
          {loading[l.id] && <i className="layer-loading" aria-label="chargement" />}
        </button>
      ))}

      {overlays.relief && (
        <div className="layer-legend">
          <i className="hypso" style={{ background: hypso }} />
          <div className="hypso-labels"><span>0 m</span><span>{fmt.format(maxElev)} m et +</span></div>
          <small>Relief exagéré ×{EXAGGERATION} · {geoMeta.sources.relief}</small>
        </div>
      )}

      {overlays.languages && (
        <div className="layer-legend">
          <ul className="families">
            {languages.families.map((f, i) => (
              <li key={f.id}>
                <button
                  className={langFilter === i ? 'active' : langFilter >= 0 ? 'dim' : ''}
                  onClick={() => setLangFilter(langFilter === i ? -1 : i)}
                  aria-pressed={langFilter === i}
                  data-hover
                >
                  <i style={{ background: FAMILY_COLORS[i] }} />
                  <span>{f.nom}</span>
                  <b>{fmt.format(f.count)}</b>
                </button>
              </li>
            ))}
          </ul>
          <small>
            {fmt.format(languages.langs.length)} langues · clique une famille pour l'isoler · Glottolog (CC BY 4.0)
          </small>
        </div>
      )}

      {overlays.rivers && (
        <div className="layer-legend">
          <small>Fleuves et lacs · Natural Earth</small>
        </div>
      )}
    </aside>
  )
}
