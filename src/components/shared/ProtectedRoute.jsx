import { Navigate } from 'react-router-dom'
import { useAuth, ROUTE_PERMISSIONS } from '../../contexts/AuthContext'
import AccessDenied from '../../screens/AccessDenied'

/**
 * Wraps a route element with authentication + role checks.
 * - Not logged in → redirect to /login
 * - Role not in allowedRoles → show AccessDenied page
 * - Otherwise → render children
 *
 * If no allowedRoles prop is given, falls back to ROUTE_PERMISSIONS lookup by path.
 */
export default function ProtectedRoute({ children, allowedRoles, path }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const roles = allowedRoles ?? (path ? ROUTE_PERMISSIONS[path] : null)

  if (roles && !roles.includes(user.role)) {
    return <AccessDenied />
  }

  return children
}
