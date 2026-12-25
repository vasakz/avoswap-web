import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Input from '../../../components/ui/Input'
import Button from '../../../components/ui/Button'
import AuthSidePanel from '../../../components/common/AuthSidePanel'
import { loginUser, getAuthErrorMessage } from '../../../services/authService'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate() {
    const next = {}
    if (!form.email.trim()) next.email = 'Email is required'
    if (!form.password) next.password = 'Password is required'
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      await loginUser({
        email: form.email.trim(),
        password: form.password,
        rememberMe,
      })
      navigate('/home')
    } catch (error) {
      console.error(error)
      setSubmitError(getAuthErrorMessage(error))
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
            <h1 className="font-display text-4xl font-bold text-primary">Log in</h1>
            <p className="mt-2 text-muted">Welcome back to AvoSwap.</p>
          </div>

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
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Your password"
            autoComplete="current-password"
            error={errors.password}
          />

          <div className="flex items-center justify-between gap-4">
            <label className="flex items-center gap-3 pl-2 text-muted">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-5 w-5 accent-primary"
              />
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Forgot password?
            </Link>
          </div>

          {submitError && (
            <p role="alert" className="pl-2 text-sm text-red-700">
              {submitError}
            </p>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Log in'}
          </Button>

          <p className="text-center text-muted">
            Don’t have an account?{' '}
            <Link to="/signup" className="font-semibold text-primary">
              Sign up
            </Link>
          </p>
        </form>
      </section>
    </div>
  )
}