import { AFRICA } from './africa.js'
import { countriesData } from './countries.js'
import indicators from './generated/indicators.json'
import languages from './generated/languages.json'
import { fmtCount, fmtUSD, fmtPct, fmtYears, fmtSigned } from './format.js'

const STATS = indicators.countries
export const DATA_META = indicators.meta

// Chaque calque : quelle valeur lire, comment la transformer en hauteur/couleur.
export const LAYERS = [
  { id: 'pays', label: 'Pays' },
  {
    id: 'population', label: 'Population', fmt: fmtCount,
    get: s => s.population?.value, scale: 'sqrt',
    palette: ['#0d1b4e', '#2563c9', '#7fd4ff'],
    note: 'habitants',
  },
  {
    id: 'gdpPerCapita', label: 'PIB / hab.', fmt: fmtUSD,
    get: s => s.gdpPerCapita?.value, scale: 'log',
    palette: ['#170f3e', '#5b3fc4', '#c9b6ff'],
    note: 'PIB par habitant, US$ courants',
  },
  {
    id: 'forest', label: 'Forêt', fmt: v => fmtPct(v),
    get: s => s.forestPct?.value, scale: 'linear',
    palette: ['#0a1f2a', '#17795a', '#7be0a0'],
    note: 'part du territoire couverte de forêt',
  },
  {
    id: 'deforestation', label: 'Déforestation', fmt: v => (v === 0 ? '0 %' : fmtSigned(-v)),
    // On représente la perte : plus le pays a perdu de forêt depuis 2000, plus il monte.
    get: s => (s.forestChange ? Math.max(0, -s.forestChange.value) : undefined), scale: 'linear',
    palette: ['#1d1430', '#a3364f', '#ff9a62'],
    note: 'perte de surface forestière depuis 2000',
  },
  {
    id: 'lifeExp', label: 'Espérance de vie', fmt: fmtYears,
    get: s => s.lifeExp?.value, scale: 'linear',
    palette: ['#12193f', '#3f6fd8', '#b7f0ff'],
    note: 'à la naissance',
  },
]

const ID_BY_ISO3 = Object.fromEntries(Object.entries(AFRICA).map(([id, c]) => [c.iso3, id]))
const TRANSFORM = { linear: v => v, sqrt: Math.sqrt, log: v => Math.log10(Math.max(v, 1)) }

// → { values: { idNumérique: t ∈ [0,1] }, palette, min, max, ... } ou null pour la vue « Pays ».
export function computeLayer(layerId) {
  const def = LAYERS.find(l => l.id === layerId)
  if (!def?.get) return null
  const raw = {}
  for (const [iso3, s] of Object.entries(STATS)) {
    const v = def.get(s)
    if (Number.isFinite(v) && ID_BY_ISO3[iso3]) raw[ID_BY_ISO3[iso3]] = v
  }
  const nums = Object.values(raw)
  const min = Math.min(...nums), max = Math.max(...nums)
  const f = TRANSFORM[def.scale]
  const a = f(min), b = f(max)
  const values = Object.fromEntries(Object.entries(raw).map(([id, v]) =>
    [id, b > a ? (f(v) - a) / (b - a) : 1]))
  return { ...def, values, min, max, count: nums.length }
}

export function countryInfo(id) {
  const ref = AFRICA[id]
  if (!ref) return null
  const fiche = countriesData[ref.iso3]
  return {
    id, iso3: ref.iso3, name: ref.nom, region: ref.region, dispute: ref.dispute,
    stats: STATS[ref.iso3] ?? null,
    languageCount: languages.byCountry[ref.iso3] ?? null,
    ...(fiche ?? {}),
    hasFiche: Boolean(fiche),
  }
}
