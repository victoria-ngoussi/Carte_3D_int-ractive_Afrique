import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Cursor from './components/Cursor'
import Stage from './components/Stage'
import Intro from './components/Intro'
import Tooltip from './components/Tooltip'
import CountryPanel from './components/CountryPanel'
import DataSwitcher from './components/DataSwitcher'
import { computeLayer, countryInfo } from './data/layers.js'
import './App.css'

// Phases : intro → entering → globe → diving → africa (→ leaving → globe)
export default function App() {
  const expRef = useRef(null)
  const tooltipRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)
  const [phase, setPhase] = useState('intro')
  const [selectedId, setSelectedId] = useState(null)
  const [activeData, setActiveData] = useState('pays')

  const layer = useMemo(() => computeLayer(activeData), [activeData])
  useEffect(() => { expRef.current?.setLayer(layer) }, [layer, ready])

  const enter = useCallback(() => {
    setPhase('entering')
    expRef.current.enterGlobe().then(() => setPhase('globe'))
  }, [])

  const explore = useCallback(() => {
    if (phase !== 'globe') return
    tooltipRef.current?.show(null)
    setPhase('diving')
    expRef.current.exploreAfrica().then(() => setPhase('africa'))
  }, [phase])

  const backToGlobe = () => {
    setSelectedId(null)
    setActiveData('pays')
    setPhase('leaving')
    expRef.current.backToGlobe().then(() => setPhase('globe'))
  }

  const closePanel = useCallback(() => {
    expRef.current?.deselect()
    setSelectedId(null)
  }, [])

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') closePanel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closePanel])

  return (
    <div className="app">
      <Cursor />
      <Stage
        expRef={expRef}
        onReady={() => setReady(true)}
        onError={setError}
        onHover={info => tooltipRef.current?.show(info)}
        onSelect={setSelectedId}
        onRequestAfrica={explore}
      />
      <Tooltip ref={tooltipRef} />

      {phase === 'intro' && <Intro ready={ready} onEnter={enter} />}
      {error && <p className="error">Impossible de charger la carte. Recharge la page.</p>}

      {phase === 'globe' && (
        <div className="hud hud-globe fade-in">
          <header className="hud-title">
            <p>Africa <em>Interactive</em></p>
            <span>54 pays · données culturelles & naturelles</span>
          </header>
          <div className="hud-bottom">
            <p className="hint">Fais tourner la planète · clique sur l'Afrique</p>
            <button className="btn btn-primary" onClick={explore} data-hover>Explorer l'Afrique →</button>
          </div>
        </div>
      )}

      {phase === 'africa' && (
        <>
          <DataSwitcher activeData={activeData} setActiveData={setActiveData} layer={layer} shifted={Boolean(selectedId)} />
          <p className="hint hint-corner fade-in">Glisse pour tourner · molette pour zoomer · clique sur un pays</p>
          <div className={`hud-actions fade-in ${selectedId ? 'shifted' : ''}`}>
            <button className="btn" onClick={() => { setSelectedId(null); expRef.current.resetView() }} data-hover>↺ Vue d'ensemble</button>
            <button className="btn" onClick={backToGlobe} data-hover>◐ Globe</button>
          </div>
        </>
      )}

      <CountryPanel country={phase === 'africa' ? countryInfo(selectedId) : null} onClose={closePanel} />
    </div>
  )
}
