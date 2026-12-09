import Button from './components/ui/Button'
import Input from './components/ui/Input'

export default function App() {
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
    </div>
  )
}