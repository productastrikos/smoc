import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useRealTime } from '../hooks/useRealTime'
import { suppliersData, failureRates, aiAdvisories } from '../data/dummyData'
import { useZoneData } from '../data/zoneData'
import KPIWidget from '../components/shared/KPIWidget'
import ChartCard from '../components/shared/ChartCard'
import Table from '../components/shared/Table'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'
import Tabs from '../components/shared/Tabs'
import { useToast } from '../contexts/ToastContext'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const assetColumns = [
  { key: 'name', label: 'Asset Type' },
  { key: 'category', label: 'Category' },
  { key: 'zone', label: 'Zone' },
  { key: 'count', label: 'Total' },
  { key: 'active', label: 'Active', render: (v) => <span className="text-status-green font-medium">{v}</span> },
  { key: 'failed', label: 'Failed', render: (v) => <span className={v > 0 ? 'text-status-red font-medium' : 'text-slate-400'}>{v}</span> },
  { key: 'uptime', label: 'Uptime', render: (v) => (
    <span style={{ color: v >= 98 ? '#22C55E' : v >= 92 ? '#F59E0B' : '#EF4444' }}>{v}%</span>
  )},
]

const supplierColumns = [
  { key: 'name', label: 'Supplier' },
  { key: 'category', label: 'Category' },
  { key: 'contracts', label: 'Contracts' },
  { key: 'delivery', label: 'Delivery', render: (v) => <span style={{ color: v >= 90 ? '#22C55E' : v >= 80 ? '#F59E0B' : '#EF4444' }}>{v}%</span> },
  { key: 'quality', label: 'Quality', render: (v) => <span style={{ color: v >= 90 ? '#22C55E' : v >= 80 ? '#F59E0B' : '#EF4444' }}>{v}%</span> },
  { key: 'performance', label: 'Overall', render: (v) => <span style={{ color: v >= 90 ? '#22C55E' : v >= 80 ? '#F59E0B' : '#EF4444' }}>{v}%</span> },
]

export default function AssetManagement() {
  const zd = useZoneData()
  const kpis = useRealTime(4000, zd.kpis)
  const showToast = useToast()
  const [aiPanel, setAIPanel] = useState(null)
  const [assetPanel, setAssetPanel] = useState(null)
  const [supplierPanel, setSupplierPanel] = useState(null)

  const kpiDefs = [
    { key: 'deviceUptime', label: 'Device Uptime', unit: '%', thresholds: { green: (v) => v >= 98, amber: (v) => v >= 92 } },
    { key: 'sensorHealth', label: 'Sensor Health', unit: '%', thresholds: { green: (v) => v >= 95, amber: (v) => v >= 85 } },
    { key: 'supplierPerformance', label: 'Supplier Performance', unit: '%', thresholds: { green: (v) => v >= 90, amber: (v) => v >= 78 } },
  ]

  const supplierRadar = suppliersData.map((s) => ({
    name: s.name.split(' ')[0],
    Delivery: s.delivery,
    Quality: s.quality,
    Performance: s.performance,
  }))

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {kpiDefs.map((def) => (
          <KPIWidget key={def.key} label={def.label} value={Math.round(kpis[def.key] * 10) / 10} unit={def.unit} thresholds={def.thresholds} />
        ))}
        {/* Summary card */}
        <div className="card p-4">
          <div className="text-xs text-slate-400 uppercase tracking-wide mb-2">Asset Summary</div>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Assets</span>
              <span className="text-white font-semibold">{zd.assetInventory.reduce((s, a) => s + a.count, 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Active</span>
              <span className="text-status-green font-semibold">{zd.assetInventory.reduce((s, a) => s + a.active, 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Failed</span>
              <span className="text-status-red font-semibold">{zd.assetInventory.reduce((s, a) => s + a.failed, 0)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4">
        <ChartCard title="Device Failure Rates" subtitle="Monthly failure rate by type (%)">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={failureRates}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Line type="monotone" dataKey="meters" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} name="Meters" />
              <Line type="monotone" dataKey="transformers" stroke="#A78BFA" strokeWidth={2} dot={{ r: 3 }} name="Transformers" />
              <Line type="monotone" dataKey="sensors" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} name="Sensors" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Supplier Comparison">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={suppliersData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis type="number" tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 100]} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#64748B', fontSize: 9 }} width={90} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Bar dataKey="delivery" name="Delivery %" fill="#3B82F6" radius={[0, 2, 2, 0]} />
              <Bar dataKey="quality" name="Quality %" fill="#3B82F6" radius={[0, 2, 2, 0]} />
              <Bar dataKey="performance" name="Overall %" fill="#8B5CF6" radius={[0, 2, 2, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white text-sm font-semibold">Asset Inventory</h3>
            <span className="text-xs text-slate-500">Click for asset drilldown</span>
          </div>
          <Table columns={assetColumns} data={zd.assetInventory} onRowClick={setAssetPanel} maxHeight="260px" />
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white text-sm font-semibold">Supplier Registry</h3>
            <span className="text-xs text-slate-500">Click for supplier drilldown</span>
          </div>
          <Table columns={supplierColumns} data={suppliersData} onRowClick={setSupplierPanel} maxHeight="260px" />
        </div>
      </div>

      {/* AI Advisory */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full bg-status-purple" />
          <h2 className="text-white font-semibold text-sm">AI Advisory — Asset Management</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {aiAdvisories.assetManagement.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* Asset Drilldown */}
      <DrilldownPanel
        open={!!assetPanel}
        onClose={() => setAssetPanel(null)}
        title={assetPanel?.name || ''}
        subtitle={`Category: ${assetPanel?.category} — Zone: ${assetPanel?.zone}`}
        tabs={assetPanel ? [
          {
            label: 'Health Overview',
            content: (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Total Count', value: assetPanel.count },
                    { label: 'Active', value: assetPanel.active, color: '#22C55E' },
                    { label: 'Failed', value: assetPanel.failed, color: assetPanel.failed > 0 ? '#EF4444' : '#22C55E' },
                    { label: 'Uptime', value: `${assetPanel.uptime}%`, color: assetPanel.uptime >= 98 ? '#22C55E' : '#F59E0B' },
                  ].map((item) => (
                    <div key={item.label} className="bg-bg-primary rounded-lg p-3">
                      <div className="text-xs text-slate-500">{item.label}</div>
                      <div className="text-xl font-bold mt-1" style={{ color: item.color || '#fff' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
                  <div className="text-xs text-slate-500 mb-2">Uptime Gauge</div>
                  <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${assetPanel.uptime}%` }}
                      transition={{ duration: 1 }}
                      className="h-full rounded-full"
                      style={{ background: assetPanel.uptime >= 98 ? '#22C55E' : assetPanel.uptime >= 92 ? '#F59E0B' : '#EF4444' }}
                    />
                  </div>
                  <div className="text-right text-xs text-white mt-1">{assetPanel.uptime}%</div>
                </div>
              </div>
            ),
          },
          {
            label: 'Failure Probability',
            content: (
              <div className="space-y-4">
                <div className="bg-bg-primary rounded-xl p-4 border border-border-color">
                  <div className="text-xs text-slate-500 mb-2">30-Day Failure Probability</div>
                  <div className="text-3xl font-bold" style={{ color: assetPanel.failed > 2 ? '#EF4444' : assetPanel.failed > 0 ? '#F59E0B' : '#22C55E' }}>
                    {assetPanel.failed > 2 ? '78%' : assetPanel.failed > 0 ? '42%' : '8%'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Based on age, failure history, and usage patterns</div>
                </div>
                <div className="bg-bg-primary rounded-lg p-4">
                  <div className="text-xs text-slate-500 mb-3">Maintenance History</div>
                  {['2026-01-15 — Routine inspection', '2025-10-08 — Firmware update v2.4.1', '2025-07-22 — Replacement unit #14'].map((item, i) => (
                    <div key={i} className="text-xs text-slate-400 py-1.5 border-b border-border-color/50 last:border-0">{item}</div>
                  ))}
                </div>
              </div>
            ),
          },
        ] : undefined}
      />

      {/* Supplier Drilldown */}
      <DrilldownPanel
        open={!!supplierPanel}
        onClose={() => setSupplierPanel(null)}
        title={supplierPanel?.name || ''}
        subtitle={`Category: ${supplierPanel?.category} — ${supplierPanel?.region}`}
      >
        {supplierPanel && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Delivery', value: `${supplierPanel.delivery}%`, color: supplierPanel.delivery >= 90 ? '#22C55E' : '#F59E0B' },
                { label: 'Quality', value: `${supplierPanel.quality}%`, color: supplierPanel.quality >= 90 ? '#22C55E' : '#F59E0B' },
                { label: 'Overall', value: `${supplierPanel.performance}%`, color: supplierPanel.performance >= 90 ? '#22C55E' : supplierPanel.performance >= 80 ? '#F59E0B' : '#EF4444' },
              ].map((item) => (
                <div key={item.label} className="bg-bg-primary rounded-lg p-3 text-center">
                  <div className="text-xs text-slate-500">{item.label}</div>
                  <div className="text-2xl font-bold mt-1" style={{ color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 mb-3">Performance Bars</div>
              {[
                { label: 'Delivery', value: supplierPanel.delivery },
                { label: 'Quality', value: supplierPanel.quality },
                { label: 'SLA Compliance', value: Math.round(supplierPanel.performance * 0.95) },
                { label: 'Response Time', value: Math.round(supplierPanel.performance * 0.9) },
              ].map((m) => (
                <div key={m.label} className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{m.label}</span>
                    <span className="text-white">{m.value}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${m.value}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ background: m.value >= 90 ? '#22C55E' : m.value >= 80 ? '#F59E0B' : '#EF4444' }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-bg-primary rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-2">Active Contracts</div>
              <div className="text-2xl font-bold text-white">{supplierPanel.contracts}</div>
            </div>

            <div className="flex gap-3">
              <button className="btn-primary flex-1" onClick={() => {
                showToast(`Opening contract for ${supplierPanel.name}`, 'info')
              }}>View Contract</button>
              <button className="btn-ghost flex-1" onClick={() => {
                showToast(`Generating performance report for ${supplierPanel.name}`, 'success')
                setSupplierPanel(null)
              }}>Performance Report</button>
            </div>
          </div>
        )}
      </DrilldownPanel>
    </div>
  )
}
