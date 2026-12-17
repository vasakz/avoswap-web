import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

export async function createSwap({ from, to, offered, requested }) {
  const ref = await addDoc(collection(db, 'swaps'), {
    fromUid: from.uid,
    fromName: from.name,
    toUid: to.uid,
    toName: to.name,
    offeredListingId: offered.id,
    offeredRipeness: offered.ripeness,
    offeredQuantity: offered.quantity,
    requestedListingId: requested.id,
    requestedRipeness: requested.ripeness,
    requestedQuantity: requested.quantity,
    status: 'pending',
    createdAt: serverTimestamp(),
  })
  return ref.id
}