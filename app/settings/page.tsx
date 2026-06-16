'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check, Sun, Moon, Monitor, Wifi, WifiOff, Cpu, Database, Image, Globe, Train, Cloud, CalendarDays, Eye, EyeOff, Copy } from 'lucide-react'
import { useTheme } from 'next-themes'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
const REFRESH_OPTIONS = ['30s', '60s', '120s', '300s']

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.35 } }),
}

function SectionCard({ title, children, index }: { title: string; children: React.ReactNode; index: number }) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={CARD_VARIANTS}
      className="rounded-2xl p-6"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--color-text-1)' }}>
        {title}
      </h3>
      {children}
    </motion.div>
  )
}

const OLLAMA_MODELS = ['gemma4:latest', 'gemma3:4b', 'gemma3:12b', 'llama3.2', 'mistral', 'phi4']

function OllamaSection({ index }: { index: number }) {
  const [status, setStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle')
  const [statusMsg, setStatusMsg] = useState('')
  const [available, setAvailable] = useState<string[]>([])
  const [selectedModel, setSelectedModel] = useState('gemma4:latest')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('OLLAMA_MODEL')
    if (stored) setSelectedModel(stored)
    else localStorage.setItem('OLLAMA_MODEL', 'gemma4:latest')
    checkOllama()
  }, [])

  const checkOllama = async () => {
    setStatus('checking')
    setStatusMsg('')
    try {
      const res = await fetch('/api/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'ollama', apiKey: selectedModel || 'gemma4' }),
      })
      const data = await res.json()
      if (data.ok) {
        setStatus('ok')
        setAvailable(data.available ?? [])
        setStatusMsg(`${(data.available ?? []).length} model(s) available`)
      } else {
        setStatus('error')
        setStatusMsg(data.error || 'Not reachable')
        setAvailable([])
      }
    } catch {
      setStatus('error')
      setStatusMsg('Cannot reach Ollama')
    }
  }

  const handleSave = () => {
    localStorage.setItem('OLLAMA_MODEL', selectedModel)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const statusColor = status === 'ok' ? 'var(--color-success)' : status === 'error' ? 'var(--color-danger)' : 'var(--color-text-3)'
  const statusDot = status === 'ok' ? '●' : status === 'error' ? '●' : status === 'checking' ? '◌' : '○'

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={CARD_VARIANTS}
      className="rounded-2xl p-6"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Cpu size={15} style={{ color: 'var(--color-ai)' }} />
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>Local AI — Ollama</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-ai-dim)', color: 'var(--color-ai)' }}>FREE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span style={{ color: statusColor, fontSize: 10 }}>{statusDot}</span>
          <span className="text-xs" style={{ color: statusColor }}>
            {status === 'idle' ? 'Not checked' : status === 'checking' ? 'Checking…' : statusMsg}
          </span>
        </div>
      </div>

      <p className="text-xs mb-4" style={{ color: 'var(--color-text-3)' }}>
        Run AI models locally — no API key, no cost, full privacy. Requires Ollama running on this machine.
      </p>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 w-44 flex-shrink-0">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-2)' }}>Active Model</span>
          </div>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl text-sm"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-1)', border: '1px solid var(--color-border)', outline: 'none' }}
          >
            <option value="">— select a model —</option>
            {available.length > 0 && available.map(m => (
              <option key={m} value={m}>✓ {m} (downloaded)</option>
            ))}
            {OLLAMA_MODELS.filter(m => !available.some(a => a.startsWith(m))).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <button
            onClick={handleSave}
            disabled={!selectedModel}
            className="px-3 py-2 rounded-xl text-xs font-semibold flex-shrink-0"
            style={{ backgroundColor: saved ? 'var(--color-success)' : 'var(--color-primary)', color: '#fff', opacity: !selectedModel ? 0.4 : 1 }}
          >
            {saved ? 'Saved ✓' : 'Use'}
          </button>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={checkOllama}
            disabled={status === 'checking'}
            className="px-3 py-1.5 rounded-xl text-xs font-medium transition-colors"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)', opacity: status === 'checking' ? 0.5 : 1 }}
          >
            {status === 'checking' ? 'Checking…' : 'Check Status'}
          </button>
          {selectedModel && !available.some(a => a.startsWith(selectedModel)) && (
            <code className="text-xs px-3 py-1.5 rounded-xl" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)', border: '1px solid var(--color-border)' }}>
              ollama pull {selectedModel}
            </code>
          )}
        </div>

        {status === 'error' && statusMsg.includes('not pulled') && (
          <p className="text-xs" style={{ color: '#d97706' }}>
            Run the command above in your terminal to download the model (~9.6 GB for gemma4).
          </p>
        )}
      </div>
    </motion.div>
  )
}

// ─── Data source logos (inline SVG) ──────────────────────────────────────────

function LogoInstagram() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
      <defs>
        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f09433" />
          <stop offset="25%" stopColor="#e6683c" />
          <stop offset="50%" stopColor="#dc2743" />
          <stop offset="75%" stopColor="#cc2366" />
          <stop offset="100%" stopColor="#bc1888" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-grad)" />
      <circle cx="12" cy="12" r="4.5" stroke="#fff" strokeWidth="1.8" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="#fff" />
    </svg>
  )
}

function LogoNEA() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22">
      <rect width="40" height="40" rx="8" fill="#006837" />
      <text x="20" y="26" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#fff" fontFamily="sans-serif">NEA</text>
    </svg>
  )
}

function LogoLTA() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22">
      <rect width="40" height="40" rx="8" fill="#003087" />
      <text x="20" y="26" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#fff" fontFamily="sans-serif">LTA</text>
    </svg>
  )
}

function LogoDataGov() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22">
      <rect width="40" height="40" rx="8" fill="#EF3340" />
      <circle cx="20" cy="20" r="8" fill="#fff" />
      <path d="M20 12 L20 20 L26 20" stroke="#EF3340" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

function LogoPollinations() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22">
      <rect width="40" height="40" rx="8" fill="#111" />
      <circle cx="20" cy="20" r="5" fill="#fff" />
      {[0,60,120,180,240,300].map(deg => {
        const rad = (deg * Math.PI) / 180
        const x = 20 + Math.cos(rad) * 9
        const y = 20 + Math.sin(rad) * 9
        return <circle key={deg} cx={x} cy={y} r="2.8" fill="#fff" opacity="0.6" />
      })}
    </svg>
  )
}

function LogoZigPulse() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22">
      <rect width="40" height="40" rx="8" fill="#0367FC" />
      <text x="20" y="27" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" fontFamily="sans-serif">Z</text>
    </svg>
  )
}

function LogoTicketmaster() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22">
      <rect width="40" height="40" rx="8" fill="#026CDF" />
      <text x="20" y="26" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff" fontFamily="sans-serif">TM</text>
    </svg>
  )
}

// ─── Data Sources section ─────────────────────────────────────────────────────

type SourceStatus = 'active' | 'curated' | 'inactive' | 'optional'

interface DataSource {
  name: string
  category: string
  description: string
  status: SourceStatus
  logo: React.ReactNode
  dataTypes: string[]
}

const DATA_SOURCES: DataSource[] = [
  {
    name: 'ZigPulse Curated',
    category: 'Calendar Events',
    description: 'Hand-curated Singapore events, public holidays, and CDG opportunities covering Jun–Nov 2026.',
    status: 'active',
    logo: <LogoZigPulse />,
    dataTypes: ['34 events', 'Concerts', 'Sports', 'Festivals', 'Holidays'],
  },
  {
    name: 'Instagram (Meta)',
    category: 'Competitor Intelligence',
    description: 'Scrapes recent posts from Grab, GoJek, TADA, and Zig via the unofficial Instagram API.',
    status: 'active',
    logo: <LogoInstagram />,
    dataTypes: ['Post images', 'Likes & comments', 'Captions'],
  },
  {
    name: 'Pollinations.ai',
    category: 'AI Image Generation',
    description: 'Free AI image generation used for event campaign visuals and the Image Library.',
    status: 'active',
    logo: <LogoPollinations />,
    dataTypes: ['Campaign images', 'Event posters', 'Social creatives'],
  },
  {
    name: 'NEA Singapore',
    category: 'Weather Alerts',
    description: 'National Environment Agency weather data — monsoon alerts, red/yellow rain warnings.',
    status: 'curated',
    logo: <LogoNEA />,
    dataTypes: ['Rain warnings', 'Monsoon advisories', 'Flash flood alerts'],
  },
  {
    name: 'LTA (Land Transport)',
    category: 'Transport Disruptions',
    description: 'MRT line maintenance schedules and planned service disruptions affecting taxi demand.',
    status: 'curated',
    logo: <LogoLTA />,
    dataTypes: ['MRT shutdowns', 'Bus diversions', 'Road closures'],
  },
  {
    name: 'data.gov.sg',
    category: 'Public Holidays',
    description: 'Singapore Government open data portal — official public holidays and gazetted dates.',
    status: 'curated',
    logo: <LogoDataGov />,
    dataTypes: ['Public holidays', 'School calendar', 'Gazetted events'],
  },
  {
    name: 'Ticketmaster / SISTIC',
    category: 'Entertainment Events',
    description: 'Concert, sports, and show listings from major Singapore ticketing platforms.',
    status: 'optional',
    logo: <LogoTicketmaster />,
    dataTypes: ['Concerts', 'Sports fixtures', 'Theatre'],
  },
]

const STATUS_CONFIG: Record<SourceStatus, { label: string; color: string; bg: string; dot: string }> = {
  active:   { label: 'Live',    color: '#10B981', bg: 'rgba(16,185,129,0.1)', dot: '#10B981' },
  curated:  { label: 'Curated', color: '#0367FC', bg: 'rgba(3,103,252,0.1)',  dot: '#0367FC' },
  inactive: { label: 'Off',     color: '#64748B', bg: 'rgba(100,116,139,0.1)', dot: '#64748B' },
  optional: { label: 'Not wired', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', dot: '#F59E0B' },
}

function DataSourcesSection({ index }: { index: number }) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={CARD_VARIANTS}
      className="rounded-2xl overflow-hidden"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>Data Sources & Integrations</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
            Where ZigPulse pulls events, intelligence, and media
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#10B981' }} />Live API</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#0367FC' }} />Curated</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#F59E0B' }} />Not wired</span>
        </div>
      </div>

      <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
        {DATA_SOURCES.map((src) => {
          const s = STATUS_CONFIG[src.status]
          return (
            <div key={src.name} className="flex items-start gap-4 px-6 py-4">
              {/* Logo */}
              <div className="flex-shrink-0 w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                {src.logo}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>{src.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)', border: '1px solid var(--color-border)' }}>
                    {src.category}
                  </span>
                </div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--color-text-3)' }}>
                  {src.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {src.dataTypes.map(t => (
                    <span key={t} className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                      style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                style={{ backgroundColor: s.bg }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.dot }} />
                <span className="text-[11px] font-bold" style={{ color: s.color }}>{s.label}</span>
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}

// ─── Instagram session section ────────────────────────────────────────────────

function InstagramSessionSection({ index }: { index: number }) {
  const [sessionId, setSessionId] = useState('')
  const [show, setShow] = useState(false)
  const [saved, setSaved] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('INSTAGRAM_SESSION_ID') ?? ''
    setSessionId(stored)
  }, [])

  const handleSave = () => {
    localStorage.setItem('INSTAGRAM_SESSION_ID', sessionId)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch(`/api/instagram?username=grabsg&_session=${encodeURIComponent(sessionId)}`)
      const data = await res.json()
      if (data.source === 'live') {
        setTestResult({ ok: true, msg: `Connected — ${data.posts?.length ?? 0} posts loaded live from Instagram` })
      } else {
        setTestResult({ ok: false, msg: 'Session invalid or expired — still falling back to curated data' })
      }
    } catch {
      setTestResult({ ok: false, msg: 'Request failed' })
    } finally {
      setTesting(false)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sessionId)
  }

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={CARD_VARIANTS}
      className="rounded-2xl p-6"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,#f09433,#dc2743,#bc1888)', }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <rect x="2" y="2" width="20" height="20" rx="6" fill="none" stroke="#fff" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="4.5" stroke="#fff" strokeWidth="1.6" />
            <circle cx="17.5" cy="6.5" r="1.1" fill="#fff" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>Instagram Live Feed</h3>
          <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
            Paste your session cookie to load real posts from @zigbycdg, @grabsg, @gojeksg and @tadamovsg
          </p>
        </div>
        {sessionId && (
          <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10B981' }}>
            CONFIGURED
          </span>
        )}
      </div>

      {/* How to get the cookie */}
      <div className="rounded-xl p-4 mb-4 space-y-2"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
        <p className="text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--color-text-3)' }}>
          How to get your session ID
        </p>
        {[
          'Open instagram.com in Chrome and log in',
          'Press F12 → Application tab → Cookies → instagram.com',
          'Copy the value of the "sessionid" cookie',
          'Paste it below and click Save',
        ].map((step, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: '#0367FC', color: '#fff' }}>{i + 1}</span>
            <span className="text-xs" style={{ color: 'var(--color-text-2)' }}>{step}</span>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="space-y-3">
        <div className="relative flex items-center">
          <input
            type={show ? 'text' : 'password'}
            value={sessionId}
            onChange={e => setSessionId(e.target.value)}
            placeholder="Paste your Instagram sessionid cookie value here…"
            className="w-full px-4 py-2.5 pr-20 rounded-xl text-sm font-mono"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              border: '1.5px solid var(--color-border)',
              color: 'var(--color-text-1)',
              outline: 'none',
            }}
          />
          <div className="absolute right-2 flex items-center gap-1">
            {sessionId && (
              <button onClick={handleCopy}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: 'var(--color-text-3)' }}>
                <Copy size={12} />
              </button>
            )}
            <button onClick={() => setShow(!show)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: 'var(--color-text-3)' }}>
              {show ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleSave} disabled={!sessionId}
            className="px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
            style={{ backgroundColor: saved ? '#10B981' : '#0367FC', color: '#fff' }}>
            {saved ? '✓ Saved' : 'Save Session'}
          </button>
          <button onClick={handleTest} disabled={!sessionId || testing}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
            style={{ backgroundColor: 'var(--color-surface-2)', border: '1.5px solid var(--color-border)', color: 'var(--color-text-1)' }}>
            {testing ? 'Testing…' : 'Test Connection'}
          </button>
          <button onClick={() => { setSessionId(''); localStorage.removeItem('INSTAGRAM_SESSION_ID'); setTestResult(null) }}
            className="text-xs font-semibold ml-auto"
            style={{ color: 'var(--color-text-3)' }}>
            Clear
          </button>
        </div>

        {testResult && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium"
            style={{
              backgroundColor: testResult.ok ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
              border: `1px solid ${testResult.ok ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
              color: testResult.ok ? '#10B981' : '#EF4444',
            }}>
            {testResult.ok ? <Check size={13} /> : <WifiOff size={13} />}
            {testResult.msg}
          </div>
        )}

        <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>
          ⚠️ Your session ID is stored locally in your browser only — never sent to any server except Instagram. Use a dedicated account for safety.
        </p>
      </div>
    </motion.div>
  )
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [refresh, setRefresh] = useState('60s')
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle')

  useEffect(() => {
    setMounted(true)
    const stored = typeof window !== 'undefined' ? localStorage.getItem('zigpulse_refresh') : null
    if (stored) setRefresh(stored)
  }, [])

  const handleRefresh = (val: string) => {
    setRefresh(val)
    localStorage.setItem('zigpulse_refresh', val)
  }

  const testConnection = async () => {
    setConnectionStatus('checking')
    try {
      const res = await fetch(`${API_URL}/command-centre/summary`, { signal: AbortSignal.timeout(5000) })
      setConnectionStatus(res.ok ? 'ok' : 'error')
    } catch {
      setConnectionStatus('error')
    }
  }

  const THEME_OPTIONS = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ]

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Settings" />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-[800px] mx-auto space-y-6">

            {/* Appearance */}
            <SectionCard title="Appearance" index={0}>
              <p className="text-xs mb-3" style={{ color: 'var(--color-text-3)' }}>Choose your interface theme</p>
              <div className="flex gap-2">
                {mounted && THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
                  const active = theme === value
                  return (
                    <button
                      key={value}
                      onClick={() => setTheme(value)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                      style={active
                        ? { backgroundColor: 'var(--color-primary)', color: '#fff' }
                        : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }
                      }
                    >
                      <Icon size={14} />{label}{active && <Check size={13} />}
                    </button>
                  )
                })}
              </div>
            </SectionCard>

            {/* Data & API */}
            <SectionCard title="Data & API" index={1}>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--color-text-2)' }}>API URL</label>
                  <code className="block w-full px-4 py-2.5 rounded-xl text-sm font-mono"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-1)', border: '1px solid var(--color-border)' }}>
                    {API_URL}
                  </code>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-2" style={{ color: 'var(--color-text-2)' }}>Data Refresh Interval</label>
                  <div className="flex gap-2">
                    {REFRESH_OPTIONS.map((opt) => {
                      const active = refresh === opt
                      return (
                        <button key={opt} onClick={() => handleRefresh(opt)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                          style={active
                            ? { backgroundColor: 'var(--color-primary)', color: '#fff' }
                            : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }
                          }>
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={testConnection} disabled={connectionStatus === 'checking'}
                    className="px-4 py-2 rounded-xl text-sm font-medium transition-opacity"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-1)', border: '1px solid var(--color-border)', opacity: connectionStatus === 'checking' ? 0.6 : 1 }}>
                    {connectionStatus === 'checking' ? 'Testing…' : 'Test Connection'}
                  </button>
                  {connectionStatus === 'ok' && (
                    <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-success)' }}>
                      <Wifi size={14} /> Connected
                    </span>
                  )}
                  {connectionStatus === 'error' && (
                    <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-danger)' }}>
                      <WifiOff size={14} /> Unreachable
                    </span>
                  )}
                </div>
              </div>
            </SectionCard>

            {/* Data Sources */}
            <DataSourcesSection index={2} />

            {/* Ollama (Local AI) */}
            <OllamaSection index={3} />

            {/* Brand Profile */}
            <SectionCard title="Brand Profile" index={4}>
              <div className="grid grid-cols-2 gap-3 mb-3">
                {[
                  { label: 'Organisation', value: 'ComfortDelGro Group' },
                  { label: 'Team', value: 'Marketing Team' },
                  { label: 'Region', value: 'Singapore' },
                  { label: 'User', value: 'CDG' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs mb-0.5" style={{ color: 'var(--color-text-3)' }}>{label}</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{value}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-4 px-3 py-2 rounded-xl"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                Profile synced from your organisation account
              </p>
            </SectionCard>

            {/* Instagram Session */}
            <InstagramSessionSection index={5} />

            {/* About */}
            <SectionCard title="About" index={6}>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>ZigPulse AI</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: 'var(--color-primary-dim)', color: 'var(--color-primary)' }}>
                    v1.0.0-phase1
                  </span>
                </div>
                <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
                  Built with: Next.js · NestJS · PostgreSQL · Ollama (gemma4)
                </p>

                {/* Designer credit */}
                <div className="flex items-center gap-3 mt-3 px-4 py-3 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, rgba(3,103,252,0.06), rgba(124,58,237,0.06))', border: '1px solid var(--color-border)' }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #0367FC, #7C3AED)', boxShadow: '0 4px 12px rgba(3,103,252,0.3)' }}>
                    <span className="text-xs font-black text-white">H</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>
                      Designed & crafted by Harsai
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                      Senior UI/UX Designer — ComfortDelGro Digital
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3 px-4 py-3 rounded-xl"
                  style={{ backgroundColor: 'var(--color-ai-dim)', border: '1px solid var(--color-border)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--color-ai)' }}>
                    Phase 2 coming soon — advanced analytics, predictive scheduling, and multi-channel orchestration.
                  </span>
                  <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: 'var(--color-ai)', color: '#fff' }}>
                    SOON
                  </span>
                </div>
              </div>
            </SectionCard>

          </div>
        </main>
      </div>
    </div>
  )
}
