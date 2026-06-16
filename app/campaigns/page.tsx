'use client'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { generateImage } from '@/lib/generate-image'
import type { LibraryImage } from '@/app/image-library/page'
import {
  FolderKanban, Plus, Trash2, Edit2, Check, X, Bell, Mail,
  LayoutPanelLeft, AlertTriangle, Share2, Megaphone, Hash,
  Clock, Users, Loader2, ImageIcon, ChevronRight, Sparkles,
  ExternalLink, Copy, Download
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChannelContent {
  headline: string
  subheadline: string
  bodyText: string
  cta: string
  hashtags: string[]
  sendTime: string
  estimatedReach: string
}

interface CampaignPoster {
  id: string
  platform: string
  imageUrl: string
  generatedAt: string
}

interface SavedCampaign {
  id: string
  name: string
  opportunityTitle: string
  opportunityType: string
  tone: string
  audience: string
  channels: string[]
  channelContent: Record<string, ChannelContent>
  posters: CampaignPoster[]
  createdAt: string
  updatedAt: string
}

// ─── Platform sizes ───────────────────────────────────────────────────────────

const PLATFORMS: {
  id: string
  label: string
  width: number
  height: number
  aspectLabel: string
  aspectRatio: number
}[] = [
  { id: 'instagram-post',    label: 'Instagram Post',    width: 1080, height: 1080, aspectLabel: '1:1',   aspectRatio: 1 },
  { id: 'instagram-story',   label: 'Instagram Story',   width: 1080, height: 1920, aspectLabel: '9:16',  aspectRatio: 9/16 },
  { id: 'facebook-post',     label: 'Facebook Post',     width: 1200, height: 630,  aspectLabel: '16:9',  aspectRatio: 1200/630 },
  { id: 'linkedin-post',     label: 'LinkedIn Post',     width: 1200, height: 627,  aspectLabel: '2:1',   aspectRatio: 1200/627 },
  { id: 'tiktok',            label: 'TikTok',            width: 1080, height: 1920, aspectLabel: '9:16',  aspectRatio: 9/16 },
  { id: 'twitter',           label: 'Twitter / X',       width: 1600, height: 900,  aspectLabel: '16:9',  aspectRatio: 16/9 },
]

// ─── Channel meta ─────────────────────────────────────────────────────────────

const CHANNEL_ICON: Record<string, React.ElementType> = {
  'Push Notification': Bell,
  'Email Campaign':    Mail,
  'In-App Promo':      LayoutPanelLeft,
  'Driver Alert':      AlertTriangle,
  'Social Media':      Share2,
}

// ─── localStorage helpers ─────────────────────────────────────────────────────

const STORE_KEY = 'zp_campaigns'

function loadCampaigns(): SavedCampaign[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]') } catch { return [] }
}
function saveCampaigns(list: SavedCampaign[]) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list))
}

// ─── Poster card ─────────────────────────────────────────────────────────────

function PosterCard({
  platform,
  existing,
  onGenerate,
  campaign,
}: {
  platform: typeof PLATFORMS[number]
  existing: CampaignPoster | undefined
  onGenerate: (platform: typeof PLATFORMS[number]) => Promise<void>
  campaign: SavedCampaign
}) {
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    setLoading(true)
    await onGenerate(platform)
    setLoading(false)
  }

  // Visual preview box — proportional to aspect ratio
  const previewH = Math.round(platform.aspectRatio <= 1 ? 120 : platform.aspectRatio >= 1.5 ? 72 : 90)
  const previewW = Math.round(previewH * platform.aspectRatio)

  return (
    <div className="rounded-2xl overflow-hidden flex flex-col"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>

      {/* Preview area */}
      <div className="relative flex items-center justify-center p-4"
        style={{ backgroundColor: 'var(--color-surface-2)', minHeight: 120 }}>
        {existing ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={existing.imageUrl} alt={platform.label}
            className="rounded-xl object-cover"
            style={{ width: previewW, height: previewH }} />
        ) : (
          <div className="flex items-center justify-center rounded-xl"
            style={{ width: previewW, height: previewH, backgroundColor: 'var(--color-border)', border: '1px dashed var(--color-text-3)' }}>
            <ImageIcon size={18} style={{ color: 'var(--color-text-3)' }} />
          </div>
        )}
        {existing && (
          <div className="absolute top-2 right-2 flex gap-1">
            <a href={existing.imageUrl} download={`${platform.id}.png`} target="_blank" rel="noreferrer"
              className="p-1.5 rounded-lg transition-all"
              style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: '#fff' }}>
              <Download size={11} />
            </a>
            <a href={existing.imageUrl} target="_blank" rel="noreferrer"
              className="p-1.5 rounded-lg transition-all"
              style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: '#fff' }}>
              <ExternalLink size={11} />
            </a>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-3 py-2.5 flex flex-col gap-2">
        <div>
          <p className="text-xs font-bold" style={{ color: 'var(--color-text-1)' }}>{platform.label}</p>
          <p className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--color-text-3)' }}>
            {platform.width} × {platform.height}px · {platform.aspectLabel}
          </p>
        </div>
        <button
          onClick={handle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold transition-all"
          style={{ backgroundColor: '#0367FC', color: '#fff', opacity: loading ? 0.7 : 1 }}
          onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLElement).style.backgroundColor = '#0255d4' }}
          onMouseLeave={e => { if (!loading) (e.currentTarget as HTMLElement).style.backgroundColor = '#0367FC' }}
        >
          {loading
            ? <><Loader2 size={12} className="animate-spin" /> Generating…</>
            : existing
              ? <><Sparkles size={12} /> Regenerate</>
              : <><ImageIcon size={12} /> Generate Poster</>
          }
        </button>
        {existing && (
          <p className="text-[9px] text-center" style={{ color: 'var(--color-text-3)' }}>
            Generated {new Date(existing.generatedAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Campaign Detail ──────────────────────────────────────────────────────────

function CampaignDetail({
  campaign,
  onUpdate,
  onDelete,
}: {
  campaign: SavedCampaign
  onUpdate: (c: SavedCampaign) => void
  onDelete: () => void
}) {
  const [activeChannel, setActiveChannel] = useState(campaign.channels[0] ?? '')
  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal] = useState(campaign.name)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const content = campaign.channelContent[activeChannel]

  const saveName = () => {
    if (nameVal.trim()) onUpdate({ ...campaign, name: nameVal.trim(), updatedAt: new Date().toISOString() })
    setEditingName(false)
  }

  const copyContent = () => {
    if (!content) return
    const text = `${content.headline}\n${content.subheadline}\n\n${content.bodyText}\n\nCTA: ${content.cta}\n\n${content.hashtags.join(' ')}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleGeneratePoster = async (platform: typeof PLATFORMS[number]) => {
    const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
    const headline = content?.headline ?? campaign.opportunityTitle
    try {
      const { imageUrl, prompt } = await generateImage(
        campaign.opportunityTitle,
        campaign.opportunityType?.toLowerCase() || 'event',
        'Singapore',
        `${headline}. ${content?.bodyText?.slice(0, 80) ?? ''}`,
        ollamaModel
      )

      // Save to image library
      const newImg: LibraryImage = {
        id: `img-${Date.now()}`,
        eventTitle: `${campaign.name} — ${platform.label}`,
        eventKind: campaign.opportunityType?.toLowerCase() || 'event',
        venue: 'Singapore',
        prompt,
        imageUrl,
        createdAt: new Date().toISOString(),
      }
      const stored = localStorage.getItem('zp_image_library')
      const existing: LibraryImage[] = stored ? JSON.parse(stored) : []
      localStorage.setItem('zp_image_library', JSON.stringify([newImg, ...existing]))

      // Update campaign posters
      const poster: CampaignPoster = {
        id: `poster-${Date.now()}`,
        platform: platform.id,
        imageUrl,
        generatedAt: new Date().toISOString(),
      }
      const updatedPosters = [
        ...campaign.posters.filter(p => p.platform !== platform.id),
        poster,
      ]
      onUpdate({ ...campaign, posters: updatedPosters, updatedAt: new Date().toISOString() })
      setToast(`${platform.label} poster saved!`)
      setTimeout(() => setToast(null), 3000)
    } catch {
      setToast('Generation failed — try again')
      setTimeout(() => setToast(null), 3000)
    }
  }

  const posterCount = campaign.posters.length

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 py-5 border-b flex-shrink-0"
        style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
        <div className="min-w-0 flex-1">
          {editingName ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={nameVal}
                onChange={e => setNameVal(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') setEditingName(false) }}
                className="text-xl font-black bg-transparent outline-none border-b-2 flex-1"
                style={{ color: 'var(--color-text-1)', borderColor: '#0367FC' }}
              />
              <button onClick={saveName} className="p-1.5 rounded-lg" style={{ backgroundColor: '#0367FC', color: '#fff' }}><Check size={14} /></button>
              <button onClick={() => setEditingName(false)} className="p-1.5 rounded-lg" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}><X size={14} /></button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black truncate" style={{ color: 'var(--color-text-1)' }}>{campaign.name}</h2>
              <button onClick={() => setEditingName(true)} className="p-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity flex-shrink-0"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)' }}>
                <Edit2 size={12} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>{campaign.opportunityTitle}</span>
            <span className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} />
            <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>{campaign.tone} · {campaign.audience}</span>
            <span className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--color-border)' }} />
            <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
              {campaign.channels.length} channel{campaign.channels.length !== 1 ? 's' : ''} · {posterCount} poster{posterCount !== 1 ? 's' : ''}
            </span>
          </div>
          {/* Channel pills */}
          <div className="flex gap-1.5 mt-2 flex-wrap">
            {campaign.channels.map(ch => {
              const Icon = CHANNEL_ICON[ch] ?? Megaphone
              return (
                <span key={ch} className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg"
                  style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                  <Icon size={10} />{ch}
                </span>
              )
            })}
          </div>
        </div>
        <button onClick={onDelete} className="p-2 rounded-xl flex-shrink-0 transition-all"
          style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444' }}
          title="Delete campaign">
          <Trash2 size={14} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ── Channel Content ── */}
        {campaign.channels.length > 0 && Object.keys(campaign.channelContent).length > 0 && (
          <section>
            <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--color-text-1)' }}>Channel Content</h3>

            {/* Channel tabs */}
            {campaign.channels.length > 1 && (
              <div className="flex gap-1.5 mb-4 flex-wrap">
                {campaign.channels.map(ch => {
                  const Icon = CHANNEL_ICON[ch] ?? Megaphone
                  return (
                    <button key={ch} onClick={() => setActiveChannel(ch)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                      style={activeChannel === ch
                        ? { backgroundColor: '#0367FC', color: '#fff' }
                        : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }
                      }>
                      <Icon size={12} />{ch}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Content panel */}
            <AnimatePresence mode="wait">
              {content && (
                <motion.div key={activeChannel} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="rounded-2xl overflow-hidden"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>

                  <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <span className="text-xs font-bold" style={{ color: 'var(--color-text-1)' }}>{activeChannel}</span>
                    <button onClick={copyContent}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold"
                      style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                      {copied ? <Check size={11} style={{ color: '#0367FC' }} /> : <Copy size={11} />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                      <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: 'var(--color-text-3)' }}>Headline</p>
                      <p className="text-base font-black" style={{ color: 'var(--color-text-1)' }}>{content.headline}</p>
                      {content.subheadline && <p className="text-xs mt-1" style={{ color: 'var(--color-text-2)' }}>{content.subheadline}</p>}
                    </div>

                    <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                      <p className="text-[10px] font-bold uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-text-3)' }}>Body Copy</p>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-1)' }}>{content.bodyText}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 rounded-xl px-4 py-2 text-center font-bold text-sm"
                        style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                        {content.cta}
                      </div>
                      {content.hashtags?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {content.hashtags.slice(0, 4).map(tag => (
                            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1"
                              style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                              <Hash size={9} />{tag.replace('#', '')}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                        <p className="text-[9px] font-bold uppercase tracking-wide mb-0.5" style={{ color: 'var(--color-text-3)' }}>
                          <Clock size={9} className="inline mr-1" />Best Send Time
                        </p>
                        <p className="text-[11px] font-semibold" style={{ color: 'var(--color-text-1)' }}>{content.sendTime}</p>
                      </div>
                      <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                        <p className="text-[9px] font-bold uppercase tracking-wide mb-0.5" style={{ color: 'var(--color-text-3)' }}>
                          <Users size={9} className="inline mr-1" />Est. Reach
                        </p>
                        <p className="text-[11px] font-semibold" style={{ color: 'var(--color-text-1)' }}>{content.estimatedReach}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}

        {/* ── Posters ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>Campaign Posters</h3>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                {posterCount} of {PLATFORMS.length} generated · AI-crafted for each size
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {PLATFORMS.map(platform => (
              <PosterCard
                key={platform.id}
                platform={platform}
                existing={campaign.posters.find(p => p.platform === platform.id)}
                onGenerate={handleGeneratePoster}
                campaign={campaign}
              />
            ))}
          </div>
        </section>

        {/* Empty state for content */}
        {campaign.channels.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Megaphone size={22} style={{ color: 'var(--color-text-3)' }} />
            </div>
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>No channel content yet</p>
            <p className="text-xs max-w-xs" style={{ color: 'var(--color-text-3)' }}>
              Go to Campaign Studio, generate content, then save it as a named campaign
            </p>
            <a href="/campaign-studio"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold mt-1"
              style={{ backgroundColor: '#0367FC', color: '#fff' }}>
              Open Campaign Studio
            </a>
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl"
            style={{ backgroundColor: toast.includes('failed') ? 'rgba(239,68,68,0.95)' : 'rgba(3,103,252,0.95)', color: '#fff', backdropFilter: 'blur(8px)' }}>
            <ImageIcon size={15} />
            <span className="text-sm font-semibold">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── New Campaign Modal ───────────────────────────────────────────────────────

function NewCampaignModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string) => void }) {
  const [name, setName] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="rounded-2xl p-6 w-full max-w-sm space-y-4"
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        onClick={e => e.stopPropagation()}>
        <h3 className="text-base font-black" style={{ color: 'var(--color-text-1)' }}>New Campaign</h3>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide block mb-1.5" style={{ color: 'var(--color-text-3)' }}>Campaign Name</label>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onCreate(name.trim()) }}
            placeholder="e.g. F1 Night Race 2026"
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
            style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-1)' }}
          />
        </div>
        <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
          Create an empty campaign to fill in later, or save directly from Campaign Studio.
        </p>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl text-sm font-semibold"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
            Cancel
          </button>
          <button onClick={() => name.trim() && onCreate(name.trim())}
            disabled={!name.trim()}
            className="flex-1 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
            style={{ backgroundColor: '#0367FC', color: '#fff' }}>
            Create
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<SavedCampaign[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showNew, setShowNew] = useState(false)

  useEffect(() => {
    const list = loadCampaigns()
    setCampaigns(list)

    // Also import any saved history entries that have been explicitly "saved as campaign"
    if (list.length === 0) {
      // Pre-populate with campaign history if it exists and has named entries
    }
    if (list.length > 0) setSelectedId(list[0].id)
  }, [])

  const selected = campaigns.find(c => c.id === selectedId) ?? null

  const createCampaign = (name: string) => {
    const nc: SavedCampaign = {
      id: `camp-${Date.now()}`,
      name,
      opportunityTitle: '',
      opportunityType: '',
      tone: '',
      audience: '',
      channels: [],
      channelContent: {},
      posters: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = [nc, ...campaigns]
    setCampaigns(updated)
    saveCampaigns(updated)
    setSelectedId(nc.id)
    setShowNew(false)
  }

  const updateCampaign = (c: SavedCampaign) => {
    const updated = campaigns.map(x => x.id === c.id ? c : x)
    setCampaigns(updated)
    saveCampaigns(updated)
  }

  const deleteCampaign = (id: string) => {
    if (!confirm('Delete this campaign?')) return
    const updated = campaigns.filter(c => c.id !== id)
    setCampaigns(updated)
    saveCampaigns(updated)
    setSelectedId(updated[0]?.id ?? null)
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0" style={{ maxHeight: '100vh', overflow: 'hidden' }}>
        <TopBar title="Campaigns" />

        <div className="flex flex-1 min-h-0">

          {/* ── Campaign list sidebar ── */}
          <div className="flex flex-col border-r flex-shrink-0"
            style={{ width: 260, borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div>
                <p className="text-xs font-black uppercase tracking-wide" style={{ color: 'var(--color-text-1)' }}>Campaigns</p>
                <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>{campaigns.length} saved</p>
              </div>
              <button onClick={() => setShowNew(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                <Plus size={12} /> New
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
              {campaigns.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-3 text-center px-4">
                  <FolderKanban size={28} style={{ color: 'var(--color-text-3)' }} />
                  <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>No campaigns yet. Create one to get started.</p>
                </div>
              ) : (
                campaigns.map(c => {
                  const isActive = c.id === selectedId
                  const posterCount = c.posters.length
                  return (
                    <button key={c.id} onClick={() => setSelectedId(c.id)}
                      className="w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-start gap-2.5"
                      style={isActive
                        ? { backgroundColor: 'rgba(3,103,252,0.08)', border: '1px solid rgba(3,103,252,0.2)' }
                        : { border: '1px solid transparent' }
                      }>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ backgroundColor: isActive ? '#0367FC' : 'var(--color-surface-2)', }}>
                        <FolderKanban size={14} style={{ color: isActive ? '#fff' : 'var(--color-text-3)' }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate" style={{ color: isActive ? '#0367FC' : 'var(--color-text-1)' }}>{c.name}</p>
                        <p className="text-[10px] truncate mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                          {c.channels.length > 0 ? c.channels.slice(0, 2).join(', ') + (c.channels.length > 2 ? ` +${c.channels.length - 2}` : '') : 'No channels'}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {c.channels.length > 0 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold"
                              style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}>
                              {c.channels.length}ch
                            </span>
                          )}
                          {posterCount > 0 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold"
                              style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                              {posterCount} poster{posterCount !== 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight size={12} style={{ color: 'var(--color-text-3)', flexShrink: 0, marginTop: 6 }} />
                    </button>
                  )
                })
              )}
            </div>

            {/* Footer tip */}
            <div className="px-4 py-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <p className="text-[10px] leading-relaxed" style={{ color: 'var(--color-text-3)' }}>
                Campaigns are auto-saved from Campaign Studio. You can also create them here and add posters.
              </p>
            </div>
          </div>

          {/* ── Detail panel ── */}
          {selected ? (
            <CampaignDetail
              key={selected.id}
              campaign={selected}
              onUpdate={updateCampaign}
              onDelete={() => deleteCampaign(selected.id)}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <FolderKanban size={28} style={{ color: 'var(--color-text-3)' }} />
              </div>
              <div>
                <p className="text-base font-bold" style={{ color: 'var(--color-text-2)' }}>Select a campaign</p>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-3)' }}>
                  Or create a new one to get started
                </p>
              </div>
              <button onClick={() => setShowNew(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
                style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                <Plus size={15} /> Create Campaign
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Campaign Modal */}
      <AnimatePresence>
        {showNew && (
          <NewCampaignModal onClose={() => setShowNew(false)} onCreate={createCampaign} />
        )}
      </AnimatePresence>
    </div>
  )
}
