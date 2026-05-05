import { createContext, useContext, useState, useCallback, useMemo } from 'react'

export const ZONES = {
  ALL:           { id: 'ALL',           label: 'All Zones',     short: 'All',  mapCenter: [-30.5595, 22.9375], mapZoom: 6 },
  WESTERN_CAPE:  { id: 'WESTERN_CAPE',  label: 'Western Cape',  short: 'WC',   mapCenter: [-33.92,   18.55],   mapZoom: 9 },
  GAUTENG:       { id: 'GAUTENG',       label: 'Gauteng',       short: 'GP',   mapCenter: [-26.12,   28.05],   mapZoom: 9 },
  KWAZULU_NATAL: { id: 'KWAZULU_NATAL', label: 'KwaZulu-Natal', short: 'KZN',  mapCenter: [-29.85,   30.92],   mapZoom: 9 },
}

// Map GIS region names → zone IDs
export const REGION_TO_ZONE = {
  'Western Cape':  'WESTERN_CAPE',
  'Gauteng':       'GAUTENG',
  'KwaZulu-Natal': 'KWAZULU_NATAL',
}

const ZoneContext = createContext(null)

export function ZoneProvider({ children }) {
  const [selectedZone, setSelectedZoneRaw] = useState('ALL')

  const setSelectedZone = useCallback((zoneId) => {
    if (ZONES[zoneId]) setSelectedZoneRaw(zoneId)
  }, [])

  const value = useMemo(() => ({
    selectedZone,
    setSelectedZone,
    zoneInfo: ZONES[selectedZone],
    zones: ZONES,
  }), [selectedZone, setSelectedZone])

  return <ZoneContext.Provider value={value}>{children}</ZoneContext.Provider>
}

export function useZone() {
  const ctx = useContext(ZoneContext)
  if (!ctx) throw new Error('useZone must be used inside ZoneProvider')
  return ctx
}
