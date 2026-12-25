import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import Button from '../../../components/ui/Button'
import Chip from '../../../components/ui/Chip'
import PasswordRules from '../../../components/ui/PasswordRules'
import AuthSidePanel from '../../../components/common/AuthSidePanel'
import { districts } from '../../../constants/districts'
import { registerUser, getAuthErrorMessage } from '../../../services/authService'
import { setUser } from '../../../store/slices/authSlice'
import { isPasswordValid } from '../../../utils/password'

const radiusOptions = [
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
]

export default function Register() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    neighborhood: '',
  })
  const [radius, setRadius] = useState(1000)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required'
    if (!form.email.trim()) next.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Please enter a valid email address'
    if (!isPasswordValid(form.password)) next.password = 'Password does not meet all the rules below'
    if (!form.neighborhood) next.neighborhood = 'Please select your district'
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
      const user = await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        neighborhood: form.neighborhood,
        radius,
      })
      dispatch(setUser({ uid: user.uid, name: user.displayName, email: user.email }))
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
            <h1 className="font-display text-4xl font-bold text-primary">Sign up</h1>
            <p className="mt-2 text-muted">Create an account to see swaps near you.</p>
          </div>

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
          <div className="flex flex-col gap-3">
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              error={errors.password}
            />
            <PasswordRules value={form.password} />
          </div>
          <Select
            label="District (Istanbul, Anatolian side)"
            name="neighborhood"
            value={form.neighborhood}
            onChange={handleChange}
            options={districts}
            placeholder="Select your district"
            error={errors.neighborhood}
          />

          <div className="flex flex-col gap-2">
            <p className="pl-2 text-sm text-muted">Show swaps within</p>
            <div role="group" aria-label="Show swaps within" className="flex gap-2">
              {radiusOptions.map((option) => (
                <Chip
                  key={option.value}
                  selected={radius === option.value}
                  onClick={() => setRadius(option.value)}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>

          {submitError && (
            <p role="alert" className="pl-2 text-sm text-red-700">
              {submitError}
            </p>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>

          <p className="text-center text-muted">
            Already a member?{' '}
            <Link to="/login" className="font-semibold text-primary">
              Log in
            </Link>
          </p>
        </form>
      </section>
    </div>
  )
}