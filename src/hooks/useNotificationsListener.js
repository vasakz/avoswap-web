import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { subscribeToNotifications } from '../services/notificationService'
import { setNotifications, clearNotifications } from '../store/slices/notificationsSlice'

export default function useNotificationsListener() {
  const dispatch = useDispatch()
  const uid = useSelector((state) => state.auth.user?.uid)

  useEffect(() => {
    if (!uid) {
      dispatch(clearNotifications())
      return undefined
    }

    const unsubscribe = subscribeToNotifications(
      uid,
      (items) => dispatch(setNotifications(items)),
      (err) => console.error(err),
    )

    return unsubscribe
  }, [uid, dispatch])
}