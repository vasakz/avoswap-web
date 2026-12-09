import { useState } from 'react'
import Button from './components/ui/Button'
import Input from './components/ui/Input'
import Chip from './components/ui/Chip'

const ripenessOptions = ['Unripe', 'Ready to eat', 'Very ripe']
const radiusOptions = ['500 m', '1 km', '2 km']

export default function App() {
  const [ripeness, setRipeness] = useState('Very ripe')
  const [radius, setRadius] = useState('1 km')

  return (
    <div className="space-y-8 p-8">
      <h1 className="font-display text-4xl font-bold text-primary">AvoSwap</h1>

      <div className="flex flex-wrap gap-4">
        <Button>Sign up</Button>
        <Button variant="secondary">Log in</Button>
        <Button size="md">Medium</Button>
        <Button disabled>Disabled</Button>
      </div>

      <div className="flex flex-wrap gap-4 rounded-3xl bg-primary p-8">
        <Button variant="light">Sign up</Button>
        <Button variant="outline">Log in</Button>
      </div>

      <div className="flex max-w-sm flex-col gap-4">
        <Input label="Email" type="email" placeholder="name@example.com" />
        <Input label="Password" type="password" placeholder="At least 6 characters" />
        <Input label="Name" placeholder="Your name" error="Name is required" />
      </div>

      <div className="space-y-2">
        <p className="pl-2 text-sm text-muted">Ripeness</p>
        <div role="group" aria-label="Ripeness" className="flex flex-wrap gap-2">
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
      </div>

      <div className="space-y-2">
        <p className="pl-2 text-sm text-muted">Show swaps within</p>
        <div role="group" aria-label="Distance" className="flex flex-wrap gap-2">
          {radiusOptions.map((option) => (
            <Chip
              key={option}
              selected={radius === option}
              onClick={() => setRadius(option)}
            >
              {option}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  )
}