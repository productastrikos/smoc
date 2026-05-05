import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts'
import { useRealTime } from '../hooks/useRealTime'
import { peakDemandTrend, aiAdvisories } from '../data/dummyData'
import { useZoneData } from '../data/zoneData'
import KPIWidget from '../components/shared/KPIWidget'
import ChartCard from '../components/shared/ChartCard'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'
import Tabs from '../components/shared/Tabs'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const LOSS_COLORS = ['#22C55E', '#F59E0B', '#EF4444', '#22C55E', '#EF4444']

export default function EnergyAnalytics() {
  const zd = useZoneData()
  const kpis = useRealTime(4000, zd.kpis)
  const [aiPanel, setAIPanel] = useState(null)
  const [feederPanel, setFeederPanel] = useState(null)
  const [meterLogPanel, setMeterLogPanel] = useState(null)

  const feeders = [
    { id: 'FDR-SAN-01', zone: 'Sandton', loss: 8.2, billing: 1240, usage: 1138, theft: 'Low' },
    { id: 'FDR-SOW-01', zone: 'Soweto', loss: 14.7, billing: 2180, usage: 1859, theft: 'Medium' },
    { id: 'FDR-MID-01', zone: 'Midrand', loss: 11.3, billing: 1680, usage: 1490, theft: 'Low' },
    { id: 'FDR-CON-01', zone: 'Constantia', loss: 6.4, billing: 890, usage: 833, theft: 'Very Low' },
    { id: 'FDR-GER-01', zone: 'Germiston', loss: 18.9, billing: 4240, usage: 3439, theft: 'High' },
  ]

  const kpiDefs = [
    { key: 'energyLoss', label: 'Energy Loss', unit: '%', thresholds: { green: (v) => v < 8, amber: (v) => v < 15 } },
    { key: 'peakDemand', label: 'Peak Demand', unit: 'MW', thresholds: { green: (v) => v < 450, amber: (v) => v < 500 } },
    { key: 'dailyConsumption', label: 'Daily Consumption', unit: 'MWh', thresholds: { green: () => true } },
  ]

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {kpiDefs.map((def) => (
          <KPIWidget key={def.key} label={def.label} value={Math.round(kpis[def.key] * 10) / 10} unit={def.unit} thresholds={def.thresholds} />
        ))}
        <div className="card p-4 flex flex-col justify-between">
          <div className="text-xs text-slate-400 uppercase tracking-wide">Grid Efficiency</div>
          <div>
            <div className="text-3xl font-bold text-status-green" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {(100 - kpis.energyLoss).toFixed(1)}%
            </div>
            <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${100 - kpis.energyLoss}%` }}
                className="h-full rounded-full bg-gradient-to-r from-status-green to-accent-cyan"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-2 gap-4">
        <ChartCard title="Monthly Consumption" subtitle="Purchased vs Consumed (MWh)">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={zd.monthlyConsumption} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Bar dataKey="purchased" name="Purchased" fill="#3B82F6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="consumed" name="Consumed" fill="#3B82F6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="loss" name="Loss" fill="#EF4444" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Peak Demand Trend" subtitle="Monthly peak vs average (MW)">
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={peakDemandTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Line type="monotone" dataKey="peak" stroke="#A78BFA" strokeWidth={2} dot={{ r: 4, fill: '#A78BFA' }} name="Peak MW" />
              <Line type="monotone" dataKey="avg" stroke="#3B82F6" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} name="Avg MW" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Loss by zone + feeder table */}
      <div className="grid grid-cols-5 gap-4">
        <ChartCard title="AT&C Loss by Zone" subtitle="Current month (%)" className="col-span-2">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={zd.lossByZone} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis type="number" tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 25]} />
              <YAxis dataKey="zone" type="category" tick={{ fill: '#64748B', fontSize: 10 }} width={80} />
              <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [`${v}%`, 'Loss']} />
              <Bar dataKey="loss" name="Loss %" radius={[0, 4, 4, 0]}>
                {zd.lossByZone.map((entry, i) => (
                  <Cell key={i} fill={entry.loss > 15 ? '#EF4444' : entry.loss > 10 ? '#F59E0B' : '#22C55E'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="card p-4 col-span-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white text-sm font-semibold">Feeder Loss Analysis</h3>
            <span className="text-xs text-slate-500">Click for drilldown</span>
          </div>
          <div className="overflow-auto" style={{ maxHeight: 220 }}>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-color">
                  {['Feeder', 'Zone', 'Loss %', 'Billing (MWh)', 'Usage (MWh)', 'Theft Risk'].map((h) => (
                    <th key={h} className="pb-2 text-left text-slate-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {feeders.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => setFeederPanel(f)}
                    className="border-b border-border-color/50 hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    <td className="py-2 text-accent-blue font-medium">{f.id}</td>
                    <td className="py-2 text-slate-300">{f.zone}</td>
                    <td className="py-2">
                      <span style={{ color: f.loss > 15 ? '#EF4444' : f.loss > 10 ? '#F59E0B' : '#22C55E' }} className="font-bold">
                        {f.loss}%
                      </span>
                    </td>
                    <td className="py-2 text-slate-300">{f.billing}</td>
                    <td className="py-2 text-slate-300">{f.usage}</td>
                    <td className="py-2">
                      <span className={
                        f.theft === 'High' ? 'badge-red' :
                        f.theft === 'Medium' ? 'badge-amber' : 'badge-green'
                      }>{f.theft}</span>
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
          <h2 className="text-white font-semibold text-sm">AI Advisory — Energy Analytics</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {aiAdvisories.energyAnalytics.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* Feeder Drilldown */}
      <DrilldownPanel
        open={!!feederPanel}
        onClose={() => setFeederPanel(null)}
        title={feederPanel?.id || ''}
        subtitle={`Zone: ${feederPanel?.zone} — Feeder Loss Analysis`}
        tabs={feederPanel ? [
          {
            label: 'Loss Breakdown',
            content: (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Total Loss', value: `${feederPanel.loss}%`, color: feederPanel.loss > 15 ? '#EF4444' : '#F59E0B' },
                    { label: 'Technical Loss', value: `${(feederPanel.loss * 0.58).toFixed(1)}%`, color: '#F59E0B' },
                    { label: 'Commercial Loss', value: `${(feederPanel.loss * 0.42).toFixed(1)}%`, color: '#EF4444' },
                    { label: 'Theft Risk', value: feederPanel.theft, color: feederPanel.theft === 'High' ? '#EF4444' : '#F59E0B' },
                  ].map((item) => (
                    <div key={item.label} className="bg-bg-primary rounded-lg p-3">
                      <div className="text-xs text-slate-500">{item.label}</div>
                      <div className="text-lg font-bold mt-1" style={{ color: item.color }}>{item.value}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
                  <div className="text-xs text-slate-500 mb-2">Billing vs Usage Mismatch</div>
                  <div className="text-white text-sm">Billed: <span className="text-accent-blue font-bold">{feederPanel.billing} MWh</span></div>
                  <div className="text-white text-sm mt-1">Actual Usage: <span className="text-status-green font-bold">{feederPanel.usage} MWh</span></div>
                  <div className="text-white text-sm mt-1">Difference: <span className="text-status-red font-bold">{feederPanel.billing - feederPanel.usage} MWh ({feederPanel.loss}%)</span></div>
                </div>
                <button className="btn-primary w-full" onClick={() => {}}>Export Report (CSV)</button>
              </div>
            ),
          },
          {
            label: 'Meter Logs',
            content: (
              <div className="space-y-2">
                {zd.metersData.filter((m) => m.zone === feederPanel.zone).slice(0, 5).map((m) => (
                  <div key={m.id} className="bg-bg-primary rounded-lg p-3 flex justify-between items-center">
                    <div>
                      <div className="text-xs font-medium text-white">{m.id}</div>
                      <div className="text-xs text-slate-500">{m.lastRead}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-white">{m.consumption} kWh/mo</div>
                      <span className={m.status === 'Active' ? 'badge-green' : m.status === 'Warning' ? 'badge-amber' : 'badge-red'}>{m.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ),
          },
        ] : undefined}
      />
    </div>
  )
}
