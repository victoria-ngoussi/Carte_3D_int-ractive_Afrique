import * as THREE from 'three'

// Champ d'étoiles scintillantes (shader : chaque étoile a sa propre phase).
export function createStars(pixelRatio, count = 7000) {
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const size = new Float32Array(count)
  const phase = new Float32Array(count)
  const v = new THREE.Vector3()
  const palette = [
    new THREE.Color('#cfe0ff'), new THREE.Color('#a9c4ff'),
    new THREE.Color('#ffffff'), new THREE.Color('#ffe2b8'),
  ]
  for (let i = 0; i < count; i++) {
    v.randomDirection().multiplyScalar(90 + Math.random() * 120)
    pos.set([v.x, v.y, v.z], i * 3)
    const c = palette[Math.random() < 0.08 ? 3 : Math.floor(Math.random() * 3)]
    col.set([c.r, c.g, c.b], i * 3)
    // Beaucoup de petites étoiles, quelques-unes brillantes.
    size[i] = Math.random() < 0.02 ? 3.2 + Math.random() * 2 : 0.8 + Math.random() * 1.6
    phase[i] = Math.random()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))

  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio } },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = color;
        float tw = 0.6 + 0.4 * sin(uTime * (0.5 + aPhase * 1.5) + aPhase * 6.2831);
        vAlpha = tw;
        gl_PointSize = aSize * uPixelRatio * (0.85 + 0.3 * tw);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = pow(smoothstep(0.5, 0.0, d), 1.8);
        gl_FragColor = vec4(vColor, a * vAlpha);
      }`,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  return new THREE.Points(geo, mat)
}

// Ciel de fond : voiles indigo et violets peints sur une sphère inversée.
export function createNebula() {
  const W = 2048, H = 1024
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#02040f'
  ctx.fillRect(0, 0, W, H)
  const blobs = [
    [0.18, 0.45, 0.32, 'rgba(40,60,170,0.20)'],
    [0.42, 0.62, 0.28, 'rgba(70,40,150,0.14)'],
    [0.66, 0.38, 0.36, 'rgba(20,70,160,0.16)'],
    [0.88, 0.55, 0.25, 'rgba(60,30,120,0.12)'],
    [0.52, 0.50, 0.55, 'rgba(25,40,110,0.10)'],
  ]
  for (const [x, y, r, c] of blobs) {
    for (const dx of [-W, 0, W]) { // répété pour que la jointure soit invisible
      const g = ctx.createRadialGradient(x * W + dx, y * H, 0, x * W + dx, y * H, r * W)
      g.addColorStop(0, c)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }
  }
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  return new THREE.Mesh(
    new THREE.SphereGeometry(300, 48, 24),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, toneMapped: false })
  )
}

// Halo atmosphérique (effet de Fresnel) qui respire doucement.
export function createAtmosphere() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#3f7bff') } },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec3 vNormal;
      void main() {
        float i = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
        i *= 0.9 + 0.1 * sin(uTime * 0.8);
        gl_FragColor = vec4(uColor, 1.0) * clamp(i, 0.0, 1.5);
      }`,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  return new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 64), mat)
}
