import * as THREE from 'three'
import ConicPolygonGeometry from 'three-conic-polygon-geometry'
import { toVec3, fromVec3 } from './geo.js'

// Couches posées sur l'Afrique : relief, fleuves, lacs, langues, frontières drapées.
//
// Toutes partagent la même astuce : chaque sommet connaît sa longitude/latitude,
// et le shader calcule son altitude à partir de deux textures produites par
// scripts/build-geo.mjs (pays et altitude de chaque cellule de 0,1°).
// Mode « pays » : le sommet se pose sur le prisme de son pays (qui monte et descend).
// Mode « relief » : il se pose sur le terrain.

export const EXAGGERATION = 30
const EARTH_R = 6371000

// Couleurs validées (palette catégorielle sombre, voir skill dataviz) ;
// « autres » en gris neutre.
export const FAMILY_COLORS = ['#d95926', '#199e70', '#c98500', '#d55181', '#0ca30c', '#9085e9', '#e66767', '#9aa3b8']

// Teintes hypsométriques dans l'univers bleu du site : plaines indigo → sommets enneigés.
// L'essentiel de l'Afrique est entre 200 et 1 500 m : les paliers sont resserrés là.
export const HYPSO = [
  [0, '#0f2861'], [200, '#1a4590'], [500, '#2961b4'], [1000, '#4886d6'],
  [1600, '#7eafee'], [2500, '#bcd6fa'], [4000, '#ffffff'],
]

const PLACE_GLSL = /* glsl */ `
  uniform sampler2D uHeightTex;
  uniform sampler2D uCountryTex;
  uniform float uLift[64];
  uniform float uRelief;
  uniform float uExag;
  uniform vec4 uGrid; // lng0, lat0, largeur, hauteur (en degrés)

  vec3 lngLatToVec(vec2 ll, float r) {
    float phi = radians(90.0 - ll.y);
    float theta = radians(90.0 - ll.x);
    return r * vec3(sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta));
  }
  float terrainRadius(vec2 uv) {
    float h = max(texture2D(uHeightTex, uv).r * 255.0 - 1.0, 0.0) / 254.0;
    return 1.0008 + h * uExag;
  }
  vec3 place(vec2 ll, float eps) {
    vec2 uv = (ll - uGrid.xy) / uGrid.zw;
    int idx = int(floor(texture2D(uCountryTex, uv).r * 255.0 + 0.5));
    float r = mix(uLift[idx], terrainRadius(uv), uRelief);
    return lngLatToVec(ll, r + eps);
  }
`

export class AfricaGround {
  constructor(buffer, meta) {
    const { w, h, lng0, lat0, step } = meta.grid
    this.meta = meta
    this.heights = new Uint8Array(buffer, 0, w * h)
    this.countries = new Uint8Array(buffer, w * h, w * h)
    this.exag = (meta.maxElev / EARTH_R) * EXAGGERATION

    const tex = (data, filter) => {
      const t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.UnsignedByteType)
      t.magFilter = t.minFilter = filter
      t.needsUpdate = true
      return t
    }
    this.uniforms = {
      uHeightTex: { value: tex(this.heights, THREE.LinearFilter) },
      uCountryTex: { value: tex(this.countries, THREE.NearestFilter) },
      uLift: { value: new Array(64).fill(1.012) },
      uRelief: { value: 0 },
      uExag: { value: this.exag },
      uGrid: { value: new THREE.Vector4(lng0, lat0, w * step, h * step) },
      uTime: { value: 0 },
    }
  }

  cell(lng, lat) {
    const { w, h, lng0, lat0, step } = this.meta.grid
    const c = Math.floor((lng - lng0) / step), r = Math.floor((lat - lat0) / step)
    return c < 0 || r < 0 || c >= w || r >= h ? -1 : r * w + c
  }

  // Même calcul que le shader, côté JS (pour le survol des langues).
  placeJS(lng, lat, eps, target) {
    const i = this.cell(lng, lat)
    const idx = i < 0 ? 0 : this.countries[i]
    const hv = i < 0 ? 0 : Math.max(this.heights[i] - 1, 0) / 254
    const u = this.uniforms
    const r = THREE.MathUtils.lerp(u.uLift.value[idx], 1.0008 + hv * this.exag, u.uRelief.value)
    return toVec3(lat, lng, r + eps, target)
  }

  idOfIndex(idx) { return idx > 0 ? this.meta.ids[idx - 1] : null }
  indexOfId(id) { return this.meta.ids.indexOf(id) + 1 }

  // ------------------------------------------------------------ relief

  buildTerrain() {
    const { w, h, lng0, lat0, step } = this.meta.grid
    const vIndex = new Int32Array(w * h).fill(-1)
    const pos = [], col = [], country = []
    const v = new THREE.Vector3()
    const c = new THREE.Color()
    const stops = HYPSO.map(([m, hex]) => [m, new THREE.Color(hex)])
    const colorFor = m => {
      for (let k = 1; k < stops.length; k++) {
        if (m <= stops[k][0]) return c.copy(stops[k - 1][1]).lerp(stops[k][1], (m - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]))
      }
      return c.copy(stops[stops.length - 1][1])
    }
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const i = r * w + q
      if (!this.countries[i]) continue
      const hv = Math.max(this.heights[i] - 1, 0) / 254
      toVec3(lat0 + (r + 0.5) * step, lng0 + (q + 0.5) * step, 1.0008 + hv * this.exag, v)
      vIndex[i] = pos.length / 3
      pos.push(v.x, v.y, v.z)
      colorFor(hv * this.meta.maxElev)
      col.push(c.r, c.g, c.b)
      country.push(this.countries[i])
    }
    const index = []
    for (let r = 0; r < h - 1; r++) for (let q = 0; q < w - 1; q++) {
      const a = vIndex[r * w + q], b = vIndex[r * w + q + 1]
      const d = vIndex[(r + 1) * w + q], e = vIndex[(r + 1) * w + q + 1]
      // Sens antihoraire vu de l'extérieur du globe : faces et normales tournées vers l'espace.
      if (a >= 0 && b >= 0 && e >= 0) index.push(a, b, e)
      if (a >= 0 && e >= 0 && d >= 0) index.push(a, e, d)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.85, metalness: 0.05, transparent: true, opacity: 0,
    }))
    mesh.userData.countryOfVertex = Uint8Array.from(country)
    return mesh
  }

  // Frontières qui épousent le relief ; le pays survolé ou choisi s'illumine.
  buildDrapedBorders(countries) {
    const ll = [], cidx = []
    for (const [id, c] of countries) {
      const k = this.indexOfId(id)
      for (const poly of c.feature.geometry.coordinates) {
        for (const ring of poly) {
          for (let i = 0; i < ring.length - 1; i++) {
            ll.push(...densify(ring[i], ring[i + 1]))
            for (let n = ll.length / 2 - cidx.length; n > 0; n--) cidx.push(k)
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(cidx.length * 3), 3))
    geo.setAttribute('aLL', new THREE.Float32BufferAttribute(ll, 2))
    geo.setAttribute('aC', new THREE.Float32BufferAttribute(cidx, 1))
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, uHover: { value: -1 }, uSel: { value: -1 }, uOpacity: { value: 0 } },
      vertexShader: PLACE_GLSL + /* glsl */ `
        attribute vec2 aLL; attribute float aC;
        uniform float uHover; uniform float uSel;
        varying float vHi;
        void main() {
          vHi = aC == uSel ? 1.0 : aC == uHover ? 0.6 : 0.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(place(aLL, 0.0015 + vHi * 0.001), 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity; varying float vHi;
        void main() {
          gl_FragColor = vec4(mix(vec3(0.62, 0.8, 1.0), vec3(1.0), vHi), (0.45 + 0.55 * vHi) * uOpacity);
        }`,
      transparent: true, depthWrite: false,
    })
    const lines = new THREE.LineSegments(geo, mat)
    lines.frustumCulled = false
    lines.renderOrder = 5
    return lines
  }

  // ------------------------------------------------------------ fleuves

  buildRivers(rivers, pixelRatio) {
    const A = [], B = [], side = [], dist = [], width = []
    const idx = []
    let n = 0
    for (const river of rivers) {
      const pts = river.c.flatMap((p, i) => (i === 0 ? [p] : densify(river.c[i - 1], p, 0.25, true)))
      const wpx = Math.max(1.4, 4.8 - river.r * 0.38) * pixelRatio
      let d = 0
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1]
        const dd = Math.hypot(q[0] - p[0], q[1] - p[1])
        for (const [s, own, other, dOwn] of [[-1, p, q, d], [1, p, q, d], [-1, q, p, d + dd], [1, q, p, d + dd]]) {
          A.push(own[0], own[1]); B.push(other[0], other[1])
          side.push(own === p ? s : -s); dist.push(dOwn); width.push(wpx)
        }
        idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
        n += 4
        d += dd
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3))
    geo.setAttribute('aLL', new THREE.Float32BufferAttribute(A, 2))
    geo.setAttribute('aOther', new THREE.Float32BufferAttribute(B, 2))
    geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1))
    geo.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1))
    geo.setAttribute('aWidth', new THREE.Float32BufferAttribute(width, 1))
    geo.setIndex(idx)
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, uResolution: { value: new THREE.Vector2(1, 1) }, uOpacity: { value: 0 } },
      vertexShader: PLACE_GLSL + /* glsl */ `
        attribute vec2 aLL; attribute vec2 aOther;
        attribute float aSide; attribute float aDist; attribute float aWidth;
        uniform vec2 uResolution;
        varying float vSide; varying float vDist;
        void main() {
          vec4 a = projectionMatrix * modelViewMatrix * vec4(place(aLL, 0.0022), 1.0);
          vec4 b = projectionMatrix * modelViewMatrix * vec4(place(aOther, 0.0022), 1.0);
          vec2 sa = a.xy / a.w * uResolution, sb = b.xy / b.w * uResolution;
          vec2 dir = normalize(sb - sa + vec2(1e-6));
          vec2 n = vec2(-dir.y, dir.x);
          a.xy += n * aSide * aWidth / uResolution * a.w;
          gl_Position = a;
          vSide = aSide; vDist = aDist;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uOpacity;
        varying float vSide; varying float vDist;
        void main() {
          float edge = smoothstep(1.0, 0.2, abs(vSide));
          // Reflets qui descendent le courant.
          float f = fract(vDist * 0.6 - uTime * 0.18);
          float glint = smoothstep(0.0, 0.06, f) * smoothstep(0.3, 0.06, f);
          vec3 col = mix(vec3(0.45, 0.86, 1.0), vec3(1.0), glint);
          gl_FragColor = vec4(col, edge * (0.9 + 0.1 * glint) * uOpacity);
        }`,
      // Le sens des triangles du ruban dépend de la direction du fleuve : pas d'élimination des faces.
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false
    // Dessinés après les pays (eux aussi transparents) pour ne pas être recouverts.
    mesh.renderOrder = 5
    return mesh
  }

  buildLakes(lakes) {
    const geos = []
    for (const lake of lakes) {
      try {
        const g = new ConicPolygonGeometry(lake.p, 1, 1, false, true, false, 0.5)
        const p = g.attributes.position
        const ll = new Float32Array(p.count * 2)
        const v = new THREE.Vector3()
        for (let i = 0; i < p.count; i++) {
          const { lat, lng } = fromVec3(v.fromBufferAttribute(p, i))
          ll[i * 2] = lng; ll[i * 2 + 1] = lat
        }
        g.setAttribute('aLL', new THREE.BufferAttribute(ll, 2))
        geos.push(g)
      } catch { /* lac dégénéré */ }
    }
    const group = new THREE.Group()
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, uOpacity: { value: 0 } },
      vertexShader: PLACE_GLSL + /* glsl */ `
        attribute vec2 aLL; varying vec2 vLL;
        void main() { vLL = aLL; gl_Position = projectionMatrix * modelViewMatrix * vec4(place(aLL, 0.002), 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uOpacity; varying vec2 vLL;
        void main() {
          float w = 0.5 + 0.5 * sin(vLL.x * 9.0 + vLL.y * 7.0 + uTime * 0.8);
          gl_FragColor = vec4(mix(vec3(0.12, 0.42, 0.78), vec3(0.4, 0.78, 1.0), w * 0.5), 0.9 * uOpacity);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    })
    for (const g of geos) {
      const m = new THREE.Mesh(g, mat)
      m.frustumCulled = false
      m.renderOrder = 4
      group.add(m)
    }
    group.userData.material = mat
    return group
  }

  // ------------------------------------------------------------ langues

  buildLanguages(data, pixelRatio) {
    const n = data.langs.length
    const ll = new Float32Array(n * 2)
    const fam = new Float32Array(n)
    data.langs.forEach(([lng, lat, f], i) => { ll[i * 2] = lng; ll[i * 2 + 1] = lat; fam[i] = f })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3))
    geo.setAttribute('aLL', new THREE.BufferAttribute(ll, 2))
    geo.setAttribute('aFam', new THREE.BufferAttribute(fam, 1))
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        ...this.uniforms,
        uColors: { value: FAMILY_COLORS.map(c => new THREE.Color(c)) },
        uOnly: { value: -1 },
        uHover: { value: -1 },
        uSize: { value: 6 * pixelRatio },
        uOpacity: { value: 0 },
      },
      vertexShader: PLACE_GLSL + /* glsl */ `
        attribute vec2 aLL; attribute float aFam;
        uniform vec3 uColors[8]; uniform float uOnly; uniform float uSize; uniform float uHover;
        varying vec3 vColor; varying float vAlpha; varying float vHover;
        void main() {
          vColor = uColors[int(aFam)];
          vAlpha = (uOnly < 0.0 || uOnly == aFam) ? 1.0 : 0.08;
          vHover = float(gl_VertexID) == uHover ? 1.0 : 0.0;
          gl_PointSize = uSize * (1.0 + vHover * 0.9) * (uOnly == aFam ? 1.8 : 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(place(aLL, 0.003), 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec3 vColor; varying float vAlpha; varying float vHover;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          // Cœur coloré, anneau sombre pour se détacher des pays bleus.
          vec3 col = d < 0.62 ? vColor : mix(vec3(0.02, 0.03, 0.1), vColor, 0.15);
          col = mix(col, vec3(1.0), vHover * step(d, 0.62) * 0.35);
          gl_FragColor = vec4(col, smoothstep(1.0, 0.85, d) * vAlpha * uOpacity);
        }`,
      transparent: true, depthWrite: false,
    })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    points.renderOrder = 6
    return points
  }
}

// Ajoute des points intermédiaires pour qu'un segment suive la courbure du relief.
// Renvoie un tableau plat [lng, lat, lng, lat…] de paires (segments) ou, si `asPoints`,
// la liste des points après `a` jusqu'à `b` inclus.
function densify(a, b, maxStep = 0.2, asPoints = false) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxStep))
  const pts = []
  for (let i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])
  if (asPoints) return pts.slice(1)
  const out = []
  for (let i = 0; i < n; i++) out.push(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])
  return out
}
