import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import * as d3 from 'd3'
import * as topojson from 'topojson-client'
import gsap from 'gsap'

export default function Globe({ onExplore }) {
  const mountRef = useRef(null)
  const frameRef = useRef(null)
  const globeRef = useRef(null)
  const cameraRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    const W = window.innerWidth
    const H = window.innerHeight

    // Scene
    const scene = new THREE.Scene()

    // Camera
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000)
    camera.position.z = 3.2
    cameraRef.current = camera

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)

    // Lumières — sans Object.assign
    const ambientLight = new THREE.AmbientLight(0x0a1628, 0.9)
    scene.add(ambientLight)

    const dirLight1 = new THREE.DirectionalLight(0x00b4d8, 1.4)
    dirLight1.position.set(5, 3, 5)
    scene.add(dirLight1)

    const dirLight2 = new THREE.DirectionalLight(0x0077b6, 0.5)
    dirLight2.position.set(-5, -3, -5)
    scene.add(dirLight2)

    // Background étoiles
    const bgCanvas = document.createElement('canvas')
    bgCanvas.width = 2048
    bgCanvas.height = 2048
    const bgCtx = bgCanvas.getContext('2d')
    bgCtx.fillStyle = '#020818'
    bgCtx.fillRect(0, 0, 2048, 2048)

    // Nébuleuses
    const nebulae = [
      { x: 400, y: 500, r: 700, c: 'rgba(0,60,140,0.18)' },
      { x: 1600, y: 700, r: 600, c: 'rgba(0,40,100,0.14)' },
      { x: 1000, y: 1600, r: 800, c: 'rgba(0,80,160,0.12)' },
      { x: 300, y: 1500, r: 500, c: 'rgba(0,100,180,0.1)' },
    ]
    nebulae.forEach(n => {
      const g = bgCtx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r)
      g.addColorStop(0, n.c)
      g.addColorStop(1, 'transparent')
      bgCtx.fillStyle = g
      bgCtx.fillRect(0, 0, 2048, 2048)
    })

    // Étoiles rondes
    for (let i = 0; i < 3500; i++) {
      const x = Math.random() * 2048
      const y = Math.random() * 2048
      const r = Math.random() * 1.2 + 0.2
      const a = Math.random() * 0.8 + 0.1
      bgCtx.fillStyle = `rgba(${180 + Math.floor(Math.random()*55)},${200 + Math.floor(Math.random()*55)},255,${a})`
      bgCtx.beginPath()
      bgCtx.arc(x, y, r, 0, Math.PI * 2)
      bgCtx.fill()
    }

    // Étoiles brillantes avec rayons
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * 2048
      const y = Math.random() * 2048
      bgCtx.fillStyle = 'rgba(220,235,255,0.95)'
      bgCtx.beginPath()
      bgCtx.arc(x, y, 1.8, 0, Math.PI * 2)
      bgCtx.fill()
      bgCtx.strokeStyle = 'rgba(220,235,255,0.2)'
      bgCtx.lineWidth = 0.5
      bgCtx.beginPath()
      bgCtx.moveTo(x - 10, y); bgCtx.lineTo(x + 10, y)
      bgCtx.moveTo(x, y - 10); bgCtx.lineTo(x, y + 10)
      bgCtx.stroke()
    }

    const bgTex = new THREE.CanvasTexture(bgCanvas)
    const bgMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshBasicMaterial({ map: bgTex, depthWrite: false })
    )
    bgMesh.position.z = -9
    scene.add(bgMesh)

    // Globe placeholder visible immédiatement
    const globeGeo = new THREE.SphereGeometry(1, 64, 64)
    const globeMat = new THREE.MeshPhongMaterial({
      color: 0x020c1f,
      transparent: true,
      opacity: 0.95,
      shininess: 25
    })
    const globe = new THREE.Mesh(globeGeo, globeMat)
    globe.scale.set(0, 0, 0)
    scene.add(globe)
    globeRef.current = globe

    // Atmosphère
    const atmosGeo = new THREE.SphereGeometry(1.055, 64, 64)
    const atmosMat = new THREE.MeshPhongMaterial({
      color: 0x00b4d8,
      transparent: true,
      opacity: 0.07,
      side: THREE.FrontSide
    })
    scene.add(new THREE.Mesh(atmosGeo, atmosMat))

    // Halo
    const haloGeo = new THREE.SphereGeometry(1.1, 64, 64)
    const haloMat = new THREE.MeshPhongMaterial({
      color: 0x0077b6,
      transparent: true,
      opacity: 0.03,
      side: THREE.BackSide
    })
    scene.add(new THREE.Mesh(haloGeo, haloMat))

    // Anneau orbital
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.002, 2, 200),
      new THREE.MeshBasicMaterial({
        color: 0x00b4d8,
        transparent: true,
        opacity: 0.25
      })
    )
    ring.rotation.x = Math.PI / 3.5
    scene.add(ring)

    // Particules orbitales
    const pGeo = new THREE.BufferGeometry()
    const pPos = new Float32Array(2500 * 3)
    const pCol = new Float32Array(2500 * 3)
    for (let i = 0; i < 2500; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      const r = 1.6 + Math.random() * 3.5
      pPos[i*3]   = r * Math.sin(phi) * Math.cos(theta)
      pPos[i*3+1] = r * Math.cos(phi)
      pPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta)
      pCol[i*3]   = 0
      pCol[i*3+1] = 0.5 + Math.random() * 0.5
      pCol[i*3+2] = 0.8 + Math.random() * 0.2
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
    scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: 0.01,
      vertexColors: true,
      transparent: true,
      opacity: 0.5
    })))

    // Animation entrée globe
    gsap.to(globe.scale, {
      x: 1, y: 1, z: 1,
      duration: 1.8,
      ease: 'elastic.out(1,0.5)'
    })

    // Chargement TopoJSON pour la texture du globe
    const AFRICA_SET = new Set([
      "Algeria","Angola","Benin","Botswana","Burkina Faso","Burundi",
      "Cameroon","Central African Republic","Chad",
      "Democratic Republic of the Congo","Republic of the Congo",
      "Côte d'Ivoire","Djibouti","Egypt","Equatorial Guinea","Eritrea",
      "Ethiopia","Gabon","Gambia","Ghana","Guinea","Guinea-Bissau",
      "Kenya","Lesotho","Liberia","Libya","Madagascar","Malawi","Mali",
      "Mauritania","Morocco","Mozambique","Namibia","Niger","Nigeria",
      "Rwanda","Senegal","Sierra Leone","Somalia","South Africa",
      "South Sudan","Sudan","Tanzania","United Republic of Tanzania",
      "Togo","Tunisia","Uganda","Zambia","Zimbabwe",
      "Western Sahara","W. Sahara"
    ])

    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(world => {
        const globeCanvas = document.createElement('canvas')
        globeCanvas.width = 4096
        globeCanvas.height = 2048
        const gCtx = globeCanvas.getContext('2d')

        // Océan
        gCtx.fillStyle = '#020c1f'
        gCtx.fillRect(0, 0, 4096, 2048)

        // Grille
        gCtx.strokeStyle = 'rgba(0,120,180,0.08)'
        gCtx.lineWidth = 1
        for (let i = 0; i <= 24; i++) {
          const x = (i / 24) * 4096
          gCtx.beginPath(); gCtx.moveTo(x, 0); gCtx.lineTo(x, 2048); gCtx.stroke()
        }
        for (let i = 0; i <= 12; i++) {
          const y = (i / 12) * 2048
          gCtx.beginPath(); gCtx.moveTo(0, y); gCtx.lineTo(4096, y); gCtx.stroke()
        }

        // Projection
        const proj = d3.geoEquirectangular()
          .scale(4096 / (2 * Math.PI))
          .translate([4096 / 2, 2048 / 2])
        const pathGen = d3.geoPath().projection(proj).context(gCtx)
        const countries = topojson.feature(world, world.objects.countries)

        // Dessiner pays
        countries.features.forEach(f => {
          const isAfrica = AFRICA_SET.has(f.properties.name)
          gCtx.beginPath()
          pathGen(f)
          if (isAfrica) {
            gCtx.fillStyle = 'rgba(0,140,200,0.75)'
            gCtx.strokeStyle = 'rgba(0,245,212,1)'
            gCtx.lineWidth = 4
          } else {
            gCtx.fillStyle = 'rgba(0,45,90,0.55)'
            gCtx.strokeStyle = 'rgba(0,90,150,0.4)'
            gCtx.lineWidth = 1
          }
          gCtx.fill()
          gCtx.stroke()
        })

        // Label Afrique
        gCtx.fillStyle = 'rgba(0,245,212,0.65)'
        gCtx.font = 'bold 38px sans-serif'
        gCtx.textAlign = 'center'
        gCtx.fillText('AFRICA', 4096 * 0.515, 2048 * 0.545)

        // Appliquer texture au globe existant
        const tex = new THREE.CanvasTexture(globeCanvas)
        globe.material.map = tex
        globe.material.color.set(0xffffff)
        globe.material.needsUpdate = true
      })
      .catch(err => console.error('TopoJSON error:', err))

    // Mouse parallax
    let mouseX = 0, mouseY = 0
    const onMouse = (e) => {
      mouseX = (e.clientX / W - 0.5) * 0.5
      mouseY = (e.clientY / H - 0.5) * 0.5
    }
    window.addEventListener('mousemove', onMouse)

    // Resize
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    // Animation loop
    let t = 0
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate)
      t += 0.005
      globe.rotation.y += 0.0012
      ring.rotation.z += 0.002
      atmosMat.opacity = 0.07 + Math.sin(t) * 0.025
      camera.position.x += (mouseX - camera.position.x) * 0.025
      camera.position.y += (-mouseY - camera.position.y) * 0.025
      camera.lookAt(scene.position)
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  const handleExplore = () => {
    const globe = globeRef.current
    const camera = cameraRef.current
    if (globe) {
      gsap.to(globe.scale, {
        x: 0, y: 0, z: 0,
        duration: 0.8,
        ease: 'power3.in',
        onComplete: onExplore
      })
    } else {
      onExplore()
    }
    if (camera) {
      gsap.to(camera.position, {
        z: 0.5,
        duration: 1,
        ease: 'power3.in'
      })
    }
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      <div style={{
        position: 'absolute', top: '2rem', left: '50%',
        transform: 'translateX(-50%)',
        textAlign: 'center', zIndex: 10
      }}>
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(1.4rem, 3.5vw, 2.5rem)',
          fontWeight: 300, color: '#e8f4ff',
          letterSpacing: '0.05em'
        }}>
          Africa <em style={{ color: '#00b4d8', fontStyle: 'italic' }}>Interactive</em>
        </p>
        <p style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.55rem', letterSpacing: '0.2em',
          color: 'rgba(0,180,216,0.5)',
          textTransform: 'uppercase', marginTop: '0.4rem'
        }}>
          54 pays · données culturelles & naturelles
        </p>
      </div>

      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'flex-end',
        paddingBottom: '4rem', pointerEvents: 'none', zIndex: 10
      }}>
        <p style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.58rem', letterSpacing: '0.25em',
          color: 'rgba(0,180,216,0.45)',
          textTransform: 'uppercase', marginBottom: '1.5rem'
        }}>
          Survole le globe · Clique pour explorer
        </p>
        <button
          onClick={handleExplore}
          data-hover
          style={{
            pointerEvents: 'all',
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.65rem', letterSpacing: '0.15em',
            textTransform: 'uppercase', color: '#020818',
            background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
            border: 'none', padding: '0.9rem 2.5rem',
            borderRadius: '2px', cursor: 'none',
            transition: 'opacity 0.3s, transform 0.3s, box-shadow 0.3s',
            boxShadow: '0 0 30px rgba(0,180,216,0.4)'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.opacity = '0.85'
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = '0 0 50px rgba(0,180,216,0.7)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.opacity = '1'
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 0 30px rgba(0,180,216,0.4)'
          }}
        >
          Explorer l'Afrique →
        </button>
      </div>
    </div>
  )
}