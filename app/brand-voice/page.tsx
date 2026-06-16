'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import {
  BrainCircuit, Plus, Trash2, Edit2, Check, X,
  Save, RotateCcw, Sparkles, Users, Megaphone,
  Info, Upload, FileText, Loader2, Wand2, ChevronDown, ChevronUp,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BrandVoiceSettings {
  brandGuidelines: string
  tones: string[]
  audiences: string[]
  updatedAt: string
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_TONES     = ['Urgent', 'Friendly', 'Professional', 'Exciting', 'Informative']
const DEFAULT_AUDIENCES = ['All Riders', 'Frequent Riders', 'Business Travellers', 'Airport Users', 'CBD Commuters']

const STORE = 'zp_brand_voice'

function load(): BrandVoiceSettings {
  if (typeof window === 'undefined') return defaultSettings()
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? JSON.parse(raw) : defaultSettings()
  } catch { return defaultSettings() }
}

function defaultSettings(): BrandVoiceSettings {
  return {
    brandGuidelines: '',
    tones: [...DEFAULT_TONES],
    audiences: [...DEFAULT_AUDIENCES],
    updatedAt: new Date().toISOString(),
  }
}

function persist(s: BrandVoiceSettings) {
  localStorage.setItem(STORE, JSON.stringify({ ...s, updatedAt: new Date().toISOString() }))
}

// ─── Editable Tag ─────────────────────────────────────────────────────────────

function EditableTag({
  value,
  onSave,
  onDelete,
}: {
  value: string
  onSave: (newVal: string) => void
  onDelete: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft]     = useState(value)

  const commit = () => {
    if (draft.trim() && draft.trim() !== value) onSave(draft.trim())
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1 rounded-xl px-2 py-1.5"
        style={{ border: '1.5px solid #0367FC', backgroundColor: 'rgba(3,103,252,0.06)' }}>
        <input
          autoFocus value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false) }}
          className="text-xs font-semibold outline-none bg-transparent w-32"
          style={{ color: 'var(--color-text-1)' }}
        />
        <button onClick={commit} className="p-0.5 rounded" style={{ color: '#0367FC' }}><Check size={11} /></button>
        <button onClick={() => setEditing(false)} className="p-0.5 rounded" style={{ color: 'var(--color-text-3)' }}><X size={11} /></button>
      </div>
    )
  }

  return (
    <div className="group flex items-center gap-1.5 rounded-xl px-3 py-1.5"
      style={{ backgroundColor: 'rgba(3,103,252,0.07)', border: '1px solid rgba(3,103,252,0.15)' }}>
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-1)' }}>{value}</span>
      <button onClick={() => { setDraft(value); setEditing(true) }}
        className="opacity-0 group-hover:opacity-100 p-0.5 rounded transition-opacity" style={{ color: '#0367FC' }}>
        <Edit2 size={10} />
      </button>
      <button onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-0.5 rounded transition-opacity" style={{ color: '#EF4444' }}>
        <Trash2 size={10} />
      </button>
    </div>
  )
}

function AddTag({ onAdd, placeholder }: { onAdd: (v: string) => void; placeholder: string }) {
  const [val, setVal]   = useState('')
  const [open, setOpen] = useState(false)

  const commit = () => {
    if (val.trim()) { onAdd(val.trim()); setVal('') }
    setOpen(false)
  }

  if (!open) return (
    <button onClick={() => setOpen(true)}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
      style={{ border: '1px dashed rgba(3,103,252,0.35)', color: '#0367FC', backgroundColor: 'rgba(3,103,252,0.04)' }}>
      <Plus size={11} /> Add
    </button>
  )

  return (
    <div className="flex items-center gap-1 rounded-xl px-2 py-1.5"
      style={{ border: '1.5px solid #0367FC', backgroundColor: 'rgba(3,103,252,0.06)' }}>
      <input autoFocus value={val} onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setOpen(false) }}
        placeholder={placeholder}
        className="text-xs font-semibold outline-none bg-transparent w-36"
        style={{ color: 'var(--color-text-1)' }} />
      <button onClick={commit} className="p-0.5 rounded" style={{ color: '#0367FC' }}><Check size={11} /></button>
      <button onClick={() => setOpen(false)} className="p-0.5 rounded" style={{ color: 'var(--color-text-3)' }}><X size={11} /></button>
    </div>
  )
}

// ─── MD Upload + AI Extraction ────────────────────────────────────────────────

function MdUploader({ onExtracted }: { onExtracted: (guidelines: string) => void }) {
  const inputRef             = useRef<HTMLInputElement>(null)
  const [dragging, setDragging]   = useState(false)
  const [mdFile, setMdFile]       = useState<{ name: string; content: string } | null>(null)
  const [preview, setPreview]     = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [done, setDone]           = useState(false)

  const readFile = (file: File) => {
    if (!file.name.endsWith('.md') && !file.name.endsWith('.txt')) {
      setError('Only .md or .txt files are supported')
      return
    }
    setError(null)
    setDone(false)
    const reader = new FileReader()
    reader.onload = e => setMdFile({ name: file.name, content: (e.target?.result as string) ?? '' })
    reader.readAsText(file)
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) readFile(file)
  }, [])

  const extractWithAI = async () => {
    if (!mdFile) return
    setExtracting(true)
    setError(null)
    try {
      const ollamaModel = typeof window !== 'undefined'
        ? (localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest')
        : 'gemma4:latest'
      const ollamaUrl = 'http://localhost:11434'

      const prompt = `You are a brand strategist. Read the following brand document and extract a concise set of AI writing guidelines.

Output ONLY plain text — no JSON, no markdown headers, no bullet symbols. Write it as a direct instruction guide the AI can follow when writing marketing copy. Cover: brand voice/personality, language rules, things to always include, things to avoid, and CTA style. Keep it under 300 words.

BRAND DOCUMENT:
${mdFile.content.slice(0, 8000)}`

      const res = await fetch(`${ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          stream: false,
          messages: [
            { role: 'system', content: 'You extract brand voice guidelines from documents. Output only plain text instructions. No JSON. No markdown formatting.' },
            { role: 'user', content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(90_000),
      })

      if (!res.ok) throw new Error(`Ollama error ${res.status}`)
      const data = await res.json()
      const extracted = (data.message?.content ?? '').trim()
      if (!extracted) throw new Error('AI returned empty response')

      onExtracted(extracted)
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed — is Ollama running?')
    } finally {
      setExtracting(false)
    }
  }

  const useRaw = () => {
    if (!mdFile) return
    onExtracted(mdFile.content)
    setDone(true)
  }

  const clear = () => {
    setMdFile(null)
    setError(null)
    setDone(false)
    setPreview(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      {!mdFile ? (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative rounded-2xl cursor-pointer transition-all"
          style={{
            border: `2px dashed ${dragging ? '#0367FC' : 'var(--color-border)'}`,
            backgroundColor: dragging ? 'rgba(3,103,252,0.04)' : 'var(--color-surface-2)',
            padding: '28px 20px',
          }}>
          <input ref={inputRef} type="file" accept=".md,.txt" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) readFile(f) }} />
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: dragging ? 'rgba(3,103,252,0.12)' : 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <Upload size={20} style={{ color: dragging ? '#0367FC' : 'var(--color-text-3)' }} />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>
                Drop your brand document here
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-3)' }}>
                Supports <strong>.md</strong> and <strong>.txt</strong> — brand guides, style guides, tone documents
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-xl"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-2)' }}>
              Browse File
            </span>
          </div>
        </div>
      ) : (
        /* File loaded state */
        <div className="rounded-2xl overflow-hidden"
          style={{ border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-2)' }}>
          {/* File header */}
          <div className="flex items-center justify-between px-4 py-3 border-b"
            style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
                <FileText size={14} style={{ color: '#0367FC' }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: 'var(--color-text-1)' }}>{mdFile.name}</p>
                <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                  {mdFile.content.length.toLocaleString()} chars · {mdFile.content.split('\n').length} lines
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => setPreview(!preview)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                {preview ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                {preview ? 'Hide' : 'Preview'}
              </button>
              <button onClick={clear} className="p-1.5 rounded-lg" style={{ color: 'var(--color-text-3)' }}>
                <X size={13} />
              </button>
            </div>
          </div>

          {/* Preview pane */}
          <AnimatePresence>
            {preview && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                <pre className="px-4 py-3 text-[11px] leading-relaxed overflow-auto max-h-48 whitespace-pre-wrap font-mono"
                  style={{ color: 'var(--color-text-2)' }}>
                  {mdFile.content}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action row */}
          <div className="px-4 py-3 border-t flex items-center gap-2.5"
            style={{ borderColor: 'var(--color-border)' }}>
            {done ? (
              <div className="flex items-center gap-2 flex-1">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
                  <Check size={11} style={{ color: '#0367FC' }} />
                </div>
                <span className="text-xs font-semibold" style={{ color: '#0367FC' }}>
                  Guidelines extracted — scroll down to review and edit
                </span>
              </div>
            ) : (
              <>
                <button onClick={extractWithAI} disabled={extracting}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold flex-1 justify-center transition-all disabled:opacity-60"
                  style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                  {extracting
                    ? <><Loader2 size={12} className="animate-spin" />AI is reading your document…</>
                    : <><Wand2 size={12} />Extract Brand Voice with AI</>
                  }
                </button>
                <button onClick={useRaw} disabled={extracting}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-50"
                  style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                  Use as-is
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs"
          style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#EF4444' }}>
          <X size={12} className="flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BrandVoicePage() {
  const [settings, setSettings] = useState<BrandVoiceSettings>(defaultSettings)
  const [saved, setSaved]       = useState(false)
  const [showTip, setShowTip]   = useState(false)

  useEffect(() => { setSettings(load()) }, [])

  const save = (s: BrandVoiceSettings) => {
    persist(s)
    setSettings(s)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const update = (patch: Partial<BrandVoiceSettings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    persist(next)
  }

  const resetToDefaults = () => {
    if (!confirm('Reset all tones and audiences to defaults?')) return
    save({ ...settings, tones: [...DEFAULT_TONES], audiences: [...DEFAULT_AUDIENCES] })
  }

  const addTone       = (v: string) => update({ tones: [...settings.tones, v] })
  const deleteTone    = (i: number) => { if (settings.tones.length > 1) update({ tones: settings.tones.filter((_, j) => j !== i) }) }
  const renameTone    = (i: number, v: string) => update({ tones: settings.tones.map((t, j) => j === i ? v : t) })

  const addAudience    = (v: string) => update({ audiences: [...settings.audiences, v] })
  const deleteAudience = (i: number) => { if (settings.audiences.length > 1) update({ audiences: settings.audiences.filter((_, j) => j !== i) }) }
  const renameAudience = (i: number, v: string) => update({ audiences: settings.audiences.map((a, j) => j === i ? v : a) })

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Brand Voice" />

        <main className="flex-1 p-6 max-w-3xl mx-auto w-full space-y-6">

          {/* ── Page header ────────────────────────────────────────────────── */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
                <BrainCircuit size={22} style={{ color: '#0367FC' }} />
              </div>
              <div>
                <h1 className="text-2xl font-black" style={{ color: 'var(--color-text-1)' }}>Brand Voice</h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  Train the AI with CDG&apos;s style — every campaign will reflect it
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={resetToDefaults}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold"
                style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                <RotateCcw size={12} /> Reset
              </button>
              <AnimatePresence mode="wait">
                {saved ? (
                  <motion.div key="saved"
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                    style={{ backgroundColor: 'rgba(3,103,252,0.1)', color: '#0367FC' }}>
                    <Check size={12} /> Saved
                  </motion.div>
                ) : (
                  <motion.button key="save" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={() => save(settings)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                    style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                    <Save size={12} /> Save Changes
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Upload brand document ────────────────────────────────────────── */}
          <div className="rounded-2xl p-6 space-y-4"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-2">
              <Upload size={16} style={{ color: '#0367FC' }} />
              <div>
                <p className="text-sm font-black" style={{ color: 'var(--color-text-1)' }}>Upload Brand Document</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  Upload your brand guide or style document — the AI reads it and extracts writing guidelines automatically
                </p>
              </div>
            </div>

            <MdUploader
              onExtracted={guidelines => update({ brandGuidelines: guidelines })}
            />

            <div className="flex items-start gap-2 rounded-xl px-3 py-2.5"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Info size={12} style={{ color: 'var(--color-text-3)', flexShrink: 0, marginTop: 1 }} />
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-3)' }}>
                <strong style={{ color: 'var(--color-text-2)' }}>Extract with AI</strong> — sends your document to Ollama locally and condenses it into concise AI writing rules (recommended for long brand guides).
                &nbsp;<strong style={{ color: 'var(--color-text-2)' }}>Use as-is</strong> — pastes the raw document text directly into the guidelines field.
              </p>
            </div>
          </div>

          {/* ── Brand Guidelines textarea ────────────────────────────────────── */}
          <div className="rounded-2xl p-6 space-y-4"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} style={{ color: '#0367FC' }} />
                <div>
                  <p className="text-sm font-black" style={{ color: 'var(--color-text-1)' }}>AI Brand Guidelines</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                    The AI reads this before every campaign — edit freely after uploading
                  </p>
                </div>
              </div>
              <button onClick={() => setShowTip(!showTip)}
                className="p-1.5 rounded-lg flex-shrink-0"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                <Info size={13} />
              </button>
            </div>

            <AnimatePresence>
              {showTip && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden">
                  <div className="rounded-xl p-4 text-xs leading-relaxed space-y-1.5"
                    style={{ backgroundColor: 'rgba(3,103,252,0.05)', border: '1px solid rgba(3,103,252,0.15)', color: 'var(--color-text-2)' }}>
                    <p className="font-bold" style={{ color: '#0367FC' }}>What to include:</p>
                    <p>• Brand values and personality (e.g. &quot;trusted, reliable, community-focused&quot;)</p>
                    <p>• Language rules (e.g. &quot;Use Singapore English. Avoid jargon. Max 20 words per sentence.&quot;)</p>
                    <p>• Things to always include (e.g. &quot;Always mention CDG&apos;s 50-year heritage when relevant&quot;)</p>
                    <p>• Things to avoid (e.g. &quot;Never use aggressive sales language or pressure tactics&quot;)</p>
                    <p>• CTA style (e.g. &quot;Always start CTAs with a verb: Book now, Save today, Join us&quot;)</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <textarea
              value={settings.brandGuidelines}
              onChange={e => update({ brandGuidelines: e.target.value })}
              placeholder={`Example:\n\nCDG is Singapore's most trusted transport brand with over 50 years of heritage. Our voice is warm, reliable and community-focused — we speak to Singaporeans as neighbours, not customers.\n\n• Use Singapore English (e.g. "taxi" not "cab")\n• Keep sentences short and direct — max 20 words\n• Always highlight safety, reliability and value\n• Avoid aggressive sales language — we inform, not pressure\n• CTAs should start with a verb: "Book now", "Save today", "Join us"`}
              rows={12}
              className="w-full text-sm outline-none resize-none leading-relaxed"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                border: '1px solid var(--color-border)',
                borderRadius: 12,
                padding: '14px 16px',
                color: 'var(--color-text-1)',
              }}
            />
            <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
              {settings.brandGuidelines.length.toLocaleString()} characters · Auto-saved · Sent to AI on every campaign generation
            </p>
          </div>

          {/* ── Tones of Voice ───────────────────────────────────────────────── */}
          <div className="rounded-2xl p-6 space-y-4"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-2">
              <Megaphone size={16} style={{ color: '#0367FC' }} />
              <div>
                <p className="text-sm font-black" style={{ color: 'var(--color-text-1)' }}>Tones of Voice</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  Rename or add tones — these appear in the campaign settings dropdown
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.tones.map((tone, i) => (
                <EditableTag key={`${tone}-${i}`} value={tone}
                  onSave={v => renameTone(i, v)} onDelete={() => deleteTone(i)} />
              ))}
              <AddTag onAdd={addTone} placeholder="New tone…" />
            </div>
            <div className="flex items-start gap-2 rounded-xl px-3 py-2.5"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Info size={12} style={{ color: 'var(--color-text-3)', flexShrink: 0, marginTop: 1 }} />
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-3)' }}>
                Hover to <strong style={{ color: 'var(--color-text-2)' }}>rename</strong> or <strong style={{ color: 'var(--color-text-2)' }}>delete</strong>. The AI uses the tone name verbatim in its instructions.
              </p>
            </div>
          </div>

          {/* ── Target Audiences ─────────────────────────────────────────────── */}
          <div className="rounded-2xl p-6 space-y-4"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-2">
              <Users size={16} style={{ color: '#0367FC' }} />
              <div>
                <p className="text-sm font-black" style={{ color: 'var(--color-text-1)' }}>Target Audiences</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  Rename or add audience segments — these appear in the campaign settings dropdown
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.audiences.map((aud, i) => (
                <EditableTag key={`${aud}-${i}`} value={aud}
                  onSave={v => renameAudience(i, v)} onDelete={() => deleteAudience(i)} />
              ))}
              <AddTag onAdd={addAudience} placeholder="New audience…" />
            </div>
            <div className="flex items-start gap-2 rounded-xl px-3 py-2.5"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Info size={12} style={{ color: 'var(--color-text-3)', flexShrink: 0, marginTop: 1 }} />
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-3)' }}>
                Hover to <strong style={{ color: 'var(--color-text-2)' }}>rename</strong> or <strong style={{ color: 'var(--color-text-2)' }}>delete</strong>. The AI uses the audience label to tailor messaging tone and relevance.
              </p>
            </div>
          </div>

          {/* ── AI Preview ───────────────────────────────────────────────────── */}
          <div className="rounded-2xl p-5"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: 'var(--color-text-3)' }}>
              How the AI sees your settings
            </p>
            <pre className="text-[11px] leading-relaxed whitespace-pre-wrap font-mono"
              style={{ color: 'var(--color-text-2)', backgroundColor: 'var(--color-surface-2)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--color-border)' }}>
{`Tones available: ${settings.tones.join(', ')}

Audiences available: ${settings.audiences.join(', ')}

Brand guidelines:
${settings.brandGuidelines || '(none set — upload a document or write guidelines above)'}`}
            </pre>
          </div>

        </main>
      </div>
    </div>
  )
}
