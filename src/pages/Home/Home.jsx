import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import AvocadoIcon from '../../components/common/AvocadoIcon'

const options = [
  {
    to: '/add-listing',
    title: 'Swap my ripe avocado',
    description: 'Have a ripe one you can’t finish? List it for a swap.',
    cta: 'Add listing',
    variant: 'ripe',
  },
  {
    to: '/nearby',
    title: 'Find a ripe avocado',
    description: 'Browse ripe avocados nearby and offer yours.',
    cta: 'Nearby',
    variant: 'empty',
  },
]

export default function Home() {
  const user = useSelector((state) => state.auth.user)

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-10 px-8 py-16">
      <div className="text-center">
        <h1 className="font-display text-5xl font-bold text-primary">Let’s get started</h1>
        <p className="mt-2 text-lg text-muted">
          {user?.name ? `Hi ${user.name}, what would you like to do?` : 'What would you like to do?'}
        </p>
      </div>

      <div className="grid w-full gap-6 md:grid-cols-2">
        {options.map((option) => (
          <Link
            key={option.to}
            to={option.to}
            className="flex flex-col items-start gap-2 rounded-3xl bg-surface p-10 transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-canvas">
              <AvocadoIcon variant={option.variant} width={36} />
            </span>
            <span className="text-2xl font-bold text-ink">{option.title}</span>
            <span className="text-muted">{option.description}</span>
            <span className="mt-4 font-semibold text-primary">{option.cta} ›</span>
          </Link>
        ))}
      </div>
    </div>
  )
}