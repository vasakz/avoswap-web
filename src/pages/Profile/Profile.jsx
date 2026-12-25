import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import PasswordRules from '../../components/ui/PasswordRules'
import Select from '../../components/ui/Select'
import { districts } from '../../constants/districts'
import { getUserProfile, updateUserProfile } from '../../services/userService'
import { changePassword, getAuthErrorMessage } from '../../services/authService'
import { isPasswordValid } from '../../utils/password'
import { setUser } from '../../store/slices/authSlice'

export default function Profile() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [name, setName] = useState('')
  const [district, setDistrict] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('idle')

  const [passwords, setPasswords] = useState({ current: '', next: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordStatus, setPasswordStatus] = useState('idle')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await getUserProfile(user.uid)
        setName(profile?.name ?? user.name ?? '')
        setDistrict(districts.includes(profile?.neighborhood) ? profile.neighborhood : '')
      } catch (err) {
        console.error(err)
        setStatus('loadError')
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [user.uid, user.name])

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('idle')

    const next = {}
    if (!name.trim()) next.name = 'Name is required'
    if (!district) next.district = 'Please select your district'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSaving(true)
    try {
      await updateUserProfile(user.uid, {
        name: name.trim(),
        neighborhood: district,
      })
      dispatch(setUser({ ...user, name: name.trim() }))
      setStatus('saved')
    } catch (err) {
      console.error(err)
      setStatus('error')
    } finally {
      setSaving(false)
    }
  }

  function handlePasswordChange(e) {
    setPasswords({ ...passwords, [e.target.name]: e.target.value })
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    setPasswordStatus('idle')
    setPasswordMessage('')

    const next = {}
    if (!passwords.current) next.current = 'Enter your current password'
    if (!isPasswordValid(passwords.next)) next.next = 'Password does not meet all the rules below'
    else if (passwords.next === passwords.current) {
      next.next = 'The new password must be different from the current one'
    }
    setPasswordErrors(next)
    if (Object.keys(next).length > 0) return

    setChangingPassword(true)
    try {
      await changePassword(passwords.current, passwords.next)
      setPasswords({ current: '', next: '' })
      setPasswordStatus('saved')
    } catch (err) {
      console.error(err)
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setPasswordErrors({ current: 'Current password is incorrect' })
      } else {
        setPasswordMessage(getAuthErrorMessage(err))
        setPasswordStatus('error')
      }
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return <p className="px-8 py-10 text-muted">Loading…</p>
  }

  return (
    <div className="mx-auto max-w-2xl px-8 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">Profile</h1>
      <p className="mt-2 text-muted">Update your name and where you swap avocados.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-4">
        <Input label="Email" value={user.email ?? ''} readOnly disabled />
        <Input
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          error={errors.name}
        />
        <Select
          label="District (Istanbul, Anatolian side)"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          options={districts}
          placeholder="Select your district"
          error={errors.district}
        />

        {status === 'loadError' && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            Could not load your profile.
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            Could not save your changes. Please try again.
          </p>
        )}
        {status === 'saved' && (
          <p role="status" className="pl-2 font-semibold text-primary">
            Profile updated.
          </p>
        )}

        <Button type="submit" disabled={saving} className="self-start px-12">
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </form>

      <Card className="mt-10">
        <p className="text-muted">
          Your existing listings keep the district they were posted from. New listings use the
          district saved here.
        </p>
      </Card>

      <form onSubmit={handlePasswordSubmit} noValidate className="mt-12 flex flex-col gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-primary">Change password</h2>
          <p className="mt-1 text-muted">Enter your current password, then choose a new one.</p>
        </div>

        <Input
          label="Current password"
          name="current"
          type="password"
          value={passwords.current}
          onChange={handlePasswordChange}
          autoComplete="current-password"
          error={passwordErrors.current}
        />

        <div className="flex flex-col gap-3">
          <Input
            label="New password"
            name="next"
            type="password"
            value={passwords.next}
            onChange={handlePasswordChange}
            autoComplete="new-password"
            error={passwordErrors.next}
          />
          <PasswordRules value={passwords.next} />
        </div>

        {passwordStatus === 'error' && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            {passwordMessage}
          </p>
        )}
        {passwordStatus === 'saved' && (
          <p role="status" className="pl-2 font-semibold text-primary">
            Password updated.
          </p>
        )}

        <Button type="submit" variant="secondary" disabled={changingPassword} className="self-start px-12">
          {changingPassword ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </div>
  )
}
