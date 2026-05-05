import { motion } from 'framer-motion'

const ZONE_DOTS = [
  { label: 'Sandton', x: '38%', y: '35%', color: '#3B82F6', alerts: 4 },
  { label: 'Soweto', x: '62%', y: '55%', color: '#8B5CF6', alerts: 8 },
  { label: 'Midrand', x: '55%', y: '25%', color: '#3B82F6', alerts: 3 },
  { label: 'Constantia', x: '30%', y: '62%', color: '#22C55E', alerts: 2 },
  { label: 'Germiston', x: '70%', y: '68%', color: '#F59E0B', alerts: 9 },
]

export default function GISPlaceholder({ label = 'GIS Map Placeholder', height = 'h-full' }) {
  return (
    <div
      className={`relative ${height} rounded-xl border-2 border-dashed border-accent-blue/30 bg-bg-secondary/50 overflow-hidden flex flex-col items-center justify-center`}
      style={{ minHeight: 320, background: 'radial-gradient(ellipse at 50% 50%, #0d1f40 0%, #0B1426 100%)' }}
    >
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(59,130,246,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59,130,246,0.4) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Radar circles */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-accent-blue/15"
          style={{ width: `${i * 28}%`, height: `${i * 18}%`, left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}
          animate={{ scale: [1, 1.04, 1], opacity: [0.6, 0.3, 0.6] }}
          transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* Zone markers */}
      {ZONE_DOTS.map((zone) => (
        <div key={zone.label} className="absolute" style={{ left: zone.x, top: zone.y }}>
          <motion.div
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: Math.random() }}
            className="relative"
          >
            {/* Pulse ring */}
            <div
              className="absolute inset-0 rounded-full animate-ping"
              style={{ backgroundColor: zone.color + '30', transform: 'scale(2)' }}
            />
            {/* Dot */}
            <div
              className="w-3 h-3 rounded-full border-2 border-white/20 shadow-lg z-10 relative"
              style={{ backgroundColor: zone.color }}
            />
            {/* Label */}
            <div
              className="absolute left-4 -top-1 whitespace-nowrap text-xs font-medium px-2 py-0.5 rounded"
              style={{ backgroundColor: zone.color + '25', color: zone.color, border: `1px solid ${zone.color}40` }}
            >
              {zone.label}
              {zone.alerts > 0 && (
                <span className="ml-1.5 bg-status-red text-white text-[9px] px-1 rounded-full font-bold">
                  {zone.alerts}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      ))}

      {/* Center label */}
      <div className="z-10 text-center">
        <div className="w-12 h-12 rounded-full border border-accent-blue/30 bg-accent-blue/10 flex items-center justify-center mx-auto mb-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="1.5" className="w-6 h-6">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <div className="text-accent-blue/70 text-xs font-semibold tracking-widest uppercase">{label}</div>
        <div className="text-slate-600 text-xs mt-1">Johannesburg Metropolitan Region</div>
        <div className="text-slate-700 text-xs">GIS integration pending</div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-3 left-3 text-accent-blue/30 text-xs font-mono">26°12'S 28°02'E</div>
      <div className="absolute top-3 right-3 text-accent-blue/30 text-xs font-mono">EPSG:4326</div>
      <div className="absolute bottom-3 left-3 text-accent-blue/30 text-xs font-mono">Zoom: 11</div>
      <div className="absolute bottom-3 right-3 text-accent-blue/30 text-xs font-mono">© SMOC 2026</div>
    </div>
  )
}
