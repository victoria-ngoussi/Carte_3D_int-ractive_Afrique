export default function CountryPanel({ country, onClose }) {
  if (!country) return null

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0,
      width: '340px', height: '100vh',
      background: 'rgba(6,6,6,0.97)',
      borderLeft: '1px solid rgba(201,169,110,0.15)',
      padding: '2rem 1.5rem',
      display: 'flex', flexDirection: 'column', gap: '1.2rem',
      zIndex: 200, overflowY: 'auto',
      animation: 'slideIn 0.4s cubic-bezier(0.16,1,0.3,1)'
    }}>
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .panel-section { display: flex; flex-direction: column; gap: 0.5rem; }
        .panel-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.52rem; letter-spacing: 0.22em;
          color: #c9a96e; text-transform: uppercase;
        }
        .panel-value {
          font-family: 'DM Mono', monospace;
          font-size: 0.72rem; color: #f0ece4;
          line-height: 1.7;
        }
        .panel-text {
          font-size: 0.78rem; color: rgba(240,236,228,0.7);
          line-height: 1.85; font-family: 'Outfit', sans-serif;
        }
        .tag {
          display: inline-block;
          font-family: 'DM Mono', monospace;
          font-size: 0.58rem; letter-spacing: 0.06em;
          padding: 0.2rem 0.6rem; border-radius: 2px;
          margin: 0.2rem;
        }
        .divider {
          height: 1px;
          background: rgba(201,169,110,0.1);
        }
        ::-webkit-scrollbar { width: 2px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(201,169,110,0.2); }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.52rem',
            letterSpacing: '0.22em', color: '#c9a96e',
            textTransform: 'uppercase', marginBottom: '0.4rem'
          }}>
            {country.region}
          </p>
          <h2 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '2.2rem', fontWeight: 300,
            color: '#f0ece4', lineHeight: 1,
            letterSpacing: '-0.01em'
          }}>
            {country.name}
          </h2>
          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.6rem',
            color: '#6a6460', marginTop: '0.3rem'
          }}>
            Capitale — {country.capital}
          </p>
        </div>
        <button onClick={onClose} style={{
          background: 'none',
          border: '1px solid rgba(201,169,110,0.2)',
          color: '#6a6460', cursor: 'none',
          width: '32px', height: '32px', borderRadius: '2px',
          fontSize: '0.9rem', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          transition: 'border-color 0.3s, color 0.3s',
          flexShrink: 0
        }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(201,169,110,0.6)'
            e.currentTarget.style.color = '#c9a96e'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'rgba(201,169,110,0.2)'
            e.currentTarget.style.color = '#6a6460'
          }}
        >✕</button>
      </div>

      <div className="divider" />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'rgba(201,169,110,0.08)' }}>
        {[
          { label: 'Population', value: country.population, color: '#52b788' },
          { label: 'PIB', value: country.gdp, color: '#5252b7' },
          { label: 'Superficie', value: country.superficie, color: '#c9a96e' },
          { label: 'Région', value: country.region, color: '#b75252' }
        ].map(stat => (
          <div key={stat.label} style={{ background: '#060606', padding: '0.9rem' }}>
            <p style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
              letterSpacing: '0.15em', color: '#6a6460',
              textTransform: 'uppercase', marginBottom: '0.3rem'
            }}>{stat.label}</p>
            <p style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '1.2rem', fontWeight: 300,
              color: stat.color, lineHeight: 1
            }}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="divider" />

      {/* Politique */}
      <div className="panel-section">
        <p className="panel-label">// Politique</p>
        <p className="panel-text">{country.politique}</p>
      </div>

      {/* Histoire */}
      <div className="panel-section">
        <p className="panel-label">// Histoire</p>
        <p className="panel-text">{country.histoire}</p>
      </div>

      <div className="divider" />

      {/* Ethnies */}
      <div className="panel-section">
        <p className="panel-label">// Ethnies</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.ethnies?.map(e => (
            <span key={e} className="tag" style={{
              color: '#c9a96e', border: '1px solid rgba(201,169,110,0.2)'
            }}>{e}</span>
          ))}
        </div>
      </div>

      {/* Langues */}
      <div className="panel-section">
        <p className="panel-label">// Langues</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.langues?.map(l => (
            <span key={l} className="tag" style={{
              color: '#8852b7', border: '1px solid rgba(136,82,183,0.25)'
            }}>{l}</span>
          ))}
        </div>
      </div>

      {/* Religions */}
      <div className="panel-section">
        <p className="panel-label">// Religions</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.religions?.map(r => (
            <span key={r} className="tag" style={{
              color: '#5252b7', border: '1px solid rgba(82,82,183,0.25)'
            }}>{r}</span>
          ))}
        </div>
      </div>

      <div className="divider" />

      {/* Traditions & Arts */}
      <div className="panel-section">
        <p className="panel-label">// Traditions</p>
        <p className="panel-text">{country.traditions}</p>
      </div>

      <div className="panel-section">
        <p className="panel-label">// Arts & Culture</p>
        <p className="panel-text">{country.arts}</p>
      </div>

      <div className="panel-section">
        <p className="panel-label">// Coutumes</p>
        <p className="panel-text">{country.coutumes}</p>
      </div>

      <div className="divider" />

      {/* Nature */}
      <div className="panel-section">
        <p className="panel-label">// Faune</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.fauna?.map(a => (
            <span key={a} className="tag" style={{
              color: '#b75252', border: '1px solid rgba(183,82,82,0.25)'
            }}>{a}</span>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <p className="panel-label">// Flore</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.flore?.map(f => (
            <span key={f} className="tag" style={{
              color: '#52b788', border: '1px solid rgba(82,183,136,0.25)'
            }}>{f}</span>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <p className="panel-label">// Fleuves</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.fleuves?.map(f => (
            <span key={f} className="tag" style={{
              color: '#5299b7', border: '1px solid rgba(82,153,183,0.25)'
            }}>{f}</span>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <p className="panel-label">// Montagnes</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.montagnes?.map(m => (
            <span key={m} className="tag" style={{
              color: '#b7a052', border: '1px solid rgba(183,160,82,0.25)'
            }}>{m}</span>
          ))}
        </div>
      </div>

      <div className="divider" />

      {/* Météo & Ressources */}
      <div className="panel-section">
        <p className="panel-label">// Météo</p>
        <p className="panel-text">{country.meteo}</p>
      </div>

      <div className="panel-section">
        <p className="panel-label">// Ressources</p>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {country.ressources?.map(r => (
            <span key={r} className="tag" style={{
              color: '#c9a96e', border: '1px solid rgba(201,169,110,0.2)'
            }}>{r}</span>
          ))}
        </div>
      </div>

      <div className="divider" />

      <p style={{
        fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
        letterSpacing: '0.1em', color: '#3a3a3a',
        textTransform: 'uppercase', textAlign: 'center'
      }}>
        Africa Interactive · DevS Solutions · 2025
      </p>
    </div>
  )
}