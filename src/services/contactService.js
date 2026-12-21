import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

export async function sendContactMessage({ name, email, message }) {
  await addDoc(collection(db, 'contacts'), {
    name,
    email,
    message,
    createdAt: serverTimestamp(),
  })
}