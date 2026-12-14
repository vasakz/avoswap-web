import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'

export default function GuestRoute() {
  const { user, loading } = useSelector((state) => state.auth)

  if (loading) {
    return <p className="px-8 py-10 text-muted">Loading…</p>
  }

  if (user) {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}