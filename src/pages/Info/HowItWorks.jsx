import Card from '../../components/ui/Card'
import AvocadoIcon from '../../components/common/AvocadoIcon'

const steps = [
  { title: 'List your avocado', text: 'Tell us how ripe it is and how many you have.' },
  {
    title: 'Get matched',
    text: 'Ripe avocados are shown to people holding unripe ones, and the other way around.',
  },
  { title: 'Meet safely', text: 'Choose a public spot and a daytime slot together.' },
  { title: 'Rate the swap', text: 'Tell the community how the avocado turned out.' },
]

export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-8 py-10">
      <div>
        <h1 className="font-display text-5xl font-bold text-primary">How AvoSwap works</h1>
        <p className="mt-2 text-lg text-muted">
          Four steps from a ripe avocado to a happy neighbor.
        </p>
      </div>

      <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Card className="flex h-full flex-col items-start gap-2">
              <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-white">
                {index + 1}
              </span>
              <h2 className="text-lg font-bold text-ink">{step.title}</h2>
              <p className="text-muted">{step.text}</p>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="grid items-center gap-10 p-10 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-bold text-primary">Ripe meets unripe</h2>
          <p className="mt-3 text-lg text-muted">
            A very ripe avocado needs eating today. An unripe one needs a few days. Swapping means
            each of you gets one at the right time, and nothing goes in the bin.
          </p>
        </div>
        <div className="flex items-center justify-center gap-8">
          <div className="text-center">
            <AvocadoIcon variant="ripe" width={72} className="mx-auto" />
            <p className="mt-2 font-semibold text-ink">Very ripe</p>
            <p className="text-sm text-muted">Eat today</p>
          </div>
          <span className="text-3xl text-primary" aria-hidden="true">
            ⇄
          </span>
          <div className="text-center">
            <AvocadoIcon variant="unripe" width={72} className="mx-auto" />
            <p className="mt-2 font-semibold text-ink">Unripe</p>
            <p className="text-sm text-muted">Ready in 3–4 days</p>
          </div>
        </div>
      </Card>
    </div>
  )
}