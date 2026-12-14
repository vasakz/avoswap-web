import { Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from './Navbar'
import Footer from './Footer'

const noFooterPaths = ['/login', '/signup']

export default function Layout() {
  const { pathname } = useLocation()
  const { user, loading } = useSelector((state) => state.auth)

  let variant = 'public'
  if (loading) variant = 'loading'
  else if (user) variant = 'app'

  const showFooter = !noFooterPaths.includes(pathname)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar variant={variant} />
      <main className="flex-1">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  )
}