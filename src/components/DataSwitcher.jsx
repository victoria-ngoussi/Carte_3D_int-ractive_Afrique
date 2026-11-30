import { LAYERS } from '../data/layers.js'

export default function DataSwitcher({ activeData, setActiveData, layer, shifted }) {
  return (
    <div className={`switcher-wrap fade-in ${shifted ? 'shifted' : ''}`}>
      <div className="switcher" role="tablist" aria-label="Calque de données">
        {LAYERS.map(opt => (
          <button
            key={opt.id}
            role="tab"
            aria-selected={activeData === opt.id}
            className={activeData === opt.id ? 'active' : ''}
            onClick={() => setActiveData(opt.id)}
            data-hover
          >
            {opt.label}
          </button>
        ))}
      </div>
      {layer && (
        <div className="legend">
          <span>{layer.fmt(layer.min)}</span>
          <i style={{ background: `linear-gradient(90deg, ${layer.palette.join(',')})` }} />
          <span>{layer.fmt(layer.max)}</span>
          <small>{layer.note} · relief proportionnel · Banque mondiale</small>
        </div>
      )}
    </div>
  )
}
