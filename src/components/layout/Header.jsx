import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import ZoneSelector from '../shared/ZoneSelector'

const routeLabels = {
  '/control-tower': { title: 'Control Tower', subtitle: 'Real-time grid overview — Johannesburg Metropolitan Region' },
  '/grid-operations': { title: 'Grid Operations', subtitle: 'Network health, meter performance & field operations' },
  '/alerts': { title: 'Alerts & Event Intelligence', subtitle: 'Active alarms, event correlation & rule management' },
  '/energy-analytics': { title: 'Energy Analytics', subtitle: 'Consumption, loss analysis & demand forecasting' },
  '/der-energy': { title: 'DER & Smart Energy', subtitle: 'Solar, EV, battery & distributed energy resources' },
  '/simulation-lab': { title: 'Simulation & AI Lab', subtitle: 'Scenario modelling, AI decision analysis' },
  '/asset-management': { title: 'Asset & System Management', subtitle: 'Device health, inventory & supplier performance' },
}

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const page = routeLabels[location.pathname] || { title: 'SMOC', subtitle: '' }
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const ROLE_COLORS = {
    admin:    'text-status-purple border-status-purple/40 bg-status-purple/10',
    operator: 'text-accent-blue   border-accent-blue/40   bg-accent-blue/10',
    analyst:  'text-accent-cyan   border-accent-cyan/40   bg-accent-cyan/10',
    viewer:   'text-slate-400     border-slate-600/40     bg-slate-700/20',
  }

  return (
    <header className="h-16 border-b border-border-color bg-bg-secondary/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-20">
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
        >
          <h1 className="text-white font-semibold text-lg">{page.title}</h1>
          <p className="text-slate-500 text-xs">{page.subtitle}</p>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center gap-4">
        {/* Zone selector */}
        <ZoneSelector />

        {/* Live badge */}
        <div className="flex items-center gap-2 bg-status-green/10 border border-status-green/25 rounded-full px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-status-green animate-pulse"></span>
          <span className="text-status-green text-xs font-medium">LIVE</span>
        </div>

        {/* Role badge */}
        {user && (
          <div className={`border rounded-full px-3 py-1 text-xs font-semibold capitalize ${ROLE_COLORS[user.role] || ROLE_COLORS.viewer}`}>
            {user.displayName}
          </div>
        )}

        {/* Clock */}
        <div className="text-right">
          <div className="text-white text-sm font-mono font-semibold">
            {time.toLocaleTimeString('en-ZA', { hour12: false })}
          </div>
          <div className="text-slate-500 text-xs">
            {time.toLocaleDateString('en-ZA', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
        </div>

        {/* Alert bell */}
        <button className="relative w-9 h-9 rounded-lg bg-bg-card border border-border-color flex items-center justify-center hover:border-accent-blue/50 transition-colors">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4 text-slate-400">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-status-red text-white text-xs font-bold flex items-center justify-center">7</span>
        </button>

        {/* Settings */}
        <button className="w-9 h-9 rounded-lg bg-bg-card border border-border-color flex items-center justify-center hover:border-accent-blue/50 transition-colors">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4 text-slate-400">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title="Sign out"
          className="w-9 h-9 rounded-lg bg-bg-card border border-border-color flex items-center justify-center hover:border-status-red/50 hover:bg-status-red/10 text-slate-400 hover:text-status-red transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  )
}
