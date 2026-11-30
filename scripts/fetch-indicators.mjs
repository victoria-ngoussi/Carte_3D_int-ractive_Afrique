// Pipeline de données : Banque mondiale → src/data/generated/indicators.json
//
//   npm run data:fetch
//
// 1. Extraction : un appel à l'API publique de la Banque mondiale par indicateur,
//    pour les 54 pays d'un coup (2000 → aujourd'hui).
// 2. Nettoyage : on garde la valeur non nulle la plus récente (avec son année),
//    et pour la forêt la valeur de 2000 pour mesurer l'évolution.
// 3. Dérivés : évolution de la surface forestière depuis 2000 (%).
// 4. Contrôles : chaque pays et chaque indicateur manquant est signalé.
//
// Le fichier produit est versionné : le site ne dépend pas de l'API en production.

import { writeFile, mkdir } from 'node:fs/promises'
import { AFRICA } from '../src/data/africa.js'

const API = 'https://api.worldbank.org/v2'
const FIRST_YEAR = 2000
const OUT = new URL('../src/data/generated/indicators.json', import.meta.url)

export const INDICATORS = {
  population:   { code: 'SP.POP.TOTL',       label: 'Population totale' },
  gdp:          { code: 'NY.GDP.MKTP.CD',    label: 'PIB (US$ courants)' },
  gdpPerCapita: { code: 'NY.GDP.PCAP.CD',    label: 'PIB par habitant (US$ courants)' },
  area:         { code: 'AG.SRF.TOTL.K2',    label: 'Superficie (km²)' },
  forestPct:    { code: 'AG.LND.FRST.ZS',    label: 'Forêt (% du territoire)', keepFirst: true },
  forestKm2:    { code: 'AG.LND.FRST.K2',    label: 'Surface forestière (km²)', keepFirst: true },
  urbanPct:     { code: 'SP.URB.TOTL.IN.ZS', label: 'Population urbaine (%)' },
  lifeExp:      { code: 'SP.DYN.LE00.IN',    label: 'Espérance de vie (années)' },
  electricity:  { code: 'EG.ELC.ACCS.ZS',    label: "Accès à l'électricité (% de la population)" },
}

// Le Sahara occidental n'est pas couvert par la Banque mondiale.
const ISO3 = Object.values(AFRICA).map(c => c.iso3).filter(c => c !== 'ESH')

async function fetchIndicator(code) {
  const url = `${API}/country/${ISO3.join(';')}/indicator/${code}?format=json&per_page=5000&date=${FIRST_YEAR}:${new Date().getFullYear()}`
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const [meta, rows] = await res.json()
      if (!Array.isArray(rows)) throw new Error(JSON.stringify(meta))
      return { rows, lastUpdated: meta.lastupdated }
    } catch (err) {
      if (attempt >= 3) throw new Error(`${code} : ${err.message}`)
      await new Promise(r => setTimeout(r, 1000 * attempt))
    }
  }
}

const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d

async function main() {
  const countries = Object.fromEntries(ISO3.map(c => [c, {}]))
  const sources = {}

  for (const [key, { code, label, keepFirst }] of Object.entries(INDICATORS)) {
    const { rows, lastUpdated } = await fetchIndicator(code)
    sources[key] = { code, label, lastUpdated }
    const byCountry = new Map()
    for (const r of rows) {
      if (r.value == null || !countries[r.countryiso3code]) continue
      if (!byCountry.has(r.countryiso3code)) byCountry.set(r.countryiso3code, [])
      byCountry.get(r.countryiso3code).push({ year: +r.date, value: r.value })
    }
    for (const [iso3, series] of byCountry) {
      series.sort((a, b) => b.year - a.year)
      const latest = series[0]
      const entry = { value: round(latest.value), year: latest.year }
      if (keepFirst) {
        const first = series.find(s => s.year === FIRST_YEAR)
        if (first) entry.first = { value: round(first.value), year: FIRST_YEAR }
      }
      countries[iso3][key] = entry
    }
    console.log(`✓ ${key.padEnd(13)} ${byCountry.size}/${ISO3.length} pays`)
  }

  // Dérivé : évolution de la surface forestière depuis 2000.
  for (const c of Object.values(countries)) {
    const f = c.forestKm2
    if (f?.first?.value > 0) {
      c.forestChange = { value: round(((f.value - f.first.value) / f.first.value) * 100, 1), from: FIRST_YEAR, year: f.year }
    }
  }

  // Contrôle qualité : on liste tout ce qui manque.
  const missing = []
  for (const [iso3, c] of Object.entries(countries)) {
    for (const key of Object.keys(INDICATORS)) if (!c[key]) missing.push(`${iso3}.${key}`)
  }
  if (missing.length) console.warn(`⚠ valeurs manquantes (${missing.length}) : ${missing.join(', ')}`)

  await mkdir(new URL('.', OUT), { recursive: true })
  await writeFile(OUT, JSON.stringify({
    meta: {
      source: 'Banque mondiale — World Development Indicators (api.worldbank.org)',
      license: 'CC BY 4.0',
      fetchedAt: new Date().toISOString().slice(0, 10),
      indicators: sources,
      notCovered: ['ESH'],
    },
    countries,
  }, null, 2) + '\n')
  console.log(`→ ${OUT.pathname}`)
}

main().catch(err => { console.error(err); process.exit(1) })
