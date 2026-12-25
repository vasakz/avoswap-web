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

export async function createListing({
  ownerId,
  ownerName,
  ripeness,
  quantity,
  neighborhood,
  photo,
  lat,
  lng,
}) {
  const hasPin = typeof lat === 'number' && typeof lng === 'number'
  const ref = await addDoc(collection(db, 'listings'), {
    ownerId,
    ownerName,
    ripeness,
    quantity,
    neighborhood,
    photo: photo ?? null,
    ...(hasPin ? { lat, lng } : {}),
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

export class ListingError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

async function countPendingSwaps(listing, uid) {
  const [incoming, outgoing] = await Promise.all([
    getDocs(
      query(
        collection(db, 'swaps'),
        where('toUid', '==', uid),
        where('requestedListingId', '==', listing.id),
        where('status', '==', 'pending'),
      ),
    ),
    getDocs(
      query(
        collection(db, 'swaps'),
        where('fromUid', '==', uid),
        where('offeredListingId', '==', listing.id),
        where('status', '==', 'pending'),
      ),
    ),
  ])
  return incoming.size + outgoing.size
}

export async function hasPendingSwaps(listing, uid) {
  return (await countPendingSwaps(listing, uid)) > 0
}

// Editing is blocked while requests are pending, so nobody accepts a swap based on
// ripeness or quantity that has since changed.
export async function updateListing(listing, uid, { ripeness, quantity, photo }) {
  if (await hasPendingSwaps(listing, uid)) {
    throw new ListingError('has-pending', 'This listing has pending requests.')
  }
  await updateDoc(doc(db, 'listings', listing.id), {
    ripeness,
    quantity,
    photo: photo ?? null,
  })
}

export async function markListingMatched(listingId) {
  await updateDoc(doc(db, 'listings', listingId), { status: 'matched' })
}

// Soft-removes a listing: it disappears from Nearby, and pending requests that
// involve it are declined (incoming) or cancelled (outgoing).
export async function removeListing(listing, owner) {
  const [incoming, outgoing] = await Promise.all([
    getDocs(
      query(
        collection(db, 'swaps'),
        where('toUid', '==', owner.uid),
        where('requestedListingId', '==', listing.id),
        where('status', '==', 'pending'),
      ),
    ),
    getDocs(
      query(
        collection(db, 'swaps'),
        where('fromUid', '==', owner.uid),
        where('offeredListingId', '==', listing.id),
        where('status', '==', 'pending'),
      ),
    ),
  ])

  const batch = writeBatch(db)
  batch.update(doc(db, 'listings', listing.id), { status: 'removed' })
  incoming.docs.forEach((item) => {
    batch.update(item.ref, { status: 'declined', respondedAt: serverTimestamp() })
  })
  outgoing.docs.forEach((item) => {
    batch.update(item.ref, { status: 'cancelled', respondedAt: serverTimestamp() })
  })
  await batch.commit()

  const notices = [
    ...incoming.docs.map((item) => ({
      userId: item.data().fromUid,
      fromUid: owner.uid,
      type: 'swap-declined',
      title: 'Swap declined',
      text: `${owner.name} removed this avocado.`,
      link: `/swaps/${item.id}`,
    })),
    ...outgoing.docs.map((item) => ({
      userId: item.data().toUid,
      fromUid: owner.uid,
      type: 'swap-cancelled',
      title: 'Request cancelled',
      text: `${owner.name} cancelled the swap request.`,
      link: `/swaps/${item.id}`,
    })),
  ]
  await Promise.all(notices.map((notice) => createNotification(notice).catch(() => {})))
}
