import { useState } from 'react'
import Button from './components/ui/Button'
import Input from './components/ui/Input'
import Chip from './components/ui/Chip'
import Card from './components/ui/Card'
import ListRow from './components/ui/ListRow'

const ripenessOptions = ['Unripe', 'Ready to eat', 'Very ripe']
const neighbors = [
  { name: 'Başak', info: 'Unripe · 2 avocados · 350 m' },
  { name: 'İlayda', info: 'Unripe · 1 avocado · 700 m' },
  { name: 'Çağla', info: 'Unripe · 3 avocados · 1.2 km' },
]

export default function App() {
  const [ripeness, setRipeness] = useState('Very ripe')
  const [selected, setSelected] = useState('Başak')

  return (
    <div className="mx-auto grid max-w-5xl gap-8 p-8 lg:grid-cols-2">
      <div className="space-y-6">
        <h1 className="font-display text-4xl font-bold text-primary">AvoSwap</h1>
        <div className="flex flex-wrap gap-3">
          <Button>Sign up</Button>
          <Button variant="secondary">Log in</Button>
        </div>
        <Input label="Email" type="email" placeholder="name@example.com" />
        <Input label="Name" placeholder="Your name" error="Name is required" />
      </div>

      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {ripenessOptions.map((option) => (
            <Chip
              key={option}
              selected={ripeness === option}
              onClick={() => setRipeness(option)}
            >
              {option}
            </Chip>
          ))}
        </div>

        <Card>
          <h2 className="font-display text-2xl font-bold text-primary">Swap request</h2>
          <p className="text-muted">Your very ripe avocado for Başak’s unripe one.</p>
        </Card>

        <div className="flex flex-col gap-3">
          {neighbors.map((n) => (
            <ListRow
              key={n.name}
              title={n.name}
              subtitle={n.info}
              selected={selected === n.name}
              onClick={() => setSelected(n.name)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}