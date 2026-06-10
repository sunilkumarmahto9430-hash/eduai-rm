import { useState, useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Streamdown } from 'streamdown'

export const Route = createFileRoute('/analyzer')({
  component: AnalyzerPage,
})

type AnalysisState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; analysis: string; fileName: string }
  | { status: 'error'; message: string }

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // strip the data URL prefix: "data:<type>;base64,"
      resolve(result.split(',')[1])
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function AnalyzerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [instructions, setInstructions] = useState('')
  const [state, setState] = useState<AnalysisState>({ status: 'idle' })
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setState({ status: 'error', message: 'Unsupported file type. Please upload a JPEG, PNG, WebP, GIF, or PDF.' })
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      setState({ status: 'error', message: 'File is too large. Maximum size is 10 MB.' })
      return
    }
    setFile(f)
    setState({ status: 'idle' })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) handleFile(dropped)
  }

  const handleAnalyze = async () => {
    if (!file) return
    setState({ status: 'loading' })

    try {
      const fileData = await fileToBase64(file)
      const res = await fetch('/api/analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileData, mediaType: file.type, fileName: file.name, instructions }),
      })

      const data = await res.json()
      if (!res.ok) {
        setState({ status: 'error', message: data.message || data.error || 'Analysis failed.' })
        return
      }
      setState({ status: 'done', analysis: data.analysis, fileName: data.fileName })
    } catch (err: any) {
      setState({ status: 'error', message: err.message || 'An unexpected error occurred.' })
    }
  }

  const handleReset = () => {
    setFile(null)
    setInstructions('')
    setState({ status: 'idle' })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">📊</span>
          <h1 className="text-3xl font-extrabold text-slate-800">AI Test Paper Analyzer</h1>
        </div>
        <p className="text-slate-500">
          Upload a test paper (image or PDF) and receive a detailed AI-powered educational analysis.
        </p>
      </div>

      {/* Upload card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        {/* Drop zone */}
        <div
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
            dragOver
              ? 'border-blue-500 bg-blue-50'
              : file
              ? 'border-green-400 bg-green-50'
              : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
          }`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {file ? (
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">{file.type === 'application/pdf' ? '📄' : '🖼️'}</span>
              <p className="font-semibold text-green-700">{file.name}</p>
              <p className="text-sm text-slate-500">{(file.size / 1024).toFixed(1)} KB — click to change</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <span className="text-4xl">📎</span>
              <p className="font-semibold text-slate-600">Drop your test paper here</p>
              <p className="text-sm">or click to browse</p>
              <p className="text-xs mt-1">Supports JPEG, PNG, WebP, GIF, PDF — max 10 MB</p>
            </div>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        {/* Optional instructions */}
        <div className="mt-5">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Additional Context <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Grade 10 Biology, focus on exam strategy..."
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-5">
          <button
            onClick={handleAnalyze}
            disabled={!file || state.status === 'loading'}
            className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2"
          >
            {state.status === 'loading' ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Analyzing...
              </>
            ) : (
              '🔍 Analyze Paper'
            )}
          </button>
          {(file || state.status !== 'idle') && (
            <button
              onClick={handleReset}
              className="text-slate-500 hover:text-slate-700 text-sm font-medium px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              ↩ Reset
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {state.status === 'error' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6 flex items-start gap-3">
          <span className="text-red-500 text-xl">⚠️</span>
          <div>
            <p className="font-semibold text-red-700 text-sm">Analysis Failed</p>
            <p className="text-sm text-red-600 mt-0.5">{state.message}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {state.status === 'done' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-violet-500 rounded-full"></span>
              <span className="text-sm font-semibold text-slate-700">
                Analysis: <span className="text-violet-600">{state.fileName}</span>
              </span>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(state.analysis)}
              className="text-xs text-slate-500 hover:text-violet-600 font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-violet-50 transition-colors border border-slate-200"
            >
              📋 Copy Report
            </button>
          </div>
          <div className="px-6 py-6 prose prose-sm max-w-none prose-headings:text-slate-800 prose-a:text-violet-600">
            <Streamdown>{state.analysis}</Streamdown>
          </div>
        </div>
      )}
    </div>
  )
}
