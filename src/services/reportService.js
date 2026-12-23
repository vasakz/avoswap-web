import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

export async function createReport({ reporter, swap, reason, note, photo }) {
  const reportedUid = swap ? (swap.fromUid === reporter.uid ? swap.toUid : swap.fromUid) : null

  await addDoc(collection(db, 'reports'), {
    reporterId: reporter.uid,
    reporterName: reporter.name,
    swapId: swap?.id ?? null,
    reportedUid,
    reason,
    note,
    photo: photo ?? null,
    status: 'new',
    createdAt: serverTimestamp(),
  })
}