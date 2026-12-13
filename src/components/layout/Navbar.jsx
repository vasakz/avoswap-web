import { Link, NavLink } from 'react-router-dom'
import { publicLinks, appLinks } from '../../constants/navLinks'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-display text-2xl font-bold text-primary">
      <span className="h-3.5 w-3.5 rounded-full bg-accent" aria-hidden="true" />
      AvoSwap
    </Link>
  )
}

export default function Navbar({ variant = 'public' }) {
  if (variant === 'app') {
    return (
      <header className="flex h-20 items-center gap-8 px-8 lg:px-16">
        <Logo />
        <nav aria-label="Main" className="flex gap-1 rounded-full bg-surface p-1">
          {appLinks.map((link) => (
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
        <span className="ml-auto h-11 w-11 rounded-full bg-accent/40" aria-hidden="true" />
      </header>
    )
  }

  return (
    <header className="flex h-20 items-center gap-8 px-8 lg:px-16">
      <Logo />
      <nav aria-label="Main" className="hidden gap-1 rounded-full bg-surface p-1 md:flex">
        {publicLinks.map((link) => (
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