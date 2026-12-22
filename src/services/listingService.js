import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

export async function createListing({
  ownerId,
  ownerName,
  ripeness,
  quantity,
  neighborhood,
  photo,
}) {
  const ref = await addDoc(collection(db, 'listings'), {
    ownerId,
    ownerName,
    ripeness,
    quantity,
    neighborhood,
    photo: photo ?? null,
    status: 'open',
    createdAt: serverTimestamp(),
  })
  return ref.id
}

function toItems(snapshot) {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function getOpenListings() {
  const listingsQuery = query(collection(db, 'listings'), where('status', '==', 'open'))
  return toItems(await getDocs(listingsQuery))
}

export async function getMyOpenListings(uid) {
  const listingsQuery = query(
    collection(db, 'listings'),
    where('ownerId', '==', uid),
    where('status', '==', 'open'),
  )
  return toItems(await getDocs(listingsQuery))
}

export async function getListing(listingId) {
  const snapshot = await getDoc(doc(db, 'listings', listingId))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export async function markListingMatched(listingId) {
  await updateDoc(doc(db, 'listings', listingId), { status: 'matched' })
}