import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  deleteUser,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'
import { createNotification } from './notificationService'

export async function registerUser({ name, email, password, neighborhood, radius }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  const user = credential.user

  try {
    await updateProfile(user, { displayName: name })

    await setDoc(doc(db, 'users', user.uid), {
      name,
      email,
      neighborhood,
      radius,
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    // Roll back the half-created account so the same email can be used again.
    try {
      await deleteUser(user)
    } catch (deleteError) {
      console.error(deleteError)
    }
    throw error
  }

  try {
    await createNotification({
      userId: user.uid,
      fromUid: user.uid,
      type: 'system',
      title: 'Welcome to AvoSwap',
      text: 'Add your first listing or browse avocados near you.',
      link: '/home',
    })
  } catch (err) {
    console.error(err)
  }

  return user
}

export async function loginUser({ email, password, rememberMe }) {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence,
  )
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

export function logoutUser() {
  return signOut(auth)
}

export function getAuthErrorMessage(error) {
  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'This email is already registered.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Password must be at least 8 characters and include a lowercase letter, an uppercase letter and a number.'
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.'
    default:
      return 'Something went wrong. Please try again.'
  }
}