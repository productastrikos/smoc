import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth, DEFAULT_ROUTE } from '../contexts/AuthContext'

export default function AccessDenied() {
  const { user } = useAuth()
  const navigate = useNavigate()

  function goHome() {
    navigate(user ? DEFAULT_ROUTE[user.role] || '/control-tower' : '/login', { replace: true })
  }

  return (
    <div className="flex-1 flex items-center justify-center min-h-full">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center max-w-sm"
      >
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-status-red/10 border border-status-red/30 mb-6">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-8 h-8 text-status-red">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-slate-400 text-sm mb-1">
          Your role{user ? ` (${user.displayName})` : ''} does not have permission to view this page.
        </p>
        <p className="text-slate-600 text-xs mb-8">
          Contact your system administrator to request access.
        </p>

        <button onClick={goHome} className="btn-primary px-6 py-2.5 text-sm">
          Go to My Dashboard
        </button>
      </motion.div>
    </div>
  )
}
