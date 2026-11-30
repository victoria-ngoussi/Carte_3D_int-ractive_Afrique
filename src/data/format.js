const nf = (d = 1) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d })

export function fmtCount(v) {
  if (v == null) return '—'
  if (v >= 1e9) return `${nf(1).format(v / 1e9)} Md`
  if (v >= 1e6) return `${nf(1).format(v / 1e6)} M`
  if (v >= 1e3) return `${nf(0).format(v / 1e3)} k`
  return nf(0).format(v)
}

export function fmtUSD(v) {
  if (v == null) return '—'
  if (v >= 1e9) return `${nf(1).format(v / 1e9)} Md $`
  if (v >= 1e6) return `${nf(0).format(v / 1e6)} M $`
  return `${nf(0).format(v)} $`
}

export const fmtKm2 = v => (v == null ? '—' : `${nf(0).format(v)} km²`)
export const fmtPct = (v, d = 0) => (v == null ? '—' : `${nf(d).format(v)} %`)
export const fmtYears = v => (v == null ? '—' : `${nf(0).format(v)} ans`)
export const fmtSigned = (v, d = 1) => (v == null ? '—' : `${v > 0 ? '+' : ''}${nf(d).format(v)} %`)
