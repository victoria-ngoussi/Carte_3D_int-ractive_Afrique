import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import * as topojson from 'topojson-client'
import { countriesData } from '../data/countries.js'

const AFRICA_COUNTRIES = [
  "Algeria","Angola","Benin","Botswana","Burkina Faso","Burundi",
  "Cameroon","Cape Verde","Central African Republic","Chad","Comoros",
  "Congo","Ivory Coast","Djibouti","Egypt","Equatorial Guinea","Eritrea",
  "Ethiopia","Gabon","Gambia","Ghana","Guinea","Guinea-Bissau","Kenya",
  "Lesotho","Liberia","Libya","Madagascar","Malawi","Mali","Mauritania",
  "Mauritius","Morocco","Mozambique","Namibia","Niger","Nigeria","Rwanda",
  "Senegal","Sierra Leone","Somalia","South Africa","South Sudan","Sudan",
  "Swaziland","Tanzania","Togo","Tunisia","Uganda","Western Sahara","Zambia","Zimbabwe"
]

const COLORS = {
  population: ["#1a3a2a", "#2d6a4f", "#52b788"],
  gdp:        ["#1a1a3a", "#2d2d6a", "#5252b7"],
  languages:  ["#2a1a3a", "#4a2d6a", "#8852b7"],
  fauna:      ["#3a1a1a", "#6a2d2d", "#b75252"]
}

export default function Map({ onCountryClick, activeData }) {
  const svgRef = useRef(null)
  const [hoveredCountry, setHoveredCountry] = useState(null)

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const width = window.innerWidth
    const height = window.innerHeight

    svg.attr('width', width).attr('height', height)

    const projection = d3.geoMercator()
      .center([20, 0])
      .scale(width / 5.5)
      .translate([width / 2, height / 2])

    const path = d3.geoPath().projection(projection)

    const colorScale = d3.scaleLinear()
      .domain([0, 0.5, 1])
      .range(COLORS[activeData])

    function getCountryColor(name) {
      const data = countriesData[name]
      if (!data) return '#1a1a1a'

      if (activeData === 'population') {
        const val = parseFloat(data.population)
        return colorScale(Math.min(val / 150, 1))
      }
      if (activeData === 'gdp') {
        const val = parseFloat(data.gdp)
        return colorScale(Math.min(val / 500, 1))
      }
      if (activeData === 'languages') {
        return colorScale(Math.min(data.languages.length / 5, 1))
      }
      if (activeData === 'fauna') {
        const count = data.fauna.split(',').length
        return colorScale(Math.min(count / 5, 1))
      }
      return '#1a1a1a'
    }

    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(world => {
        const countries = topojson.feature(world, world.objects.countries)

        const africaFeatures = countries.features.filter(f =>
          AFRICA_COUNTRIES.includes(f.properties.name)
        )

        svg.selectAll('.country')
          .data(africaFeatures)
          .enter()
          .append('path')
          .attr('class', 'country')
          .attr('d', path)
          .attr('fill', d => getCountryColor(d.properties.name))
          .attr('stroke', '#2a2a2a')
          .attr('stroke-width', 0.8)
          .style('cursor', 'pointer')
          .style('transition', 'fill 0.3s ease')
          .on('mouseover', function(_event, d) {
            d3.select(this)
              .attr('stroke', '#c9a96e')
              .attr('stroke-width', 1.5)
            setHoveredCountry(d.properties.name)
          })
          .on('mouseout', function() {
            d3.select(this)
              .attr('stroke', '#2a2a2a')
              .attr('stroke-width', 0.8)
            setHoveredCountry(null)
          })
          .on('click', function(_event, d) {
            const name = d.properties.name
            const data = countriesData[name]
            if (data) onCountryClick({ name, ...data })
          })
      })
  }, [activeData, onCountryClick])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
      <svg ref={svgRef} style={{ display: 'block' }} />
      {hoveredCountry && (
        <div style={{
          position: 'absolute', bottom: '2rem', left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(10,10,10,0.9)',
          border: '1px solid rgba(201,169,110,0.3)',
          padding: '0.5rem 1.2rem',
          borderRadius: '2px',
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.75rem',
          letterSpacing: '0.1em',
          color: '#c9a96e',
          pointerEvents: 'none'
        }}>
          {hoveredCountry.toUpperCase()}
        </div>
      )}
    </div>
  )
}