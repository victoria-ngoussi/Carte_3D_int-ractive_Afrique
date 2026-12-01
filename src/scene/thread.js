import * as THREE from 'three'
import { toVec3 } from './geo.js'

// Fil cousu autour du pays sélectionné, aux couleurs de son drapeau.
// Un ruban de largeur constante à l'écran (comme les fleuves), découpé en points
// de couture : chaque point prend la couleur suivante du drapeau. `uProgress`
// fait avancer l'aiguille le long de la frontière.

const MAX_COLORS = 6
const R = 1.0016 // juste au-dessus du plateau du pays (le groupe applique la hauteur)

export function buildFlagThread(rings, hexColors, pixelRatio) {
  const A = [], B = [], side = [], dist = []
  const idx = []
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  let n = 0
  let d = 0
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i++) {
      const p = ring[i], q = ring[i + 1]
      const k = Math.cos(((p[1] + q[1]) / 2) * Math.PI / 180)
      const dd = Math.hypot((q[0] - p[0]) * k, q[1] - p[1])
      if (dd === 0) continue
      toVec3(p[1], p[0], R, a)
      toVec3(q[1], q[0], R, b)
      for (const [s, own, other, dOwn] of [[-1, a, b, d], [1, a, b, d], [-1, b, a, d + dd], [1, b, a, d + dd]]) {
        A.push(own.x, own.y, own.z); B.push(other.x, other.y, other.z)
        side.push(own === a ? s : -s); dist.push(dOwn)
      }
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
      n += 4
      d += dd
    }
  }

  // Environ 4 points de couture par degré de frontière, bornés pour les très petits et très grands pays.
  const stitches = THREE.MathUtils.clamp(Math.round(d * 4), 70, 300)
  const colors = Array.from({ length: MAX_COLORS }, (_, i) => new THREE.Color(hexColors[i % hexColors.length] ?? '#ffffff'))

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(A, 3))
  geo.setAttribute('aOther', new THREE.Float32BufferAttribute(B, 3))
  geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1))
  geo.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1))
  geo.setIndex(idx)

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uWidth: { value: 4.6 * pixelRatio },
      uColors: { value: colors },
      uCount: { value: Math.min(hexColors.length, MAX_COLORS) },
      uPeriod: { value: d / stitches },
      uTotal: { value: d },
      uProgress: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aOther; attribute float aSide; attribute float aDist;
      uniform vec2 uResolution; uniform float uWidth;
      varying float vSide; varying float vDist;
      void main() {
        vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 b = projectionMatrix * modelViewMatrix * vec4(aOther, 1.0);
        vec2 sa = a.xy / a.w * uResolution, sb = b.xy / b.w * uResolution;
        vec2 dir = normalize(sb - sa + vec2(1e-6));
        vec2 nrm = vec2(-dir.y, dir.x);
        a.xy += nrm * aSide * uWidth / uResolution * a.w;
        gl_Position = a;
        vSide = aSide; vDist = aDist;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColors[${MAX_COLORS}];
      uniform float uCount; uniform float uPeriod; uniform float uTotal;
      uniform float uProgress; uniform float uOpacity;
      varying float vSide; varying float vDist;
      void main() {
        if (vDist > uProgress * uTotal) discard;
        float s = vDist / uPeriod;
        float k = mod(floor(s), uCount);
        vec3 col = uColors[0];
        for (int i = 1; i < ${MAX_COLORS}; i++) if (float(i) == k) col = uColors[i];
        // Point de couture : un trait arrondi, puis un petit vide.
        float f = fract(s);
        float stitch = smoothstep(0.0, 0.08, f) * smoothstep(0.82, 0.7, f);
        float edge = smoothstep(1.0, 0.55, abs(vSide));
        // Ourlet sombre sur les bords pour que les couleurs claires restent lisibles.
        col *= mix(0.45, 1.0, smoothstep(1.0, 0.6, abs(vSide)));
        // Relief du fil : plus clair au centre.
        col += 0.12 * (1.0 - abs(vSide));
        float a = stitch * edge * uOpacity;
        if (a < 0.01) discard;
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 7
  return mesh
}
