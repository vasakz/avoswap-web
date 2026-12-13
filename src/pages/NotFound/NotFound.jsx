import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 px-8 py-24 text-center">
      <h1 className="font-display text-5xl font-bold text-primary">Page not found</h1>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center rounded-full bg-primary px-8 font-semibold text-white"
      >
        Back to home
      </Link>
    </div>
  )
}