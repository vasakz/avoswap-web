// import { useState } from 'react'
import { Link } from 'react-router-dom'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { sendContactMessage } from '../../services/contactService'

const shortcuts = [
  { to: '/faq', label: 'Read the FAQ' },
  { to: '/safety', label: 'How safety works' },
  { to: '/report', label: 'Report a problem with a swap' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required'
    if (!form.email.trim()) next.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Please enter a valid email address'
    if (!form.message.trim()) next.message = 'Message is required'
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setStatus('sending')
    try {
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      })
      setForm({ name: '', email: '', message: '' })
      setStatus('sent')
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="font-display text-5xl font-bold text-primary">Contact us</h1>
      <p className="mt-2 text-lg text-muted">
        Questions, ideas or a problem with a swap? Write to us.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,560px)_1fr]">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            autoComplete="name"
            error={errors.name}
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="name@example.com"
            autoComplete="email"
            error={errors.email}
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="contact-message" className="pl-2 text-sm text-muted">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              value={form.message}
              onChange={handleChange}
              rows={5}
              maxLength={2000}
              placeholder="How can we help?"
              aria-invalid={errors.message ? 'true' : undefined}
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
              className={`w-full resize-none rounded-3xl bg-surface px-6 py-4 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent ${
                errors.message ? 'outline-2 outline-red-700' : ''
              }`}
            />
            {errors.message && (
              <p id="contact-message-error" className="pl-2 text-sm text-red-700">
                {errors.message}
              </p>
            )}
          </div>

          {status === 'error' && (
            <p role="alert" className="pl-2 text-sm text-red-700">
              Could not send your message. Please try again.
            </p>
          )}
          {status === 'sent' && (
            <p role="status" className="pl-2 font-semibold text-primary">
              Thanks! Your message was sent.
            </p>
          )}

          <Button type="submit" disabled={status === 'sending'} className="self-start">
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        </form>

        <aside>
          <Card className="space-y-3 p-8">
            <h2 className="font-display text-2xl font-bold text-primary">
              Looking for something else?
            </h2>
            {shortcuts.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded-full bg-canvas px-6 py-4 font-semibold text-ink transition hover:bg-white"
              >
                {item.label}
                <span className="text-muted" aria-hidden="true">
                  ›
                </span>
              </Link>
            ))}
          </Card>
        </aside>
      </div>
    </div>
  )
}