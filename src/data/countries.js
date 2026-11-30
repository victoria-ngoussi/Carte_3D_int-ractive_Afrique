// Fiches culturelles des pays, indexées par code ISO 3166-1 alpha-3 (voir africa.js).
// Les chiffres (population, PIB, forêt…) ne sont pas ici : ils viennent du
// pipeline Banque mondiale (scripts/fetch-indicators.mjs → generated/indicators.json).
import nord from './fiches/nord.js'
import ouest from './fiches/ouest.js'
import centre from './fiches/centre.js'
import est from './fiches/est.js'
import australe from './fiches/australe.js'

export const countriesData = { ...nord, ...ouest, ...centre, ...est, ...australe }

// Les situations politiques évoluent vite : date de dernière relecture des fiches.
export const FICHES_UPDATED = 'novembre 2026'
