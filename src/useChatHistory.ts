import { useState, useEffect } from 'react'

export type Message = {
    id: number
    role: 'user' | 'bot'
    text: string
}

export type Session = {
    id: string
    name: string
    messages: Message[]
    createdAt: number
}

const STORAGE_KEY = 'flora_sessions'

function loadFromStorage(): Session[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw ? JSON.parse(raw) : []
    } catch {
        return []
    }
}

function saveToStorage(sessions: Session[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
}

function generateId() {
    return `session_${Date.now()}`
}

function autoName(messages: Message[]): string {
    const first = messages.find(m => m.role === 'user')
    if (!first) return 'New chat'
    return first.text.length > 40
    ? first.text.slice(0, 40) + '…'
    : first.text
}

export function useChatHistory() {
    const [sessions, setSessions] = useState<Session[]>(loadFromStorage)
    const [activeId, setActiveId] = useState<string | null>(null)

    // keep localStorage in sync whenever sessions change  
    useEffect(() => {
        saveToStorage(sessions)
    }, [sessions])

    const activeSession = sessions.find(s => s.id === activeId) ?? null

    function startNewChat(): string {
        const id = generateId()
        const newSession: Session = {
            id,
            name: 'New chat',
            messages: [],
            createdAt: Date.now(),
        }
        setSessions(prev => [newSession, ...prev])
        setActiveId(id)
        return id
    }

    function updateMessages(id: string, messages: Message[]) {
        setSessions(prev =>
            prev.map(s =>
                s.id === id
                ? { ...s, messages, name: s.name === 'New chat' ? autoName(messages) : s.name }
                : s
            )
        )
    }

    function loadSession(id: string) {
        setActiveId(id)
    }

    function renameSession(id: string, name: string) {
        setSessions(prev =>
            prev.map(s => (s.id === id ? { ...s, name } : s))
        )
    }

    function deleteSession(id: string) {
        setSessions(prev => prev.filter(s => s.id !== id))
        if (activeId === id) setActiveId(null)
    }

    return {
        sessions,
        activeSession,
        activeId,
        startNewChat,
        updateMessages,
        loadSession,
        renameSession,
        deleteSession,
    }
}
