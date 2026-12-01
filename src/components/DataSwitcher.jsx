import { LAYERS } from '../data/layers.js'

export default function DataSwitcher({ activeData, setActiveData, layer, shifted, disabled }) {
  return (
    <div className={`switcher-wrap fade-in ${shifted ? 'shifted' : ''} ${disabled ? 'disabled' : ''}`}>
      <div className="switcher cloth cloth-sewn" role="tablist" aria-label="Calque de données">
        {LAYERS.map(opt => (
          <button
            key={opt.id}
            role="tab"
            aria-selected={activeData === opt.id}
            className={activeData === opt.id ? 'active' : ''}
            onClick={() => setActiveData(opt.id)}
            disabled={disabled}
            data-hover
          >
            {opt.label}
          </button>
        ))}
      </div>
      {disabled && <p className="legend">Relief affiché · désactive-le pour comparer les pays</p>}
      {layer && !disabled && (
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
