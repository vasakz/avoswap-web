import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

export async function createNotification({ userId, fromUid, type, title, text, link }) {
  await addDoc(collection(db, 'notifications'), {
    userId,
    fromUid,
    type,
    title,
    text,
    link,
    read: false,
    createdAt: serverTimestamp(),
  })
}

export function subscribeToNotifications(uid, onData, onError) {
  const notificationsQuery = query(collection(db, 'notifications'), where('userId', '==', uid))
  return onSnapshot(
    notificationsQuery,
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => {
          const data = item.data()
          return {
            id: item.id,
            ...data,
            createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
          }
        })
        .sort((a, b) => b.createdAt - a.createdAt)
      onData(items)
    },
    onError,
  )
}

export async function markNotificationRead(id) {
  await updateDoc(doc(db, 'notifications', id), { read: true })
}

export async function markAllNotificationsRead(items) {
  await Promise.all(
    items.filter((item) => !item.read).map((item) => markNotificationRead(item.id)),
  )
}