import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'
import { auth, db } from './firebase'

export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(db, 'users', uid))
  return snapshot.exists() ? snapshot.data() : null
}

export async function updateUserProfile(uid, { name, neighborhood, lat, lng }) {
  await updateDoc(doc(db, 'users', uid), {
    name,
    neighborhood,
    lat: lat ?? null,
    lng: lng ?? null,
  })
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: name })
  }
}
