import { useState } from 'react'
import Cursor from './components/Cursor'
import Intro from './components/Intro'
import Globe from './components/Globe'
import AfricaMap from './components/AfricaMap'
import CountryPanel from './components/CountryPanel'
import DataSwitcher from './components/DataSwitcher'
import './App.css'

export default function App() {
  const [phase, setPhase] = useState('intro')
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [activeData, setActiveData] = useState('population')

  return (
    <div className="app">
      <Cursor />
      {phase === 'intro' && (
        <Intro onEnter={() => setPhase('globe')} />
      )}
      {phase === 'globe' && (
        <Globe onExplore={() => setPhase('map')} />
      )}
      {phase === 'map' && (
        <>
          <DataSwitcher activeData={activeData} setActiveData={setActiveData} />
          <AfricaMap
            onCountryClick={setSelectedCountry}
            activeData={activeData}
            selectedCountry={selectedCountry}
          />
          <CountryPanel
            country={selectedCountry}
            onClose={() => setSelectedCountry(null)}
          />
        </>
      )}
    </div>
  )
}