import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Lock, User, UserRound } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import PasswordRules from '../../components/ui/PasswordRules'
import Select from '../../components/ui/Select'
import Tabs from '../../components/ui/Tabs'
import { districts } from '../../constants/districts'
import { getUserProfile, updateUserProfile } from '../../services/userService'
import { changePassword, getAuthErrorMessage } from '../../services/authService'
import { isPasswordValid } from '../../utils/password'
import { setUser } from '../../store/slices/authSlice'

const TABS = [
  { id: 'details', label: 'Your details', icon: User },
  { id: 'password', label: 'Password', icon: Lock },
]

export default function Profile() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [name, setName] = useState('')
  const [district, setDistrict] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('idle')
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const activeTab = TABS.some((tab) => tab.id === requested) ? requested : 'details'

  function changeTab(id) {
    setSearchParams(id === 'details' ? {} : { tab: id }, { replace: true })
  }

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
      <div className="rounded-3xl bg-surface p-6 sm:p-8 [&_input]:bg-canvas [&_select]:bg-canvas">
      <div className="flex items-center gap-4">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-canvas text-primary"
          aria-hidden="true"
        >
          <UserRound size={28} />
        </span>
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">Profile</h1>
          <p className="text-muted">Your details and your password.</p>
        </div>
      </div>

      <div className="mt-6">
        <Tabs
          tabs={TABS}
          active={activeTab}
          onChange={changeTab}
          label="Profile"
          idPrefix="profile"
        />
      </div>

      <div
        role="tabpanel"
        id={`profile-panel-${activeTab}`}
        aria-labelledby={`profile-tab-${activeTab}`}
        className="mt-8 space-y-5"
      >
      {activeTab === 'details' && (
        <>
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Your details</h2>
        <p className="text-sm text-muted">Update your name and where you swap avocados.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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

      <div className="rounded-3xl bg-canvas p-4">
        <p className="text-sm text-muted">
          Your existing listings keep the district they were posted from. New listings use the
          district saved here.
        </p>
      </div>
        </>
      )}

      {activeTab === 'password' && (
        <>
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Password</h2>
        <p className="text-sm text-muted">Enter your current password, then choose a new one.</p>
      </div>

      <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-col gap-4">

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
        </>
      )}
      </div>
      </div>
    </div>
  )
}
