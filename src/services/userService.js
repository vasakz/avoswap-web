import { doc, getDoc } from 'firebase/firestore'
import { db } from './firebase'

export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(db, 'users', uid))
  return snapshot.exists() ? snapshot.data() : null
}