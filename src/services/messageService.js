import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'

export function subscribeToMessages(swapId, onData, onError) {
  const messagesQuery = query(
    collection(db, 'swaps', swapId, 'messages'),
    orderBy('createdAt', 'asc'),
  )
  return onSnapshot(
    messagesQuery,
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  )
}

export async function sendMessage(swapId, { senderId, senderName, text }) {
  await addDoc(collection(db, 'swaps', swapId, 'messages'), {
    senderId,
    senderName,
    text,
    createdAt: serverTimestamp(),
  })
}