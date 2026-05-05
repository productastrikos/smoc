import { useEffect, useRef, useState, useCallback } from 'react'
import { MapContainer, TileLayer, ZoomControl, Polygon, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import { useZone, ZONES, REGION_TO_ZONE } from '../../contexts/ZoneContext'

// ── Tile-fix CSS (same override as full DT, needed because Tailwind Preflight
//    resets position:static on images and max-width:100% on imgs) ─────────────
let cssInjected = false
function injectCSS() {
  if (cssInjected) return
  cssInjected = true
  const s = document.createElement('style')
  s.textContent = `
    .dermm-wrap .leaflet-tile{position:absolute!important;max-width:none!important;max-height:none!important;width:256px!important;height:256px!important}
    .dermm-wrap .leaflet-pane{position:absolute!important}
    .dermm-wrap .leaflet-map-pane{left:0;top:0}
    .dermm-wrap .leaflet-pane>svg path.leaflet-interactive{pointer-events:auto!important}
    .dermm-wrap .leaflet-interactive{cursor:pointer!important}
  `
  document.head.appendChild(s)
}

// ── Constants ─────────────────────────────────────────────────────────────────
const SA_CENTER = [-30.5595, 22.9375]
const SA_ZOOM   = 5
const CARTO_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
const CARTO_ATT = '&copy; OpenStreetMap contributors &copy; CARTO'

const REGIONS = [
  { id: 'western-cape',  name: 'Western Cape',  color: '#3b82f6', center: [-33.92, 18.55], zoom: 9,
    coords: [[-33.30,18.22],[-33.28,18.70],[-33.55,19.10],[-34.25,18.95],[-34.50,18.55],[-34.20,18.00],[-33.72,17.88],[-33.42,17.95],[-33.30,18.22]] },
  { id: 'gauteng',       name: 'Gauteng',        color: '#f97316', center: [-26.12, 28.05], zoom: 9,
    coords: [[-25.55,27.50],[-25.58,28.00],[-25.68,28.68],[-26.20,28.80],[-26.55,28.72],[-26.78,28.15],[-26.50,27.42],[-25.88,27.35],[-25.55,27.50]] },
  { id: 'kwazulu-natal', name: 'KwaZulu-Natal',  color: '#16a34a', center: [-29.85, 30.92], zoom: 9,
    coords: [[-29.28,30.52],[-29.35,31.00],[-29.45,31.30],[-30.05,31.38],[-30.45,31.32],[-30.58,30.78],[-30.22,30.32],[-29.60,30.28],[-29.28,30.52]] },
]

// DER asset coordinates keyed by zone sub-area name
const ZONE_COORDS = {
  'Bellville':   [-33.900, 18.630],
  'Sea Point':   [-33.912, 18.382],
  'Sandton':     [-26.107, 28.056],
  'Midrand':     [-25.995, 28.128],
  'Soweto':      [-26.267, 27.857],
  'Germiston':   [-26.214, 28.168],
  'Durban CBD':  [-29.858, 31.024],
  'Pinetown':    [-29.819, 30.858],
  'Umhlanga':    [-29.730, 31.072],
  'Pietermaritzburg': [-29.617, 30.393],
  'Paarl':       [-33.731, 18.972],
}

const DER_COLORS = {
  'Solar PV':   '#FBBF24',
  'Battery':    '#22C55E',
  'EV Charger': '#3B82F6',
}
const DER_ICONS = {
  'Solar PV':   '☀️',
  'Battery':    '🔋',
  'EV Charger': '⚡',
}

// Add slight jitter so overlapping assets at the same zone don't stack perfectly
const seenZones = {}
function getCoords(asset) {
  const key = asset.zone
  const base = ZONE_COORDS[key] || SA_CENTER
  seenZones[key] = (seenZones[key] || 0) + 1
  const n = seenZones[key]
  // Spread duplicates in a small circle
  const angle = (n - 1) * (Math.PI * 2 / 6)
  const r = n > 1 ? 0.018 : 0
  return [base[0] + Math.sin(angle) * r, base[1] + Math.cos(angle) * r]
}

// Pre-compute stable positions once (reset per render of parent)
function assignCoords(assets) {
  const counts = {}
  return assets.map(asset => {
    const key = asset.zone
    counts[key] = (counts[key] || 0) + 1
    const base = ZONE_COORDS[key] || SA_CENTER
    const n = counts[key]
    const angle = (n - 1) * (Math.PI * 2 / 6)
    const r = n > 1 ? 0.018 : 0
    return { ...asset, lat: base[0] + Math.sin(angle) * r, lng: base[1] + Math.cos(angle) * r }
  })
}

// ── Leaflet sub-components ────────────────────────────────────────────────────
function FlyController({ target }) {
  const map = useMap()
  const prev = useRef(null)
  useEffect(() => {
    if (!target || target === prev.current) return
    prev.current = target
    map.flyTo(target.center, target.zoom, { animate: true, duration: 1.1 })
  }, [map, target])
  return null
}

function InvalidateSize() {
  const map = useMap()
  useEffect(() => {
    const fix = () => map.invalidateSize({ pan: false, animate: false })
    const t1 = setTimeout(fix, 50)
    const t2 = setTimeout(fix, 300)
    const t3 = setTimeout(fix, 800)
    const container = map.getContainer()
    const ro = new ResizeObserver(fix)
    ro.observe(container)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); ro.disconnect() }
  }, [map])
  return null
}

function RegionPolygon({ region, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <Polygon
      positions={region.coords}
      pathOptions={{ color: region.color, fillColor: region.color, fillOpacity: hov ? 0.28 : 0.12, weight: hov ? 3 : 1.8, opacity: hov ? 1 : 0.7 }}
      eventHandlers={{ click: () => onClick(region), mouseover: () => setHov(true), mouseout: () => setHov(false) }}
    >
      <Tooltip sticky>
        <div style={{ fontFamily: "'Inter',system-ui,sans-serif", fontSize: 12, fontWeight: 700, color: region.color }}>
          {region.name}
          <div style={{ fontSize: 10, fontWeight: 400, color: '#64748b', marginTop: 3 }}>Click to zoom in →</div>
        </div>
      </Tooltip>
    </Polygon>
  )
}

function DERMarker({ asset }) {
  const color = DER_COLORS[asset.type] || '#94a3b8'
  const isActive = asset.status === 'Active' || asset.status === 'Charging' || asset.status === 'Discharging'
  return (
    <CircleMarker
      center={[asset.lat, asset.lng]}
      radius={7}
      color={color}
      fillColor={color}
      fillOpacity={isActive ? 0.9 : 0.4}
      weight={isActive ? 2 : 1}
    >
      <Tooltip>
        <div style={{ fontFamily: "'Inter',system-ui,sans-serif", minWidth: 140 }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
            {DER_ICONS[asset.type]} {asset.id}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2px 12px', fontSize: 11 }}>
            <span style={{ color: '#64748b' }}>Type</span>   <span style={{ fontWeight: 600 }}>{asset.type}</span>
            <span style={{ color: '#64748b' }}>Zone</span>   <span style={{ fontWeight: 600 }}>{asset.zone}</span>
            <span style={{ color: '#64748b' }}>Capacity</span> <span style={{ fontWeight: 600 }}>{asset.capacity} {asset.type === 'Battery' ? 'kWh' : 'kW'}</span>
            <span style={{ color: '#64748b' }}>{asset.type === 'Battery' ? 'SOC' : 'Output'}</span>
            <span style={{ fontWeight: 600, color }}>
              {asset.type === 'Battery' ? `${asset.soc}%` : `${asset.current} kW`}
            </span>
            <span style={{ color: '#64748b' }}>Status</span> <span style={{ fontWeight: 600, color: isActive ? '#22c55e' : '#f59e0b' }}>{asset.status}</span>
          </div>
        </div>
      </Tooltip>
    </CircleMarker>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function DERMiniMap({ derAssets = [], height = 260 }) {
  injectCSS()

  const { selectedZone, setSelectedZone, zones } = useZone()
  const [flyTarget, setFlyTarget] = useState(null)
  // Sentinel '' ensures effect fires on mount so the map opens at the correct zone
  const prevZone = useRef('')

  // Apply zone position on mount AND on every zone change
  useEffect(() => {
    if (prevZone.current === selectedZone) return
    prevZone.current = selectedZone
    if (selectedZone === 'ALL') {
      setFlyTarget({ center: SA_CENTER, zoom: SA_ZOOM })
    } else {
      const zi = zones[selectedZone]
      if (zi) setFlyTarget({ center: zi.mapCenter, zoom: zi.mapZoom })
    }
  }, [selectedZone, zones])

  const handleRegionClick = useCallback((region) => {
    setFlyTarget({ center: region.center, zoom: region.zoom })
    const zoneId = REGION_TO_ZONE[region.name]
    if (zoneId) setSelectedZone(zoneId)
  }, [setSelectedZone])

  // Stable coordinates per render
  const assetsWithCoords = assignCoords(derAssets)

  return (
    <div className="dermm-wrap relative rounded-xl overflow-hidden border border-border-color" style={{ height }}>
      {/* Legend overlay */}
      <div style={{ position: 'absolute', bottom: 8, left: 8, zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 3, background: 'rgba(11,20,38,0.85)', borderRadius: 6, padding: '6px 8px', border: '1px solid #1F2A44' }}>
        {Object.entries(DER_ICONS).map(([type, icon]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: DER_COLORS[type], display: 'inline-block', flexShrink: 0 }} />
            <span style={{ color: '#94a3b8' }}>{icon} {type}</span>
          </div>
        ))}
      </div>

      {/* Asset count badge */}
      <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 1000, background: 'rgba(11,20,38,0.85)', color: '#94a3b8', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, border: '1px solid #1F2A44' }}>
        {derAssets.length} DER assets
      </div>

      <MapContainer
        center={SA_CENTER} zoom={SA_ZOOM} minZoom={4} maxZoom={16}
        zoomControl={false} scrollWheelZoom={false} dragging
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer url={CARTO_URL} attribution={CARTO_ATT} maxZoom={18} keepBuffer={4} updateWhenIdle={false} />
        <ZoomControl position="bottomright" />
        <FlyController target={flyTarget} />
        <InvalidateSize />

        {/* Region polygons */}
        {REGIONS.map(r => <RegionPolygon key={r.id} region={r} onClick={handleRegionClick} />)}

        {/* DER asset markers */}
        {assetsWithCoords.map(asset => <DERMarker key={asset.id} asset={asset} />)}
      </MapContainer>
    </div>
  )
}
