import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebase'
import { setUser, clearUser } from '../store/slices/authSlice'

export default function useAuthListener() {
  const dispatch = useDispatch()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        dispatch(
          setUser({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName,
            email: firebaseUser.email,
          }),
        )
      } else {
        dispatch(clearUser())
      }
    })

    return unsubscribe
  }, [dispatch])
}