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
import { createNotification } from './notificationService'

async function notify(payload) {
  try {
    await createNotification(payload)
  } catch (err) {
    console.error(err)
  }
}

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

  await notify({
    userId: to.uid,
    fromUid: from.uid,
    type: 'swap-request',
    title: 'New swap request',
    text: `${from.name} wants to swap avocados with you.`,
    link: `/swaps/${ref.id}`,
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

  await notify({
    userId: swap.fromUid,
    fromUid: swap.toUid,
    type: accept ? 'swap-accepted' : 'swap-declined',
    title: accept ? 'Swap accepted' : 'Swap declined',
    text: accept
      ? `${swap.toName} accepted your request. Plan your meet-up.`
      : `${swap.toName} declined your request.`,
    link: accept ? `/meetup/${swap.id}` : `/swaps/${swap.id}`,
  })
}

export async function cancelSwap(swap) {
  await updateDoc(doc(db, 'swaps', swap.id), {
    status: 'cancelled',
    respondedAt: serverTimestamp(),
  })

  await notify({
    userId: swap.toUid,
    fromUid: swap.fromUid,
    type: 'swap-cancelled',
    title: 'Request cancelled',
    text: `${swap.fromName} cancelled the swap request.`,
    link: `/swaps/${swap.id}`,
  })
}

export async function setMeetup(swap, { spot, time, uid }) {
  await updateDoc(doc(db, 'swaps', swap.id), {
    meetingSpot: spot,
    meetingTime: time,
    meetingSetBy: uid,
  })

  const isFrom = swap.fromUid === uid
  await notify({
    userId: isFrom ? swap.toUid : swap.fromUid,
    fromUid: uid,
    type: 'meetup-set',
    title: 'Meet-up planned',
    text: `${isFrom ? swap.fromName : swap.toName} chose a meeting spot and time.`,
    link: `/meetup/${swap.id}`,
  })
}

export async function completeSwap(swap, uid) {
  await updateDoc(doc(db, 'swaps', swap.id), {
    status: 'completed',
    completedAt: serverTimestamp(),
  })

  const isFrom = swap.fromUid === uid
  await notify({
    userId: isFrom ? swap.toUid : swap.fromUid,
    fromUid: uid,
    type: 'swap-completed',
    title: 'Swap completed',
    text: `${isFrom ? swap.fromName : swap.toName} marked the swap as completed. Rate your avocado.`,
    link: `/rate/${swap.id}`,
  })
}

export async function rateSwap(swapId, { role, rating, feedback }) {
  await updateDoc(doc(db, 'swaps', swapId), {
    [`${role}Rating`]: rating,
    [`${role}Feedback`]: feedback,
  })
}