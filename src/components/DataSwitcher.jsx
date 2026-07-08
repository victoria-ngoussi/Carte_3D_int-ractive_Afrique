export default function DataSwitcher({ activeData, setActiveData }) {
  const options = [
    { id: 'population', label: 'Population' },
    { id: 'gdp', label: 'PIB' },
    { id: 'languages', label: 'Langues' },
    { id: 'fauna', label: 'Faune' }
  ]

  return (
    <div style={{
      position: 'fixed', top: '2rem', left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex', gap: '2px', zIndex: 200,
      background: 'rgba(2,8,24,0.92)',
      border: '1px solid rgba(0,180,216,0.2)',
      borderRadius: '2px', padding: '4px'
    }}>
      {options.map(opt => (
        <button
          key={opt.id}
          data-hover
          onClick={() => setActiveData(opt.id)}
          style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.6rem', letterSpacing: '0.12em',
            textTransform: 'uppercase', cursor: 'none',
            padding: '0.5rem 1rem', borderRadius: '2px', border: 'none',
            background: activeData === opt.id
              ? 'linear-gradient(135deg, #00b4d8, #00f5d4)'
              : 'transparent',
            color: activeData === opt.id ? '#020818' : 'rgba(0,180,216,0.5)',
            transition: 'all 0.3s ease',
            boxShadow: activeData === opt.id
              ? '0 0 15px rgba(0,180,216,0.3)' : 'none'
          }}
          onMouseEnter={e => {
            if (activeData !== opt.id)
              e.target.style.color = '#00b4d8'
          }}
          onMouseLeave={e => {
            if (activeData !== opt.id)
              e.target.style.color = 'rgba(0,180,216,0.5)'
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}