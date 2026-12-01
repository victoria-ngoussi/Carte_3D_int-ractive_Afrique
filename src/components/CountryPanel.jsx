import { DATA_META } from '../data/layers.js'
import { FICHES_UPDATED } from '../data/countries.js'
import { flagOf } from '../data/flags.js'
import { fmtCount, fmtUSD, fmtKm2, fmtPct, fmtYears, fmtSigned } from '../data/format.js'

function Stat({ label, value, sub, entry }) {
  return (
    <div className="stat" title={entry?.year ? `Banque mondiale, ${entry.year}` : undefined}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {(sub || entry?.year) && <p className="stat-sub">{sub ?? entry.year}</p>}
    </div>
  )
}

function Tags({ title, items, tone }) {
  if (!items?.length) return null
  return (
    <section className="panel-section">
      <h3 className="panel-label">{title}</h3>
      <div className="tags">
        {items.map(x => <span key={x} className={`tag tag-${tone}`}>{x}</span>)}
      </div>
    </section>
  )
}

function Text({ title, children }) {
  if (!children) return null
  return (
    <section className="panel-section">
      <h3 className="panel-label">{title}</h3>
      <p className="panel-text">{children}</p>
    </section>
  )
}

function Flag({ flag }) {
  if (!flag) return null
  return (
    <section className="panel-section">
      <h3 className="panel-label">Le drapeau · adopté en {flag.adopte}</h3>
      <ul className="flag-colors">
        {flag.couleurs.map(col => (
          <li key={col.hex + col.nom}>
            <i style={{ background: col.hex }} aria-hidden="true" />
            <p><b>{col.nom}</b>{col.sens && <> · {col.sens}</>}</p>
          </li>
        ))}
      </ul>
      {flag.note && <p className="panel-note">{flag.note}</p>}
    </section>
  )
}

export default function CountryPanel({ country, onClose }) {
  if (!country) return null
  const flag = flagOf(country.iso3)
  const s = country.stats ?? {}
  const fc = s.forestChange

  return (
    <aside key={country.id} className="country-panel cloth" aria-label={`Fiche ${country.name}`}>
      <header className="panel-head">
        <div className="panel-id">
          {flag && <span className="panel-flag"><img src={flag.src} alt={`Drapeau : ${country.name}`} /></span>}
          <p className="panel-label">{country.region}</p>
          <h2 className="panel-title">{country.name}</h2>
          <p className="panel-capital">
            {country.capital ? `Capitale — ${country.capital}` : country.dispute ? 'Territoire au statut disputé' : ''}
          </p>
        </div>
        <button className="panel-close" onClick={onClose} aria-label="Fermer la fiche" data-hover>✕</button>
      </header>

      {country.stats ? (
        <div className="stats">
          <Stat label="Population" value={fmtCount(s.population?.value)} entry={s.population} />
          <Stat label="Superficie" value={fmtKm2(s.area?.value)} entry={s.area} />
          <Stat label="PIB" value={fmtUSD(s.gdp?.value)} entry={s.gdp} />
          <Stat label="PIB / habitant" value={fmtUSD(s.gdpPerCapita?.value)} entry={s.gdpPerCapita} />
          <Stat
            label="Forêt"
            value={fmtPct(s.forestPct?.value)}
            sub={fc ? `${fmtSigned(fc.value)} depuis ${fc.from}` : undefined}
            entry={s.forestPct}
          />
          <Stat label="Espérance de vie" value={fmtYears(s.lifeExp?.value)} entry={s.lifeExp} />
          <Stat label="Population urbaine" value={fmtPct(s.urbanPct?.value)} entry={s.urbanPct} />
          <Stat label="Accès à l'électricité" value={fmtPct(s.electricity?.value)} entry={s.electricity} />
        </div>
      ) : (
        <p className="panel-text muted">Ce territoire n'est pas couvert par les statistiques de la Banque mondiale.</p>
      )}

      <Flag flag={flag} />

      {country.hasFiche ? (
        <>
          <Text title="Politique">{country.politique}</Text>
          <Text title="Histoire">{country.histoire}</Text>
          <div className="divider" />
          <Tags title="Peuples" items={country.ethnies} tone="gold" />
          <Tags title="Langues" items={country.langues} tone="violet" />
          {country.languageCount && (
            <p className="panel-note">
              {country.languageCount} langues recensées dans le pays par Glottolog. Active la couche « Langues » pour les voir sur la carte.
            </p>
          )}
          <Tags title="Religions" items={country.religions} tone="blue" />
          <div className="divider" />
          <Text title="Traditions">{country.traditions}</Text>
          <Text title="Arts & culture">{country.arts}</Text>
          <Text title="Coutumes">{country.coutumes}</Text>
          <div className="divider" />
          <Tags title="Faune" items={country.fauna} tone="red" />
          <Tags title="Flore" items={country.flore} tone="green" />
          <Tags title="Fleuves & lacs" items={country.fleuves} tone="cyan" />
          <Tags title="Reliefs" items={country.montagnes} tone="sand" />
          <Text title="Climat">{country.meteo}</Text>
          <Tags title="Ressources" items={country.ressources} tone="gold" />
        </>
      ) : (
        <p className="panel-text muted">La fiche culturelle de ce territoire est en cours de rédaction.</p>
      )}

      <footer className="panel-foot">
        Chiffres : {DATA_META.source}, {DATA_META.license} (année au survol). Drapeaux : flag-icons (MIT).
        {country.hasFiche && <> Fiche relue en {FICHES_UPDATED} ; la situation politique peut avoir évolué.</>}
      </footer>
    </aside>
  )
}
