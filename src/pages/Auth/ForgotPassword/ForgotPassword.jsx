import { useState } from 'react'
import { Link } from 'react-router-dom'
import Input from '../../../components/ui/Input'
import Button from '../../../components/ui/Button'
import AuthSidePanel from '../../../components/common/AuthSidePanel'
import { sendPasswordReset, getAuthErrorMessage } from '../../../services/authService'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const trimmed = email.trim()
    if (!trimmed) {
      setError('Email is required')
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    try {
      await sendPasswordReset(trimmed)
      setSent(true)
    } catch (err) {
      console.error(err)
      // Do not reveal whether an account exists for this email.
      if (err.code === 'auth/user-not-found') {
        setSent(true)
      } else {
        setError(getAuthErrorMessage(err))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-5rem)] lg:grid-cols-2">
      <AuthSidePanel />

      <section className="flex items-center justify-center px-8 py-10">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex w-full max-w-md flex-col gap-4"
        >
          <div>
            <h1 className="font-display text-4xl font-bold text-primary">Reset password</h1>
            <p className="mt-2 text-muted">
              Enter your email and we’ll send you a link to choose a new password.
            </p>
          </div>

          <Input
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            error={sent ? undefined : error}
          />

          {sent && (
            <p role="status" className="pl-2 font-semibold text-primary">
              If an account exists for this email, we’ve sent a reset link. Check your inbox and
              your spam folder.
            </p>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? 'Sending…' : sent ? 'Send again' : 'Send reset link'}
          </Button>

          <p className="text-center text-muted">
            <Link to="/login" className="font-semibold text-primary">
              Back to log in
            </Link>
          </p>
        </form>
      </section>
    </div>
  )
}
