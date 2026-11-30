// COMPONENT: the live 3D globe on Home. Every memory that has a location gets a pin.
// Drag to spin it, scroll to zoom, click a pin to pick that memory.
// Used by: Home 

import { useEffect, useMemo, useRef, useState } from 'react'
import Globe from 'react-globe.gl'
import { feature } from 'topojson-client'
import worldData from 'world-atlas/countries-110m.json'

// the countries as shapes the globe can fill with dots (made once, not on every render)
const land = feature(worldData, worldData.objects.countries).features

export default function MemoryGlobe({ memories, selectedId, onSelect }) {
  const boxRef = useRef(null)
  const globeRef = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  // a memory without coordinates can't get a pin
  const pins = useMemo(
    () => memories.filter((m) => m.lat != null && m.lng != null),
    [memories],
  )

  // keep the globe the same size as the panel it sits in
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => {
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      })
    })
    watcher.observe(boxRef.current)
    return () => watcher.disconnect()
  }, [])

  // turn the globe to face whichever pin is selected
  useEffect(() => {
    const pin = pins.find((m) => m.id === selectedId)
    if (pin && globeRef.current) {
      globeRef.current.pointOfView({ lat: pin.lat, lng: pin.lng, altitude: 2 }, 1000)
    }
  }, [selectedId, pins])

  // spin slowly until the visitor grabs the globe
  function handleReady() {
    const controls = globeRef.current.controls()
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.4
    controls.addEventListener('start', () => {
      controls.autoRotate = false
    })
  }

  return (
    <div ref={boxRef} className="absolute inset-0">
      {size.width > 0 && (
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          onGlobeReady={handleReady}
          backgroundColor="rgba(0,0,0,0)"
          showGlobe={false}
          showAtmosphere={false}
          hexPolygonsData={land}
          hexPolygonUseDots={true}
          hexPolygonResolution={3}
          hexPolygonMargin={0.35}
          hexPolygonColor={() => '#5e8f82'}
          pointsData={pins}
          pointLat="lat"
          pointLng="lng"
          pointAltitude={0.03}
          pointRadius={0.5}
          pointColor={(m) => (m.id === selectedId ? '#ffd23f' : '#fafaf7')}
          pointLabel={(m) => m.place}
          onPointClick={(m) => onSelect(m.id)}
        />
      )}
    </div>
  )
}