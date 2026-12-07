import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons.jsx'
import PageHead from '../components/PageHead.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  askSathi,
  deleteChatSession,
  getChatSession,
  getChatSessions,
  SUGGESTIONS,
} from '../services/sathi.js'

let nextId = 1
const makeMsg = (role, text, extra = {}) => ({
  id: nextId++,
  role,
  text,
  links: extra.links || [],
  mapHighlights: extra.mapHighlights || [],
  sources: extra.sources || [],
})

const WELCOME = makeMsg(
  'bot',
  'Hi, I’m **Sathi**. Ask me about **courses**, **faculty cabins & schedules**, **PJ Block rooms**, **scholarships**, **clubs**, or official info from **bmsce.ac.in**.',
)

function renderInlineHighlights(line) {
  const parts = String(line).split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="chat-bold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

function FormattedAnswer({ text }) {
  const lines = String(text || '')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)

  return (
    <div className="bubble__formatted">
      {lines.map((line, i) => {
        const isBullet = /^[•*-]\s+/.test(line)
        const clean = isBullet ? line.replace(/^[•*-]\s+/, '') : line
        return isBullet ? (
          <div key={i} className="bubble__bullet">
            <span className="bubble__dot" aria-hidden="true" />
            <span>{renderInlineHighlights(clean)}</span>
          </div>
        ) : (
          <p key={i} className="bubble__para">
            {renderInlineHighlights(clean)}
          </p>
        )
      })}
    </div>
  )
}

export default function Chatbot() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scroller = useRef(null)

  const loadSessions = useCallback(async () => {
    try {
      const list = await getChatSessions()
      setSessions(list)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    loadSessions()
  }, [loadSessions, user?.id])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const startNewChat = () => {
    setSessionId(null)
    setMessages([WELCOME])
  }

  const openSession = async (id) => {
    try {
      const sess = await getChatSession(id)
      setSessionId(sess.id)
      const loaded = (sess.messages || []).map((m, idx) =>
        makeMsg(m.role === 'user' ? 'user' : 'bot', m.text, {
          id: m._id || idx,
          links: m.links,
          mapHighlights: m.mapHighlights,
          sources: m.sources,
        }),
      )
      setMessages(loaded.length ? loaded : [WELCOME])
    } catch {
      // ignore
    }
  }

  const removeSession = async (e, id) => {
    e.stopPropagation()
    try {
      await deleteChatSession(id)
      setSessions((prev) => prev.filter((s) => s.id !== id))
      if (sessionId === id) startNewChat()
    } catch {
      // ignore
    }
  }

  const send = async (text) => {
    const q = text.trim()
    if (!q || typing) return
    setMessages((m) => [...m, makeMsg('user', q)])
    setInput('')
    setTyping(true)
    try {
      const reply = await askSathi(q, sessionId)
      if (reply.sessionId) setSessionId(reply.sessionId)
      setMessages((m) => [
        ...m,
        makeMsg('bot', reply.text, {
          links: reply.links,
          mapHighlights: reply.mapHighlights,
          sources: reply.sources,
        }),
      ])
      loadSessions()
    } catch (err) {
      setMessages((m) => [
        ...m,
        makeMsg('bot', err.message || 'Sorry, something went wrong. Please try again in a moment.'),
      ])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="container container--wide page-section">
      <PageHead
        eyebrow="Assistant"
        title="Ask Sathi"
        sub="Get concise answers from the BMSathi campus database and official bmsce.ac.in pages."
      />

      <div className="chat-layout chat-layout--with-history">
        {/* Chat History Sidebar */}
        <aside className="chat-history" aria-label="Chat history">
          <div className="chat-history__head">
            <h2>History</h2>
            <button type="button" className="btn btn--solid btn--sm" onClick={startNewChat}>
              <Icon name="plus" size={14} /> New
            </button>
          </div>
          <p className="chat-history__sub">
            {user ? `Synced to ${user.email}` : 'Saved to this browser'}
          </p>
          <div className="chat-history__list">
            {sessions.length === 0 && (
              <p className="chat-history__empty">No conversations yet.</p>
            )}
            {sessions.map((s) => (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                className={`chat-history__item ${sessionId === s.id ? 'is-active' : ''}`}
                onClick={() => openSession(s.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openSession(s.id)}
              >
                <div className="chat-history__title">{s.title}</div>
                <button
                  type="button"
                  className="chat-history__del"
                  aria-label={`Delete conversation ${s.title}`}
                  onClick={(e) => removeSession(e, s.id)}
                >
                  <Icon name="close" size={13} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Chat Window */}
        <section className="chat chat--wide" aria-label="Chat with Sathi">
          <div className="chat__scroll" ref={scroller} aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`bubble-row bubble-row--${m.role}`}>
                {m.role === 'bot' && <span className="avatar"><Icon name="sparkle" size={16} /></span>}
                <div className="bubble">
                  {m.role === 'bot' ? (
                    <FormattedAnswer text={m.text} />
                  ) : (
                    <div className="bubble__text">{m.text}</div>
                  )}

                  {m.sources?.length > 0 && (
                    <div className="bubble__sources">
                      {m.sources.map((src) => (
                        <span key={src} className="source-pill">{src}</span>
                      ))}
                    </div>
                  )}

                  {m.mapHighlights?.length > 0 && (
                    <div className="bubble__links">
                      {m.mapHighlights.slice(0, 3).map((h) => (
                        <Link
                          key={`${h.floorKey}-${h.roomId}`}
                          to={`/map?floor=${encodeURIComponent(h.floorKey)}&room=${encodeURIComponent(h.roomId)}`}
                          className="chip is-active"
                        >
                          <Icon name="pin" size={13} /> {h.note || `${h.floorName} · ${h.label}`}
                        </Link>
                      ))}
                    </div>
                  )}

                  {m.links?.length > 0 && (
                    <div className="bubble__links">
                      {m.links.map((l) =>
                        l.external || String(l.to).startsWith('http') ? (
                          <a key={l.to} href={l.to} target="_blank" rel="noreferrer" className="chip">
                            {l.label} <Icon name="external" size={13} />
                          </a>
                        ) : (
                          <Link key={l.to} to={l.to} className="chip">
                            {l.label} <Icon name="arrow" size={14} />
                          </Link>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="bubble-row bubble-row--bot">
                <span className="avatar"><Icon name="sparkle" size={16} /></span>
                <div className="bubble bubble--typing" aria-label="Sathi is typing"><i /><i /><i /></div>
              </div>
            )}
          </div>

          <form className="chat__input chat__input--tall" onSubmit={(e) => { e.preventDefault(); send(input) }}>
            <textarea
              className="input chat__textarea"
              rows={2}
              placeholder="Ask anything about BMSCE — courses, faculty cabins, rooms, scholarships, exams, or admissions…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(input)
                }
              }}
              aria-label="Your question"
            />
            <button className="chat__send" type="submit" disabled={!input.trim() || typing} aria-label="Send">
              <Icon name="arrow" size={20} />
            </button>
          </form>
        </section>

        {/* Suggestions */}
        <aside className="suggest">
          <h2>Try asking</h2>
          {SUGGESTIONS.map((s) => (
            <button key={s} className="suggest__item" onClick={() => send(s)} disabled={typing}>
              {s}
              <Icon name="arrow" size={16} />
            </button>
          ))}
        </aside>
      </div>
    </div>
  )
}
