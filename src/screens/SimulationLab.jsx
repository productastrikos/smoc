import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { simulationScenarios, aiAdvisories } from '../data/dummyData'
import AIAdvisoryCard from '../components/shared/AIAdvisoryCard'
import AIDrilldown from '../components/shared/AIDrilldown'
import DrilldownPanel from '../components/shared/DrilldownPanel'
import { useToast } from '../contexts/ToastContext'

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#111C36', border: '1px solid #1F2A44', borderRadius: 8, fontSize: 12 },
  labelStyle: { color: '#94A3B8' },
}

const SCENARIO_ICONS = {
  'Solar Overvoltage': '☀️',
  'EV Load Surge': '⚡',
  'Microgrid Reverse Flow': '🔄',
  'Fault Simulation': '⚠️',
}

const SCENARIO_COLORS = {
  'Solar Overvoltage': '#F59E0B',
  'EV Load Surge': '#3B82F6',
  'Microgrid Reverse Flow': '#8B5CF6',
  'Fault Simulation': '#EF4444',
}

function buildComparisonData(scenario) {
  if (!scenario) return []
  const { before, after } = simulationScenarios[scenario]
  const keys = Object.keys(before)
  return keys.map((k) => ({
    metric: k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()),
    Before: before[k],
    After: after[k],
  }))
}

export default function SimulationLab() {
  const showToast = useToast()
  const [selectedScenario, setSelectedScenario] = useState(null)
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [aiPanel, setAIPanel] = useState(null)
  const [explainPanel, setExplainPanel] = useState(false)

  const scenario = selectedScenario ? simulationScenarios[selectedScenario] : null
  const compData = buildComparisonData(selectedScenario)

  const runSimulation = () => {
    setRunning(true)
    setDone(false)
    setProgress(0)
    const step = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(step)
          setRunning(false)
          setDone(true)
          return 100
        }
        return p + 4
      })
    }, 80)
  }

  const reset = () => {
    setDone(false)
    setProgress(0)
    setSelectedScenario(null)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card p-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-status-purple/20 border border-status-purple/30 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2" className="w-4 h-4">
              <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18" />
            </svg>
          </div>
          <div>
            <h2 className="text-white font-semibold">Grid Simulation Engine</h2>
            <p className="text-slate-500 text-xs">Model grid scenarios and evaluate AI corrective actions before execution</p>
          </div>
        </div>
      </div>

      {/* Scenario selector */}
      <div className="card p-4">
        <h3 className="text-white text-sm font-semibold mb-3">Select Scenario</h3>
        <div className="grid grid-cols-4 gap-3">
          {Object.keys(simulationScenarios).map((name) => {
            const color = SCENARIO_COLORS[name]
            const isSelected = selectedScenario === name
            return (
              <motion.button
                key={name}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { setSelectedScenario(name); setDone(false); setProgress(0) }}
                className={`rounded-xl border p-4 text-left transition-all ${
                  isSelected ? 'border-opacity-100' : 'border-border-color hover:border-opacity-50'
                }`}
                style={{
                  borderColor: isSelected ? color : undefined,
                  backgroundColor: isSelected ? `${color}12` : '#0F1A2E',
                  boxShadow: isSelected ? `0 0 16px ${color}20` : 'none',
                }}
              >
                <div className="text-2xl mb-2">{SCENARIO_ICONS[name]}</div>
                <div className="text-white text-sm font-semibold">{name}</div>
                <div className="text-slate-500 text-xs mt-1 leading-relaxed line-clamp-2">
                  {simulationScenarios[name].description}
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Simulation control */}
      <AnimatePresence>
        {selectedScenario && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="card p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-white text-sm font-semibold">{SCENARIO_ICONS[selectedScenario]} {selectedScenario}</h3>
                <p className="text-slate-500 text-xs mt-0.5">{scenario?.description}</p>
              </div>
              <div className="flex gap-3">
                {!running && !done && (
                  <button className="btn-primary" onClick={runSimulation}>Run Simulation</button>
                )}
                {done && (
                  <>
                    <button className="btn-ghost" onClick={() => setExplainPanel(true)}>Explain Decision</button>
                    <button className="btn-ghost" onClick={reset}>Reset</button>
                  </>
                )}
              </div>
            </div>

            {/* Progress bar */}
            {(running || done) && (
              <div className="mb-4">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>{running ? 'Simulating...' : 'Simulation Complete'}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: 'linear' }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${SCENARIO_COLORS[selectedScenario]}, #8B5CF6)` }}
                  />
                </div>
              </div>
            )}

            {/* Before/After Metrics */}
            {!done ? (
              <div>
                <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Scenario Baseline (Before)</div>
                <div className="grid grid-cols-4 gap-3">
                  {Object.entries(scenario?.before || {}).map(([k, v]) => (
                    <div key={k} className="bg-bg-primary rounded-lg p-3">
                      <div className="text-xs text-slate-500">{k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}</div>
                      <div className="text-white font-bold text-lg mt-1">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="text-xs text-status-green mb-2 uppercase tracking-wide font-semibold">✓ Simulation Complete — Showing Before vs After</div>
                <div className="grid grid-cols-2 gap-4">
                  {/* Before/After bar chart */}
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={compData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F2A44" />
                      <XAxis dataKey="metric" tick={{ fill: '#64748B', fontSize: 9 }} />
                      <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
                      <Tooltip {...TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
                      <Bar dataKey="Before" fill="#64748B" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="After" fill={SCENARIO_COLORS[selectedScenario]} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>

                  {/* KPI changes */}
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Impact Summary</div>
                    {Object.entries(scenario?.kpiChanges || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center bg-bg-primary rounded-lg px-3 py-2">
                        <span className="text-xs text-slate-400">{k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}</span>
                        <span className={`text-sm font-bold ${v > 0 ? 'text-status-red' : 'text-status-green'}`}>
                          {v > 0 ? '+' : ''}{v}
                        </span>
                      </div>
                    ))}
                    <div className="bg-status-purple/10 border border-status-purple/25 rounded-lg p-3 mt-3">
                      <div className="text-xs text-status-purple font-semibold mb-1">AI Recommendation</div>
                      <div className="text-xs text-slate-300 leading-relaxed">{scenario?.recommendation}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Advisory */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1.5 h-5 rounded-full bg-status-purple" />
          <h2 className="text-white font-semibold text-sm">AI Advisory — Simulation Lab</h2>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {aiAdvisories.simulation.map((adv) => (
            <AIAdvisoryCard key={adv.id} advisory={adv} onClick={setAIPanel} />
          ))}
        </div>
      </div>

      <AIDrilldown advisory={aiPanel} open={!!aiPanel} onClose={() => setAIPanel(null)} />

      {/* Explain Decision Panel */}
      <DrilldownPanel
        open={explainPanel}
        onClose={() => setExplainPanel(false)}
        title="Explain Decision"
        subtitle={`Scenario: ${selectedScenario}`}
      >
        {scenario && (
          <div className="space-y-4">
            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Scenario Description</div>
              <p className="text-slate-300 text-xs leading-relaxed">{scenario.description}</p>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Inputs Used</div>
              <div className="space-y-1.5">
                {Object.entries(scenario.before).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs">
                    <span className="text-slate-400">{k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}</span>
                    <span className="text-white font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Logic Applied</div>
              <p className="text-slate-300 text-xs leading-relaxed">
                Power flow simulation model evaluated {Object.keys(scenario.before).length} input parameters against network constraints.
                Optimization algorithm selected corrective action minimizing risk while preserving maximum revenue and supply continuity.
                Model confidence: 94%. Simulated in {Math.round(Math.random() * 800 + 400)} ms.
              </p>
            </div>

            <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Action Taken</div>
              <p className="text-slate-300 text-xs leading-relaxed">{scenario.recommendation}</p>
            </div>

            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Projected Outcome</div>
              <div className="space-y-2">
                {Object.entries(scenario.kpiChanges).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between bg-bg-primary rounded-lg px-3 py-2.5">
                    <span className="text-xs text-slate-400">{k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{scenario.before[k]}</span>
                      <span className="text-xs text-slate-600">→</span>
                      <span className="text-xs text-white font-bold">{scenario.after[k]}</span>
                      <span className={`text-xs font-bold ${v > 0 ? 'text-status-red' : 'text-status-green'}`}>
                        ({v > 0 ? '+' : ''}{v})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button className="btn-primary w-full" onClick={() => {
              showToast(`Corrective action executing for ${selectedScenario}`, 'success')
            }}>Execute Corrective Action</button>
          </div>
        )}
      </DrilldownPanel>
    </div>
  )
}
