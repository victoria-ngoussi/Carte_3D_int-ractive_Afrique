import * as THREE from 'three'

const DEG = Math.PI / 180

// Même convention que three-conic-polygon-geometry : y = axe des pôles,
// longitude 0 face à +z.
export function toVec3(lat, lng, r = 1, target = new THREE.Vector3()) {
  const phi = (90 - lat) * DEG
  const theta = (90 - lng) * DEG
  return target.set(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  )
}

export function fromVec3(v) {
  const r = v.length()
  const lat = 90 - Math.acos(THREE.MathUtils.clamp(v.y / r, -1, 1)) / DEG
  let lng = 90 - Math.atan2(v.z, v.x) / DEG
  if (lng > 180) lng -= 360
  if (lng < -180) lng += 360
  return { lat, lng, dist: r }
}

// Les polygones d'une Feature, qu'elle soit Polygon ou MultiPolygon.
export function polygonsOf(geometry) {
  if (!geometry) return []
  if (geometry.type === 'Polygon') return [geometry.coordinates]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates
  return []
}

// Lignes (tableaux de [lng, lat]) → positions pour THREE.LineSegments.
export function linesToSegments(lines, r) {
  const out = []
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      toVec3(line[i][1], line[i][0], r, a)
      toVec3(line[i + 1][1], line[i + 1][0], r, b)
      out.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3))
  return geo
}

// Classement grossier par centroïde, utilisé uniquement pour l'animation
// d'apparition des continents (l'Afrique, elle, est définie par code ISO).
export function continentOf([lng, lat]) {
  if (lat < -58) return 'antarctique'
  if (lng < -25) return 'ameriques'
  if ((lng > 110 && lat < -10) || lng > 155) return 'oceanie'
  if (lat > 35 && lng < 45 && !(lng > 26 && lat < 42)) return 'europe'
  return 'asie'
}
