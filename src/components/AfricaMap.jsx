import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3'
import * as topojson from 'topojson-client'
import { countriesData, COLORS } from '../data/countries.js'

// Mapping exhaustif des noms GeoJSON → nos données
const NAME_MAP = {
  "Democratic Republic of the Congo": "Congo",
  "Republic of the Congo": "Congo",
  "Côte d'Ivoire": "Ivory Coast",
  "United Republic of Tanzania": "Tanzania",
  "W. Sahara": "Western Sahara",
  "Central African Rep.": "Central African Republic",
  "Eq. Guinea": "Equatorial Guinea",
  "S. Sudan": "South Sudan",
  "Somaliland": "Somalia",
}

const AFRICA_NAMES = new Set([
  "Algeria","Angola","Benin","Botswana","Burkina Faso","Burundi",
  "Cameroon","Cape Verde","Central African Republic","Central African Rep.",
  "Chad","Democratic Republic of the Congo","Republic of the Congo",
  "Côte d'Ivoire","Djibouti","Egypt","Equatorial Guinea","Eq. Guinea",
  "Eritrea","Ethiopia","Gabon","Gambia","Ghana","Guinea","Guinea-Bissau",
  "Kenya","Lesotho","Liberia","Libya","Madagascar","Malawi","Mali",
  "Mauritania","Mauritius","Morocco","Mozambique","Namibia","Niger",
  "Nigeria","Rwanda","Senegal","Sierra Leone","Somalia","Somaliland",
  "South Africa","South Sudan","S. Sudan","Sudan","Tanzania",
  "United Republic of Tanzania","Togo","Tunisia","Uganda",
  "Western Sahara","W. Sahara","Zambia","Zimbabwe"
])

const getName = (n) => NAME_MAP[n] || n

export default function AfricaMap({ onCountryClick, activeData, selectedCountry }) {
  const svgRef = useRef(null)
  const canvasRef = useRef(null)
  const zoomRef = useRef(null)
  const frameRef = useRef(null)

  const getColor = useCallback((rawName) => {
    const name = getName(rawName)
    const data = countriesData[name]
    if (!data) return '#0d1b3e'
    const colors = COLORS[activeData]
    const scale = d3.scaleLinear().domain([0, 0.5, 1]).range(colors)
    if (activeData === 'population') return scale(Math.min(parseFloat(data.population) / 150, 1))
    if (activeData === 'gdp') return scale(Math.min(parseFloat(data.gdp) / 500, 1))
    if (activeData === 'languages') return scale(Math.min(data.langues.length / 5, 1))
    if (activeData === 'fauna') return scale(Math.min(data.fauna.length / 6, 1))
    return '#0d1b3e'
  }, [activeData])

  // Background animé canvas
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let W = canvas.width = window.innerWidth
    let H = canvas.height = window.innerHeight

    const particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.4 + 0.1,
      phase: Math.random() * Math.PI * 2
    }))

    const symbols = Array.from({ length: 15 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      scale: 0.5 + Math.random() * 0.7,
      alpha: 0.025 + Math.random() * 0.035,
      type: Math.floor(Math.random() * 3),
      rot: Math.random() * Math.PI * 2
    }))

    const topoLines = Array.from({ length: 7 }, (_, i) => ({
      y: (i + 1) * H / 8,
      amplitude: 12 + Math.random() * 20,
      freq: 0.003 + Math.random() * 0.003,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0003 + Math.random() * 0.0003
    }))

    let t = 0
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#020818'
      ctx.fillRect(0, 0, W, H)

      // Lueurs
      ;[
        { x: W*0.2, y: H*0.3, r: 300, c: 'rgba(0,80,160,0.07)' },
        { x: W*0.5, y: H*0.6, r: 350, c: 'rgba(0,100,180,0.05)' },
        { x: W*0.75, y: H*0.4, r: 250, c: 'rgba(0,60,140,0.06)' },
      ].forEach(g => {
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r)
        grad.addColorStop(0, g.c); grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H)
      })

      // Grille
      const gs = 60
      ctx.strokeStyle = 'rgba(0,180,216,0.04)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += gs) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
      }
      for (let y = 0; y < H; y += gs) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
      }

      // Points grille
      for (let x = 0; x < W; x += gs) {
        for (let y = 0; y < H; y += gs) {
          const pulse = Math.sin(t * 0.5 + x * 0.01 + y * 0.01) * 0.5 + 0.5
          ctx.fillStyle = `rgba(0,180,216,${pulse * 0.07})`
          ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill()
        }
      }

      // Courbes topo
      topoLines.forEach(line => {
        line.phase += line.speed
        ctx.beginPath()
        ctx.strokeStyle = 'rgba(0,180,216,0.055)'
        ctx.lineWidth = 1
        for (let x = 0; x <= W; x += 4) {
          const y = line.y
            + Math.sin(x * line.freq + line.phase) * line.amplitude
            + Math.sin(x * line.freq * 0.5 + line.phase * 0.7) * (line.amplitude * 0.4)
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()
      })

      // Symboles africains
      symbols.forEach(s => {
        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.rot + t * 0.0002)
        ctx.scale(s.scale * 2, s.scale * 2)
        ctx.strokeStyle = `rgba(0,245,212,${s.alpha})`
        ctx.lineWidth = 1

        if (s.type === 0) {
          ctx.beginPath()
          ctx.moveTo(0, -14); ctx.lineTo(14, 0)
          ctx.lineTo(0, 14); ctx.lineTo(-14, 0); ctx.closePath(); ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(0, -7); ctx.lineTo(7, 0)
          ctx.lineTo(0, 7); ctx.lineTo(-7, 0); ctx.closePath(); ctx.stroke()
        } else if (s.type === 1) {
          for (let r = 4; r <= 14; r += 5) {
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke()
          }
          ctx.beginPath()
          ctx.moveTo(-14, 0); ctx.lineTo(14, 0)
          ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.moveTo(-14,-4); ctx.lineTo(-4,-4); ctx.lineTo(-4,-14)
          ctx.lineTo(4,-14); ctx.lineTo(4,-4); ctx.lineTo(14,-4)
          ctx.lineTo(14,4); ctx.lineTo(4,4); ctx.lineTo(4,14)
          ctx.lineTo(-4,14); ctx.lineTo(-4,4); ctx.lineTo(-14,4)
          ctx.closePath(); ctx.stroke()
        }
        ctx.restore()
      })

      // Connexions particules
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x, dy = p.y - p2.y
          const dist = Math.sqrt(dx*dx + dy*dy)
          if (dist < 100) {
            ctx.beginPath()
            ctx.strokeStyle = `rgba(0,180,216,${(1 - dist/100) * 0.12})`
            ctx.lineWidth = 0.5
            ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y); ctx.stroke()
          }
        })
      })

      // Particules
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.phase += 0.02
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
        ctx.fillStyle = `rgba(0,245,212,${p.alpha * (0.6 + Math.sin(p.phase) * 0.4)})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      })

      t += 0.016
      frameRef.current = requestAnimationFrame(draw)
    }
    draw()

    const onResize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Carte D3
  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    const W = window.innerWidth
    const H = window.innerHeight
    svg.attr('width', W).attr('height', H)

    const projection = d3.geoMercator()
      .center([20, 2])
      .scale(W / 4.2)
      .translate([W / 2, H / 2])

    const path = d3.geoPath().projection(projection)

    const zoom = d3.zoom()
      .scaleExtent([1, 8])
      .on('zoom', (event) => g.attr('transform', event.transform))
    svg.call(zoom)
    zoomRef.current = zoom

    const g = svg.append('g')

    // Filtre glow
    const defs = svg.append('defs')
    const filter = defs.append('filter').attr('id', 'glow')
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur')
    const feMerge = filter.append('feMerge')
    feMerge.append('feMergeNode').attr('in', 'coloredBlur')
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic')

    const tooltip = d3.select('body').append('div')
      .style('position', 'fixed')
      .style('background', 'rgba(2,8,24,0.95)')
      .style('border', '1px solid rgba(0,180,216,0.4)')
      .style('color', '#00f5d4')
      .style('font-family', 'DM Mono, monospace')
      .style('font-size', '0.6rem')
      .style('letter-spacing', '0.15em')
      .style('padding', '0.4rem 0.8rem')
      .style('border-radius', '2px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 300)
      .style('transition', 'opacity 0.2s')
      .style('box-shadow', '0 0 15px rgba(0,180,216,0.2)')

    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(world => {
        const countries = topojson.feature(world, world.objects.countries)
        const africaFeatures = countries.features.filter(f => AFRICA_NAMES.has(f.properties.name))

        g.selectAll('.country')
          .data(africaFeatures)
          .enter()
          .append('path')
          .attr('class', 'country')
          .attr('d', path)
          .attr('fill', d => getColor(d.properties.name))
          .attr('stroke', 'rgba(0,180,216,0.25)')
          .attr('stroke-width', 0.8)
          .style('cursor', 'none')
          .style('transition', 'fill 0.4s ease')
          .on('mouseover', function(_e, d) {
            d3.select(this)
              .attr('stroke', '#00f5d4')
              .attr('stroke-width', 2)
              .attr('filter', 'url(#glow)')
            tooltip.style('opacity', 1).text(getName(d.properties.name).toUpperCase())
          })
          .on('mousemove', (e) => {
            tooltip.style('left', (e.clientX + 16) + 'px').style('top', (e.clientY - 10) + 'px')
          })
          .on('mouseout', function() {
            d3.select(this)
              .attr('stroke', 'rgba(0,180,216,0.25)')
              .attr('stroke-width', 0.8)
              .attr('filter', 'none')
            tooltip.style('opacity', 0)
          })
          .on('click', function(e, d) {
            const name = getName(d.properties.name)
            const data = countriesData[name]
            if (data) {
              onCountryClick({ name, ...data })
              const bounds = path.bounds(d)
              const dx = bounds[1][0] - bounds[0][0]
              const dy = bounds[1][1] - bounds[0][1]
              const x = (bounds[0][0] + bounds[1][0]) / 2
              const y = (bounds[0][1] + bounds[1][1]) / 2
              const scale = Math.max(1, Math.min(6, 0.9 / Math.max(dx / W, dy / H)))
              svg.transition().duration(900).ease(d3.easeCubicInOut)
                .call(zoom.transform, d3.zoomIdentity
                  .translate(W/2 - scale*x, H/2 - scale*y)
                  .scale(scale))
            }
          })
      })

    return () => { tooltip.remove() }
  }, [activeData, getColor, onCountryClick, selectedCountry])

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />
      <svg ref={svgRef} style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'transparent' }} />

      <button data-hover
        onClick={() => {
          d3.select(svgRef.current).transition().duration(600)
            .call(zoomRef.current.transform, d3.zoomIdentity)
        }}
        style={{
          position: 'fixed', bottom: '2rem', right: '2rem',
          fontFamily: 'DM Mono, monospace', fontSize: '0.6rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          cursor: 'none', color: 'rgba(0,180,216,0.6)',
          background: 'rgba(2,8,24,0.9)',
          border: '1px solid rgba(0,180,216,0.2)',
          padding: '0.6rem 1.2rem', borderRadius: '2px',
          transition: 'all 0.3s', zIndex: 200
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = '#00f5d4'
          e.currentTarget.style.borderColor = 'rgba(0,245,212,0.5)'
          e.currentTarget.style.boxShadow = '0 0 15px rgba(0,180,216,0.2)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = 'rgba(0,180,216,0.6)'
          e.currentTarget.style.borderColor = 'rgba(0,180,216,0.2)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        ↺ Reset zoom
      </button>

      <div style={{
        position: 'fixed', bottom: '2rem', left: '2rem',
        fontFamily: 'DM Mono, monospace', fontSize: '0.55rem',
        letterSpacing: '0.12em', color: 'rgba(0,180,216,0.4)',
        textTransform: 'uppercase', zIndex: 200
      }}>
        Clique sur un pays · Scroll pour zoomer
      </div>
    </div>
  )
}