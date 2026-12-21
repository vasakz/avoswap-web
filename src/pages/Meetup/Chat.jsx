import { useEffect, useRef, useState } from 'react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import { subscribeToMessages, sendMessage } from '../../services/messageService'

const quickReplies = [
  'I’ll be 5 minutes late',
  'I’m waiting at the store entrance',
  'On my way',
  'Thanks, see you!',
]

export default function Chat({ swapId, user, otherName }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    const unsubscribe = subscribeToMessages(swapId, setMessages, (err) => {
      console.error(err)
      setError('Could not load messages.')
    })
    return unsubscribe
  }, [swapId])

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  async function send(message, clearInput = false) {
    const trimmed = message.trim()
    if (!trimmed || sending) return
    setSending(true)
    setError('')
    try {
      await sendMessage(swapId, {
        senderId: user.uid,
        senderName: user.name,
        text: trimmed,
      })
      if (clearInput) setText('')
    } catch (err) {
      console.error(err)
      setError('Could not send your message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    send(text, true)
  }

  return (
    <Card className="flex h-[34rem] flex-col gap-4 p-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">{otherName}</h2>
        <p className="text-sm text-muted">Chat about your meet-up</p>
      </div>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label={`Messages with ${otherName}`}
        className="flex flex-1 flex-col gap-2 overflow-y-auto"
      >
        {messages.length === 0 && <p className="text-muted">No messages yet. Say hi!</p>}
        {messages.map((message) => {
          const mine = message.senderId === user.uid
          return (
            <div
              key={message.id}
              className={`max-w-[80%] rounded-3xl px-4 py-3 text-sm ${
                mine
                  ? 'self-end rounded-br-md bg-primary text-white'
                  : 'self-start rounded-bl-md bg-canvas text-ink'
              }`}
            >
              {message.text}
            </div>
          )
        })}
      </div>

      <div role="group" aria-label="Quick replies" className="flex flex-wrap gap-2">
        {quickReplies.map((reply) => (
          <Chip key={reply} onClick={() => send(reply)} disabled={sending}>
            {reply}
          </Chip>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="Message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Message"
          className="min-h-12 flex-1 rounded-full bg-canvas px-5 text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent"
        />
        <Button type="submit" size="md" disabled={sending || !text.trim()}>
          Send
        </Button>
      </form>
    </Card>
  )
}