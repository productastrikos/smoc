import { createContext, useContext, useState, useCallback } from 'react'

const USERS = [
  { username: 'admin',    password: 'admin-admin', role: 'admin',    displayName: 'Admin'    },
  { username: 'operator', password: 'operator-operator', role: 'operator', displayName: 'Operator' },
  { username: 'analyst',  password: 'analyst-analyst',   role: 'analyst',  displayName: 'Analyst'  },
  { username: 'viewer',   password: 'viewer-viewer',      role: 'viewer',   displayName: 'Viewer'   },
]

// Routes each role may access
export const ROUTE_PERMISSIONS = {
  '/control-tower':    ['admin', 'operator', 'viewer'],
  '/grid-operations':  ['admin', 'operator'],
  '/alerts':           ['admin', 'operator'],
  '/energy-analytics': ['admin', 'analyst'],
  '/der-energy':       ['admin', 'analyst'],
  '/simulation-lab':   ['admin'],
  '/asset-management': ['admin'],
}

// Nav items visible per role (ordered)
export const MENU_BY_ROLE = {
  admin:    ['/control-tower', '/grid-operations', '/alerts', '/energy-analytics', '/der-energy', '/simulation-lab', '/asset-management'],
  operator: ['/control-tower', '/grid-operations', '/alerts'],
  analyst:  ['/energy-analytics', '/der-energy'],
  viewer:   ['/control-tower'],
}

// Default landing route per role
export const DEFAULT_ROUTE = {
  admin:    '/control-tower',
  operator: '/control-tower',
  analyst:  '/energy-analytics',
  viewer:   '/control-tower',
}

const AuthContext = createContext(null)

function loadUserFromStorage() {
  try {
    const raw = localStorage.getItem('smoc_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUserFromStorage)

  const login = useCallback((username, password) => {
    const found = USERS.find(
      (u) => u.username === username && u.password === password
    )
    if (!found) return false
    const session = { username: found.username, role: found.role, displayName: found.displayName }
    localStorage.setItem('smoc_user', JSON.stringify(session))
    setUser(session)
    return true
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('smoc_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
