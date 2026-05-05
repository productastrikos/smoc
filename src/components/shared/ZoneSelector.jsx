import { useZone, ZONES } from '../../contexts/ZoneContext'

const ZONE_ORDER = ['ALL', 'WESTERN_CAPE', 'GAUTENG', 'KWAZULU_NATAL']

const ZONE_COLORS = {
  ALL:           { bg: 'bg-accent-blue/15', border: 'border-accent-blue/60', text: 'text-accent-blue', dot: 'bg-accent-blue' },
  WESTERN_CAPE:  { bg: 'bg-accent-blue/15', border: 'border-accent-blue/60', text: 'text-accent-blue', dot: 'bg-accent-blue' },
  GAUTENG:       { bg: 'bg-accent-blue/15', border: 'border-accent-blue/60', text: 'text-accent-blue', dot: 'bg-accent-blue' },
  KWAZULU_NATAL: { bg: 'bg-accent-blue/15', border: 'border-accent-blue/60', text: 'text-accent-blue', dot: 'bg-accent-blue' },
}

const INACTIVE = 'bg-bg-card border-border-color text-slate-400 hover:border-slate-500 hover:text-slate-300'

export default function ZoneSelector() {
  const { selectedZone, setSelectedZone } = useZone()
  const colors = ZONE_COLORS[selectedZone]

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Active zone pill */}
      <span className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${colors.bg} ${colors.border} ${colors.text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} animate-pulse`} />
        {ZONES[selectedZone].label}
      </span>

      {/* Segmented zone buttons */}
      <div className="flex items-center gap-1 bg-bg-card border border-border-color rounded-lg p-0.5">
        {ZONE_ORDER.map(zoneId => {
          const z = ZONES[zoneId]
          const active = selectedZone === zoneId
          const c = ZONE_COLORS[zoneId]
          return (
            <button
              key={zoneId}
              onClick={() => setSelectedZone(zoneId)}
              title={z.label}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all duration-150 ${
                active
                  ? `${c.bg} ${c.border} ${c.text} border`
                  : INACTIVE
              }`}
            >
              {z.short}
            </button>
          )
        })}
      </div>
    </div>
  )
}
