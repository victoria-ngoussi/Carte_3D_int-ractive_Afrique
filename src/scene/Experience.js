import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import ConicPolygonGeometry from 'three-conic-polygon-geometry'
import * as topojson from 'topojson-client'
import { geoCentroid, geoBounds, geoGraticule10 } from 'd3-geo'
import gsap from 'gsap'
import { AFRICA, africaIdOf } from '../data/africa.js'
import { FLAGS } from '../data/flags.js'
import { toVec3, fromVec3, polygonsOf, linesToSegments, continentOf } from './geo.js'
import { createStars, createNebula, createAtmosphere } from './sky.js'
import { AfricaGround } from './overlays.js'
import { buildFlagThread } from './thread.js'
import geoMeta from '../data/generated/geo-meta.json'
import languagesData from '../data/generated/languages.json'

// Rayons (globe = 1). Les pays d'Afrique sont des prismes qui partent de
// sous l'océan : on les fait « émerger » en jouant sur leur échelle.
const R_LAND = 1.0012
const R_BORDER = 1.0022
const R_GRID = 1.0006
const AFRICA_BOTTOM = 0.94
const SCALE_HIDDEN = 0.985
const SCALE_GLOBE = 1.0018
const SCALE_AFRICA = 1.012
const LIFT_HOVER = 0.007
const LIFT_SELECTED = 0.014
const LIFT_DATA = 0.05

const REVEAL_ORDER = ['ameriques', 'europe', 'asie', 'oceanie', 'antarctique']
const PATCHWORK = ['#1c3f92', '#2550a8', '#1a3683', '#2c5cb9', '#21479b', '#2a4fa0']

// Distance adaptée au format de l'écran pour que tout le continent tienne.
const viewAfrica = (aspect) => ({
  lat: 2, lng: 18,
  dist: THREE.MathUtils.clamp(2.95 * Math.pow(1.25 / Math.min(aspect, 1.25), 0.85), 2.95, 4.6),
})

export default class Experience {
  constructor(container, callbacks = {}) {
    this.container = container
    this.cb = callbacks
    this.mode = 'intro' // intro → globe → africa
    this.selectedId = null
    this.hoveredId = null
    this.layer = null
    this.viewShift = 0
    this.countries = new Map() // id → { group, caps, sides, outline, feature, color }
    this.continents = new Map() // nom → { mesh, border }
    this.pointer = new THREE.Vector2()
    this.pointerDirty = false
    this.disposed = false
    this.overlays = { rivers: false, languages: false, relief: false }
    this.langHover = -1

    this.#initRenderer()
    this.#initScene()
    this.#bindEvents()
    this.clock = new THREE.Clock()
    this.loop = () => this.#tick()
    this.renderer.setAnimationLoop(this.loop)
  }

  // ---------------------------------------------------------------- setup

  #initRenderer() {
    const { clientWidth: w, clientHeight: h } = this.container
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(w, h)
    this.renderer.setClearColor(0x02040f)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.1
    this.container.appendChild(this.renderer.domElement)

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.01, 600)
    this.camera.position.set(0, 0, 30)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.06
    this.controls.enablePan = false
    this.controls.enabled = false
    this.controls.autoRotateSpeed = 0.35
  }

  #initScene() {
    this.scene = new THREE.Scene()
    this.scene.add(this.camera)

    this.stars = createStars(this.renderer.getPixelRatio())
    this.scene.add(this.stars)
    this.scene.add(createNebula())

    // Lumière principale accrochée à la caméra : la face visible reste éclairée.
    const key = new THREE.DirectionalLight(0xcfe0ff, 2.2)
    key.position.set(1.5, 1.8, 2)
    this.camera.add(key)
    this.camera.add(key.target)
    this.scene.add(new THREE.AmbientLight(0x3a4f9a, 0.9))

    this.globe = new THREE.Group()
    this.globe.scale.setScalar(0.0001)
    this.scene.add(this.globe)

    const ocean = new THREE.Mesh(
      new THREE.SphereGeometry(1, 128, 128),
      new THREE.MeshStandardMaterial({ color: 0x050d2e, roughness: 0.62, metalness: 0.15, emissive: 0x020722 })
    )
    this.ocean = ocean
    this.globe.add(ocean)

    this.atmosphere = createAtmosphere()
    this.globe.add(this.atmosphere)

    this.grid = new THREE.LineSegments(
      linesToSegments(geoGraticule10().coordinates, R_GRID),
      new THREE.LineBasicMaterial({ color: 0x3f63c4, transparent: true, opacity: 0.0 })
    )
    this.globe.add(this.grid)

    this.raycaster = new THREE.Raycaster()
  }

  // Chargement des frontières (Natural Earth via world-atlas), découpé
  // dans son propre fichier JS par Vite pour ne pas bloquer le 1er affichage.
  async load() {
    const [w50, w110] = await Promise.all([
      import('world-atlas/countries-50m.json').then(m => m.default),
      import('world-atlas/countries-110m.json').then(m => m.default),
    ])
    if (this.disposed) return
    this.#buildWorld(w110)
    this.#buildAfrica(w50)
  }

  #buildWorld(world) {
    const features = topojson.feature(world, world.objects.countries).features
      .filter(f => !africaIdOf(f))

    const byContinent = new Map(REVEAL_ORDER.map(c => [c, []]))
    for (const f of features) {
      const c = continentOf(geoCentroid(f))
      for (const poly of polygonsOf(f.geometry)) {
        try {
          byContinent.get(c).push(new ConicPolygonGeometry(poly, R_LAND, R_LAND, false, true, false, 3))
        } catch { /* polygone dégénéré : on l'ignore */ }
      }
    }

    const isAfr = g => Boolean(africaIdOf({ id: g.id, properties: g.properties }))
    for (const [name, geoms] of byContinent) {
      const group = new THREE.Group()
      const mat = new THREE.MeshStandardMaterial({
        color: 0x2b3f8c, roughness: 0.8, metalness: 0.05, transparent: true, opacity: 0,
      })
      for (const g of geoms) group.add(new THREE.Mesh(g, mat))

      const borderLines = topojson.mesh(world, {
        type: 'GeometryCollection',
        geometries: world.objects.countries.geometries.filter(g => {
          if (isAfr(g)) return false
          const f = topojson.feature(world, g)
          return continentOf(geoCentroid(f)) === name
        }),
      }).coordinates
      const border = new THREE.LineSegments(
        linesToSegments(borderLines, R_BORDER),
        new THREE.LineBasicMaterial({ color: 0x6d8fe8, transparent: true, opacity: 0 })
      )
      group.add(border)
      this.globe.add(group)
      this.continents.set(name, { group, mat, border })
    }
  }

  #buildAfrica(world) {
    const features = topojson.feature(world, world.objects.countries).features
    const grouped = new Map()
    for (const f of features) {
      const id = africaIdOf(f)
      if (!id) continue
      if (!grouped.has(id)) grouped.set(id, [])
      grouped.get(id).push(f)
    }

    this.africa = new THREE.Group()
    this.globe.add(this.africa)
    this.pickables = [this.ocean]

    let i = 0
    for (const [id, feats] of grouped) {
      const color = new THREE.Color(PATCHWORK[i++ % PATCHWORK.length])
      const cap = new THREE.MeshStandardMaterial({
        color, roughness: 0.65, metalness: 0.1, emissive: color.clone(), emissiveIntensity: 0.12,
        transparent: true, opacity: 0,
      })
      const side = new THREE.MeshStandardMaterial({
        color: color.clone().multiplyScalar(0.45), roughness: 0.7, metalness: 0.1, transparent: true, opacity: 0,
      })
      const group = new THREE.Group()
      group.scale.setScalar(SCALE_HIDDEN)
      group.userData.id = id

      const rings = []
      for (const f of feats) {
        for (const poly of polygonsOf(f.geometry)) {
          try {
            const geo = new ConicPolygonGeometry(poly, AFRICA_BOTTOM, 1, false, true, true, 2)
            const mesh = new THREE.Mesh(geo, [side, cap])
            mesh.userData.id = id
            group.add(mesh)
            this.pickables.push(mesh)
          } catch { /* ignore */ }
          rings.push(poly[0])
        }
      }
      const outline = new THREE.LineSegments(
        linesToSegments(rings, 1.0008),
        new THREE.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0 })
      )
      group.add(outline)

      // Une seule « feature » par pays pour le centrage caméra.
      const merged = {
        type: 'Feature',
        geometry: { type: 'MultiPolygon', coordinates: feats.flatMap(f => polygonsOf(f.geometry)) },
      }
      this.countries.set(id, { group, cap, side, outline, rings, color, baseColor: color.clone(), feature: merged })
      this.africa.add(group)
    }
  }

  // ---------------------------------------------------------------- phases

  // Étoiles → la planète apparaît → les continents s'allument → l'Afrique en dernier.
  enterGlobe() {
    this.#setMode('transition')
    return new Promise(resolve => {
      const tl = gsap.timeline({ onComplete: () => { this.#setMode('globe'); resolve() } })
      tl.to(this.globe.scale, { x: 1, y: 1, z: 1, duration: 2.6, ease: 'expo.out' }, 0)
      tl.add(this.#flyTween({ lat: 14, lng: -35, dist: 4 }, 3.2, 'power3.inOut'), 0)
      tl.to(this.grid.material, { opacity: 0.1, duration: 1.5 }, 1.2)
      REVEAL_ORDER.forEach((name, k) => {
        const c = this.continents.get(name)
        const at = 1.6 + k * 0.35
        tl.to(c.mat, { opacity: 0.85, duration: 0.9, ease: 'power2.out' }, at)
        tl.to(c.border.material, { opacity: 0.35, duration: 0.9 }, at)
      })
      // L'Afrique s'allume en dernier, plus fort, pendant que la caméra tourne vers elle.
      const t = 1.6 + REVEAL_ORDER.length * 0.35 + 0.2
      tl.add(this.#flyTween({ lat: 8, lng: 16, dist: 3.7 }, 2.4, 'power2.inOut'), t - 0.6)
      for (const c of this.countries.values()) {
        tl.to([c.cap, c.side], { opacity: 1, duration: 1 }, t)
        tl.to(c.outline.material, { opacity: 0.9, duration: 1 }, t)
        tl.to(c.group.scale, { x: SCALE_GLOBE, y: SCALE_GLOBE, z: SCALE_GLOBE, duration: 1.2, ease: 'power2.out' }, t)
        tl.fromTo(c.cap, { emissiveIntensity: 1.2 }, { emissiveIntensity: 0.12, duration: 2.2, ease: 'power2.out' }, t)
      }
    })
  }

  // Plongée vers l'Afrique : le reste du monde s'efface, les pays émergent.
  exploreAfrica() {
    this.#setMode('transition')
    return new Promise(resolve => {
      const tl = gsap.timeline({ onComplete: () => { this.#setMode('africa'); resolve() } })
      tl.add(this.#flyTween(viewAfrica(this.camera.aspect), 2.2, 'power3.inOut'), 0)
      for (const c of this.continents.values()) {
        tl.to(c.mat, { opacity: 0.28, duration: 1.4 }, 0.2)
        tl.to(c.border.material, { opacity: 0.12, duration: 1.4 }, 0.2)
      }
      tl.to(this.grid.material, { opacity: 0.05, duration: 1.4 }, 0.2)
      let k = 0
      for (const id of this.countries.keys()) {
        tl.to(this.countries.get(id).group.scale, {
          ...this.#scaleTarget(id), duration: 1.1, ease: 'back.out(2)',
        }, 1.0 + (k++ % 18) * 0.04)
      }
    })
  }

  backToGlobe() {
    this.deselect(false)
    this.#setMode('transition')
    return new Promise(resolve => {
      const tl = gsap.timeline({ onComplete: () => { this.#setMode('globe'); resolve() } })
      tl.add(this.#flyTween({ lat: 8, lng: 16, dist: 3.8 }, 1.8, 'power3.inOut'), 0)
      for (const c of this.continents.values()) {
        tl.to(c.mat, { opacity: 0.85, duration: 1.2 }, 0.3)
        tl.to(c.border.material, { opacity: 0.35, duration: 1.2 }, 0.3)
      }
      tl.to(this.grid.material, { opacity: 0.1, duration: 1.2 }, 0.3)
      for (const c of this.countries.values()) {
        tl.to(c.group.scale, { x: SCALE_GLOBE, y: SCALE_GLOBE, z: SCALE_GLOBE, duration: 1 }, 0.2)
      }
    })
  }

  resetView() {
    this.deselect(false)
    this.#runFlight(viewAfrica(this.camera.aspect), 1.4)
  }

  select(id) {
    const c = this.countries.get(id)
    if (!c || this.mode !== 'africa') return
    const prev = this.selectedId
    this.selectedId = id
    if (prev) this.#refreshCountry(prev)
    this.#refreshCountry(id)
    this.#sew(id)

    const [lng, lat] = geoCentroid(c.feature)
    const [[x0, y0], [x1, y1]] = geoBounds(c.feature)
    const span = Math.max((x1 - x0) * Math.cos(lat * Math.PI / 180), y1 - y0)
    const dist = 1 + THREE.MathUtils.clamp(span * 0.05, 0.32, 1.5)
    this.#runFlight({ lat, lng, dist }, 1.5)
    gsap.to(this, { viewShift: 1, duration: 1.2, ease: 'power3.out', onUpdate: () => this.#applyViewOffset() })
    this.cb.onSelect?.(id)
  }

  deselect(fly = true) {
    const prev = this.selectedId
    if (!prev) return
    this.selectedId = null
    this.#refreshCountry(prev)
    this.#unsew()
    gsap.to(this, { viewShift: 0, duration: 0.9, ease: 'power3.out', onUpdate: () => this.#applyViewOffset() })
    if (fly && this.mode === 'africa') {
      const { lat, lng } = fromVec3(this.camera.position)
      this.#runFlight({ lat, lng, dist: Math.max(viewAfrica(this.camera.aspect).dist * 0.75, this.camera.position.length()) }, 1.1)
    }
  }

  // Le fil aux couleurs du drapeau fait le tour du pays, comme une aiguille qui coud.
  #sew(id) {
    this.#unsew()
    const hex = FLAGS[AFRICA[id]?.iso3]?.couleurs.map(x => x.hex)
    if (!hex?.length) return
    const c = this.countries.get(id)
    const thread = buildFlagThread(c.rings, hex, this.renderer.getPixelRatio())
    c.group.add(thread)
    this.thread = thread
    gsap.to(thread.material.uniforms.uProgress, { value: 1, duration: 2.2, delay: 0.5, ease: 'power2.inOut' })
  }

  #unsew() {
    const thread = this.thread
    if (!thread) return
    this.thread = null
    gsap.killTweensOf(thread.material.uniforms.uProgress)
    gsap.to(thread.material.uniforms.uOpacity, {
      value: 0, duration: 0.4,
      onComplete: () => { thread.removeFromParent(); thread.geometry.dispose(); thread.material.dispose() },
    })
  }

  // values : { id → t ∈ [0,1] } ; palette : 3 couleurs. null = vue « pays ».
  setLayer(layer) {
    this.layer = layer
    for (const id of this.countries.keys()) this.#refreshCountry(id, 0.8)
  }

  // ---------------------------------------------------------------- couches : relief, fleuves, langues

  // Grille pays + altitude (public/data/terrain.bin), chargée à la première couche activée.
  #ensureGround() {
    this.groundPromise ??= (async () => {
      const res = await fetch(`${import.meta.env.BASE_URL}data/terrain.bin`)
      if (!res.ok) throw new Error(`terrain.bin : HTTP ${res.status}`)
      const ground = new AfricaGround(await res.arrayBuffer(), geoMeta)
      this.borders = ground.buildDrapedBorders(this.countries)
      this.globe.add(this.borders)
      this.ground = ground
      return ground
    })()
    return this.groundPromise
  }

  #ensureRivers(g) {
    this.riversPromise ??= import('../data/generated/rivers.json').then(({ default: d }) => {
      this.rivers = g.buildRivers(d.rivers, this.renderer.getPixelRatio())
      this.lakes = g.buildLakes(d.lakes)
      this.globe.add(this.lakes, this.rivers)
    })
    return this.riversPromise
  }

  #ensureLanguages(g) {
    if (!this.languages) {
      this.langData = languagesData
      this.languages = g.buildLanguages(languagesData, this.renderer.getPixelRatio())
      this.globe.add(this.languages)
    }
  }

  async setOverlay(name, on) {
    this.overlays[name] = on
    const g = await this.#ensureGround()
    if (name === 'rivers') await this.#ensureRivers(g)
    if (name === 'languages') await this.#ensureLanguages(g)
    if (this.disposed || this.overlays[name] !== on) return

    if (name === 'rivers') {
      gsap.to([this.rivers.material.uniforms.uOpacity, this.lakes.userData.material.uniforms.uOpacity], {
        value: on ? 1 : 0, duration: 0.9, overwrite: 'auto',
      })
    } else if (name === 'languages') {
      gsap.to(this.languages.material.uniforms.uOpacity, { value: on ? 1 : 0, duration: 0.9, overwrite: 'auto' })
      if (!on) this.#setLangHover(-1)
    } else if (name === 'relief') {
      this.#setRelief(on)
    }
  }

  setLanguageFilter(familyIndex) {
    if (this.languages) this.languages.material.uniforms.uOnly.value = familyIndex ?? -1
  }

  // Les pays s'enfoncent, le terrain sort de l'océan ; fleuves et langues suivent le relief.
  #setRelief(on) {
    const g = this.ground
    if (on && !this.terrain) {
      this.terrain = g.buildTerrain()
      this.terrain.scale.setScalar(0.97)
      this.globe.add(this.terrain)
    }
    if (!this.terrain) return
    this.terrain.visible = true
    const s = on ? 1 : 0.97
    const tl = gsap.timeline({ onComplete: () => { if (!on) this.terrain.visible = false } })
    tl.to(g.uniforms.uRelief, { value: on ? 1 : 0, duration: 1.4, ease: 'power2.inOut' }, 0)
    tl.to(this.terrain.scale, { x: s, y: s, z: s, duration: 1.5, ease: on ? 'power3.out' : 'power2.in' }, 0)
    tl.to(this.terrain.material, { opacity: on ? 1 : 0, duration: 1 }, on ? 0 : 0.5)
    tl.to(this.borders.material.uniforms.uOpacity, { value: on ? 1 : 0, duration: 1 }, on ? 0.4 : 0)
    for (const id of this.countries.keys()) this.#refreshCountry(id, 1.2)
  }

  // Survol des langues : projection à l'écran des points visibles, le plus proche du curseur.
  #pickLanguage() {
    if (!this.languages || !this.overlays.languages || !this.pointerClient) return -1
    const r = this.renderer.domElement.getBoundingClientRect()
    const only = this.languages.material.uniforms.uOnly.value
    const v = new THREE.Vector3()
    const cam = this.camera.position
    let best = -1, bestD = 9
    this.langData.langs.forEach(([lng, lat, fam], i) => {
      if (only >= 0 && fam !== only) return
      this.ground.placeJS(lng, lat, 0.003, v)
      if (v.dot(cam) - v.lengthSq() < 0) return // face cachée
      v.project(this.camera)
      const d = Math.hypot((v.x + 1) / 2 * r.width + r.left - this.pointerClient.x, (1 - v.y) / 2 * r.height + r.top - this.pointerClient.y)
      if (d < bestD) { bestD = d; best = i }
    })
    return best
  }

  #setLangHover(i) {
    this.langHover = i
    if (this.languages) this.languages.material.uniforms.uHover.value = i
  }

  // ---------------------------------------------------------------- état visuel d'un pays

  #scaleTarget(id) {
    if (this.mode === 'globe' || this.mode === 'intro') {
      return { x: SCALE_GLOBE, y: SCALE_GLOBE, z: SCALE_GLOBE }
    }
    // En mode relief, les prismes des pays redescendent sous l'océan : le terrain prend le relais.
    if (this.overlays.relief) return { x: SCALE_HIDDEN, y: SCALE_HIDDEN, z: SCALE_HIDDEN }
    const t = this.layer?.values[id]
    let s = SCALE_AFRICA + (t != null ? t * LIFT_DATA : 0)
    if (id === this.hoveredId) s += LIFT_HOVER
    if (id === this.selectedId) s += LIFT_SELECTED
    return { x: s, y: s, z: s }
  }

  #colorTarget(id) {
    const c = this.countries.get(id)
    if (!this.layer) return c.baseColor
    const t = this.layer.values[id]
    if (t == null) return new THREE.Color(0x141c3d)
    const [a, b, d] = this.layer.palette.map(x => new THREE.Color(x))
    return t < 0.5 ? a.lerp(b, t * 2) : b.lerp(d, (t - 0.5) * 2)
  }

  #refreshCountry(id, duration = 0.45) {
    const c = this.countries.get(id)
    if (!c) return
    const isSel = id === this.selectedId
    const isHov = id === this.hoveredId
    const dim = this.selectedId && !isSel
    const col = this.#colorTarget(id)
    if (this.mode === 'africa' || this.mode === 'transition') {
      gsap.to(c.group.scale, { ...this.#scaleTarget(id), duration, ease: 'power3.out', overwrite: 'auto' })
    }
    gsap.to(c.cap.color, { r: col.r, g: col.g, b: col.b, duration, overwrite: 'auto' })
    gsap.to(c.cap.emissive, { r: col.r, g: col.g, b: col.b, duration, overwrite: 'auto' })
    const side = col.clone().multiplyScalar(0.45)
    gsap.to(c.side.color, { r: side.r, g: side.g, b: side.b, duration, overwrite: 'auto' })
    gsap.to(c.cap, {
      emissiveIntensity: isSel ? 0.55 : isHov ? 0.4 : 0.12,
      opacity: dim ? 0.55 : 1,
      duration, overwrite: 'auto',
    })
    gsap.to(c.side, { opacity: dim ? 0.55 : 1, duration, overwrite: 'auto' })
    gsap.to(c.outline.material, {
      // Sous le fil du drapeau, le contour blanc se fait discret.
      opacity: this.overlays.relief ? 0 : isSel && FLAGS[AFRICA[id]?.iso3] ? 0.3 : isSel || isHov ? 1 : dim ? 0.35 : 0.9,
      duration, overwrite: 'auto',
    })
    c.outline.material.color.set(isSel ? 0xffffff : isHov ? 0xd9f1ff : 0x9fd8ff)
    if (this.borders) {
      const u = this.borders.material.uniforms
      u.uHover.value = this.hoveredId ? this.ground.indexOfId(this.hoveredId) : -1
      u.uSel.value = this.selectedId ? this.ground.indexOfId(this.selectedId) : -1
    }
  }

  // ---------------------------------------------------------------- caméra

  // Le point de départ est lu au démarrage du tween (et non à sa création),
  // pour pouvoir enchaîner plusieurs vols dans une même timeline.
  #flyTween(to, duration, ease = 'power2.inOut') {
    let from, dLng
    const p = { k: 0 }
    const tmp = new THREE.Vector3()
    const init = () => {
      from = fromVec3(this.camera.position)
      dLng = to.lng - from.lng
      if (dLng > 180) dLng -= 360
      if (dLng < -180) dLng += 360
    }
    return gsap.to(p, {
      k: 1, duration, ease,
      onStart: init,
      onUpdate: () => {
        if (!from) init() // un rendu peut précéder onStart (rendu différé de GSAP)
        const k = p.k
        this.camera.position.copy(toVec3(
          from.lat + (to.lat - from.lat) * k,
          from.lng + dLng * k,
          from.dist + (to.dist - from.dist) * k,
          tmp
        ))
        this.camera.lookAt(0, 0, 0)
      },
    })
  }

  #runFlight(to, duration) {
    this.flight?.kill()
    this.controls.enabled = false
    this.#setLimits(false)
    this.flight = this.#flyTween(to, duration, 'power3.inOut')
    this.flight.eventCallback('onComplete', () => {
      this.flight = null
      this.#setMode(this.mode)
    })
  }

  #setLimits(on) {
    const c = this.controls
    if (on) {
      c.minAzimuthAngle = -0.75
      c.maxAzimuthAngle = 1.35
      c.minPolarAngle = 0.68
      c.maxPolarAngle = 2.35
      c.minDistance = 1.12
      c.maxDistance = 4.8
    } else {
      c.minAzimuthAngle = -Infinity
      c.maxAzimuthAngle = Infinity
      c.minPolarAngle = 0
      c.maxPolarAngle = Math.PI
      c.minDistance = 0
      c.maxDistance = Infinity
    }
  }

  #setMode(mode) {
    this.mode = mode
    const c = this.controls
    if (mode === 'globe') {
      this.#setLimits(false)
      c.minDistance = 2
      c.maxDistance = 7
      c.enableZoom = true
      c.autoRotate = true
      c.enabled = true
    } else if (mode === 'africa') {
      this.#setLimits(true)
      c.enableZoom = true
      c.autoRotate = false
      c.enabled = true
    } else {
      c.autoRotate = false
      c.enabled = false
    }
    if (mode !== 'africa' && this.hoveredId) this.#setHovered(null)
  }

  #applyViewOffset() {
    const { clientWidth: w, clientHeight: h } = this.container
    const panel = w > 820 ? Math.min(400, w * 0.36) : 0
    const shift = (panel / 2) * this.viewShift
    if (shift > 0.5) this.camera.setViewOffset(w, h, shift, 0, w, h)
    else this.camera.clearViewOffset()
  }

  // ---------------------------------------------------------------- interactions

  #bindEvents() {
    const el = this.renderer.domElement
    let down = null
    this.onPointerMove = e => {
      const r = el.getBoundingClientRect()
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      this.pointerClient = { x: e.clientX, y: e.clientY }
      this.pointerDirty = true
    }
    this.onPointerDown = e => { down = { x: e.clientX, y: e.clientY } }
    this.onPointerUp = e => {
      if (!down) return
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
      down = null
      if (moved > 6) return
      this.onPointerMove(e)
      const id = this.#pick()
      if (this.mode === 'globe' && id) this.cb.onRequestAfrica?.()
      else if (this.mode === 'africa') {
        if (id) this.select(id)
        else if (this.selectedId) { this.deselect(); this.cb.onSelect?.(null) }
      }
    }
    this.onPointerLeave = () => { this.pointerClient = null; this.#setHovered(null) }
    this.onResize = () => {
      const { clientWidth: w, clientHeight: h } = this.container
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(w, h)
      this.#applyViewOffset()
    }
    el.addEventListener('pointermove', this.onPointerMove)
    el.addEventListener('pointerdown', this.onPointerDown)
    el.addEventListener('pointerup', this.onPointerUp)
    el.addEventListener('pointerleave', this.onPointerLeave)
    window.addEventListener('resize', this.onResize)
  }

  #pick() {
    if (!this.pickables) return null
    // Le décalage de vue (panneau ouvert) est pris en compte par la matrice de projection.
    this.raycaster.setFromCamera(this.pointer, this.camera)
    if (this.overlays.relief && this.terrain) {
      // Relief : on vise la sphère (rapide) puis on lit le pays dans la grille.
      const hit = this.raycaster.intersectObject(this.ocean, false)[0]
      if (!hit) return null
      const { lat, lng } = fromVec3(hit.point)
      const i = this.ground.cell(lng, lat)
      return i < 0 ? null : this.ground.idOfIndex(this.ground.countries[i])
    }
    const hit = this.raycaster.intersectObjects(this.pickables, false)[0]
    return hit?.object.userData.id ?? null
  }

  #setHovered(id) {
    if (id === this.hoveredId) return
    const prev = this.hoveredId
    this.hoveredId = id
    if (prev) this.#refreshCountry(prev, 0.3)
    if (id) this.#refreshCountry(id, 0.3)
    document.body.classList.toggle('cursor-country', Boolean(id))
  }

  // ---------------------------------------------------------------- boucle

  #tick() {
    const dt = this.clock.getDelta()
    const t = this.clock.elapsedTime
    this.stars.material.uniforms.uTime.value = t
    this.stars.rotation.y += dt * 0.004
    if (this.mode === 'intro') {
      this.camera.position.x = Math.sin(t * 0.05) * 1.5
      this.camera.position.y = Math.cos(t * 0.04) * 1.0
      this.camera.lookAt(0, 0, 0)
    }
    if (this.atmosphere) this.atmosphere.material.uniforms.uTime.value = t

    if (this.controls.enabled) {
      // Plus on est proche, plus la rotation est fine.
      const d = this.camera.position.length()
      this.controls.rotateSpeed = THREE.MathUtils.clamp((d - 1) * 0.55, 0.06, 0.6)
      this.controls.zoomSpeed = THREE.MathUtils.clamp((d - 1) * 0.9, 0.25, 1)
      this.controls.update()
    }

    if (this.pointerDirty && (this.mode === 'africa' || this.mode === 'globe')) {
      this.pointerDirty = false
      const id = this.#pick()
      if (this.mode === 'africa') this.#setHovered(id)
      else document.body.classList.toggle('cursor-country', Boolean(id))
      const li = this.mode === 'africa' ? this.#pickLanguage() : -1
      this.#setLangHover(li)
      if (li >= 0) {
        const [, , fam, name] = this.langData.langs[li]
        this.cb.onHover?.({ kind: 'language', name, family: this.langData.families[fam].nom, ...this.pointerClient })
      } else {
        this.cb.onHover?.(id && this.pointerClient ? { id, ...this.pointerClient, mode: this.mode } : null)
      }
    }

    if (this.ground) {
      const u = this.ground.uniforms
      u.uTime.value = t
      // Chaque couche lit la hauteur du prisme de son pays dans ce tableau.
      const lift = u.uLift.value
      lift[0] = SCALE_AFRICA
      this.ground.meta.ids.forEach((id, i) => { lift[i + 1] = this.countries.get(id)?.group.scale.x ?? SCALE_AFRICA })
      if (this.rivers) this.renderer.getDrawingBufferSize(this.rivers.material.uniforms.uResolution.value)
      if (this.languages) {
        const above = this.camera.position.length() - 1
        this.languages.material.uniforms.uSize.value = this.renderer.getPixelRatio() * THREE.MathUtils.clamp(4 + 2.5 / (above + 0.3), 5, 10)
      }
    }

    if (this.thread) {
      const u = this.thread.material.uniforms
      this.renderer.getDrawingBufferSize(u.uResolution.value)
      // En relief, le pays s'enfonce sous le terrain : le fil s'efface avec lui.
      u.uOpacity.value = THREE.MathUtils.lerp(u.uOpacity.value, this.overlays.relief ? 0 : 1, 0.08)
    }

    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.disposed = true
    this.renderer.setAnimationLoop(null)
    this.flight?.kill()
    const el = this.renderer.domElement
    el.removeEventListener('pointermove', this.onPointerMove)
    el.removeEventListener('pointerdown', this.onPointerDown)
    el.removeEventListener('pointerup', this.onPointerUp)
    el.removeEventListener('pointerleave', this.onPointerLeave)
    window.removeEventListener('resize', this.onResize)
    document.body.classList.remove('cursor-country')
    this.ground?.uniforms.uHeightTex.value.dispose()
    this.ground?.uniforms.uCountryTex.value.dispose()
    this.controls.dispose()
    this.scene.traverse(o => {
      o.geometry?.dispose()
      const m = o.material
      ;(Array.isArray(m) ? m : m ? [m] : []).forEach(x => { x.map?.dispose(); x.dispose() })
    })
    this.renderer.dispose()
    el.remove()
  }
}

