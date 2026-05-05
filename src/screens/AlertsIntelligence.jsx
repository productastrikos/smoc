import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useRealTime } from '../hooks/useRealTime'
import { alertTrend, aiAdvisories } from '../data/dummyData'
import { useZoneData } from '../data/zoneData'
import KPIWidget from '../components/shared/KPIWidget'
import ChartCard from '../components/shared/ChartCard'
import Table from '../components/shared/Table'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'
import Modal from '../components/shared/Modal'
import { useToast } from '../contexts/ToastContext'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const alertColumns = [
  { key: 'id', label: 'Alert ID' },
  { key: 'type', label: 'Type' },
  { key: 'zone', label: 'Zone' },
  { key: 'severity', label: 'Severity', status: true },
  { key: 'time', label: 'Time' },
  { key: 'status', label: 'Status', status: true },
]

const SEVERITY_FILTER = ['All', 'Critical', 'High', 'Medium', 'Low']
const TYPE_FILTER = ['All', 'Transformer Overload', 'Voltage Deviation', 'Meter Tamper', 'Communication Loss', 'High Energy Loss', 'EV Surge']

export default function AlertsIntelligence() {
  const zd = useZoneData()
  const kpis = useRealTime(4000, zd.kpis)
  const showToast = useToast()
  const [aiPanel, setAIPanel] = useState(null)
  const [alertPanel, setAlertPanel] = useState(null)
  const [subsModal, setSubsModal] = useState(false)
  const [ruleModal, setRuleModal] = useState(false)
  const [sevFilter, setSevFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [subForm, setSubForm] = useState({ type: 'Transformer Overload', severity: 'Critical', method: 'Email' })
  const [ruleForm, setRuleForm] = useState({ param1: 'Voltage', op1: '>', val1: '240', connector: 'AND', param2: 'Load', op2: '>', val2: '85' })

  const filtered = zd.alertsData.filter((a) => {
    if (sevFilter !== 'All' && a.severity !== sevFilter) return false
    if (typeFilter !== 'All' && a.type !== typeFilter) return false
    return true
  })

  const kpiDefs = [
    { key: 'criticalAlerts', label: 'Critical Alerts', unit: '', thresholds: { green: (v) => v === 0, amber: (v) => v <= 3 } },
    { key: 'avgResolutionTime', label: 'Avg Resolution', unit: 'min', thresholds: { green: (v) => v < 30, amber: (v) => v < 60 } },
    { key: 'theftAlerts', label: 'Theft Alerts', unit: '', thresholds: { green: (v) => v === 0, amber: (v) => v <= 2 } },
  ]

  return (
    <div className="space-y-4">
      {/* KPIs + action buttons */}
      <div className="flex items-start gap-4">
        <div className="grid grid-cols-3 gap-4 flex-1">
          {kpiDefs.map((def) => (
            <KPIWidget key={def.key} label={def.label} value={kpis[def.key]} unit={def.unit} thresholds={def.thresholds} />
          ))}
        </div>
        <div className="flex gap-3 pt-1">
          <button className="btn-ghost" onClick={() => setSubsModal(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 inline mr-2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            </svg>
            Manage Subscriptions
          </button>
          <button className="btn-ghost" onClick={() => setRuleModal(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 inline mr-2">
              <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18" />
            </svg>
            Rule Engine
          </button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        <ChartCard title="Alerts by Category">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={zd.alertsByCategory} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {zd.alertsByCategory.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Alert Trend (7 days)" className="col-span-2">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={alertTrend} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
              <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
              <Bar dataKey="critical" name="Critical" fill="#EF4444" stackId="a" radius={[0, 0, 0, 0]} />
              <Bar dataKey="high" name="High" fill="#EF4444" stackId="a" />
              <Bar dataKey="medium" name="Medium" fill="#F59E0B" stackId="a" />
              <Bar dataKey="low" name="Low" fill="#22C55E" stackId="a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Alert table */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-white text-sm font-semibold">Active Alerts</h3>
            <p className="text-slate-500 text-xs mt-0.5">Click row for drilldown</p>
          </div>
          <div className="flex gap-2">
            <select
              value={sevFilter}
              onChange={(e) => setSevFilter(e.target.value)}
              className="bg-bg-primary border border-border-color text-slate-300 text-xs px-2 py-1.5 rounded-lg"
            >
              {SEVERITY_FILTER.map((f) => <option key={f}>{f}</option>)}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-bg-primary border border-border-color text-slate-300 text-xs px-2 py-1.5 rounded-lg"
            >
              {TYPE_FILTER.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
        </div>
        <Table columns={alertColumns} data={filtered} onRowClick={setAlertPanel} />
      </div>

      {/* AI Advisory */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full bg-status-purple" />
          <h2 className="text-white font-semibold text-sm">AI Advisory — Alerts & Events</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {aiAdvisories.alerts.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* Alert Drilldown */}
      <DrilldownPanel
        open={!!alertPanel}
        onClose={() => setAlertPanel(null)}
        title={alertPanel?.id || ''}
        subtitle={`${alertPanel?.type} — ${alertPanel?.zone}`}
      >
        {alertPanel && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Severity', value: alertPanel.severity },
                { label: 'Status', value: alertPanel.status },
                { label: 'Zone', value: alertPanel.zone },
                { label: 'Asset', value: alertPanel.asset },
                { label: 'Time', value: alertPanel.time },
                { label: 'Trigger Rule', value: alertPanel.rule },
              ].map((item) => (
                <div key={item.label} className="bg-bg-primary rounded-lg p-3">
                  <div className="text-xs text-slate-500">{item.label}</div>
                  <div className="text-white text-sm font-medium mt-1">{item.value}</div>
                </div>
              ))}
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Root Cause Analysis</div>
              <p className="text-slate-300 text-xs leading-relaxed">
                {alertPanel.type === 'Transformer Overload'
                  ? 'Cascading EV charging surge combined with high ambient temperature (32°C) exceeded transformer thermal limits. Cooling system operating at 77% efficiency due to degraded fan.'
                  : alertPanel.type === 'Meter Tamper'
                  ? 'Physical bypass detected via tamper flag register. Meter cover opened without authorization. Current consumption pattern inconsistent with account billing history.'
                  : `Automated analysis identified ${alertPanel.asset} as the primary fault source. Rule "${alertPanel.rule}" triggered based on real-time telemetry threshold breach.`}
              </p>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Impacted Assets</div>
              <div className="space-y-1.5">
                {[alertPanel.asset, `Zone: ${alertPanel.zone}`, 'Connected meters downstream'].map((a, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-red" />
                    <span className="text-slate-300">{a}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Timeline</div>
              <div className="space-y-2">
                {[
                  { time: alertPanel.time, event: 'Alert triggered', type: 'trigger' },
                  { time: `${alertPanel.time.split(':')[0]}:${+alertPanel.time.split(':')[1] + 2}`, event: 'Notification sent to operator', type: 'info' },
                  { time: `${alertPanel.time.split(':')[0]}:${+alertPanel.time.split(':')[1] + 5}`, event: 'Field team alerted', type: 'action' },
                ].map((ev, i) => (
                  <div key={i} className="flex gap-3 text-xs">
                    <span className="text-slate-500 w-12 flex-shrink-0">{ev.time}</span>
                    <span className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${ev.type === 'trigger' ? 'bg-status-red' : ev.type === 'action' ? 'bg-status-green' : 'bg-accent-blue'}`} />
                    <span className="text-slate-300">{ev.event}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-status-purple/10 border border-status-purple/25 rounded-lg p-4">
              <div className="text-xs text-status-purple uppercase tracking-wide mb-2">Suggested Action</div>
              <p className="text-slate-300 text-xs">
                {alertPanel.type === 'Transformer Overload'
                  ? 'Reduce feeder load by 15% via load shedding. Dispatch field team for thermal inspection within 2 hours.'
                  : alertPanel.type === 'Meter Tamper'
                  ? 'Dispatch Revenue Protection team. Remote disconnect pending physical verification. File enforcement notice.'
                  : 'Investigate root cause at field level. Update asset maintenance log. Escalate if unresolved within 4 hours.'}
              </p>
            </div>

            <div className="flex gap-3">
              <button className="btn-primary flex-1" onClick={() => {
                showToast(`Alert ${alertPanel.id} acknowledged`, 'success')
                setAlertPanel(null)
              }}>Acknowledge</button>
              <button className="btn-ghost flex-1" onClick={() => {
                showToast(`Alert ${alertPanel.id} assigned to field team`, 'info')
                setAlertPanel(null)
              }}>Assign to Team</button>
            </div>
          </div>
        )}
      </DrilldownPanel>

      {/* Manage Subscriptions Modal */}
      <Modal open={subsModal} onClose={() => setSubsModal(false)} title="Manage Alert Subscriptions">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Alert Type</label>
            <select
              value={subForm.type}
              onChange={(e) => setSubForm({ ...subForm, type: e.target.value })}
              className="w-full bg-bg-primary border border-border-color text-slate-300 text-sm px-3 py-2 rounded-lg"
            >
              {['Transformer Overload', 'Voltage Deviation', 'Meter Tamper', 'Communication Loss', 'High Energy Loss'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Severity</label>
            <div className="flex gap-2">
              {['Critical', 'High', 'Medium', 'Low'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSubForm({ ...subForm, severity: s })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    subForm.severity === s
                      ? s === 'Critical' || s === 'High' ? 'bg-status-red/20 border-status-red text-status-red'
                        : s === 'Medium' ? 'bg-status-amber/20 border-status-amber text-status-amber'
                        : 'bg-status-green/20 border-status-green text-status-green'
                      : 'border-border-color text-slate-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Notification Method</label>
            <div className="flex gap-2">
              {['SMS', 'Email', 'App'].map((m) => (
                <button
                  key={m}
                  onClick={() => setSubForm({ ...subForm, method: m })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    subForm.method === m
                      ? 'bg-status-purple/20 border-status-purple text-status-purple'
                      : 'border-border-color text-slate-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-bg-primary rounded-lg p-3 border border-border-color">
            <div className="text-xs text-slate-500 mb-1">Preview Rule</div>
            <div className="text-sm text-white font-mono">
              NOTIFY via {subForm.method} when {subForm.type} severity = {subForm.severity}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button className="btn-primary flex-1" onClick={() => setSubsModal(false)}>Save Subscription</button>
            <button className="btn-ghost flex-1" onClick={() => setSubsModal(false)}>Cancel</button>
          </div>
        </div>
      </Modal>

      {/* Rule Engine Modal */}
      <Modal open={ruleModal} onClose={() => setRuleModal(false)} title="Alert Rule Engine" width="max-w-xl">
        <div className="space-y-4">
          <div className="text-xs text-slate-500">Define condition-based alert rules. Rules are evaluated every 60 seconds.</div>
          <div className="bg-bg-primary rounded-xl p-4 border border-border-color">
            <div className="text-xs text-slate-400 uppercase tracking-wide mb-3">IF</div>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={ruleForm.param1}
                onChange={(e) => setRuleForm({ ...ruleForm, param1: e.target.value })}
                className="bg-bg-card border border-border-color text-white text-sm px-2 py-1.5 rounded-lg"
              >
                {['Voltage', 'Load', 'Temperature', 'Energy Loss', 'Latency'].map((p) => <option key={p}>{p}</option>)}
              </select>
              <select
                value={ruleForm.op1}
                onChange={(e) => setRuleForm({ ...ruleForm, op1: e.target.value })}
                className="bg-bg-card border border-border-color text-white text-sm px-2 py-1.5 rounded-lg"
              >
                {['>', '<', '>=', '<=', '=='].map((o) => <option key={o}>{o}</option>)}
              </select>
              <input
                type="number"
                value={ruleForm.val1}
                onChange={(e) => setRuleForm({ ...ruleForm, val1: e.target.value })}
                className="w-20 bg-bg-card border border-border-color text-white text-sm px-2 py-1.5 rounded-lg"
              />
            </div>

            <div className="my-3">
              <select
                value={ruleForm.connector}
                onChange={(e) => setRuleForm({ ...ruleForm, connector: e.target.value })}
                className="bg-status-purple/20 border border-status-purple/40 text-status-purple text-sm px-3 py-1 rounded-lg font-medium"
              >
                {['AND', 'OR'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={ruleForm.param2}
                onChange={(e) => setRuleForm({ ...ruleForm, param2: e.target.value })}
                className="bg-bg-card border border-border-color text-white text-sm px-2 py-1.5 rounded-lg"
              >
                {['Load', 'Voltage', 'Temperature', 'Energy Loss', 'Latency'].map((p) => <option key={p}>{p}</option>)}
              </select>
              <select
                value={ruleForm.op2}
                onChange={(e) => setRuleForm({ ...ruleForm, op2: e.target.value })}
                className="bg-bg-card border border-border-color text-white text-sm px-2 py-1.5 rounded-lg"
              >
                {['>', '<', '>=', '<=', '=='].map((o) => <option key={o}>{o}</option>)}
              </select>
              <input
                type="number"
                value={ruleForm.val2}
                onChange={(e) => setRuleForm({ ...ruleForm, val2: e.target.value })}
                className="w-20 bg-bg-card border border-border-color text-white text-sm px-2 py-1.5 rounded-lg"
              />
            </div>
          </div>

          <div className="bg-bg-primary rounded-lg p-3 border border-border-color">
            <div className="text-xs text-slate-500 mb-1">THEN trigger alert</div>
            <div className="text-sm text-white font-mono bg-status-purple/10 rounded px-2 py-1.5 border border-status-purple/20">
              IF {ruleForm.param1} {ruleForm.op1} {ruleForm.val1}V {ruleForm.connector} {ruleForm.param2} {ruleForm.op2} {ruleForm.val2}% THEN Trigger Alert
            </div>
          </div>

          <div className="flex gap-3">
            <button className="btn-primary flex-1" onClick={() => setRuleModal(false)}>Save Rule</button>
            <button className="btn-ghost flex-1" onClick={() => setRuleModal(false)}>Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
