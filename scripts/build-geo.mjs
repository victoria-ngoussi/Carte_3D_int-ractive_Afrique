// Pipeline géographique : sources ouvertes → données légères pour la carte.
//
//   npm run data:geo
//
// 1. Grille de l'Afrique (0,1°) : pour chaque cellule, le pays (rasterisation par
//    balayage des polygones Natural Earth) et l'altitude (tuiles Terrarium, AWS Open Data).
//    → public/data/terrain.bin (chargé seulement quand on active une couche)
// 2. Fleuves (Natural Earth 10m) et lacs (Natural Earth 50m) : filtrés sur l'Afrique,
//    simplifiés (Douglas-Peucker), coordonnées arrondies.
// 3. Langues (Glottolog, CC BY 4.0) : position et famille de chaque langue d'Afrique,
//    regroupées en grandes familles, et nombre de langues recensées par pays.
//
// Les téléchargements sont mis en cache dans scripts/.cache/ (ignoré par git).

import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import { PNG } from 'pngjs'
import * as topojson from 'topojson-client'
import { AFRICA, africaIdOf } from '../src/data/africa.js'

const ROOT = new URL('../', import.meta.url)
const CACHE = new URL('scripts/.cache/', ROOT)
const GEN = new URL('src/data/generated/', ROOT)
const PUB = new URL('public/data/', ROOT)

// Emprise de la grille : de l'Atlantique (Cap-Vert) à l'océan Indien (Maurice).
export const GRID = { lng0: -26, lat0: -35.5, step: 0.1, w: 900, h: 735 }
const MAX_ELEV = 6000 // m, encodé sur 8 bits (≈ 24 m par palier)

const SOURCES = {
  rivers: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson',
  lakes: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson',
  glottolog: 'https://raw.githubusercontent.com/glottolog/glottolog-cldf/master/cldf/languages.csv',
  terrarium: (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,
}

// ------------------------------------------------------------ utilitaires

const exists = url => access(url).then(() => true, () => false)

async function cached(name, url, binary = false) {
  const file = new URL(name, CACHE)
  if (!(await exists(file))) {
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        await writeFile(file, Buffer.from(await res.arrayBuffer()))
        break
      } catch (err) {
        if (attempt >= 3) throw new Error(`${url} : ${err.message}`)
        await new Promise(r => setTimeout(r, 1500 * attempt))
      }
    }
  }
  return binary ? readFile(file) : readFile(file, 'utf8')
}

const r3 = v => Math.round(v * 1000) / 1000

// Douglas-Peucker en coordonnées planes (suffisant à l'échelle d'un fleuve).
function simplify(pts, tol) {
  if (pts.length < 3) return pts
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = pts[a], [bx, by] = pts[b]
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-12
    let best = -1, bestD = tol
    const closed = Math.hypot(dx, dy) < 1e-12 // anneau fermé : distance au point de départ
    for (let i = a + 1; i < b; i++) {
      const d = closed
        ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay)
        : Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len
      if (d > bestD) { bestD = d; best = i }
    }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]) }
  }
  return pts.filter((_, i) => keep[i])
}

function parseCSV(text) {
  const rows = []
  let row = [], field = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') q = false
      else field += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else if (c !== '\r') field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  const [head, ...body] = rows
  return body.map(r => Object.fromEntries(head.map((k, i) => [k, r[i] ?? ''])))
}

// ------------------------------------------------------------ 1. grille pays + altitude

function rasterizeCountries(world) {
  const { lng0, lat0, step, w, h } = GRID
  const ids = Object.keys(AFRICA).sort()
  const index = Object.fromEntries(ids.map((id, i) => [id, i + 1]))
  const grid = new Uint8Array(w * h)

  const byCountry = new Map()
  for (const f of topojson.feature(world, world.objects.countries).features) {
    const id = africaIdOf(f)
    if (!id) continue
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    if (!byCountry.has(id)) byCountry.set(id, [])
    byCountry.get(id).push(...polys.flat())
  }

  // Balayage ligne par ligne : intersections des arêtes avec la latitude
  // de la ligne, puis remplissage pair-impair (gère les trous, ex. Lesotho).
  for (const [id, rings] of byCountry) {
    for (let row = 0; row < h; row++) {
      const lat = lat0 + (row + 0.5) * step
      const xs = []
      for (const ring of rings) {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const [x1, y1] = ring[j], [x2, y2] = ring[i]
          if ((y1 > lat) !== (y2 > lat)) xs.push(x1 + ((lat - y1) / (y2 - y1)) * (x2 - x1))
        }
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = Math.max(0, Math.ceil((xs[k] - lng0) / step - 0.5))
        const c1 = Math.min(w - 1, Math.floor((xs[k + 1] - lng0) / step - 0.5))
        for (let c = c0; c <= c1; c++) grid[row * w + c] = index[id]
      }
    }
  }
  return { grid, ids }
}

async function sampleElevation(countryGrid) {
  const { lng0, lat0, step, w, h } = GRID
  const Z = 5, N = 256 * 2 ** Z
  const tiles = new Map()
  const tileKey = (x, y) => `${x}_${y}`

  // Liste des tuiles nécessaires, téléchargées en parallèle (6 à la fois).
  const need = new Set()
  const toPx = (lng, lat) => {
    const s = Math.sin(lat * Math.PI / 180)
    return [((lng + 180) / 360) * N, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * N]
  }
  for (let row = 0; row <= h; row += 5) for (let col = 0; col <= w; col += 5) {
    const [px, py] = toPx(lng0 + col * step, lat0 + row * step)
    need.add(tileKey(Math.floor(px / 256), Math.floor(py / 256)))
  }
  const list = [...need]
  for (let i = 0; i < list.length; i += 6) {
    await Promise.all(list.slice(i, i + 6).map(async key => {
      const [x, y] = key.split('_').map(Number)
      const buf = await cached(`terrarium-${Z}-${x}-${y}.png`, SOURCES.terrarium(Z, x, y), true)
      tiles.set(key, PNG.sync.read(buf))
    }))
  }
  console.log(`  ${tiles.size} tuiles d'altitude`)

  const elevAt = (gx, gy) => {
    const t = tiles.get(tileKey(Math.floor(gx / 256), Math.floor(gy / 256)))
    if (!t) return 0
    const o = ((gy % 256) * 256 + (gx % 256)) * 4
    return t.data[o] * 256 + t.data[o + 1] + t.data[o + 2] / 256 - 32768
  }

  const heights = new Uint8Array(w * h)
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const i = row * w + col
      if (!countryGrid[i]) continue
      const [px, py] = toPx(lng0 + (col + 0.5) * step, lat0 + (row + 0.5) * step)
      const x0 = Math.floor(px - 0.5), y0 = Math.floor(py - 0.5)
      const fx = px - 0.5 - x0, fy = py - 0.5 - y0
      const e = elevAt(x0, y0) * (1 - fx) * (1 - fy) + elevAt(x0 + 1, y0) * fx * (1 - fy)
        + elevAt(x0, y0 + 1) * (1 - fx) * fy + elevAt(x0 + 1, y0 + 1) * fx * fy
      // 0 = hors Afrique ; 1..255 = altitude de 0 à MAX_ELEV.
      heights[i] = 1 + Math.round((Math.min(Math.max(e, 0), MAX_ELEV) / MAX_ELEV) * 254)
    }
  }
  return heights
}

// ------------------------------------------------------------ 2. fleuves et lacs

const cellOf = ([lng, lat]) => {
  const c = Math.floor((lng - GRID.lng0) / GRID.step), r = Math.floor((lat - GRID.lat0) / GRID.step)
  return c < 0 || r < 0 || c >= GRID.w || r >= GRID.h ? -1 : r * GRID.w + c
}
// Un point est « en Afrique » si sa cellule, ou une voisine, appartient à un pays.
const inAfrica = (grid, p) => {
  const i = cellOf(p)
  if (i < 0) return false
  for (const d of [0, -1, 1, -GRID.w, GRID.w]) if (grid[i + d]) return true
  return false
}

function buildRivers(geojson, grid) {
  const rivers = []
  for (const f of geojson.features) {
    const p = f.properties
    if (p.featurecla !== 'River') continue
    const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates
    for (const line of lines) {
      const inside = line.filter(pt => inAfrica(grid, pt)).length
      if (inside < line.length * 0.6) continue
      const c = simplify(line, 0.015).map(([x, y]) => [r3(x), r3(y)])
      if (c.length < 2) continue
      rivers.push({ n: p.name_fr || p.name || '', r: p.scalerank ?? 10, c })
    }
  }
  return rivers
}

function buildLakes(geojson, grid) {
  const lakes = []
  for (const f of geojson.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    for (const poly of polys) {
      const outer = poly[0]
      if (outer.filter(pt => inAfrica(grid, pt)).length < outer.length * 0.5) continue
      lakes.push({
        n: f.properties.name_fr || f.properties.name || '',
        p: poly.map(ring => simplify(ring, 0.01).map(([x, y]) => [r3(x), r3(y)])),
      })
    }
  }
  return lakes
}

// ------------------------------------------------------------ 3. langues (Glottolog)

const ISO2 = {
  DZA: 'DZ', AGO: 'AO', BEN: 'BJ', BWA: 'BW', BFA: 'BF', BDI: 'BI', CPV: 'CV', CMR: 'CM', CAF: 'CF', TCD: 'TD',
  COM: 'KM', COG: 'CG', COD: 'CD', CIV: 'CI', DJI: 'DJ', EGY: 'EG', GNQ: 'GQ', ERI: 'ER', SWZ: 'SZ', ETH: 'ET',
  GAB: 'GA', GMB: 'GM', GHA: 'GH', GIN: 'GN', GNB: 'GW', KEN: 'KE', LSO: 'LS', LBR: 'LR', LBY: 'LY', MDG: 'MG',
  MWI: 'MW', MLI: 'ML', MRT: 'MR', MUS: 'MU', MAR: 'MA', MOZ: 'MZ', NAM: 'NA', NER: 'NE', NGA: 'NG', RWA: 'RW',
  STP: 'ST', SEN: 'SN', SYC: 'SC', SLE: 'SL', SOM: 'SO', ZAF: 'ZA', SSD: 'SS', SDN: 'SD', TZA: 'TZ', TGO: 'TG',
  TUN: 'TN', UGA: 'UG', ZMB: 'ZM', ZWE: 'ZW', ESH: 'EH',
}

// Grandes familles affichées ; Glottolog découpe plus finement (ex. l'ancien « nilo-saharien »).
const FAMILY_GROUPS = [
  { id: 'atlantic-congo', nom: 'Atlantique-Congo (dont bantou)', glotto: ['Atlantic-Congo'] },
  { id: 'afro-asiatic', nom: 'Afro-asiatique', glotto: ['Afro-Asiatic'] },
  { id: 'mande', nom: 'Mandé', glotto: ['Mande'] },
  { id: 'nilotic', nom: 'Nilotique', glotto: ['Nilotic'] },
  { id: 'central-sudanic', nom: 'Soudanique central', glotto: ['Central Sudanic'] },
  { id: 'khoisan', nom: 'Langues à clics (khoïsan)', glotto: ['Khoe-Kwadi', 'Kxa', 'Tuu', 'Sandawe', 'Hadza'] },
  { id: 'austronesian', nom: 'Austronésien (malgache)', glotto: ['Austronesian'] },
]
const OTHER = { id: 'other', nom: 'Autres familles et isolats' }
const SKIP = new Set(['Sign Language', 'Bookkeeping', 'Unattested', 'Artificial Language', 'Speech Register'])

function buildLanguages(csv, grid, ids) {
  const rows = parseCSV(csv)
  const familyName = new Map(rows.filter(r => r.Level === 'family').map(r => [r.ID, r.Name]))
  const groupOf = name => FAMILY_GROUPS.findIndex(g => g.glotto.includes(name))
  const iso3ByIso2 = Object.fromEntries(Object.entries(ISO2).map(([a, b]) => [b, a]))

  const langs = []
  const counts = {}
  const familyCounts = new Array(FAMILY_GROUPS.length + 1).fill(0)
  for (const r of rows) {
    if (r.Level !== 'language' || r.Macroarea !== 'Africa') continue
    const fam = r.Family_ID ? familyName.get(r.Family_ID) : (r.Is_Isolate === 'true' ? 'Isolate' : 'Unclassified')
    if (SKIP.has(fam)) continue
    for (const c of r.Countries.split(';').filter(Boolean)) {
      const iso3 = iso3ByIso2[c]
      if (iso3) counts[iso3] = (counts[iso3] ?? 0) + 1
    }
    const lat = parseFloat(r.Latitude), lng = parseFloat(r.Longitude)
    if (!Number.isFinite(lat) || !inAfrica(grid, [lng, lat])) continue
    let g = groupOf(fam)
    if (g < 0) g = FAMILY_GROUPS.length
    familyCounts[g]++
    langs.push([r3(lng), r3(lat), g, r.Name])
  }
  return {
    families: [...FAMILY_GROUPS, OTHER].map(({ id, nom }, i) => ({ id, nom, count: familyCounts[i] })),
    langs,
    byCountry: counts,
  }
}

// ------------------------------------------------------------ main

async function main() {
  await mkdir(CACHE, { recursive: true })
  await mkdir(GEN, { recursive: true })
  await mkdir(PUB, { recursive: true })

  const world = JSON.parse(await readFile(new URL('node_modules/world-atlas/countries-50m.json', ROOT), 'utf8'))
  const { grid, ids } = rasterizeCountries(world)
  console.log(`✓ grille pays ${GRID.w}×${GRID.h} — ${grid.filter(Boolean).length} cellules terrestres`)

  const heights = await sampleElevation(grid)
  let max = 0
  for (const v of heights) if (v > max) max = v
  console.log(`✓ altitude — point le plus haut ≈ ${Math.round(((max - 1) / 254) * MAX_ELEV)} m`)
  await writeFile(new URL('terrain.bin', PUB), Buffer.concat([Buffer.from(heights), Buffer.from(grid)]))

  const rivers = buildRivers(JSON.parse(await cached('rivers.geojson', SOURCES.rivers)), grid)
  console.log(`✓ fleuves — ${rivers.length} tronçons`)
  const lakes = buildLakes(JSON.parse(await cached('lakes.geojson', SOURCES.lakes)), grid)
  console.log(`✓ lacs — ${lakes.length} (${lakes.map(l => l.n).filter(Boolean).slice(0, 8).join(', ')}…)`)
  const languages = buildLanguages(await cached('glottolog.csv', SOURCES.glottolog), grid, ids)
  console.log(`✓ langues — ${languages.langs.length} positionnées ; ${languages.families.map(f => `${f.nom} ${f.count}`).join(' · ')}`)

  const meta = {
    grid: GRID, maxElev: MAX_ELEV, ids,
    sources: {
      relief: 'Terrarium (Mapzen / AWS Open Data), dérivé de SRTM et ETOPO1',
      frontieres: 'Natural Earth (domaine public)',
      fleuves: 'Natural Earth 10m (domaine public)',
      lacs: 'Natural Earth 50m (domaine public)',
      langues: 'Glottolog (CC BY 4.0)',
    },
    builtAt: new Date().toISOString().slice(0, 10),
  }
  await writeFile(new URL('geo-meta.json', GEN), JSON.stringify(meta, null, 2) + '\n')
  await writeFile(new URL('rivers.json', GEN), JSON.stringify({ rivers, lakes }))
  await writeFile(new URL('languages.json', GEN), JSON.stringify(languages))
  console.log('→ public/data/terrain.bin, src/data/generated/{geo-meta,rivers,languages}.json')
}

main().catch(err => { console.error(err); process.exit(1) })
