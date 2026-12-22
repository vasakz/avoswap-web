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
  writeBatch,
} from 'firebase/firestore'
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

function toItems(snapshot) {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function getMySwaps(uid) {
  const [received, sent] = await Promise.all([
    getDocs(query(collection(db, 'swaps'), where('toUid', '==', uid))),
    getDocs(query(collection(db, 'swaps'), where('fromUid', '==', uid))),
  ])
  return [...toItems(received), ...toItems(sent)].sort(
    (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
  )
}

export async function getSwap(swapId) {
  const snapshot = await getDoc(doc(db, 'swaps', swapId))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export async function respondToSwap(swap, accept) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'swaps', swap.id), {
    status: accept ? 'accepted' : 'declined',
    respondedAt: serverTimestamp(),
  })
  if (accept) {
    batch.update(doc(db, 'listings', swap.requestedListingId), { status: 'matched' })
  }
  await batch.commit()
}

export async function cancelSwap(swap) {
  await updateDoc(doc(db, 'swaps', swap.id), {
    status: 'cancelled',
    respondedAt: serverTimestamp(),
  })
}

export async function setMeetup(swapId, { spot, time, uid }) {
  await updateDoc(doc(db, 'swaps', swapId), {
    meetingSpot: spot,
    meetingTime: time,
    meetingSetBy: uid,
  })
}

export async function completeSwap(swapId) {
  await updateDoc(doc(db, 'swaps', swapId), {
    status: 'completed',
    completedAt: serverTimestamp(),
  })
}

export async function rateSwap(swapId, { role, rating, feedback }) {
  await updateDoc(doc(db, 'swaps', swapId), {
    [`${role}Rating`]: rating,
    [`${role}Feedback`]: feedback,
  })
}