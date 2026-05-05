/**
 * SMOCDashboard — South Africa Smart Meter Operation Center Digital Twin
 * ────────────────────────────────────────────────────────────────────────
 * Self-contained, single-file component.  Drop into any React app:
 *
 *   import SMOCDashboard from './SMOCDashboard';
 *   <SMOCDashboard />                          // full-screen
 *   <SMOCDashboard style={{ height: '80vh' }} /> // sized container
 *
 * Requirements (peer deps that must be installed in the host project):
 *   react ≥ 18, react-leaflet ≥ 4, leaflet ≥ 1.9,
 *   @react-three/fiber, @react-three/drei, recharts
 * ────────────────────────────────────────────────────────────────────────
 */

import { useState, useCallback } from 'react';
import type { CSSProperties } from 'react';
import { useSMOCStore }        from './hooks/useSMOCStore';
import { SA_CENTER, SA_DEFAULT_ZOOM } from './utils/mapConstants';
import type { DrillDownTarget } from './components/RegionPolygonLayer/RegionPolygonLayer';

import KPIStrip          from './components/KPIStrip/KPIStrip';
import LayerPanel        from './components/LayerPanel/LayerPanel';
import ScenarioControls  from './components/ScenarioControls/ScenarioControls';
import AIPanel           from './components/AIPanel/AIPanel';
import SMOCMap           from './components/SMOCMap/SMOCMap';
import AssetPanel        from './components/AssetPanel/AssetPanel';
import AlertTicker       from './components/AlertTicker/AlertTicker';

// ── Inline styles (no global CSS dependency) ─────────────────────────────────
const css: Record<string, CSSProperties> = {
  root: {
    display: 'flex', flexDirection: 'column',
    width: '100%', height: '100%',
    background: '#0d1117', color: '#c9d1d9',
    overflow: 'hidden',
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 20px', height: 46, flexShrink: 0,
    background: '#161b22', borderBottom: '1px solid #30363d',
  },
  headerLeft: { display: 'flex', alignItems: 'baseline', gap: 12 },
  headerCenter: { display: 'flex', alignItems: 'center', gap: 8 },
  headerRight: {},
  title: { fontSize: 14, fontWeight: 700, color: '#e6edf3', letterSpacing: '0.02em' },
  tagline: { fontSize: 11, color: '#6e7681', letterSpacing: '0.06em' },
  time: { fontSize: 12, color: '#3fb950', fontFamily: "'Courier New', monospace", letterSpacing: '0.06em' },
  backBtn: {
    background: 'rgba(255,255,255,0.08)', color: '#e6edf3',
    border: '1px solid #444c56', borderRadius: 4,
    padding: '4px 12px', fontSize: 12, fontWeight: 500,
    cursor: 'pointer', letterSpacing: '0.02em',
  },
  body: { display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 },
  sidebarLeft: {
    display: 'flex', flexDirection: 'column',
    width: 168, flexShrink: 0, overflowY: 'auto',
    background: '#161b22', borderRight: '1px solid #30363d',
  },
  mapArea: { flex: 1, position: 'relative', overflow: 'hidden', minWidth: 0 },
  sidebarRight: {
    width: 240, flexShrink: 0,
    background: '#161b22', borderLeft: '1px solid #30363d',
    display: 'flex', flexDirection: 'column', overflowY: 'auto',
  },
  hint: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 8, padding: '28px 16px 16px',
    color: '#6e7681', fontSize: 12, textAlign: 'center',
    borderBottom: '1px solid #30363d',
  },
  hintIcon: { fontSize: 24 },
};

// ── Props ─────────────────────────────────────────────────────────────────────

export interface SMOCDashboardProps {
  /** Optional outer container style — use to set dimensions when embedding */
  style?: CSSProperties;
  /** Called whenever an operator action button is clicked (Dispatch, Isolate, etc.) */
  onAction?: (action: string, assetId: string) => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function SMOCDashboard({ style, onAction }: SMOCDashboardProps = {}) {
  const {
    layers, toggleLayer,
    scenario, setScenario,
    selectedAsset, setSelectedAsset,
    liveData, kpis,
  } = useSMOCStore();

  const [zoom,         setZoom]         = useState(6);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const [flyTarget,    setFlyTarget]    = useState<{ center: [number, number]; zoom: number } | null>(null);
  const [tick,         setTick]         = useState(0); // header clock refresh

  // Refresh header clock every second
  useState(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  });

  const handleDrillDown = useCallback((target: DrillDownTarget) => {
    setActiveRegion(target.name);
    setFlyTarget({ center: target.center, zoom: target.zoom });
  }, []);

  const handleBackToCountry = useCallback(() => {
    setActiveRegion(null);
    setFlyTarget({ center: SA_CENTER, zoom: SA_DEFAULT_ZOOM });
  }, []);

  const handleAction = useCallback((action: string, assetId: string) => {
    console.info('[SMOC Action]', action, assetId);
    onAction?.(action, assetId);
  }, [onAction]);

  return (
    <div style={{ ...css.root, ...style }}>

      {/* ── Header ─────────────────────────────────────────────────── */}
      <header style={css.header}>
        <div style={css.headerLeft}>
          <span style={css.title}>⚡ Smart Meter Operation Center</span>
          <span style={css.tagline}>South Africa · Digital Twin</span>
        </div>
        <div style={css.headerCenter}>
          {activeRegion && zoom >= 7 && (
            <button style={css.backBtn} onClick={handleBackToCountry}>
              ← All Regions
            </button>
          )}
        </div>
        <div style={css.headerRight}>
          <span style={css.time}>{new Date().toLocaleTimeString()}{tick ? '' : ''}</span>
        </div>
      </header>

      {/* ── KPI strip ──────────────────────────────────────────────── */}
      <KPIStrip {...kpis} tick={liveData.tick} />

      {/* ── Body ───────────────────────────────────────────────────── */}
      <div style={css.body}>

        <aside style={css.sidebarLeft}>
          <LayerPanel layers={layers} onToggle={toggleLayer} />
          <ScenarioControls active={scenario} onChange={setScenario} />
        </aside>

        <main style={css.mapArea}>
          <SMOCMap
            liveData={liveData}
            layers={layers}
            scenario={scenario}
            zoom={zoom}
            onZoom={setZoom}
            onSelectAsset={setSelectedAsset}
            flyTarget={flyTarget}
            onDrillDown={handleDrillDown}
            activeRegion={activeRegion}
          />
        </main>

        {selectedAsset ? (
          <aside style={css.sidebarRight}>
            <AssetPanel
              asset={selectedAsset}
              onClose={() => setSelectedAsset(null)}
              onAction={handleAction}
            />
            <AIPanel scenario={scenario} />
          </aside>
        ) : (
          <aside style={css.sidebarRight}>
            <div style={css.hint}>
              <span style={css.hintIcon}>🖱️</span>
              <span>
                {zoom < 7
                  ? 'Click a region polygon to drill in'
                  : 'Click any asset on the map to inspect it'}
              </span>
            </div>
            <AIPanel scenario={scenario} />
          </aside>
        )}
      </div>

      {/* ── Alert ticker ───────────────────────────────────────────── */}
      <AlertTicker alerts={liveData.alerts} />
    </div>
  );
}
