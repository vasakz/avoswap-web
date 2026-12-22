import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Bell } from 'lucide-react'
import Button from '../../components/ui/Button'
import {
  markNotificationRead,
  markAllNotificationsRead,
} from '../../services/notificationService'
import { formatTimeAgo } from '../../utils/format'

export default function Notifications() {
  const items = useSelector((state) => state.notifications.items)
  const unreadCount = items.filter((item) => !item.read).length

  function handleOpen(item) {
    if (!item.read) {
      markNotificationRead(item.id).catch((err) => console.error(err))
    }
  }

  function handleMarkAll() {
    markAllNotificationsRead(items).catch((err) => console.error(err))
  }

  return (
    <div className="mx-auto max-w-3xl px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">Notifications</h1>
          <p className="mt-2 text-muted">
            {unreadCount > 0 ? `${unreadCount} unread` : 'You’re all caught up.'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button size="md" variant="secondary" onClick={handleMarkAll}>
            Mark all as read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl bg-surface p-12 text-center">
          <Bell size={32} className="text-primary" aria-hidden="true" />
          <p className="font-semibold text-ink">No notifications yet.</p>
          <p className="text-muted">
            We’ll let you know when someone sends you a swap request or when something changes.
          </p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={item.link || '/home'}
                onClick={() => handleOpen(item)}
                className="flex items-start gap-4 rounded-3xl bg-surface px-6 py-5 transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span
                  className={`mt-2 h-3 w-3 shrink-0 rounded-full ${
                    item.read ? 'bg-transparent' : 'bg-primary'
                  }`}
                  aria-hidden="true"
                />
                <span className="flex-1">
                  <span className="block font-semibold text-ink">
                    {item.title}
                    {!item.read && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="block text-muted">{item.text}</span>
                </span>
                <span className="shrink-0 text-sm text-muted">{formatTimeAgo(item.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}