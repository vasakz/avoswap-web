import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'

const rules = [
  {
    title: 'Meet in public',
    text: 'We suggest staffed places such as groceries and pharmacies.',
  },
  { title: 'Daylight hours', text: 'Meet-up slots are suggested during the day.' },
  {
    title: 'Your address stays private',
    text: 'Neighbors only see your district, never your home address.',
  },
]

export default function Safety() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-8 py-10">
      <div>
        <h1 className="font-display text-5xl font-bold text-primary">Swap safely</h1>
        <p className="mt-2 text-lg text-muted">A few simple rules built into every swap.</p>
      </div>

      <ul className="grid gap-6 md:grid-cols-3">
        {rules.map((rule) => (
          <li key={rule.title}>
            <Card className="h-full space-y-2">
              <h2 className="text-lg font-bold text-ink">{rule.title}</h2>
              <p className="text-muted">{rule.text}</p>
            </Card>
          </li>
        ))}
      </ul>

      <section
        aria-labelledby="problem-heading"
        className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-10 text-white md:flex-row md:items-center"
      >
        <div>
          <h2 id="problem-heading" className="font-display text-3xl font-bold">
            Something went wrong?
          </h2>
          <p className="mt-2 max-w-xl text-white/90">
            Report a problem from any swap and we’ll review it. In an emergency, contact local
            emergency services first.
          </p>
        </div>
        <Link
          to="/report"
          className="inline-flex min-h-14 shrink-0 items-center rounded-full bg-white px-8 font-semibold text-primary transition hover:bg-white/90"
        >
          Report a problem
        </Link>
      </section>
    </div>
  )
}