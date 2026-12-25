import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CircleUser, LogOut } from 'lucide-react'
import { publicLinks, appLinks } from '../../constants/navLinks'
import { logoutUser } from '../../services/authService'
import NotificationsPopover from './NotificationsPopover'
import AvocadoIcon from '../common/AvocadoIcon'

function Logo() {
  return (
    <Link
      to="/"
      aria-label="AvoSwap"
      className="flex h-11 items-center gap-2.5 rounded-full bg-surface py-1 pl-1 pr-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas"
        aria-hidden="true"
      >
        <AvocadoIcon variant="dark" width={15} />
      </span>
      <span
        className="text-[17px] font-medium tracking-[0.12em] text-primary"
        aria-hidden="true"
      >
        avoswap
      </span>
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
          <NotificationsPopover />

          <Link
            to="/profile"
            aria-label="Profile"
            title="Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-primary transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <CircleUser size={20} aria-hidden="true" />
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
