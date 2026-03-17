import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

function ProtectedRoute({ allowedRoles }) {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
