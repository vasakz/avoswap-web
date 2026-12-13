import { Link } from 'react-router-dom'
import { publicLinks } from '../../constants/navLinks'

export default function Footer() {
  return (
    <footer className="flex flex-col gap-4 border-t border-surface px-8 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-16">
      <span className="font-display text-xl font-bold text-primary">AvoSwap</span>
      <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm text-muted">
        {publicLinks.map((link) => (
          <Link key={link.to} to={link.to} className="hover:text-ink">
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  )
}