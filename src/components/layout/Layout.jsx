import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

const appPaths = ['/home', '/add-listing', '/nearby', '/meetup', '/rate', '/report', '/my-avocados']
const noFooterPaths = ['/login', '/signup']

export default function Layout() {
  const { pathname } = useLocation()
  const variant = appPaths.includes(pathname) ? 'app' : 'public'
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