'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { api } from '@/lib/api'
import type { Opportunity, OpportunityType } from '@/lib/types'
import { STATIC_OPPORTUNITIES } from '@/lib/static-data'
import {
  CloudRain, CalendarDays, Train, Sparkles, Users, ArrowRight,
  Search, X, MapPin, Clock, Wand2, Zap, Globe, Home, TrendingUp,
  FolderKanban, Check, Plus, ChevronDown, ChevronUp, ImageIcon,
  Target, BarChart3, AlertTriangle, Lightbulb, Timer, ChevronRight,
  Paintbrush,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import type { LibraryImage } from '@/app/image-library/page'

// ─── Project creation helpers ─────────────────────────────────────────────────

function saveProject(opts: {
  name: string
  description: string
  assets: string[]
  opp: { id: string; title: string; type: string }
}): string {
  const STORE = 'zp_campaigns'
  let list: unknown[] = []
  try { list = JSON.parse(localStorage.getItem(STORE) ?? '[]') } catch { list = [] }

  // If project already exists for this opp, return its id
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const existing = (list as any[]).find(c => c.opportunityId === opts.opp.id)
  if (existing) return existing.id

  const project = {
    id: `camp-${Date.now()}`,
    name: opts.name,
    description: opts.description,
    assets: opts.assets,
    opportunityId: opts.opp.id,
    opportunityTitle: opts.opp.title,
    opportunityType: opts.opp.type,
    tone: 'Urgent',
    audience: 'All Riders',
    channels: ['Push Notification', 'Email Campaign', 'Social Media'],
    channelContent: {},
    posters: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem(STORE, JSON.stringify([project, ...list]))
  return project.id
}

// ─── Create Project Modal ─────────────────────────────────────────────────────

function CreateProjectModal({
  opp,
  onClose,
  onCreated,
}: {
  opp: Opportunity
  onClose: () => void
  onCreated: (id: string) => void
}) {
  const [name, setName]           = useState(opp.title)
  const [description, setDesc]    = useState(opp.suggestedCampaign ?? '')
  const [assets, setAssets]       = useState<string[]>([])
  const [libraryImages, setLib]   = useState<LibraryImage[]>([])
  const [showAssets, setShowAssets] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('zp_image_library')
      setLib(raw ? JSON.parse(raw) : [])
    } catch { setLib([]) }
  }, [])

  const toggleAsset = (url: string) =>
    setAssets(prev => prev.includes(url) ? prev.filter(u => u !== url) : [...prev, url])

  const handleCreate = () => {
    if (!name.trim()) return
    const id = saveProject({ name: name.trim(), description: description.trim(), assets, opp: { id: opp.id, title: opp.title, type: opp.type } })
    onCreated(id)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 8 }}
        transition={{ duration: 0.18 }}
        className="rounded-2xl w-full max-w-lg overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
              <FolderKanban size={15} style={{ color: '#0367FC' }} />
            </div>
            <div>
              <h3 className="text-sm font-black" style={{ color: 'var(--color-text-1)' }}>Create Project</h3>
              <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>From opportunity · {opp.type}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg" style={{ color: 'var(--color-text-3)' }}>
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Project name */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wide block mb-1.5" style={{ color: 'var(--color-text-3)' }}>
              Project Name <span style={{ color: '#0367FC' }}>*</span>
            </label>
            <input autoFocus value={name} onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && name.trim()) handleCreate() }}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-1)' }} />
          </div>

          {/* Opportunity context chip */}
          <div className="flex items-start gap-2.5 rounded-xl px-3 py-2.5"
            style={{ backgroundColor: 'rgba(3,103,252,0.05)', border: '1px solid rgba(3,103,252,0.15)' }}>
            <Wand2 size={12} className="flex-shrink-0 mt-0.5" style={{ color: '#0367FC' }} />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide mb-0.5" style={{ color: '#0367FC' }}>Opportunity</p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-2)' }}>{opp.title}</p>
              {opp.location && (
                <p className="text-[11px] flex items-center gap-1 mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  <MapPin size={9} />{opp.location}
                </p>
              )}
            </div>
          </div>

          {/* Campaign brief */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wide block mb-1.5" style={{ color: 'var(--color-text-3)' }}>
              Campaign Brief <span className="normal-case font-normal" style={{ color: 'var(--color-text-3)' }}>(optional — helps AI generate better content)</span>
            </label>
            <textarea value={description} onChange={e => setDesc(e.target.value)}
              placeholder="Describe the campaign goal, key message, target behaviour, unique selling points…"
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none leading-relaxed"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-1)' }} />
          </div>

          {/* Digital assets */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-3)' }}>
                Digital Assets
                {assets.length > 0 && (
                  <span className="ml-2 normal-case font-bold px-1.5 py-0.5 rounded-full text-[10px]"
                    style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                    {assets.length} selected
                  </span>
                )}
              </label>
              {libraryImages.length > 0 && (
                <button onClick={() => setShowAssets(!showAssets)}
                  className="text-[11px] font-semibold flex items-center gap-1" style={{ color: '#0367FC' }}>
                  {showAssets ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  {showAssets ? 'Hide' : 'Browse Library'}
                </button>
              )}
            </div>

            {libraryImages.length === 0 ? (
              <div className="rounded-xl px-4 py-4 flex items-center gap-3 justify-center"
                style={{ backgroundColor: 'var(--color-surface-2)', border: '1px dashed var(--color-border)' }}>
                <ImageIcon size={15} style={{ color: 'var(--color-text-3)' }} />
                <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>No images in library yet — generate some in Creative Studio</p>
              </div>
            ) : (
              <AnimatePresence>
                {showAssets && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden">
                    <div className="grid grid-cols-4 gap-2 mt-2 max-h-44 overflow-y-auto pr-0.5">
                      {libraryImages.map(img => {
                        const sel = assets.includes(img.imageUrl)
                        return (
                          <button key={img.id} onClick={() => toggleAsset(img.imageUrl)}
                            className="relative rounded-xl overflow-hidden aspect-square"
                            style={{ border: sel ? '2px solid #0367FC' : '2px solid transparent' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.imageUrl} alt={img.eventTitle} className="w-full h-full object-cover" />
                            {sel && (
                              <div className="absolute inset-0 flex items-center justify-center"
                                style={{ backgroundColor: 'rgba(3,103,252,0.35)' }}>
                                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0367FC' }}>
                                  <Check size={10} color="#fff" />
                                </div>
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Selected thumbnails strip */}
            {assets.length > 0 && !showAssets && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {assets.map(url => (
                  <div key={url} className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => toggleAsset(url)}
                      className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(0,0,0,0.65)', color: '#fff' }}>
                      <X size={9} />
                    </button>
                  </div>
                ))}
                <button onClick={() => setShowAssets(true)}
                  className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-surface-2)', border: '1px dashed var(--color-border)', color: 'var(--color-text-3)' }}>
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2.5 px-6 py-4 border-t flex-shrink-0" style={{ borderColor: 'var(--color-border)' }}>
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
            Cancel
          </button>
          <button onClick={handleCreate} disabled={!name.trim()}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold disabled:opacity-40 flex items-center justify-center gap-2"
            style={{ backgroundColor: '#0367FC', color: '#fff' }}>
            <FolderKanban size={14} /> Create Project
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Project Created confirmation overlay ─────────────────────────────────────

function ProjectCreatedBanner({ onGoToStudio, onDismiss }: { onGoToStudio: () => void; onDismiss: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
      className="fixed inset-0 z-50 flex items-end justify-center pb-8 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl"
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
          <Check size={15} style={{ color: '#0367FC' }} />
        </div>
        <div className="mr-2">
          <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>Project created!</p>
          <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>Open in Campaign Studio to generate content</p>
        </div>
        <button onClick={onGoToStudio}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
          style={{ backgroundColor: '#0367FC', color: '#fff' }}>
          Open Studio <ArrowRight size={11} />
        </button>
        <button onClick={onDismiss} className="p-1.5 rounded-lg" style={{ color: 'var(--color-text-3)' }}>
          <X size={13} />
        </button>
      </div>
    </motion.div>
  )
}

// ─── Config ───────────────────────────────────────────────────────────────────

const TYPE_FILTERS: { label: string; value: OpportunityType | 'ALL'; icon: React.ElementType }[] = [
  { label: 'All',       value: 'ALL',       icon: Zap },
  { label: 'Events',    value: 'EVENT',     icon: CalendarDays },
  { label: 'Weather',   value: 'WEATHER',   icon: CloudRain },
  { label: 'Transport', value: 'TRANSPORT', icon: Train },
  { label: 'Holidays',  value: 'HOLIDAY',   icon: Sparkles },
]

const TYPE_ICON: Record<OpportunityType, React.ElementType> = {
  EVENT: CalendarDays, WEATHER: CloudRain, TRANSPORT: Train, HOLIDAY: Sparkles,
}
const TYPE_LABEL: Record<OpportunityType, string> = {
  EVENT: 'Event', WEATHER: 'Weather', TRANSPORT: 'Transport', HOLIDAY: 'Holiday',
}
const SEV_LABEL: Record<string, string> = {
  CRITICAL: 'Critical', HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low',
}
const SORT_OPTIONS = [
  { label: 'Score', value: 'score' },
  { label: 'Soonest', value: 'soon' },
  { label: 'Reach', value: 'reach' },
]

type AudienceTab = 'all' | 'locals' | 'foreigners'
const AUDIENCE_TABS: { label: string; value: AudienceTab; icon: React.ElementType }[] = [
  { label: 'All Riders', value: 'all',        icon: Users },
  { label: 'Locals',     value: 'locals',     icon: Home },
  { label: 'Foreigners', value: 'foreigners', icon: Globe },
]
const FOREIGNER_KEYWORDS = ['f1','grand prix','airshow','formula','airport','hotel','resort','sentosa','marina bay sands','universal','nba']
const LOCAL_KEYWORDS     = ['national day','ndp','hari raya','deepavali','mid-autumn','school holiday','marathon','gsale','great singapore sale','mrt','ccl','nsl','ewl','tel','road closure']

function audienceTag(opp: Opportunity): 'locals' | 'foreigners' | 'both' {
  const text = (opp.title + ' ' + (opp.location ?? '') + ' ' + opp.reasons.join(' ')).toLowerCase()
  const isForeigner = FOREIGNER_KEYWORDS.some(k => text.includes(k))
  const isLocal     = LOCAL_KEYWORDS.some(k => text.includes(k))
  if (isForeigner && !isLocal) return 'foreigners'
  if (isLocal && !isForeigner) return 'locals'
  return 'both'
}

function daysUntil(date?: string | null) {
  if (!date) return null
  const d = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000)
  if (d <= 0) return { label: 'Today',    urgent: true }
  if (d === 1) return { label: 'Tomorrow', urgent: true }
  if (d <= 7)  return { label: `in ${d}d`, urgent: true }
  return { label: `in ${d}d`, urgent: false }
}

function ScoreBadge({ score }: { score: number }) {
  const size = 44, r = 17, circ = 2 * Math.PI * r
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="2.5" style={{ stroke: 'var(--color-border)' }} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="2.5"
          stroke="#0367FC" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - (score / 100) * circ} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[12px] font-black" style={{ color: 'var(--color-text-1)' }}>{score}</span>
      </div>
    </div>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

function OpportunityCard({
  opp,
  index,
  onCreateProject,
  onOpenDetail,
}: {
  opp: Opportunity
  index: number
  onCreateProject: (opp: Opportunity) => void
  onOpenDetail: (opp: Opportunity) => void
}) {
  const Icon = TYPE_ICON[opp.type]
  const due  = daysUntil(opp.startDate)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.035, duration: 0.22 }}
      className="group flex flex-col rounded-2xl overflow-hidden cursor-pointer"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', transition: 'box-shadow 0.18s ease, transform 0.18s ease' }}
      onClick={() => onOpenDetail(opp)}
      onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)'; el.style.transform = 'translateY(-2px)'; el.style.borderColor = 'rgba(3,103,252,0.3)' }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.boxShadow = ''; el.style.transform = ''; el.style.borderColor = 'var(--color-border)' }}>

      {/* ── Header ── */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Icon size={16} style={{ color: 'var(--color-text-2)' }} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap mb-2">
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md tracking-wide"
                  style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-1)', border: '1px solid var(--color-border)' }}>
                  {SEV_LABEL[opp.severity] ?? opp.severity}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                  {TYPE_LABEL[opp.type]}
                </span>
                {due && (
                  <span className="flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-md"
                    style={{ backgroundColor: due.urgent ? 'rgba(3,103,252,0.08)' : 'var(--color-surface-2)', color: due.urgent ? '#0367FC' : 'var(--color-text-3)' }}>
                    <Clock size={8} />{due.label}
                  </span>
                )}
              </div>
              <h3 className="text-[15px] font-bold leading-tight" style={{ color: 'var(--color-text-1)' }}>{opp.title}</h3>
              {opp.location && (
                <p className="flex items-center gap-1 text-[11px] mt-1" style={{ color: 'var(--color-text-3)' }}>
                  <MapPin size={10} />{opp.location}
                </p>
              )}
            </div>
          </div>
          <ScoreBadge score={opp.score} />
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-col gap-3 px-5 pb-5 flex-1">
        {/* Reasons */}
        <div className="space-y-1.5">
          {opp.reasons.slice(0, 2).map((r, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className="w-1 h-1 rounded-full mt-[6px] flex-shrink-0" style={{ backgroundColor: 'var(--color-text-3)' }} />
              <p className="text-[12px] leading-relaxed" style={{ color: 'var(--color-text-2)' }}>{r}</p>
            </div>
          ))}
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 py-3 border-y" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-1.5">
            <TrendingUp size={11} style={{ color: 'var(--color-text-3)' }} />
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>Confidence</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-16 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div className="h-1 rounded-full" style={{ width: `${opp.confidence ?? 80}%`, backgroundColor: '#0367FC' }} />
                </div>
                <span className="text-[11px] font-bold" style={{ color: 'var(--color-text-1)' }}>{opp.confidence ?? 80}%</span>
              </div>
            </div>
          </div>
          <div className="w-px h-6 flex-shrink-0" style={{ backgroundColor: 'var(--color-border)' }} />
          <div className="flex items-center gap-1.5">
            <Users size={11} style={{ color: 'var(--color-text-3)' }} />
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>Reach</p>
              <p className="text-[11px] font-bold mt-0.5" style={{ color: 'var(--color-text-1)' }}>
                ~{((opp.potentialReach ?? 0) / 1000).toFixed(0)}K
              </p>
            </div>
          </div>
        </div>

        {/* Suggested campaign */}
        {opp.suggestedCampaign && (
          <div className="flex items-start gap-2 rounded-xl px-3 py-2.5"
            style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
            <Wand2 size={11} className="flex-shrink-0 mt-[2px]" style={{ color: '#0367FC' }} />
            <p className="text-[11px] leading-relaxed line-clamp-2" style={{ color: 'var(--color-text-2)' }}>
              {opp.suggestedCampaign}
            </p>
          </div>
        )}

        {/* Single CTA — Create Project */}
        <div className="mt-auto">
          <button
            onClick={e => { e.stopPropagation(); onCreateProject(opp) }}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-xs font-semibold transition-all"
            style={{ backgroundColor: '#0367FC', color: '#fff' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0255d4' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0367FC' }}>
            <span className="flex items-center gap-1.5">
              <FolderKanban size={11} /> Create Project
            </span>
            <ArrowRight size={11} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Detail Drawer ────────────────────────────────────────────────────────────

const SCORE_BREAKDOWN: Record<OpportunityType, { label: string; weight: number; icon: React.ElementType; color: string }[]> = {
  EVENT:     [
    { label: 'Attendance Scale',    weight: 0.30, icon: Users,         color: '#0367FC' },
    { label: 'Timing Relevance',    weight: 0.25, icon: Timer,         color: '#8B5CF6' },
    { label: 'Zone Coverage',       weight: 0.20, icon: MapPin,        color: '#F59E0B' },
    { label: 'Competitor Gap',      weight: 0.15, icon: TrendingUp,    color: '#10B981' },
    { label: 'Historical Uplift',   weight: 0.10, icon: BarChart3,     color: '#EC4899' },
  ],
  WEATHER:   [
    { label: 'Rainfall Intensity',  weight: 0.35, icon: CloudRain,     color: '#0367FC' },
    { label: 'Affected Zones',      weight: 0.25, icon: MapPin,        color: '#8B5CF6' },
    { label: 'Duration',            weight: 0.20, icon: Timer,         color: '#F59E0B' },
    { label: 'Demand Uplift',       weight: 0.20, icon: TrendingUp,    color: '#10B981' },
  ],
  TRANSPORT: [
    { label: 'Disruption Severity', weight: 0.35, icon: AlertTriangle, color: '#EF4444' },
    { label: 'Affected Commuters',  weight: 0.30, icon: Users,         color: '#0367FC' },
    { label: 'Alt Route Demand',    weight: 0.20, icon: TrendingUp,    color: '#10B981' },
    { label: 'Duration',            weight: 0.15, icon: Timer,         color: '#F59E0B' },
  ],
  HOLIDAY:   [
    { label: 'National Reach',      weight: 0.35, icon: Globe,         color: '#0367FC' },
    { label: 'Booking Uplift',      weight: 0.30, icon: TrendingUp,    color: '#10B981' },
    { label: 'Competitive Window',  weight: 0.20, icon: Target,        color: '#8B5CF6' },
    { label: 'Sentiment Score',     weight: 0.15, icon: Sparkles,      color: '#F59E0B' },
  ],
}

const SEV_COLOR: Record<string, string> = {
  CRITICAL: '#EF4444', HIGH: '#F59E0B', MEDIUM: '#0367FC', LOW: '#10B981',
}

function OpportunityDetailDrawer({
  opp,
  onClose,
  onCreateProject,
  onOpenCreative,
}: {
  opp: Opportunity
  onClose: () => void
  onCreateProject: (opp: Opportunity) => void
  onOpenCreative: (opp: Opportunity) => void
}) {
  const Icon = TYPE_ICON[opp.type]
  const due  = daysUntil(opp.startDate)
  const sevColor = SEV_COLOR[opp.severity] ?? '#0367FC'
  const breakdown = SCORE_BREAKDOWN[opp.type]

  // Distribute score across breakdown factors proportionally
  const breakdownScores = breakdown.map(f => ({
    ...f,
    value: Math.round(opp.score * f.weight * (0.85 + Math.random() * 0.3)),
  }))

  const size = 88, r = 34, circ = 2 * Math.PI * r

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-40"
        style={{ backgroundColor: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col overflow-hidden"
        style={{
          width: 'min(520px, 95vw)',
          backgroundColor: 'var(--color-surface)',
          borderLeft: '1.5px solid var(--color-border)',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.12)',
        }}
      >
        {/* ── Header ── */}
        <div className="flex items-center gap-4 px-6 py-5 border-b flex-shrink-0"
          style={{ borderColor: 'var(--color-border)' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${sevColor}12`, border: `1.5px solid ${sevColor}30` }}>
            <Icon size={20} style={{ color: sevColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-md tracking-wider uppercase"
                style={{ backgroundColor: `${sevColor}14`, color: sevColor }}>
                {SEV_LABEL[opp.severity]}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                {TYPE_LABEL[opp.type]}
              </span>
              {due && (
                <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: due.urgent ? 'rgba(3,103,252,0.08)' : 'var(--color-surface-2)', color: due.urgent ? '#0367FC' : 'var(--color-text-3)' }}>
                  <Clock size={8} />{due.label}
                </span>
              )}
            </div>
            <h2 className="text-base font-extrabold leading-snug mt-1 pr-2" style={{ color: 'var(--color-text-1)' }}>
              {opp.title}
            </h2>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-border)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)' }}>
            <X size={15} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">

            {/* ── Score ring + key metrics ── */}
            <div className="rounded-2xl p-5 flex items-center gap-6"
              style={{ background: 'linear-gradient(135deg, rgba(3,103,252,0.05), rgba(124,58,237,0.05))', border: '1.5px solid rgba(3,103,252,0.15)' }}>
              {/* Big score ring */}
              <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90">
                  <circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="5" style={{ stroke: 'var(--color-border)' }} />
                  <motion.circle
                    cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="5"
                    stroke="url(#scoreGrad)" strokeLinecap="round"
                    strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={{ strokeDashoffset: circ - (opp.score / 100) * circ }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#0367FC" />
                      <stop offset="100%" stopColor="#7C3AED" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black leading-none" style={{ color: 'var(--color-text-1)' }}>{opp.score}</span>
                  <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>score</span>
                </div>
              </div>

              {/* Metrics */}
              <div className="flex-1 grid grid-cols-2 gap-3">
                {[
                  { label: 'Confidence', value: `${opp.confidence ?? 80}%`, icon: TrendingUp, color: '#0367FC' },
                  { label: 'Potential Reach', value: `~${((opp.potentialReach ?? 0) / 1000).toFixed(0)}K`, icon: Users, color: '#8B5CF6' },
                  { label: 'Expires', value: new Date(opp.expiresAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' }), icon: Timer, color: '#F59E0B' },
                  { label: 'Location', value: opp.location ?? 'Islandwide', icon: MapPin, color: '#10B981' },
                ].map(m => {
                  const MIcon = m.icon
                  return (
                    <div key={m.label} className="space-y-0.5">
                      <div className="flex items-center gap-1">
                        <MIcon size={10} style={{ color: m.color }} />
                        <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>{m.label}</span>
                      </div>
                      <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>{m.value}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* ── Score Breakdown ── */}
            <div>
              <p className="text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2"
                style={{ color: 'var(--color-text-3)' }}>
                <BarChart3 size={13} /> Score Breakdown
              </p>
              <div className="space-y-2.5">
                {breakdownScores.map((f, i) => {
                  const FactorIcon = f.icon
                  const pct = Math.min(100, (f.value / opp.score) * 100 * (1 / f.weight))
                  return (
                    <motion.div key={f.label}
                      initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.06, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${f.color}14` }}>
                        <FactorIcon size={13} style={{ color: f.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold" style={{ color: 'var(--color-text-2)' }}>{f.label}</span>
                          <span className="text-xs font-black" style={{ color: f.color }}>{f.value}</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                          <motion.div className="h-1.5 rounded-full"
                            style={{ backgroundColor: f.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.2 + i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold w-8 text-right flex-shrink-0"
                        style={{ color: 'var(--color-text-3)' }}>{Math.round(f.weight * 100)}%</span>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* ── Why this opportunity ── */}
            <div>
              <p className="text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2"
                style={{ color: 'var(--color-text-3)' }}>
                <Lightbulb size={13} /> Why This Opportunity
              </p>
              <div className="space-y-2">
                {opp.reasons.map((r, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.06, duration: 0.25 }}
                    className="flex items-start gap-3 rounded-xl px-3.5 py-3"
                    style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: 'rgba(3,103,252,0.12)', color: '#0367FC' }}>{i + 1}</div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-2)' }}>{r}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* ── Suggested campaign ── */}
            {opp.suggestedCampaign && (
              <div>
                <p className="text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2"
                  style={{ color: 'var(--color-text-3)' }}>
                  <Wand2 size={13} /> Recommended Action
                </p>
                <div className="rounded-xl px-4 py-4"
                  style={{ background: 'linear-gradient(135deg, rgba(3,103,252,0.06), rgba(124,58,237,0.04))', border: '1.5px solid rgba(3,103,252,0.18)' }}>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-1)' }}>
                    {opp.suggestedCampaign}
                  </p>
                </div>
              </div>
            )}

            {/* ── Timeline ── */}
            {opp.startDate && (
              <div>
                <p className="text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2"
                  style={{ color: 'var(--color-text-3)' }}>
                  <CalendarDays size={13} /> Timeline
                </p>
                <div className="flex items-center gap-3">
                  {[
                    { label: 'Start', value: new Date(opp.startDate).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' }), color: '#10B981' },
                    { label: 'Expires', value: new Date(opp.expiresAt).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' }), color: '#F59E0B' },
                  ].map((t, i) => (
                    <div key={t.label} className="flex-1 rounded-xl p-4 text-center"
                      style={{ backgroundColor: 'var(--color-surface-2)', border: `1.5px solid ${t.color}25` }}>
                      <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: t.color }}>{t.label}</p>
                      <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>{t.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* ── Sticky footer CTAs ── */}
        <div className="flex-shrink-0 border-t p-5 space-y-2.5"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
          <button
            onClick={() => { onCreateProject(opp); onClose() }}
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-bold transition-all"
            style={{ backgroundColor: '#0367FC', color: '#fff', boxShadow: '0 6px 20px rgba(3,103,252,0.3)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0255d4' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0367FC' }}>
            <span className="flex items-center gap-2"><FolderKanban size={15} /> Create Campaign Project</span>
            <ChevronRight size={15} />
          </button>
          <button
            onClick={() => { onOpenCreative(opp); onClose() }}
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-bold transition-all"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-1)', border: '1.5px solid var(--color-border)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-border)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)' }}>
            <span className="flex items-center gap-2"><Paintbrush size={15} /> Generate Copy in Creative Studio</span>
            <ChevronRight size={15} />
          </button>
        </div>
      </motion.div>
    </>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <div className="p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
          <div className="flex-1 space-y-2">
            <div className="flex gap-1.5">
              {[32,28,24].map((w,i) => <div key={i} className="h-4 rounded-md animate-pulse" style={{ width: w, backgroundColor: 'var(--color-surface-2)' }} />)}
            </div>
            <div className="h-4 w-3/4 rounded animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
            <div className="h-3 w-1/3 rounded animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
          </div>
          <div className="w-11 h-11 rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
        </div>
        <div className="h-10 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
        <div className="h-9 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OpportunityFeedPage() {
  const router = useRouter()
  const [opportunities, setOpportunities] = useState<Opportunity[]>(
    STATIC_OPPORTUNITIES.filter(o => !o.dismissed)
  )
  const [loading, setLoading]             = useState(false)
  const [typeFilter, setTypeFilter]       = useState<OpportunityType | 'ALL'>('ALL')
  const [audienceTab, setAudienceTab]     = useState<AudienceTab>('all')
  const [sortBy, setSortBy]               = useState<'score' | 'soon' | 'reach'>('score')
  const [search, setSearch]               = useState('')

  // Modal + drawer state
  const [modalOpp, setModalOpp]           = useState<Opportunity | null>(null)
  const [drawerOpp, setDrawerOpp]         = useState<Opportunity | null>(null)
  const [createdId, setCreatedId]         = useState<string | null>(null)

  useEffect(() => {
    api.getOpportunities(1)
      .then(r => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const raw: any = r
        const live: Opportunity[] = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : []
        if (live.length > 0) {
          const liveIds = new Set(live.map((o: Opportunity) => o.id))
          setOpportunities([
            ...live.filter((o: Opportunity) => !o.dismissed),
            ...STATIC_OPPORTUNITIES.filter(o => !o.dismissed && !liveIds.has(o.id)),
          ])
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = opportunities
    .filter(o => {
      if (typeFilter !== 'ALL' && o.type !== typeFilter) return false
      if (audienceTab !== 'all') {
        const tag = audienceTag(o)
        if (tag !== 'both' && tag !== audienceTab) return false
      }
      if (search) {
        const q = search.toLowerCase()
        if (!o.title.toLowerCase().includes(q) && !(o.location ?? '').toLowerCase().includes(q)) return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score
      if (sortBy === 'reach') return (b.potentialReach ?? 0) - (a.potentialReach ?? 0)
      const da = a.startDate ? new Date(a.startDate).getTime() : Infinity
      const db = b.startDate ? new Date(b.startDate).getTime() : Infinity
      return da - db
    })

  const audienceCount = (tab: AudienceTab) =>
    tab === 'all' ? opportunities.length
    : opportunities.filter(o => { const t = audienceTag(o); return t === tab || t === 'both' }).length

  const typeCount = (v: OpportunityType | 'ALL') =>
    v === 'ALL' ? opportunities.length : opportunities.filter(o => o.type === v).length

  const handleProjectCreated = (id: string) => {
    setModalOpp(null)
    setCreatedId(id)
  }

  const goToStudio = () => {
    if (createdId) router.push(`/campaign-studio?opportunity=${createdId}`)
    setCreatedId(null)
  }

  const openCreativeWithOpp = (opp: Opportunity) => {
    sessionStorage.setItem('zp_prefill_brief', `${opp.title} — ${opp.suggestedCampaign ?? ''}`)
    router.push('/creative-studio')
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Opportunity Feed" />
        <main className="flex-1 p-5">

          {/* ── Page header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-xl font-black" style={{ color: 'var(--color-text-1)' }}>Opportunity Feed</h1>
              <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                {filtered.length} of {opportunities.length} opportunities · Jun–Nov 2026
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 p-1 rounded-xl"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                {SORT_OPTIONS.map(s => (
                  <button key={s.value} onClick={() => setSortBy(s.value as typeof sortBy)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
                    style={sortBy === s.value
                      ? { backgroundColor: '#0367FC', color: '#fff' }
                      : { color: 'var(--color-text-3)' }}>
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--color-text-3)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
                  className="pl-8 pr-7 py-2 rounded-xl text-xs outline-none w-40"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-1)' }} />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--color-text-3)' }}>
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ── Audience tabs ── */}
          <div className="flex gap-2 mb-4">
            {AUDIENCE_TABS.map(tab => {
              const active = audienceTab === tab.value
              const TabIcon = tab.icon
              return (
                <button key={tab.value} onClick={() => setAudienceTab(tab.value)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={active
                    ? { backgroundColor: '#0367FC', color: '#fff', boxShadow: '0 4px 14px rgba(3,103,252,0.2)' }
                    : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }
                  }>
                  <TabIcon size={12} />
                  {tab.label}
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={active
                      ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }
                      : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                    {audienceCount(tab.value)}
                  </span>
                </button>
              )
            })}
          </div>

          {/* ── Type filters ── */}
          <div className="flex gap-2 flex-wrap mb-5">
            {TYPE_FILTERS.map(f => {
              const active = typeFilter === f.value
              const FIcon = f.icon
              return (
                <button key={f.value} onClick={() => setTypeFilter(f.value)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all"
                  style={active
                    ? { backgroundColor: 'var(--color-text-1)', color: 'var(--color-surface)' }
                    : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }
                  }>
                  <FIcon size={11} />
                  {f.label}
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={active
                      ? { backgroundColor: 'rgba(255,255,255,0.15)', color: 'inherit' }
                      : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                    {typeCount(f.value)}
                  </span>
                </button>
              )
            })}
          </div>

          {/* ── Grid ── */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <AnimatePresence>
                {filtered.map((opp, i) => (
                  <OpportunityCard
                    key={opp.id}
                    opp={opp}
                    index={i}
                    onCreateProject={setModalOpp}
                    onOpenDetail={setDrawerOpp}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ── Empty state ── */}
          {!loading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <Search size={24} style={{ color: 'var(--color-text-3)' }} />
              </div>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text-2)' }}>No opportunities match</p>
              <button onClick={() => { setSearch(''); setTypeFilter('ALL'); setAudienceTab('all') }}
                className="text-xs font-semibold px-4 py-2 rounded-xl"
                style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                Clear all filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* ── Opportunity detail drawer ── */}
      <AnimatePresence>
        {drawerOpp && (
          <OpportunityDetailDrawer
            key="drawer"
            opp={drawerOpp}
            onClose={() => setDrawerOpp(null)}
            onCreateProject={opp => { setDrawerOpp(null); setModalOpp(opp) }}
            onOpenCreative={openCreativeWithOpp}
          />
        )}
      </AnimatePresence>

      {/* ── Create Project modal ── */}
      <AnimatePresence>
        {modalOpp && (
          <CreateProjectModal
            key="modal"
            opp={modalOpp}
            onClose={() => setModalOpp(null)}
            onCreated={handleProjectCreated}
          />
        )}
      </AnimatePresence>

      {/* ── Project created banner ── */}
      <AnimatePresence>
        {createdId && (
          <ProjectCreatedBanner
            key="banner"
            onGoToStudio={goToStudio}
            onDismiss={() => setCreatedId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
