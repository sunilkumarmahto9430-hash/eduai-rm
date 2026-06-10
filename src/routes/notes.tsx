import { useState, useRef, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { fetchServerSentEvents, useChat, createChatClientOptions } from '@tanstack/ai-react'
import { Streamdown } from 'streamdown'
import { Square } from 'lucide-react'

export const Route = createFileRoute('/notes')({
  component: NotesPage,
})

const notesOptions = createChatClientOptions({
  connection: fetchServerSentEvents('/api/notes'),
})

const TOPIC_SUGGESTIONS = [
  'Photosynthesis',
  'The French Revolution',
  'Quadratic Equations',
  'Newton\'s Laws of Motion',
  'The Water Cycle',
  'DNA and Genetics',
  'World War II',
  'Trigonometry',
  'Cell Division',
  'Ohm\'s Law',
]

function NotesPage() {
  const [topic, setTopic] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const { messages, sendMessage, isLoading, stop } = useChat(notesOptions)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (resultRef.current && isLoading) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [isLoading, messages])

  const handleGenerate = () => {
    if (!topic.trim()) return
    setSubmitted(true)
    sendMessage(`Generate comprehensive study notes for the topic: ${topic}`)
  }

  const handleReset = () => {
    setTopic('')
    setSubmitted(false)
  }

  const aiMessages = messages.filter((m) => m.role === 'assistant')
  const latestResponse = aiMessages[aiMessages.length - 1]

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">📝</span>
          <h1 className="text-3xl font-extrabold text-slate-800">AI Notes Maker</h1>
        </div>
        <p className="text-slate-500">
          Enter any topic and get comprehensive, well-structured study notes in seconds.
        </p>
      </div>

      {/* Input card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Topic or Subject
        </label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={3}
          placeholder="e.g. Photosynthesis, The French Revolution, Quadratic Equations..."
          disabled={isLoading}
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:opacity-60"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleGenerate()
          }}
        />

        {/* Suggestions */}
        {!submitted && (
          <div className="mt-3">
            <p className="text-xs text-slate-400 mb-2">Try a suggestion:</p>
            <div className="flex flex-wrap gap-2">
              {TOPIC_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setTopic(s)}
                  className="text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 px-3 py-1 rounded-full transition-colors border border-slate-200"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 mt-4">
          {isLoading ? (
            <button
              onClick={stop}
              className="flex items-center gap-2 bg-red-100 text-red-700 hover:bg-red-200 font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
            >
              <Square className="w-4 h-4 fill-current" />
              Stop Generating
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={!topic.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors"
            >
              ✨ Generate Notes
            </button>
          )}
          {submitted && !isLoading && (
            <button
              onClick={handleReset}
              className="text-slate-500 hover:text-slate-700 text-sm font-medium px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              ↩ New Topic
            </button>
          )}
          <span className="text-xs text-slate-400 ml-auto">Ctrl+Enter to generate</span>
        </div>
      </div>

      {/* Notes output */}
      {latestResponse && (
        <div ref={resultRef} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              <span className="text-sm font-semibold text-slate-700">
                Notes: <span className="text-blue-600">{topic}</span>
              </span>
            </div>
            {!isLoading && (
              <button
                onClick={() => {
                  const content = latestResponse.parts
                    .filter((p) => p.type === 'text')
                    .map((p) => p.content)
                    .join('')
                  navigator.clipboard.writeText(content)
                }}
                className="text-xs text-slate-500 hover:text-blue-600 font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors border border-slate-200"
              >
                📋 Copy Notes
              </button>
            )}
          </div>
          <div className="px-6 py-6 prose prose-sm max-w-none prose-headings:text-slate-800 prose-a:text-blue-600">
            {latestResponse.parts.map((part, i) =>
              part.type === 'text' && part.content ? (
                <Streamdown key={i}>{part.content}</Streamdown>
              ) : null,
            )}
          </div>
          {isLoading && (
            <div className="px-6 pb-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0ms]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
                </span>
                Generating notes...
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
