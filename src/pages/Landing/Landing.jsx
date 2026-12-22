import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import AvocadoBlob from '../../components/common/AvocadoBlob'
import Card from '../../components/ui/Card'

const steps = [
  {
    title: 'List your ripe avocado',
    text: 'Tell us how ripe it is and how many you have.',
  },
  {
    title: 'Find an unripe one nearby',
    text: 'Browse neighbors in your district.',
  },
  {
    title: 'Meet at a safe spot and swap',
    text: 'Pick a public place and a time that suits you both.',
  },
]

export default function Landing() {
  const user = useSelector((state) => state.auth.user)

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-8 pb-16 pt-4">
      <section className="flex flex-col items-center justify-between gap-10 rounded-[2.5rem] bg-primary px-10 py-14 text-white md:flex-row md:px-16">
        <div className="max-w-xl">
          <h1 className="font-display text-5xl font-bold leading-tight md:text-6xl">
            Swap your ripe avocado with a neighbor.
          </h1>
          <p className="mt-5 text-xl text-white/90">
            Don’t let a ripe avocado go to waste. Find an unripe one nearby and swap.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <Link
                to="/home"
                className="inline-flex min-h-14 items-center rounded-full bg-white px-10 text-lg font-semibold text-primary transition hover:bg-white/90"
              >
                Open AvoSwap
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="inline-flex min-h-14 items-center rounded-full bg-white px-10 text-lg font-semibold text-primary transition hover:bg-white/90"
                >
                  Sign up
                </Link>
                <Link
                  to="/login"
                  className="inline-flex min-h-14 items-center rounded-full border-2 border-white px-10 text-lg font-semibold text-white transition hover:bg-white/10"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hidden md:block">
          <AvocadoBlob size="lg" />
        </div>
      </section>

      <section aria-labelledby="how-heading" className="space-y-6">
        <h2 id="how-heading" className="font-display text-3xl font-bold text-primary">
          How it works
        </h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Card className="flex h-full flex-col items-start gap-2">
                <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                <p className="text-muted">{step.text}</p>
              </Card>
            </li>
          ))}
        </ol>
        <Link to="/how-it-works" className="inline-block font-semibold text-primary">
          Learn more about how it works ›
        </Link>
      </section>
    </div>
  )
}