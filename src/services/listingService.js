import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

export async function createListing({ ownerId, ownerName, ripeness, quantity, neighborhood }) {
  const ref = await addDoc(collection(db, 'listings'), {
    ownerId,
    ownerName,
    ripeness,
    quantity,
    neighborhood,
    status: 'open',
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function getOpenListings() {
  const listingsQuery = query(collection(db, 'listings'), where('status', '==', 'open'))
  const snapshot = await getDocs(listingsQuery)
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function getMyOpenListings(uid) {
  const listingsQuery = query(
    collection(db, 'listings'),
    where('ownerId', '==', uid),
    where('status', '==', 'open'),
  )
  const snapshot = await getDocs(listingsQuery)
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}