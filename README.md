# 🌸 Flora — AI Flower Expert Chatbot

A conversational AI chatbot that answers anything about flowers — care tips, meanings, identification, seasonal advice, and more. Built with React, TypeScript, and powered by Groq's Llama API.

**[Live Demo](#)** · **[GitHub Repo](#)**

> Replace the `#` links above with your Vercel URL and GitHub repo link before publishing.

![Flora chatbot screenshot](screenshot.png)

---

## Features

- **Ask anything about flowers** — symbolism, care, identification, pet safety, weddings, and more
- **Persistent chat history** — sessions saved locally, pick up any conversation where you left off
- **Rename & delete sessions** — full control over your chat history from the sidebar
- **Auto-named sessions** — each chat is named from your first message automatically
- **Suggestion chips** — quick-tap prompts to get started instantly
- **Fully responsive** — full sidebar layout on desktop, clean full-screen chat on mobile
- **Graceful error handling** — clear feedback if the API has issues

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18 + TypeScript |
| Build Tool | Vite |
| AI Model | Llama 3.3 70B via Groq API |
| Styling | Plain CSS (no framework) |
| Storage | localStorage |
| Deployment | Vercel |

---

## Architecture

This project was built with separation of concerns as a core principle. Each file has one job:

```
src/
├── App.tsx              # UI and layout only — no logic lives here
├── App.css              # All styles including responsive breakpoints
├── api.ts               # Groq API communication only
├── persona.ts           # Bot personality and system prompt
└── useChatHistory.ts    # Custom hook — all session storage logic
```

**Key decisions:**

- **`persona.ts` is the "skill file"** — it controls Flora's personality, knowledge scope, and tone entirely through a system prompt. Changing the bot's behaviour requires editing one file, nothing else.
- **`useChatHistory` custom hook** — abstracts all localStorage logic away from the UI. `App.tsx` calls the hook and gets back sessions, load, rename, and delete functions without knowing how storage works underneath.
- **Full conversation history on every request** — the entire message array is sent to the API on each call, giving Flora memory of the conversation context.
- **TypeScript throughout** — shared `Message` and `Session` types are defined once in `useChatHistory.ts` and imported where needed, keeping the codebase consistent.

---

## Getting Started

### Prerequisites

- Node.js 18+
- A free [Groq API key](https://console.groq.com)

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/yourusername/flora-chatbot.git
cd flora-chatbot

# 2. Install dependencies
npm install

# 3. Add your Groq API key
echo "VITE_GROQ_KEY=your_key_here" > .env

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Getting a free Groq API key

1. Go to [console.groq.com](https://console.groq.com) and sign up — no credit card needed
2. Click **API Keys** in the sidebar → **Create API key**
3. Copy the key and paste it into your `.env` file as shown above

---

## Deployment

The easiest way to deploy is with Vercel:

```bash
npm install -g vercel
vercel
```

Or connect your GitHub repo to [vercel.com](https://vercel.com) for automatic deployments on every push.

> **Important:** Add `VITE_GROQ_KEY` as an environment variable in your Vercel project settings. Never commit your `.env` file to GitHub.

---

## Customisation

### Changing Flora's personality

Edit `src/persona.ts` — this is the system prompt sent to the AI before every conversation. You can change her name, tone, areas of expertise, and how she handles off-topic questions without touching any other file.

### Swapping the AI model

In `src/api.ts`, change the `model` field:

```typescript
model: 'llama-3.3-70b-versatile', // change this to any supported Groq model
```

See [Groq's model list](https://console.groq.com/docs/models) for available options.

### Adding more suggestion chips

In `src/App.tsx`, add to the `SUGGESTIONS` array at the top of the file:

```typescript
const SUGGESTIONS = [
  'What does a red rose symbolize?',
  'How do I care for sunflowers?',
  // add yours here
]
```

---

## What I Learned

- How to integrate a real LLM API and manage conversation state across turns
- System prompt engineering to constrain and shape AI behaviour
- Building custom React hooks to separate stateful logic from UI components
- Persisting and managing structured data with localStorage
- Responsive CSS layout using flexbox and media queries without a UI framework

---

## License

MIT — feel free to fork and build your own version.
