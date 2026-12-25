import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'
import { createNotification } from './notificationService'

class SwapError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

const swapErrorMessages = {
  'duplicate-request': 'You already have a pending request for this avocado.',
  'target-unavailable': 'This avocado is no longer available.',
  'offered-unavailable': 'The avocado you offered is no longer available. Please pick another one.',
  'listing-unavailable': 'One of the avocados in this swap is no longer available.',
  'not-pending': 'This request has already been answered or cancelled.',
  'swap-not-found': 'This request could not be found.',
}

export function getSwapErrorMessage(error, fallback) {
  return swapErrorMessages[error?.code] ?? fallback
}

async function notify(payload) {
  try {
    await createNotification(payload)
  } catch (err) {
    console.error(err)
  }
}

function toItems(snapshot) {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

async function isListingOpen(listingId) {
  const snapshot = await getDoc(doc(db, 'listings', listingId))
  return snapshot.exists() && snapshot.data().status === 'open'
}

export async function createSwap({ from, to, offered, requested }) {
  const [targetOpen, offeredOpen] = await Promise.all([
    isListingOpen(requested.id),
    isListingOpen(offered.id),
  ])
  if (!targetOpen) throw new SwapError('target-unavailable')
  if (!offeredOpen) throw new SwapError('offered-unavailable')

  const duplicates = await getDocs(
    query(
      collection(db, 'swaps'),
      where('fromUid', '==', from.uid),
      where('requestedListingId', '==', requested.id),
      where('status', '==', 'pending'),
    ),
  )
  if (!duplicates.empty) throw new SwapError('duplicate-request')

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

async function declineOtherPendingRequests(swap) {
  const others = await getDocs(
    query(
      collection(db, 'swaps'),
      where('toUid', '==', swap.toUid),
      where('requestedListingId', '==', swap.requestedListingId),
      where('status', '==', 'pending'),
    ),
  )
  const losers = toItems(others).filter((item) => item.id !== swap.id)
  if (losers.length === 0) return

  const batch = writeBatch(db)
  losers.forEach((item) => {
    batch.update(doc(db, 'swaps', item.id), {
      status: 'declined',
      respondedAt: serverTimestamp(),
    })
  })
  await batch.commit()

  await Promise.all(
    losers.map((item) =>
      notify({
        userId: item.fromUid,
        fromUid: swap.toUid,
        type: 'swap-declined',
        title: 'Swap declined',
        text: `${swap.toName}’s avocado is no longer available.`,
        link: `/swaps/${item.id}`,
      }),
    ),
  )
}

export async function respondToSwap(swap, accept) {
  const swapRef = doc(db, 'swaps', swap.id)
  const requestedRef = doc(db, 'listings', swap.requestedListingId)
  const offeredRef = doc(db, 'listings', swap.offeredListingId)

  // The transaction re-reads everything, so two quick clicks (or two devices)
  // can never accept the same avocado twice.
  await runTransaction(db, async (tx) => {
    const swapSnap = await tx.get(swapRef)
    if (!swapSnap.exists()) throw new SwapError('swap-not-found')
    if (swapSnap.data().status !== 'pending') throw new SwapError('not-pending')

    if (accept) {
      const [requestedSnap, offeredSnap] = await Promise.all([
        tx.get(requestedRef),
        tx.get(offeredRef),
      ])
      const requestedOpen = requestedSnap.exists() && requestedSnap.data().status === 'open'
      const offeredOpen = offeredSnap.exists() && offeredSnap.data().status === 'open'
      if (!requestedOpen || !offeredOpen) throw new SwapError('listing-unavailable')

      tx.update(swapRef, { status: 'accepted', respondedAt: serverTimestamp() })
      tx.update(requestedRef, { status: 'matched' })
    } else {
      tx.update(swapRef, { status: 'declined', respondedAt: serverTimestamp() })
    }
  })

  if (accept) {
    try {
      await declineOtherPendingRequests(swap)
    } catch (err) {
      console.error(err)
    }
  }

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
  const swapRef = doc(db, 'swaps', swap.id)

  await runTransaction(db, async (tx) => {
    const swapSnap = await tx.get(swapRef)
    if (!swapSnap.exists()) throw new SwapError('swap-not-found')
    if (swapSnap.data().status !== 'pending') throw new SwapError('not-pending')
    tx.update(swapRef, { status: 'cancelled', respondedAt: serverTimestamp() })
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
