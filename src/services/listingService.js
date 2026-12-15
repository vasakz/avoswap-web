import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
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