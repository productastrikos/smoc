import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ToastProvider } from './contexts/ToastContext'
import { AuthProvider, useAuth, DEFAULT_ROUTE, ROUTE_PERMISSIONS } from './contexts/AuthContext'
import { ZoneProvider } from './contexts/ZoneContext'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/shared/ProtectedRoute'
import Login from './screens/Login'
import ControlTower from './screens/ControlTower'
import GridOperations from './screens/GridOperations'
import AlertsIntelligence from './screens/AlertsIntelligence'
import EnergyAnalytics from './screens/EnergyAnalytics'
import DERSmartEnergy from './screens/DERSmartEnergy'
import SimulationLab from './screens/SimulationLab'
import AssetManagement from './screens/AssetManagement'

/** Redirects to the user's default landing page (or login if unauthenticated) */
function RoleRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? (DEFAULT_ROUTE[user.role] || '/control-tower') : '/login'} replace />
}

/**
 * Wraps the entire authenticated area.
 * Unauthenticated users are redirected to /login.
 * Uses <Outlet /> so React Router always has a single stable Routes tree.
 */
function AuthenticatedLayout() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ZoneProvider>
        <ToastProvider>
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<Login />} />

          {/* All authenticated routes nested inside AuthenticatedLayout */}
          <Route element={<AuthenticatedLayout />}>
            <Route path="/" element={<RoleRedirect />} />
            <Route path="/control-tower"    element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/control-tower']}><ControlTower /></ProtectedRoute>} />
            <Route path="/grid-operations"  element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/grid-operations']}><GridOperations /></ProtectedRoute>} />
            <Route path="/alerts"           element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/alerts']}><AlertsIntelligence /></ProtectedRoute>} />
            <Route path="/energy-analytics" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/energy-analytics']}><EnergyAnalytics /></ProtectedRoute>} />
            <Route path="/der-energy"       element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/der-energy']}><DERSmartEnergy /></ProtectedRoute>} />
            <Route path="/simulation-lab"   element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/simulation-lab']}><SimulationLab /></ProtectedRoute>} />
            <Route path="/asset-management" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/asset-management']}><AssetManagement /></ProtectedRoute>} />
            <Route path="*" element={<RoleRedirect />} />
          </Route>
        </Routes>
        </ToastProvider>
      </ZoneProvider>
    </AuthProvider>
  )
}
