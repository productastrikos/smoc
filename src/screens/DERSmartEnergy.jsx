import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, ComposedChart, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useRealTime } from '../hooks/useRealTime'
import { solarGeneration, batteryCycles, aiAdvisories } from '../data/dummyData'
import { useZoneData } from '../data/zoneData'
import DERMiniMap from '../components/shared/DERMiniMap'
import KPIWidget from '../components/shared/KPIWidget'
import ChartCard from '../components/shared/ChartCard'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'
import { useToast } from '../contexts/ToastContext'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const TYPE_ICONS = {
  'Solar PV': '☀️',
  Battery: '🔋',
  'EV Charger': '⚡',
}

export default function DERSmartEnergy() {
  const zd = useZoneData()
  const kpis = useRealTime(4000, zd.kpis)
  const showToast = useToast()
  const [aiPanel, setAIPanel] = useState(null)
  const [derPanel, setDerPanel] = useState(null)

  const kpiDefs = [
    { key: 'solarVsExpected', label: 'Solar vs Expected', unit: '%', thresholds: { green: (v) => v >= 90, amber: (v) => v >= 75 } },
    { key: 'evLoadImpact', label: 'EV Load Impact', unit: '%', thresholds: { green: (v) => v < 15, amber: (v) => v < 25 } },
    { key: 'storageUtilization', label: 'Storage Utilization', unit: '%', thresholds: { green: (v) => v > 40 && v < 90, amber: (v) => v > 20 } },
  ]

  const totalSolar = zd.derAssets.filter((a) => a.type === 'Solar PV').reduce((s, a) => s + (a.current || 0), 0)
  const totalEV = zd.derAssets.filter((a) => a.type === 'EV Charger').reduce((s, a) => s + (a.current || 0), 0)
  const totalBattery = zd.derAssets.filter((a) => a.type === 'Battery').reduce((s, a) => s + a.capacity, 0)

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {kpiDefs.map((def) => (
          <KPIWidget key={def.key} label={def.label} value={Math.round(kpis[def.key] * 10) / 10} unit={def.unit} thresholds={def.thresholds} />
        ))}
        {/* DER Summary card */}
        <div className="card p-4">
          <div className="text-xs text-slate-400 uppercase tracking-wide mb-2">Total DER Capacity</div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">☀️ Solar</span>
              <span className="text-status-amber font-semibold">{totalSolar.toFixed(1)} kW</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">⚡ EV Load</span>
              <span className="text-accent-blue font-semibold">{totalEV} kW</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">🔋 Battery</span>
              <span className="text-status-green font-semibold">{totalBattery} kWh</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        <ChartCard title="Solar Generation Curve" subtitle="kW output vs expected — today">
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={solarGeneration}>
              <defs>
                <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FBBF24" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#FBBF24" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 9 }} interval={3} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 10, color: '#94A3B8' }} />
              <Area type="monotone" dataKey="solar" stroke="#FBBF24" fill="url(#solarGrad)" strokeWidth={2} dot={false} name="Actual (kW)" />
              <Line type="monotone" dataKey="expected" stroke="#64748B" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Expected (kW)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="EV Demand Curve" subtitle="EV charging load (kW) — today">
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={solarGeneration}>
              <defs>
                <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 9 }} interval={3} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="ev" stroke="#3B82F6" fill="url(#evGrad)" strokeWidth={2} dot={false} name="EV Load (kW)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Battery Cycles (7 days)" subtitle="Charge / Discharge / SOC">
          <ResponsiveContainer width="100%" height={190}>
            <ComposedChart data={batteryCycles}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis yAxisId="left" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 100]} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 10, color: '#94A3B8' }} />
              <Bar yAxisId="left" dataKey="charge" name="Charge (kWh)" fill="#3B82F6" radius={[2, 2, 0, 0]} />
              <Bar yAxisId="left" dataKey="discharge" name="Discharge (kWh)" fill="#8B5CF6" radius={[2, 2, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="soc" stroke="#8B5CF6" strokeWidth={2} dot={false} name="SOC %" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* DER Map Placeholder + Asset Table */}
      <div className="grid grid-cols-5 gap-4">
        {/* DER Mini Map */}
        <div className="col-span-2">
          <DERMiniMap derAssets={zd.derAssets} height={260} />
        </div>

        {/* DER Asset Table */}
        <div className="card p-4 col-span-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white text-sm font-semibold">DER Asset Status</h3>
            <span className="text-xs text-slate-500">Click row for drilldown</span>
          </div>
          <div className="overflow-auto" style={{ maxHeight: 220 }}>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-color">
                  {['Asset ID', 'Type', 'Zone', 'Capacity', 'Output/SOC', 'Status'].map((h) => (
                    <th key={h} className="pb-2 text-left text-slate-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {zd.derAssets.map((asset) => (
                  <tr
                    key={asset.id}
                    onClick={() => setDerPanel(asset)}
                    className="border-b border-border-color/50 hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    <td className="py-2 text-accent-blue font-medium">{asset.id}</td>
                    <td className="py-2 text-slate-300">{TYPE_ICONS[asset.type]} {asset.type}</td>
                    <td className="py-2 text-slate-300">{asset.zone}</td>
                    <td className="py-2 text-slate-300">{asset.capacity} {asset.type === 'Battery' ? 'kWh' : 'kW'}</td>
                    <td className="py-2 text-white font-medium">
                      {asset.type === 'Battery' ? `${asset.soc}% SOC` : `${asset.current} kW`}
                    </td>
                    <td className="py-2">
                      <span className={
                        asset.status === 'Active' || asset.status === 'Charging' ? 'badge-green' :
                        asset.status === 'Curtailed' ? 'badge-amber' :
                        asset.status === 'Discharging' ? 'badge-purple' : 'badge-red'
                      }>{asset.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* AI Advisory */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full bg-status-purple" />
          <h2 className="text-white font-semibold text-sm">AI Advisory — DER & Smart Energy</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {aiAdvisories.derEnergy.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* DER Asset Drilldown */}
      <DrilldownPanel
        open={!!derPanel}
        onClose={() => setDerPanel(null)}
        title={derPanel?.id || ''}
        subtitle={`${derPanel?.type} — ${derPanel?.zone}`}
      >
        {derPanel && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Type', value: `${TYPE_ICONS[derPanel.type]} ${derPanel.type}` },
                { label: 'Zone', value: derPanel.zone },
                { label: 'Capacity', value: `${derPanel.capacity} ${derPanel.type === 'Battery' ? 'kWh' : 'kW'}` },
                { label: 'Status', value: derPanel.status },
                ...(derPanel.type === 'Battery'
                  ? [{ label: 'State of Charge', value: `${derPanel.soc}%` }, { label: 'Mode', value: derPanel.status }]
                  : [{ label: 'Current Output', value: `${derPanel.current} kW` }, { label: 'Utilization', value: `${Math.round((derPanel.current / derPanel.capacity) * 100)}%` }])
              ].map((item) => (
                <div key={item.label} className="bg-bg-primary rounded-lg p-3">
                  <div className="text-xs text-slate-500">{item.label}</div>
                  <div className="text-white text-sm font-semibold mt-1">{item.value}</div>
                </div>
              ))}
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 mb-3 uppercase tracking-wide">DER Contribution & Impact</div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">DER Contribution %</span>
                  <span className="text-white font-semibold">
                    {derPanel.type !== 'EV Charger'
                      ? `+${Math.round((derPanel.current || derPanel.soc / 2) / 500 * 100 * 10) / 10}%`
                      : `-${Math.round(derPanel.current / 500 * 100 * 10) / 10}%`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Reverse Power Flow</span>
                  <span className={derPanel.type === 'Solar PV' ? 'text-status-amber' : 'text-status-green'}>
                    {derPanel.type === 'Solar PV' ? 'Possible at peak sun' : 'None'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Voltage Impact</span>
                  <span className="text-white">{derPanel.type === 'Solar PV' ? '+2.1V at PCC' : derPanel.type === 'EV Charger' ? '-1.8V at PCC' : 'Neutral'}</span>
                </div>
              </div>
            </div>

            {derPanel.type === 'Battery' && (
              <div className="bg-bg-primary rounded-lg p-4">
                <div className="text-xs text-slate-500 mb-2">Battery SOC</div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${derPanel.soc}%` }}
                    transition={{ duration: 1 }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${derPanel.soc > 50 ? '#22C55E' : derPanel.soc > 20 ? '#F59E0B' : '#EF4444'}, #3B82F6)` }}
                  />
                </div>
                <div className="text-right text-xs text-white font-bold mt-1">{derPanel.soc}%</div>
              </div>
            )}

            <div className="flex gap-3">
              <button className="btn-primary flex-1" onClick={() => {
                showToast(`Control command sent to ${derPanel.id}`, 'success')
                setDerPanel(null)
              }}>Send Control Command</button>
              <button className="btn-ghost flex-1" onClick={() => {
                showToast(`Opening logs for ${derPanel.id}`, 'info')
              }}>View Logs</button>
            </div>
          </div>
        )}
      </DrilldownPanel>
    </div>
  )
}
