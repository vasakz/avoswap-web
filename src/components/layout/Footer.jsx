import { Link } from 'react-router-dom'
import { publicLinks } from '../../constants/navLinks'
import AvocadoIcon from '../common/AvocadoIcon'

export default function Footer() {
  return (
    <footer className="sticky bottom-0 z-20 flex flex-col gap-4 border-t border-surface bg-canvas px-8 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-16">
      <Link to="/" aria-label="AvoSwap home">
        <AvocadoIcon variant="ripe" width={28} />
      </Link>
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