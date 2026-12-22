import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { districts } from '../../constants/districts'
import { getUserProfile, updateUserProfile } from '../../services/userService'
import { setUser } from '../../store/slices/authSlice'

const radiusOptions = [
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
]

export default function Profile() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [name, setName] = useState('')
  const [district, setDistrict] = useState('')
  const [radius, setRadius] = useState(1000)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await getUserProfile(user.uid)
        setName(profile?.name ?? user.name ?? '')
        setDistrict(districts.includes(profile?.neighborhood) ? profile.neighborhood : '')
        setRadius(profile?.radius ?? 1000)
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
        radius,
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

        <div className="flex flex-col gap-2">
          <p id="radius-label" className="pl-2 text-sm text-muted">
            Show swaps within
          </p>
          <div role="group" aria-labelledby="radius-label" className="flex gap-2">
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
    </div>
  )
}