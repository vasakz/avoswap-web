export default function PagePlaceholder({ title }) {
  return (
    <div className="px-8 py-10 lg:px-16">
      <h1 className="font-display text-4xl font-bold text-primary">{title}</h1>
      <p className="mt-2 text-muted">This page is coming soon.</p>
    </div>
  )
}