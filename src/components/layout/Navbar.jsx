import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Bell, LogOut } from 'lucide-react'
import { publicLinks, appLinks } from '../../constants/navLinks'
import { logoutUser } from '../../services/authService'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-display text-2xl font-bold text-primary">
      <span className="h-3.5 w-3.5 rounded-full bg-accent" aria-hidden="true" />
      AvoSwap
    </Link>
  )
}

function MenuLinks({ links, className = '' }) {
  return (
    <nav aria-label="Main" className={`gap-1 rounded-full bg-surface p-1 ${className}`}>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `rounded-full px-5 py-2.5 text-sm transition ${
              isActive ? 'bg-primary font-semibold text-white' : 'text-muted hover:text-ink'
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function Navbar({ variant = 'public' }) {
  const user = useSelector((state) => state.auth.user)
  const unread = useSelector(
    (state) => state.notifications.items.filter((item) => !item.read).length,
  )
  const navigate = useNavigate()

  async function handleLogout() {
    await logoutUser()
    navigate('/')
  }

  if (variant === 'loading') {
    return (
      <header className="flex h-20 items-center gap-8 px-8 lg:px-16">
        <Logo />
      </header>
    )
  }

  if (variant === 'app') {
    return (
      <header className="flex h-20 items-center gap-8 px-8 lg:px-16">
        <Logo />
        <MenuLinks links={appLinks} className="flex" />
        <div className="ml-auto flex items-center gap-3">
          <Link
            to="/notifications"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
            className="relative flex h-11 w-11 items-center justify-center rounded-full bg-surface text-primary transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Bell size={20} aria-hidden="true" />
            {unread > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white"
              >
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>

          <Link
            to="/profile"
            aria-label="Profile"
            className="flex h-11 items-center gap-2.5 rounded-full bg-surface pl-1 pr-5 transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/60 text-sm font-semibold text-primary"
              aria-hidden="true"
            >
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-32 truncate text-sm font-semibold text-ink sm:block">
              {user?.name}
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-primary transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <LogOut size={20} aria-hidden="true" />
          </button>
        </div>
      </header>
    )
  }

  return (
    <header className="flex h-20 items-center gap-8 px-8 lg:px-16">
      <Logo />
      <MenuLinks links={publicLinks} className="hidden md:flex" />
      <div className="ml-auto flex items-center gap-4">
        <Link to="/login" className="font-semibold text-primary">
          Log in
        </Link>
        <Link
          to="/signup"
          className="inline-flex min-h-12 items-center rounded-full bg-primary px-8 font-semibold text-white transition hover:bg-primary/90"
        >
          Sign up
        </Link>
      </div>
    </header>
  )
}