import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Bell } from 'lucide-react'
import {
  markNotificationRead,
  markAllNotificationsRead,
} from '../../services/notificationService'
import { formatTimeAgo } from '../../utils/format'

export default function NotificationsPopover() {
  const items = useSelector((state) => state.notifications.items)
  const unread = items.filter((item) => !item.read).length
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    function handlePointerDown(e) {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  function handleOpenItem(item) {
    if (!item.read) {
      markNotificationRead(item.id).catch((err) => console.error(err))
    }
    setOpen(false)
  }

  function handleMarkAll() {
    markAllNotificationsRead(items).catch((err) => console.error(err))
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="notifications-panel"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative flex h-11 w-11 items-center justify-center rounded-full bg-surface text-primary transition hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Bell size={20} aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id="notifications-panel"
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-14 z-40 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-accent/30 bg-canvas shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
            <h2 className="font-display text-lg font-bold text-primary">Notifications</h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Mark all as read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 pb-8 pt-4 text-center">
              <Bell size={28} className="text-primary" aria-hidden="true" />
              <p className="font-semibold text-ink">No notifications yet.</p>
              <p className="text-sm text-muted">
                We’ll let you know when someone sends you a swap request.
              </p>
            </div>
          ) : (
            <ul className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto px-2 pb-3">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.link || '/home'}
                    onClick={() => handleOpenItem(item)}
                    className="flex items-start gap-3 rounded-2xl px-3 py-3 transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span
                      className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${
                        item.read ? 'bg-transparent' : 'bg-primary'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">
                        {item.title}
                        {!item.read && <span className="sr-only"> (unread)</span>}
                      </span>
                      <span className="line-clamp-2 block text-sm text-muted">{item.text}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {formatTimeAgo(item.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
