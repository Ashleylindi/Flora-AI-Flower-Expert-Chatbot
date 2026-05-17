import FLOWER_PERSONA from './persona'

type Message = { id: number; role: 'user' | 'bot'; text: string }

const GROQ_API_KEY = import.meta.env.VITE_GROQ_KEY as string
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export async function askFlora(messages: Message[]): Promise<string> {
  const formatted = messages.map(m => ({
    role: m.role === 'bot' ? 'assistant' : 'user',
    content: m.text
  }))

  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 300,
      messages: [
        { role: 'system', content: FLOWER_PERSONA },
        ...formatted
      ]
    })
  })

  if (!response.ok) {
    const errorBody = await response.json()
    console.error('Groq error:', errorBody)
    throw new Error(`${response.status}: ${errorBody.error?.message || 'API error'}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}
