'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, Send, Copy, Check, Plus, FolderKanban,
  Paintbrush, ArrowRight, Loader2, User, X,
  ThumbsUp, ThumbsDown, History, Trash2
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = {
  tone: string
  headline: string
  body: string
  cta: string
  hashtags: string[]
}

type Message =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; variants: Variant[]; brief: string; feedback?: Record<number, 1 | -1> }

interface Session {
  id: string
  title: string
  createdAt: string
  messages: Message[]
}

interface FeedbackEntry {
  id: string; tone: string; headline: string; body: string; cta: string
  rating: 1 | -1; savedAt: string
}

interface Campaign {
  id: string; name: string; description: string
  channels: string[]; channelContent: Record<string, unknown>; createdAt: string
}

// ─── localStorage helpers ─────────────────────────────────────────────────────

const STORAGE = {
  sessions: 'zp_creative_sessions',
  feedback: 'zp_creative_feedback',
  campaigns: 'zp_campaigns',
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}
function save(key: string, val: unknown) { localStorage.setItem(key, JSON.stringify(val)) }
function loadProjects(): Campaign[] { return load<Campaign[]>(STORAGE.campaigns, []) }
function getGoodExamples() { return load<FeedbackEntry[]>(STORAGE.feedback, []).filter(f => f.rating === 1).slice(-5) }
function saveFeedback(variant: Variant, rating: 1 | -1) {
  const feedback = load<FeedbackEntry[]>(STORAGE.feedback, [])
  feedback.push({ id: `fb-${Date.now()}`, ...variant, rating, savedAt: new Date().toISOString() })
  save(STORAGE.feedback, feedback.slice(-100))
}
function addToProject(projectId: string, variant: Variant) {
  const projects = loadProjects()
  const idx = projects.findIndex(p => p.id === projectId)
  if (idx === -1) return false
  const p = projects[idx]
  if (!p.channelContent['Social Media']) {
    p.channelContent['Social Media'] = {
      headline: variant.headline, subheadline: '', bodyText: variant.body,
      cta: variant.cta, hashtags: variant.hashtags,
      sendTime: 'Peak engagement hours', estimatedReach: 'Based on campaign audience',
    }
    if (!p.channels.includes('Social Media')) p.channels.push('Social Media')
  }
  projects[idx] = p
  save(STORAGE.campaigns, projects)
  return true
}

// ─── Add to Project modal ─────────────────────────────────────────────────────

function AddToProjectModal({ variant, onClose }: { variant: Variant; onClose: () => void }) {
  const router = useRouter()
  const projects = loadProjects()
  const [selected, setSelected] = useState('')
  const [done, setDone] = useState(false)
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }} onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{ backgroundColor: 'var(--color-surface)', boxShadow: '0 24px 60px rgba(0,0,0,0.2)', border: '1px solid var(--color-border)' }}>
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#0367FC,#0255d4)', boxShadow: '0 4px 14px rgba(3,103,252,0.3)' }}>
              <FolderKanban size={16} color="#fff" />
            </div>
            <div>
              <p className="text-base font-bold" style={{ color: 'var(--color-text-1)' }}>Add to Project</p>
              <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>Pick which project gets this copy</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
            <X size={14} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-surface-2)' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--color-text-3)' }}>Adding</p>
            <p className="text-sm font-bold leading-tight" style={{ color: 'var(--color-text-1)' }}>{variant.headline}</p>
            <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--color-text-2)' }}>{variant.body}</p>
          </div>
          {!done ? (
            projects.length === 0 ? (
              <div className="text-center py-6 space-y-3">
                <p className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>No projects yet</p>
                <button onClick={() => router.push('/campaign-studio')}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold mx-auto"
                  style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                  <Plus size={13} /> Go to Campaign Studio
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {projects.map(p => (
                    <button key={p.id} onClick={() => setSelected(p.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                      style={{ backgroundColor: selected === p.id ? 'rgba(3,103,252,0.08)' : 'var(--color-surface-2)', border: `1.5px solid ${selected === p.id ? 'rgba(3,103,252,0.3)' : 'transparent'}` }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: selected === p.id ? '#0367FC' : 'var(--color-border)' }}>
                        <FolderKanban size={13} color={selected === p.id ? '#fff' : 'var(--color-text-3)'} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-1)' }}>{p.name}</p>
                        <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
                          {p.channels.length} channel{p.channels.length !== 1 ? 's' : ''} · {new Date(p.createdAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                      {selected === p.id && <Check size={14} style={{ color: '#0367FC', marginLeft: 'auto', flexShrink: 0 }} />}
                    </button>
                  ))}
                </div>
                <button onClick={() => { if (selected) { addToProject(selected, variant); setDone(true) } }}
                  disabled={!selected}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold disabled:opacity-40"
                  style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                  <Plus size={14} /> Add to Project
                </button>
              </>
            )
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto" style={{ backgroundColor: 'rgba(0,200,83,0.1)' }}>
                <Check size={26} style={{ color: 'var(--color-success)' }} />
              </div>
              <div>
                <p className="text-base font-bold" style={{ color: 'var(--color-text-1)' }}>Added successfully!</p>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-3)' }}>Added to <strong>{projects.find(p => p.id === selected)?.name}</strong></p>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>Done</button>
                <button onClick={() => router.push(`/campaign-studio?id=${selected}`)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold"
                  style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                  Open Project <ArrowRight size={13} />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Variant card ─────────────────────────────────────────────────────────────

const TONE_COLOR: Record<string, string> = { Professional: '#0367FC', Casual: '#10B981', Urgent: '#EF4444' }

function VariantCard({ variant, index, onAddToProject, onFeedback, feedback }: {
  variant: Variant; index: number
  onAddToProject: (v: Variant) => void
  onFeedback: (index: number, rating: 1 | -1) => void
  feedback?: 1 | -1
}) {
  const [copied, setCopied] = useState(false)
  const color = TONE_COLOR[variant.tone] ?? '#0367FC'
  const handleCopy = () => {
    navigator.clipboard.writeText([variant.headline, '', variant.body, '', `CTA: ${variant.cta}`, '', variant.hashtags.join(' ')].join('\n'))
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <div className="h-1" style={{ backgroundColor: color }} />
      <div className="p-5 flex flex-col gap-4 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: `${color}18`, color }}>{variant.tone}</span>
          <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg"
            style={{ color: copied ? '#0367FC' : 'var(--color-text-3)', backgroundColor: 'var(--color-surface-2)' }}>
            {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <h3 className="text-lg font-extrabold leading-snug" style={{ color: 'var(--color-text-1)' }}>{variant.headline}</h3>
        <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--color-text-2)' }}>{variant.body}</p>
        <div className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold w-fit"
          style={{ backgroundColor: color, color: '#fff' }}>{variant.cta}</div>
        {variant.hashtags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {variant.hashtags.slice(0, 5).map(tag => (
              <span key={tag} className="text-xs px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)', border: '1px solid var(--color-border)' }}>{tag}</span>
            ))}
          </div>
        )}
      </div>
      <div className="px-5 pb-5 flex gap-2">
        <button onClick={() => onFeedback(index, 1)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold flex-1 justify-center transition-all"
          style={{ backgroundColor: feedback === 1 ? 'rgba(16,185,129,0.12)' : 'var(--color-surface-2)', color: feedback === 1 ? '#10B981' : 'var(--color-text-3)', border: `1.5px solid ${feedback === 1 ? 'rgba(16,185,129,0.3)' : 'transparent'}` }}>
          <ThumbsUp size={12} /> {feedback === 1 ? 'Liked' : 'Like'}
        </button>
        <button onClick={() => onFeedback(index, -1)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold flex-1 justify-center transition-all"
          style={{ backgroundColor: feedback === -1 ? 'rgba(239,68,68,0.1)' : 'var(--color-surface-2)', color: feedback === -1 ? '#EF4444' : 'var(--color-text-3)', border: `1.5px solid ${feedback === -1 ? 'rgba(239,68,68,0.25)' : 'transparent'}` }}>
          <ThumbsDown size={12} /> {feedback === -1 ? 'Disliked' : 'Dislike'}
        </button>
        <button onClick={() => onAddToProject(variant)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all"
          style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1.5px solid var(--color-border)' }}
          onMouseEnter={e => { (e.currentTarget).style.backgroundColor = 'rgba(3,103,252,0.08)'; (e.currentTarget).style.color = '#0367FC' }}
          onMouseLeave={e => { (e.currentTarget).style.backgroundColor = 'var(--color-surface-2)'; (e.currentTarget).style.color = 'var(--color-text-2)' }}>
          <FolderKanban size={12} /> Add
        </button>
      </div>
    </motion.div>
  )
}

// ─── Chat messages ─────────────────────────────────────────────────────────────

function AssistantMessage({ msg, onAddToProject, onFeedback }: {
  msg: Extract<Message, { role: 'assistant' }>
  onAddToProject: (v: Variant) => void
  onFeedback: (msgId: string, idx: number, rating: 1 | -1) => void
}) {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
        style={{ background: 'linear-gradient(135deg,#7C3AED,#0367FC)', boxShadow: '0 4px 12px rgba(124,58,237,0.25)' }}>
        <Sparkles size={14} color="#fff" />
      </div>
      <div className="flex-1 min-w-0 space-y-4">
        <p className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>
          3 variants for <span style={{ color: 'var(--color-text-1)' }}>"{msg.brief.slice(0, 55)}{msg.brief.length > 55 ? '…' : ''}"</span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {msg.variants.map((v, i) => (
            <VariantCard key={i} variant={v} index={i}
              onAddToProject={onAddToProject}
              onFeedback={(idx, rating) => onFeedback(msg.id, idx, rating)}
              feedback={msg.feedback?.[i]} />
          ))}
        </div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg,#7C3AED,#0367FC)' }}>
        <Sparkles size={14} color="#fff" />
      </div>
      <div className="flex items-center gap-1.5 px-5 py-3.5 rounded-2xl rounded-tl-sm"
        style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
        {[0, 1, 2].map(i => (
          <motion.div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--color-text-3)' }}
            animate={{ y: [0, -6, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
        ))}
      </div>
    </div>
  )
}

// ─── History sidebar ──────────────────────────────────────────────────────────

function HistorySidebar({ sessions, currentId, onSelect, onDelete, onNew }: {
  sessions: Session[]; currentId: string
  onSelect: (s: Session) => void; onDelete: (id: string) => void; onNew: () => void
}) {
  return (
    <motion.div
      initial={{ width: 0, opacity: 0 }} animate={{ width: 260, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex-shrink-0 overflow-hidden border-r flex flex-col"
      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
      <div className="p-4">
        <button onClick={onNew} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold"
          style={{ backgroundColor: '#0367FC', color: '#fff', boxShadow: '0 4px 14px rgba(3,103,252,0.25)' }}>
          <Plus size={14} /> New Chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {sessions.length === 0 ? (
          <p className="text-xs text-center py-8" style={{ color: 'var(--color-text-3)' }}>No history yet</p>
        ) : (
          sessions.slice().reverse().map(s => (
            <div key={s.id} onClick={() => onSelect(s)}
              className="group flex items-start gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
              style={{ backgroundColor: s.id === currentId ? 'var(--color-surface-2)' : 'transparent' }}>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-snug truncate" style={{ color: 'var(--color-text-1)' }}>{s.title}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  {new Date(s.createdAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <button onClick={e => { e.stopPropagation(); onDelete(s.id) }}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-opacity"
                style={{ color: 'var(--color-text-3)' }}>
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </motion.div>
  )
}

// ─── Suggestions ──────────────────────────────────────────────────────────────

const SUGGESTIONS = [
  'Drive bookings during F1 race weekend — target tourists arriving at Changi Airport',
  'Promote CDG taxis during National Day with a Singapore-proud message',
  'Increase Zig app downloads among young CBD professionals',
  'Boost taxi demand on rainy days with a flat-fare real-time push',
]

// ─── Main page ─────────────────────────────────────────────────────────────────

export default function CreativeStudioPage() {
  const [historyOpen, setHistoryOpen] = useState(false)
  const [sessions, setSessions] = useState<Session[]>([])
  const [currentSessionId, setCurrentSessionId] = useState(() => `s-${Date.now()}`)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [addModal, setAddModal] = useState<Variant | null>(null)
  const [likedCount, setLikedCount] = useState(0)

  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setSessions(load<Session[]>(STORAGE.sessions, []))
    setLikedCount(getGoodExamples().length)
    // Pre-fill from Competitor Intelligence "Launch" button
    const prefill = sessionStorage.getItem('zp_prefill_brief')
    if (prefill) {
      sessionStorage.removeItem('zp_prefill_brief')
      setTimeout(() => send(prefill), 100)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (messages.length === 0) return
    const title = messages.find(m => m.role === 'user')?.text?.slice(0, 50) || 'New chat'
    const session: Session = { id: currentSessionId, title, createdAt: new Date().toISOString(), messages }
    setSessions(prev => {
      const updated = [...prev.filter(s => s.id !== currentSessionId), session]
      save(STORAGE.sessions, updated)
      return updated
    })
  }, [messages, currentSessionId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`
  }

  const send = useCallback(async (text = input) => {
    const brief = text.trim()
    if (!brief || loading) return
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setError(null)
    setMessages(prev => [...prev, { id: `u-${Date.now()}`, role: 'user' as const, text: brief }])
    setLoading(true)
    try {
      const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
      const goodExamples = getGoodExamples()
      const res = await fetch('/api/creative/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-ollama-model': ollamaModel },
        body: JSON.stringify({ brief, brand: 'ComfortDelGro', platforms: ['Social Media', 'Push Notification', 'Email'], goodExamples }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setMessages(prev => [...prev, { id: `a-${Date.now()}`, role: 'assistant' as const, variants: data.variants ?? [], brief, feedback: {} }])
    } catch (err) {
      setError(String(err).replace('Error: ', ''))
    } finally {
      setLoading(false)
    }
  }, [input, loading])

  const handleFeedback = (msgId: string, variantIdx: number, rating: 1 | -1) => {
    setMessages(prev => prev.map(m => {
      if (m.role !== 'assistant' || m.id !== msgId) return m
      const existing = m.feedback?.[variantIdx]
      const newRating = existing === rating ? undefined : rating
      const feedback = { ...m.feedback }
      if (newRating === undefined) delete feedback[variantIdx]
      else { feedback[variantIdx] = newRating; saveFeedback(m.variants[variantIdx], newRating) }
      return { ...m, feedback }
    }))
    setLikedCount(getGoodExamples().length)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const startNewChat = () => { setCurrentSessionId(`s-${Date.now()}`); setMessages([]); setError(null) }
  const loadSession = (s: Session) => { setCurrentSessionId(s.id); setMessages(s.messages); setError(null) }
  const deleteSession = (id: string) => {
    setSessions(prev => { const updated = prev.filter(s => s.id !== id); save(STORAGE.sessions, updated); return updated })
    if (id === currentSessionId) startNewChat()
  }

  const isEmpty = messages.length === 0 && !loading

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0" style={{ height: '100vh' }}>
        <TopBar title="Creative Studio" />

        {/* Sub-header bar */}
        <div className="flex items-center gap-2 px-4 border-b flex-shrink-0"
          style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', height: 48 }}>
          <button onClick={() => setHistoryOpen(o => !o)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
            style={{ backgroundColor: historyOpen ? 'rgba(3,103,252,0.1)' : 'transparent', color: historyOpen ? '#0367FC' : 'var(--color-text-3)' }}>
            <History size={15} />
          </button>
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>
            {historyOpen ? 'Chat History' : 'Creative Chat'}
          </span>
          <div className="flex-1" />
          {sessions.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
              {sessions.length} saved
            </span>
          )}
          {likedCount > 0 && (
            <span className="text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1.5"
              style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10B981' }}>
              <ThumbsUp size={10} /> AI learning from {likedCount} like{likedCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Content row */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <AnimatePresence>
            {historyOpen && (
              <HistorySidebar sessions={sessions} currentId={currentSessionId}
                onSelect={s => { loadSession(s); setHistoryOpen(false) }}
                onDelete={deleteSession} onNew={() => { startNewChat(); setHistoryOpen(false) }} />
            )}
          </AnimatePresence>

          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {/* Chat scroll area */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence>
                {isEmpty && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center min-h-full px-6 py-20 text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                      style={{ background: 'linear-gradient(135deg,#7C3AED,#0367FC)', boxShadow: '0 8px 24px rgba(124,58,237,0.25)' }}>
                      <Paintbrush size={28} color="#fff" />
                    </div>
                    <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-1)' }}>Creative Studio</h2>
                    <p className="text-base mb-10" style={{ color: 'var(--color-text-3)', maxWidth: 440 }}>
                      Describe your campaign idea — get 3 AI-written variants. Like the ones you love to teach the AI your style.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                      {SUGGESTIONS.map(s => (
                        <button key={s} onClick={() => send(s)}
                          className="text-left px-5 py-4 rounded-2xl text-sm font-medium transition-all"
                          style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)', color: 'var(--color-text-2)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
                          onMouseEnter={e => { (e.currentTarget).style.borderColor = 'rgba(3,103,252,0.3)'; (e.currentTarget).style.color = 'var(--color-text-1)' }}
                          onMouseLeave={e => { (e.currentTarget).style.borderColor = 'var(--color-border)'; (e.currentTarget).style.color = 'var(--color-text-2)' }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!isEmpty && (
                <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
                  {messages.map(msg =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className="flex justify-end gap-3">
                        <div className="max-w-[70%] px-5 py-3.5 rounded-2xl rounded-tr-sm"
                          style={{ backgroundColor: '#0367FC', color: '#fff', boxShadow: '0 4px 14px rgba(3,103,252,0.25)' }}>
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
                          style={{ backgroundColor: 'var(--color-surface-2)', border: '1.5px solid var(--color-border)' }}>
                          <User size={14} style={{ color: 'var(--color-text-2)' }} />
                        </div>
                      </div>
                    ) : (
                      <AssistantMessage key={msg.id} msg={msg}
                        onAddToProject={v => setAddModal(v)} onFeedback={handleFeedback} />
                    )
                  )}
                  {loading && <TypingIndicator />}
                  {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: 'rgba(239,68,68,0.1)' }}>
                        <span style={{ color: '#EF4444', fontWeight: 700 }}>!</span>
                      </div>
                      <div className="px-5 py-3.5 rounded-2xl rounded-tl-sm text-sm"
                        style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                        {error} — make sure Ollama is running.
                      </div>
                    </motion.div>
                  )}
                  <div ref={bottomRef} />
                </div>
              )}
            </div>

            {/* Input bar */}
            <div className="flex-shrink-0 border-t px-4 py-4"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: '0 -4px 20px rgba(0,0,0,0.04)' }}>
              <div className="max-w-3xl mx-auto">
                <div className="flex items-end gap-3 px-4 py-3 rounded-2xl transition-all"
                  style={{ backgroundColor: 'var(--color-surface-2)', border: '1.5px solid var(--color-border)' }}
                  onFocusCapture={e => { (e.currentTarget as HTMLElement).style.borderColor = '#0367FC'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 3px rgba(3,103,252,0.12)' }}
                  onBlurCapture={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)'; (e.currentTarget as HTMLElement).style.boxShadow = '' }}>
                  <textarea ref={textareaRef} value={input} onChange={handleInput} onKeyDown={handleKeyDown}
                    placeholder="Describe your campaign — audience, goal, key message…" rows={1}
                    className="flex-1 bg-transparent outline-none resize-none text-base leading-relaxed py-0.5"
                    style={{ color: 'var(--color-text-1)', maxHeight: 160 }} />
                  <button onClick={() => send()} disabled={!input.trim() || loading}
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40"
                    style={{ backgroundColor: input.trim() && !loading ? '#0367FC' : 'var(--color-border)', color: '#fff', boxShadow: input.trim() && !loading ? '0 4px 14px rgba(3,103,252,0.3)' : 'none' }}>
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
                  </button>
                </div>
                <p className="text-xs text-center mt-2" style={{ color: 'var(--color-text-3)' }}>
                  <kbd className="px-1.5 py-0.5 rounded text-[10px]" style={{ backgroundColor: 'var(--color-border)' }}>Enter</kbd> to send ·{' '}
                  <kbd className="px-1.5 py-0.5 rounded text-[10px]" style={{ backgroundColor: 'var(--color-border)' }}>Shift+Enter</kbd> for new line
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {addModal && <AddToProjectModal variant={addModal} onClose={() => setAddModal(null)} />}
      </AnimatePresence>
    </div>
  )
}
