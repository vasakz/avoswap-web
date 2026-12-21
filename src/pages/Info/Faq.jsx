import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'

const questions = [
  {
    q: 'Is AvoSwap free?',
    a: 'Yes. You swap an avocado for an avocado, no payment involved.',
  },
  {
    q: 'How does matching work?',
    a: 'A very ripe avocado is shown to people with unripe ones, and the other way around.',
  },
  {
    q: 'Who can see my address?',
    a: 'No one. Neighbors only see your district.',
  },
  {
    q: 'Where do we meet?',
    a: 'At a public place we suggest, such as a grocery or a pharmacy, during the day.',
  },
  {
    q: 'What if the avocado is bad?',
    a: 'Report a problem after the swap. We review every report.',
  },
  {
    q: 'Do I need an account?',
    a: 'Yes. Signing up with your email and district keeps swaps between real neighbors.',
  },
]

export default function Faq() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-8 py-10">
      <div>
        <h1 className="font-display text-5xl font-bold text-primary">
          Frequently asked questions
        </h1>
        <p className="mt-2 text-lg text-muted">Quick answers about swapping avocados.</p>
      </div>

      <dl className="grid gap-6 md:grid-cols-2">
        {questions.map((item) => (
          <Card key={item.q} className="space-y-2">
            <dt className="text-lg font-bold text-ink">{item.q}</dt>
            <dd className="text-muted">{item.a}</dd>
          </Card>
        ))}
      </dl>

      <p className="text-muted">
        Still have a question?{' '}
        <Link to="/contact" className="font-semibold text-primary">
          Contact us
        </Link>
      </p>
    </div>
  )
}