import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useRealTime } from '../hooks/useRealTime'
import { useZoneData } from '../data/zoneData'
import KPIWidget from '../components/shared/KPIWidget'
import ChartCard from '../components/shared/ChartCard'
import SMOCDashboard from '../gis/SMOCDashboard.standalone'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const kpiDefs = [
  {
    key: 'activeMeters', label: 'Active Meters', unit: '%',
    thresholds: { green: (v) => v >= 95, amber: (v) => v >= 85 },
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></svg>,
  },
  {
    key: 'networkLoad', label: 'Network Load', unit: '%',
    thresholds: { green: (v) => v < 70, amber: (v) => v < 85 },
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  },
  {
    key: 'activeAlarms', label: 'Active Alarms', unit: '',
    thresholds: { green: (v) => v < 10, amber: (v) => v < 20 },
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>,
  },
  {
    key: 'outages', label: 'Outages', unit: '',
    thresholds: { green: (v) => v === 0, amber: (v) => v <= 2 },
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  },
  {
    key: 'atcLoss', label: 'AT&C Loss', unit: '%',
    thresholds: { green: (v) => v < 8, amber: (v) => v < 15 },
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" /></svg>,
  },
]

export default function ControlTower() {
  const zd = useZoneData()
  const kpis = useRealTime(4000, zd.kpis)
  const [aiPanel, setAIPanel] = useState(null)
  const [kpiPanel, setKPIPanel] = useState(null)

  return (
    <div className="space-y-4">
      {/* KPI row — 5 cards across the top */}
      <div className="grid grid-cols-5 gap-3">
        {kpiDefs.map((def) => (
          <KPIWidget
            key={def.key}
            label={def.label}
            value={kpis[def.key]}
            unit={def.unit}
            thresholds={def.thresholds}
            icon={def.icon}
            compact
            onClick={() => setKPIPanel(def)}
          />
        ))}
      </div>

      {/* GIS Digital Twin — full width */}
      <div className="rounded-xl overflow-hidden border border-border-color" style={{ height: 600, isolation: 'isolate' }}>
        <SMOCDashboard />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-4">
        <ChartCard title="Load vs Time (24h)" subtitle="Network load % — today">
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={zd.loadTimeSeries}>
              <defs>
                <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 10 }} interval={5} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 100]} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="load" stroke="#3B82F6" fill="url(#loadGrad)" strokeWidth={2} dot={false} name="Load %" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Voltage Deviation" subtitle="Average voltage — today (V)">
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={zd.loadTimeSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 10 }} interval={5} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[215, 238]} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="voltage" stroke="#3B82F6" strokeWidth={2} dot={false} name="Voltage (V)" />
              <Line type="monotone" dataKey={() => 220} stroke="#64748B" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Min Limit" />
              <Line type="monotone" dataKey={() => 240} stroke="#94A3B8" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Max Limit" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Alarm Trend" subtitle="Active alarms count — today">
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={zd.loadTimeSeries}>
              <defs>
                <linearGradient id="alarmGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 10 }} interval={5} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="alarms" stroke="#EF4444" fill="url(#alarmGrad)" strokeWidth={2} dot={false} name="Alarms" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* AI Advisory */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full bg-status-purple" />
          <h2 className="text-white font-semibold text-sm">AI Advisory</h2>
          <span className="badge-purple">{zd.aiAdvisories.controlTower.length} active</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {zd.aiAdvisories.controlTower.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      {/* AI Drilldown */}
      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* KPI Drilldown */}
      <DrilldownPanel
        open={!!kpiPanel}
        onClose={() => setKPIPanel(null)}
        title={kpiPanel?.label || ''}
        subtitle="Zone breakdown & data lineage"
      >
        <div className="space-y-4">
          {/* Data lineage */}
          <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
            <div className="text-xs text-slate-500 mb-3 uppercase tracking-wide">Data Lineage</div>
            <div className="flex items-center gap-2 flex-wrap">
              {['Smart Meter', 'DCU', 'HES', 'MDMS', 'Dashboard'].map((node, i, arr) => (
                <div key={node} className="flex items-center gap-2">
                  <div className="bg-accent-blue/20 border border-accent-blue/30 text-accent-blue text-xs px-2 py-1 rounded">
                    {node}
                  </div>
                  {i < arr.length - 1 && <span className="text-slate-600">→</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Zone breakdown */}
          <div>
            <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Zone Breakdown</div>
            <div className="space-y-2">
              {zd.zoneBreakdown.map((z) => {
                const val = kpiPanel?.key === 'activeMeters' ? z.activeMeters
                  : kpiPanel?.key === 'networkLoad' ? z.load
                  : kpiPanel?.key === 'activeAlarms' ? z.alarms
                  : kpiPanel?.key === 'atcLoss' ? z.loss
                  : z.outages
                const max = kpiPanel?.key === 'activeMeters' ? 100
                  : kpiPanel?.key === 'networkLoad' ? 100
                  : kpiPanel?.key === 'activeAlarms' ? 15
                  : kpiPanel?.key === 'atcLoss' ? 25
                  : 5
                return (
                  <div key={z.zone} className="bg-bg-primary rounded-lg p-3">
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300 text-xs font-medium">{z.zone}</span>
                      <span className="text-white text-xs font-bold">{val}{kpiPanel?.unit}</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(val / max) * 100}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full rounded-full bg-gradient-to-r from-accent-blue to-status-purple"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Active alerts */}
          <div>
            <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Active Alerts</div>
            <div className="space-y-2">
              {[
                { zone: 'Soweto', msg: 'TXR-SOW-02 overload 108%', sev: 'Critical' },
                { zone: 'Germiston', msg: 'FDR-GER-03 voltage deviation', sev: 'High' },
                { zone: 'Sandton', msg: 'MTR-JHB-011 tamper detected', sev: 'Critical' },
              ].map((a, i) => (
                <div key={i} className="flex items-center justify-between bg-bg-primary rounded-lg p-3">
                  <div>
                    <div className="text-xs font-medium text-white">{a.zone}</div>
                    <div className="text-xs text-slate-500">{a.msg}</div>
                  </div>
                  <span className={a.sev === 'Critical' || a.sev === 'High' ? 'badge-red' : a.sev === 'Medium' ? 'badge-amber' : 'badge-green'}>{a.sev}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DrilldownPanel>
    </div>
  )
}
