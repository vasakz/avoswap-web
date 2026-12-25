import { EmailAuthProvider, deleteUser, reauthenticateWithCredential } from 'firebase/auth'
import { deleteDoc, doc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { getMySwaps } from './swapService'
import { getMyOpenListings, removeListing } from './listingService'

export class AccountError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

// Deletes the signed-in account. Open listings are removed (which also declines or
// cancels their pending requests), then the profile document and the login are deleted.
// Past swaps and messages stay, because they are part of the other person's history.
export async function deleteAccount(password) {
  const user = auth.currentUser
  const credential = EmailAuthProvider.credential(user.email, password)
  await reauthenticateWithCredential(user, credential)

  const swaps = await getMySwaps(user.uid)
  if (swaps.some((swap) => swap.status === 'accepted')) {
    throw new AccountError(
      'active-swaps',
      'You have accepted swaps that are not completed yet. Complete or finish them first.',
    )
  }

  const owner = { uid: user.uid, name: user.displayName || 'A neighbor' }
  const listings = await getMyOpenListings(user.uid)
  for (const listing of listings) {
    await removeListing(listing, owner)
  }

  await deleteDoc(doc(db, 'users', user.uid))
  await deleteUser(user)
}
