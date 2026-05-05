import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts'
import { useRealTime } from '../hooks/useRealTime'
import { meterReadTrend, transformerLoading, aiAdvisories } from '../data/dummyData'
import { useZoneData } from '../data/zoneData'
import KPIWidget from '../components/shared/KPIWidget'
import ChartCard from '../components/shared/ChartCard'
import Table from '../components/shared/Table'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'
import Tabs from '../components/shared/Tabs'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const TXR_LOAD_COLORS = {
  '<50%': '#22C55E',
  '50–70%': '#3B82F6',
  '70–85%': '#F59E0B',
  '85–100%': '#EF4444',
  '>100%': '#EF4444',
}

const meterColumns = [
  { key: 'id', label: 'Meter ID' },
  { key: 'zone', label: 'Zone' },
  { key: 'lastRead', label: 'Last Read' },
  { key: 'status', label: 'Status', status: true },
  { key: 'latency', label: 'Latency (ms)', render: (v) => v ? `${v} ms` : '—' },
]

const txrColumns = [
  { key: 'id', label: 'Transformer ID' },
  { key: 'zone', label: 'Zone' },
  { key: 'capacity', label: 'Capacity (kVA)', render: (v) => `${v} kVA` },
  { key: 'load', label: 'Load %', render: (v) => (
    <span style={{ color: v > 100 ? '#EF4444' : v > 85 ? '#F59E0B' : '#22C55E' }}>{v}%</span>
  )},
  { key: 'temp', label: 'Temp (°C)', render: (v) => (
    <span style={{ color: v > 80 ? '#EF4444' : v > 70 ? '#F59E0B' : '#22C55E' }}>{v}°C</span>
  )},
  { key: 'status', label: 'Status', status: true },
]

export default function GridOperations() {
  const zd = useZoneData()
  const kpis = useRealTime(4000, zd.kpis)
  const [aiPanel, setAIPanel] = useState(null)
  const [meterPanel, setMeterPanel] = useState(null)
  const [txrPanel, setTxrPanel] = useState(null)

  const kpiDefs = [
    { key: 'voltageCompliance', label: 'Voltage Compliance', unit: '%', thresholds: { green: (v) => v >= 95, amber: (v) => v >= 85 } },
    { key: 'transformerLoading', label: 'Avg Transformer Load', unit: '%', thresholds: { green: (v) => v < 70, amber: (v) => v < 85 } },
    { key: 'meterReadSuccess', label: 'Meter Read Success', unit: '%', thresholds: { green: (v) => v >= 95, amber: (v) => v >= 88 } },
    { key: 'remoteOpsSuccess', label: 'Remote Ops Success', unit: '%', thresholds: { green: (v) => v >= 92, amber: (v) => v >= 80 } },
  ]

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {kpiDefs.map((def) => (
          <KPIWidget key={def.key} label={def.label} value={kpis[def.key]} unit={def.unit} thresholds={def.thresholds} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        <ChartCard title="Voltage Profile by Zone" subtitle="Min / Avg / Max (V)">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={zd.voltageProfile} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="zone" tick={{ fill: '#64748B', fontSize: 9 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[200, 248]} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Bar dataKey="min" name="Min V" fill="#6366F1" radius={[2, 2, 0, 0]} />
              <Bar dataKey="avg" name="Avg V" fill="#3B82F6" radius={[2, 2, 0, 0]} />
              <Bar dataKey="max" name="Max V" fill="#3B82F6" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Transformer Loading Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={transformerLoading}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="range" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Bar dataKey="count" name="# Transformers" radius={[4, 4, 0, 0]}>
                {transformerLoading.map((entry) => (
                  <Cell key={entry.range} fill={TXR_LOAD_COLORS[entry.range] || '#3B82F6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Meter Read Success Trend" subtitle="7-day read success rate (%)">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={meterReadTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[85, 100]} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="success" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} name="Success %" />
              <Line type="monotone" dataKey="failed" stroke="#EF4444" strokeWidth={1.5} dot={{ r: 3 }} strokeDasharray="4 4" name="Failed %" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-white text-sm font-semibold">Smart Meter Status</h3>
              <p className="text-slate-500 text-xs mt-0.5">Click row for meter drilldown</p>
            </div>
            <span className="badge-blue">{zd.metersData.length} meters</span>
          </div>
          <Table columns={meterColumns} data={zd.metersData} onRowClick={setMeterPanel} />
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-white text-sm font-semibold">Transformer Status</h3>
              <p className="text-slate-500 text-xs mt-0.5">Click row for transformer drilldown</p>
            </div>
            <span className="badge-blue">{zd.transformersData.length} units</span>
          </div>
          <Table columns={txrColumns} data={zd.transformersData} onRowClick={setTxrPanel} />
        </div>
      </div>

      {/* AI Advisory */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full bg-status-purple" />
          <h2 className="text-white font-semibold text-sm">AI Advisory — Grid Operations</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {aiAdvisories.gridOperations.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* Meter Drilldown */}
      <DrilldownPanel
        open={!!meterPanel}
        onClose={() => setMeterPanel(null)}
        title={meterPanel?.id || ''}
        subtitle={`Zone: ${meterPanel?.zone} — Smart Meter Detail`}
        tabs={meterPanel ? [
          {
            label: 'Overview',
            content: (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Status', value: meterPanel.status },
                    { label: 'Zone', value: meterPanel.zone },
                    { label: 'Last Read', value: meterPanel.lastRead },
                    { label: 'Read Latency', value: meterPanel.latency ? `${meterPanel.latency} ms` : 'N/A' },
                    { label: 'Type', value: meterPanel.type },
                    { label: 'Consumption', value: `${meterPanel.consumption} kWh/mo` },
                  ].map((item) => (
                    <div key={item.label} className="bg-bg-primary rounded-lg p-3">
                      <div className="text-xs text-slate-500">{item.label}</div>
                      <div className="text-white text-sm font-semibold mt-1">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            label: 'Prepaid Info',
            content: (
              <div className="space-y-3">
                <div className="bg-bg-primary rounded-xl p-4 border border-border-color">
                  <div className="text-xs text-slate-500 mb-1">Account Balance</div>
                  <div className="text-2xl font-bold text-status-green">R {meterPanel.balance?.toLocaleString()}</div>
                </div>
                <div className="bg-bg-primary rounded-lg p-3">
                  <div className="text-xs text-slate-500 mb-1">Monthly Consumption</div>
                  <div className="text-white font-semibold">{meterPanel.consumption} kWh</div>
                </div>
                <div className="bg-bg-primary rounded-lg p-3">
                  <div className="text-xs text-slate-500 mb-2">Estimated Days Remaining</div>
                  <div className="text-white font-semibold">
                    {meterPanel.balance > 0
                      ? `~${Math.round((meterPanel.balance / 18) / (meterPanel.consumption / 30))} days`
                      : 'Account empty'}
                  </div>
                </div>
              </div>
            ),
          },
          {
            label: 'Read History',
            content: (
              <div className="space-y-2">
                {[...Array(7)].map((_, i) => {
                  const date = new Date(2026, 3, 26 + i)
                  return (
                    <div key={i} className="flex justify-between items-center bg-bg-primary rounded-lg px-3 py-2.5">
                      <div>
                        <div className="text-xs text-white font-medium">{date.toLocaleDateString('en-KE', { weekday: 'short', day: '2-digit', month: 'short' })}</div>
                        <div className="text-xs text-slate-500">{Math.round(meterPanel.consumption / 30 * (0.9 + Math.random() * 0.2))} kWh</div>
                      </div>
                      <span className="badge-green">Success</span>
                    </div>
                  )
                })}
              </div>
            ),
          },
        ] : undefined}
      />

      {/* Transformer Drilldown */}
      <DrilldownPanel
        open={!!txrPanel}
        onClose={() => setTxrPanel(null)}
        title={txrPanel?.id || ''}
        subtitle={`Zone: ${txrPanel?.zone} — ${txrPanel?.capacity} kVA`}
        tabs={txrPanel ? [
          {
            label: 'Load Curve',
            content: (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Current Load', value: `${txrPanel.load}%`, color: txrPanel.load > 100 ? '#EF4444' : txrPanel.load > 85 ? '#F59E0B' : '#22C55E' },
                    { label: 'Temperature', value: `${txrPanel.temp}°C`, color: txrPanel.temp > 80 ? '#EF4444' : '#22C55E' },
                    { label: 'Connected Meters', value: txrPanel.connectedMeters },
                  ].map((item) => (
                    <div key={item.label} className="bg-bg-primary rounded-lg p-3 text-center">
                      <div className="text-xs text-slate-500">{item.label}</div>
                      <div className="text-lg font-bold mt-1" style={{ color: item.color || '#fff' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={[...Array(24)].map((_, i) => ({
                    hour: `${i}:00`,
                    load: Math.round(txrPanel.load * (0.5 + 0.8 * Math.sin((i - 6) * Math.PI / 12) + Math.random() * 0.1)),
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
                    <XAxis dataKey="hour" tick={{ fill: '#64748B', fontSize: 9 }} interval={5} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
                    <Tooltip {...TOOLTIP_STYLE} />
                    <Line type="monotone" dataKey="load" stroke="#3B82F6" strokeWidth={2} dot={false} name="Load %" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ),
          },
          {
            label: 'Environment',
            content: (
              <div className="space-y-3">
                {[
                  { sensor: 'Temperature', value: `${txrPanel.temp}°C`, status: txrPanel.temp > 80 ? 'Critical' : 'Normal' },
                  { sensor: 'Smoke Detector', value: 'No Smoke', status: 'Normal' },
                  { sensor: 'Water Ingress', value: 'Dry', status: 'Normal' },
                  { sensor: 'Oil Level', value: '94%', status: 'Normal' },
                  { sensor: 'Vibration', value: '0.02 mm/s', status: 'Normal' },
                  { sensor: 'Humidity', value: '67%', status: 'Normal' },
                ].map((s) => (
                  <div key={s.sensor} className="flex justify-between items-center bg-bg-primary rounded-lg px-3 py-2.5">
                    <div className="text-sm text-slate-300">{s.sensor}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-white text-sm font-medium">{s.value}</span>
                      <span className={s.status === 'Normal' ? 'badge-green' : 'badge-red'}>{s.status}</span>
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
