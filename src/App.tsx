import { useState, useEffect, useRef } from 'react'
import { askFlora } from './api'
import { useChatHistory } from './useChatHistory'
import type { Message } from './useChatHistory'
import './App.css'

const SUGGESTIONS = [
  'What does a red rose symbolize?',
  'How do I care for sunflowers?',
  'What flowers bloom in winter?',
  'Which flowers are safe for cats?',
]

export default function App() {
  const {
    sessions,
    activeSession,
    activeId,
    startNewChat,
    updateMessages,
    loadSession,
    renameSession,
    deleteSession,
  } = useChatHistory()

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const messages: Message[] = activeSession?.messages ?? []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text?: string) {
    const userText = text || input
    if (!userText.trim() || loading) return

    // start a new session automatically if none is active
    const sessionId = activeId ?? startNewChat()

    const userMsg: Message = { id: Date.now(), role: 'user', text: userText }
    const history = [...messages, userMsg]
    updateMessages(sessionId, history)
    setInput('')
    setLoading(true)

    try {
      const reply = await askFlora(history)
      const botMsg: Message = { id: Date.now() + 1, role: 'bot', text: reply }
      updateMessages(sessionId, [...history, botMsg])
    } catch (err) {
      console.error('Flora error:', err)
      const errMsg: Message = {
        id: Date.now() + 1,
        role: 'bot',
        text: `Error: ${err instanceof Error ? err.message : 'Something went wrong'}`,
      }
      updateMessages(sessionId, [...history, errMsg])
    } finally {
      setLoading(false)
    }
  }

  function startRename(id: string, currentName: string) {
    setEditingId(id)
    setEditingName(currentName)
  }

  function commitRename(id: string) {
    if (editingName.trim()) renameSession(id, editingName.trim())
    setEditingId(null)
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🌸</span>
            <div>
              <p className="logo-name">Flora</p>
              <p className="logo-sub">Flower expert</p>
            </div>
          </div>
          <button className="new-chat-btn" onClick={() => startNewChat()}>+ New chat</button>
        </div>

        {/* suggestions always at top */}
        <p className="sidebar-section">Try asking</p>
        <div className="chip-list">
          {SUGGESTIONS.map(s => (
            <button key={s} className="side-chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>

        {/* history below suggestions */}
        {sessions.length > 0 && (
          <>
            <p className="sidebar-section">History</p>
            <div className="history-list">
              {sessions.map(s => (
                <div
                  key={s.id}
                  className={`history-item ${s.id === activeId ? 'active' : ''}`}
                >
                  {editingId === s.id ? (
                    <input
                      className="rename-input"
                      value={editingName}
                      onChange={e => setEditingName(e.target.value)}
                      onBlur={() => commitRename(s.id)}
                      onKeyDown={e => e.key === 'Enter' && commitRename(s.id)}
                      autoFocus
                    />
                  ) : (
                    <span className="history-name" onClick={() => loadSession(s.id)}>
                      {s.name}
                    </span>
                  )}
                  <div className="history-actions">
                    <button
                      className="icon-btn"
                      title="Rename"
                      onClick={() => startRename(s.id, s.name)}
                    >✏️</button>
                    <button
                      className="icon-btn"
                      title="Delete"
                      onClick={() => deleteSession(s.id)}
                    >🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="sidebar-footer">
          <span className="footer-tag">Powered by Groq + Llama</span>
        </div>
      </aside>

      <main className="main">
        <div className="chat-header">
          <div className="avatar">🌸</div>
          <div>
            <p className="bot-name">Flora</p>
            <p className="bot-status"><span className="status-dot" /> Online</p>
          </div>
        </div>

        <div className="chat-window">
          {messages.length === 0 && (
            <div className="empty-state">
              <p>🌸 Start a conversation with Flora!</p>
              <p>Ask about care tips, flower meanings, or anything botanical.</p>
            </div>
          )}
          {messages.map(msg => (
            <div key={msg.id} className={`bubble ${msg.role}`}>
              {msg.text}
            </div>
          ))}
          {loading && <div className="bubble bot typing">Flora is thinking•••</div>}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          <div className="chat-input">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask about any flower…"
              disabled={loading}
            />
            <button onClick={() => send()} disabled={loading}>Send</button>
          </div>
        </div>
      </main>

    </div>
  )
}
