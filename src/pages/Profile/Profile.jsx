import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Lock, Trash2, User, UserRound } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import PasswordRules from '../../components/ui/PasswordRules'
import Select from '../../components/ui/Select'
import Tabs from '../../components/ui/Tabs'
import LocationPicker from '../../components/ui/LocationPicker'
import { districts } from '../../constants/districts'
import { getUserProfile, updateUserProfile } from '../../services/userService'
import { changePassword, getAuthErrorMessage } from '../../services/authService'
import { deleteAccount } from '../../services/accountService'
import { isPasswordValid } from '../../utils/password'
import { setUser } from '../../store/slices/authSlice'

const TABS = [
  { id: 'details', label: 'Your details', icon: User },
  { id: 'password', label: 'Password', icon: Lock },
  { id: 'account', label: 'Account', icon: Trash2 },
]

export default function Profile() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const [name, setName] = useState('')
  const [district, setDistrict] = useState('')
  const [pin, setPin] = useState(null)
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

  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await getUserProfile(user.uid)
        setName(profile?.name ?? user.name ?? '')
        setDistrict(districts.includes(profile?.neighborhood) ? profile.neighborhood : '')
        if (typeof profile?.lat === 'number' && typeof profile?.lng === 'number') {
          setPin([profile.lat, profile.lng])
        }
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
        lat: pin ? pin[0] : null,
        lng: pin ? pin[1] : null,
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

  function handleDeleteStart(e) {
    e.preventDefault()
    if (!deletePassword) {
      setDeleteError('Enter your password to continue')
      return
    }
    setDeleteError('')
    setConfirmingDelete(true)
  }

  async function handleDeleteConfirm() {
    setDeleting(true)
    setDeleteError('')
    try {
      await deleteAccount(deletePassword)
      navigate('/')
    } catch (err) {
      console.error(err)
      setConfirmingDelete(false)
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setDeleteError('Password is incorrect')
      } else if (err.code === 'active-swaps') {
        setDeleteError(err.message)
      } else {
        setDeleteError(getAuthErrorMessage(err))
      }
      setDeleting(false)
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
          <p className="text-muted">Your details, password and account.</p>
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
          onChange={(e) => {
            setDistrict(e.target.value)
            setPin(null)
          }}
          options={districts}
          placeholder="Select your district"
          error={errors.district}
        />

        {district && (
          <LocationPicker
            district={district}
            value={pin}
            onChange={setPin}
            label="Your location (optional)"
            emptyHint="Click the map to mark roughly where you are. Your listings and distances use this spot. Without a pin, the center of your district is used."
            savedHint="Pin saved. Neighbors see it rounded to about 300 m, never your exact address."
          />
        )}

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

      {activeTab === 'account' && (
        <>
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Delete account</h2>
        <p className="text-sm text-muted">
          This permanently deletes your account and cannot be undone.
        </p>
      </div>

      <ul className="list-disc space-y-1 pl-8 text-sm text-muted">
        <li>Your open listings are removed, and pending requests are declined or cancelled.</li>
        <li>Your profile (email, district and pin) is deleted.</li>
        <li>Past swaps and messages stay in the other person’s history under your name.</li>
      </ul>

      <form onSubmit={handleDeleteStart} noValidate className="flex flex-col gap-4">
        <Input
          label="Confirm with your password"
          type="password"
          value={deletePassword}
          onChange={(e) => {
            setDeletePassword(e.target.value)
            setConfirmingDelete(false)
          }}
          autoComplete="current-password"
          error={deleteError}
        />

        {confirmingDelete ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="pl-2 text-sm font-semibold text-ink">
              Delete your account for good?
            </span>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="inline-flex min-h-12 items-center rounded-full bg-red-700 px-8 font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? 'Deleting…' : 'Yes, delete my account'}
            </button>
            <Button
              size="md"
              variant="secondary"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleting}
            >
              Keep my account
            </Button>
          </div>
        ) : (
          <button
            type="submit"
            className="inline-flex min-h-12 items-center self-start rounded-full bg-canvas px-8 font-semibold text-red-700 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Delete my account
          </button>
        )}
      </form>
        </>
      )}
      </div>
      </div>
    </div>
  )
}
