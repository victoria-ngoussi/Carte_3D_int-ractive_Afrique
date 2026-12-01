import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Cursor from './components/Cursor'
import Intro from './components/Intro'
import Tooltip from './components/Tooltip'
import CountryPanel from './components/CountryPanel'
import DataSwitcher from './components/DataSwitcher'
import LayersPanel from './components/LayersPanel'
import { computeLayer, countryInfo } from './data/layers.js'
import './App.css'

// La scène 3D (Three.js, ~600 Ko) arrive dans un second temps : l'intro s'affiche tout de suite.
const Stage = lazy(() => import('./components/Stage'))

// Phases : intro → entering → globe → diving → africa (→ leaving → globe)
export default function App() {
  const expRef = useRef(null)
  const tooltipRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)
  const [phase, setPhase] = useState('intro')
  const [selectedId, setSelectedId] = useState(null)
  const [activeData, setActiveData] = useState('pays')
  const [overlays, setOverlays] = useState({ rivers: false, relief: false, languages: false })
  const [loadingLayer, setLoadingLayer] = useState({})
  const [langFilter, setLangFilter] = useState(-1)

  const layer = useMemo(() => computeLayer(activeData), [activeData])
  useEffect(() => { expRef.current?.setLayer(layer) }, [layer, ready])
  useEffect(() => { expRef.current?.setLanguageFilter(langFilter) }, [langFilter])

  // Ref miroir : deux clics rapprochés lisent toujours l'état à jour.
  const overlaysRef = useRef(overlays)
  const toggleOverlay = name => {
    const on = !overlaysRef.current[name]
    overlaysRef.current = { ...overlaysRef.current, [name]: on }
    setOverlays(overlaysRef.current)
    setLoadingLayer(l => ({ ...l, [name]: true }))
    expRef.current?.setOverlay(name, on)
      .catch(err => { console.error(err); setError(err) })
      .finally(() => setLoadingLayer(l => ({ ...l, [name]: false })))
  }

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
    setLangFilter(-1)
    for (const [name, on] of Object.entries(overlays)) if (on) expRef.current.setOverlay(name, false)
    overlaysRef.current = { rivers: false, relief: false, languages: false }
    setOverlays(overlaysRef.current)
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
      <Suspense fallback={null}>
      <Stage
        expRef={expRef}
        onReady={() => setReady(true)}
        onError={setError}
        onHover={info => tooltipRef.current?.show(info)}
        onSelect={setSelectedId}
        onRequestAfrica={explore}
      />
      </Suspense>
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
          <DataSwitcher
            activeData={activeData} setActiveData={setActiveData} layer={layer}
            shifted={Boolean(selectedId)} disabled={overlays.relief}
          />
          <LayersPanel
            overlays={overlays} loading={loadingLayer} onToggle={toggleOverlay}
            langFilter={langFilter} setLangFilter={setLangFilter}
          />
          <p className="hint hint-corner fade-in">Glisse pour tourner · molette pour zoomer · clique sur un pays</p>
          <div className={`hud-actions fade-in ${selectedId ? 'shifted' : ''}`}>
            <button className="btn" onClick={() => { setSelectedId(null); expRef.current.resetView() }} data-hover aria-label="Vue d'ensemble">↺<span> Vue d'ensemble</span></button>
            <button className="btn" onClick={backToGlobe} data-hover aria-label="Retour au globe">◐<span> Globe</span></button>
          </div>
        </>
      )}

      <CountryPanel country={phase === 'africa' ? countryInfo(selectedId) : null} onClose={closePanel} />
    </div>
  )
}
