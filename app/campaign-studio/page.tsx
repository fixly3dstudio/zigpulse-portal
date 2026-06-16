'use client'
import { useState, useEffect, Suspense, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { api } from '@/lib/api'
import type { Opportunity } from '@/lib/types'
import {
  Wand2, Sparkles, Copy, Check, Hash, Clock, Users,
  ImageIcon, Loader2, Bell, Mail,
  LayoutPanelLeft, AlertTriangle, Share2, FolderKanban,
  Plus, Trash2, Edit2, ChevronDown, ChevronUp, X,
  Download, AlignLeft, RefreshCw, Megaphone, FileText,
  Target, Wallet, Radio, BarChart3, MessageSquare, Zap, RectangleHorizontal
} from 'lucide-react'
import type { LibraryImage } from '@/app/image-library/page'
import { motion, AnimatePresence } from 'framer-motion'

// ─── Constants ────────────────────────────────────────────────────────────────

const CAMPAIGN_TYPES = ['Push Notification', 'Email Campaign', 'In-App Promo', 'Driver Alert', 'Social Media']
const DEFAULT_TONES     = ['Urgent', 'Friendly', 'Professional', 'Exciting', 'Informative']
const DEFAULT_AUDIENCES = ['All Riders', 'Frequent Riders', 'Business Travellers', 'Airport Users', 'CBD Commuters']

function loadBrandVoice(): { tones: string[]; audiences: string[]; brandGuidelines: string } {
  if (typeof window === 'undefined') return { tones: DEFAULT_TONES, audiences: DEFAULT_AUDIENCES, brandGuidelines: '' }
  try {
    const raw = localStorage.getItem('zp_brand_voice')
    if (!raw) return { tones: DEFAULT_TONES, audiences: DEFAULT_AUDIENCES, brandGuidelines: '' }
    const s = JSON.parse(raw)
    return {
      tones: Array.isArray(s.tones) && s.tones.length > 0 ? s.tones : DEFAULT_TONES,
      audiences: Array.isArray(s.audiences) && s.audiences.length > 0 ? s.audiences : DEFAULT_AUDIENCES,
      brandGuidelines: s.brandGuidelines ?? '',
    }
  } catch { return { tones: DEFAULT_TONES, audiences: DEFAULT_AUDIENCES, brandGuidelines: '' } }
}

const CHANNEL_ICON: Record<string, React.ElementType> = {
  'Push Notification': Bell,
  'Email Campaign':    Mail,
  'In-App Promo':      LayoutPanelLeft,
  'Driver Alert':      AlertTriangle,
  'Social Media':      Share2,
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface CampaignPlan {
  campaignObjective: string
  targetAudience: string
  recommendedBudget: string
  recommendedChannels: string[]
  adCopy: string
  pushCopy: string
  bannerCopy: string
  successMetrics: string[]
}

interface ChannelContent {
  headline: string
  subheadline: string
  bodyText: string
  cta: string
  hashtags: string[]
  sendTime: string
  estimatedReach: string
}

interface Campaign {
  id: string
  name: string
  description: string
  assets: string[]             // image URLs from the image library
  opportunityId: string
  opportunityTitle: string
  opportunityType: string
  tone: string
  audience: string
  channels: string[]
  channelContent: Record<string, ChannelContent>
  plan?: CampaignPlan
  createdAt: string
  updatedAt: string
}

// ─── Storage ─────────────────────────────────────────────────────────────────

const STORE = 'zp_campaigns'

function load(): Campaign[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(STORE) ?? '[]') } catch { return [] }
}
function save(list: Campaign[]) {
  localStorage.setItem(STORE, JSON.stringify(list))
}
function newCampaign(
  name: string,
  description = '',
  assets: string[] = [],
  channels: string[] = ['Push Notification'],
): Campaign {
  return {
    id: `camp-${Date.now()}`,
    name,
    description,
    assets,
    opportunityId: '',
    opportunityTitle: '',
    opportunityType: '',
    tone: 'Urgent',
    audience: 'All Riders',
    channels,
    channelContent: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

// ─── AI helpers ───────────────────────────────────────────────────────────────

async function generateChannelContent(
  channel: string,
  campaign: Campaign,
  ollamaModel: string
): Promise<ChannelContent> {
  const { brandGuidelines } = loadBrandVoice()
  const res = await fetch('/api/campaign/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-ollama-model': ollamaModel },
    body: JSON.stringify({
      opportunityTitle: campaign.opportunityTitle || campaign.name,
      opportunityType: campaign.opportunityType || 'EVENT',
      campaignTypes: [channel],
      campaignType: channel,
      targetAudience: campaign.audience,
      tone: campaign.tone,
      description: campaign.description,
      brandGuidelines,
    }),
  })
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  const campaigns: Record<string, ChannelContent> = data.campaigns ?? {}
  return campaigns[channel] ?? data.campaign
}

// ─── Campaign Plan Panel ──────────────────────────────────────────────────────

function CampaignPlanPanel({ plan, generating, onGenerate }: {
  plan?: CampaignPlan
  generating: boolean
  onGenerate: () => void
}) {
  const [expanded, setExpanded] = useState(true)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const copy = (label: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(label)
    setTimeout(() => setCopiedField(null), 2000)
  }

  const PLAN_FIELDS = plan ? [
    {
      id: 'objective', label: 'Campaign Objective', icon: Target, color: '#0367FC',
      content: plan.campaignObjective, type: 'text' as const,
    },
    {
      id: 'audience', label: 'Target Audience', icon: Users, color: '#8B5CF6',
      content: plan.targetAudience, type: 'text' as const,
    },
    {
      id: 'budget', label: 'Recommended Budget', icon: Wallet, color: '#10B981',
      content: plan.recommendedBudget, type: 'text' as const,
    },
    {
      id: 'channels', label: 'Recommended Channels', icon: Radio, color: '#F59E0B',
      content: plan.recommendedChannels.join(' · '), type: 'text' as const,
    },
    {
      id: 'adCopy', label: 'Ad Copy', icon: MessageSquare, color: '#0367FC',
      content: plan.adCopy, type: 'copy' as const,
    },
    {
      id: 'pushCopy', label: 'Push Copy', icon: Zap, color: '#F59E0B',
      content: plan.pushCopy, type: 'copy' as const,
    },
    {
      id: 'bannerCopy', label: 'Banner Copy', icon: RectangleHorizontal, color: '#8B5CF6',
      content: plan.bannerCopy, type: 'copy' as const,
    },
    {
      id: 'metrics', label: 'Success Metrics', icon: BarChart3, color: '#10B981',
      content: plan.successMetrics, type: 'list' as const,
    },
  ] : []

  return (
    <motion.div layout className="rounded-2xl overflow-hidden"
      style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)', boxShadow: 'var(--shadow-xs)' }}>

      {/* Header */}
      <div className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: '1.5px solid var(--color-border)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #0367FC18, #7C3AED18)', border: '1.5px solid rgba(3,103,252,0.2)' }}>
          <Sparkles size={18} style={{ color: '#0367FC' }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-base font-bold" style={{ color: 'var(--color-text-1)' }}>AI Campaign Plan</span>
            {plan && !generating && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10B981' }}>✓ Generated</span>
            )}
            {generating && (
              <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}>
                <Loader2 size={11} className="animate-spin" />Generating plan…
              </span>
            )}
          </div>
          {!plan && !generating && (
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
              Generate a full structured brief — objective, budget, copy, KPIs
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={onGenerate} disabled={generating}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all btn-press disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #0367FC, #7C3AED)', color: '#fff', boxShadow: '0 4px 14px rgba(3,103,252,0.3)' }}>
            {generating
              ? <><Loader2 size={13} className="animate-spin" />Generating…</>
              : plan
                ? <><RefreshCw size={13} />Regenerate</>
                : <><Sparkles size={13} />Generate Plan</>
            }
          </button>
          {plan && (
            <button onClick={() => setExpanded(v => !v)}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
              style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
              <motion.div animate={{ rotate: expanded ? 0 : 180 }} transition={{ duration: 0.2 }}>
                <ChevronUp size={16} />
              </motion.div>
            </button>
          )}
        </div>
      </div>

      {/* Plan body */}
      <AnimatePresence mode="wait" initial={false}>
        {plan && expanded && !generating && (
          <motion.div key="plan"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.18 } }}
            className="overflow-hidden">
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {PLAN_FIELDS.map((field, idx) => {
                const FieldIcon = field.icon
                const isCopied = copiedField === field.id
                return (
                  <motion.div key={field.id}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="rounded-xl p-4 flex flex-col gap-2.5 group relative"
                    style={{
                      background: `linear-gradient(135deg, ${field.color}06 0%, ${field.color}03 100%)`,
                      border: `1.5px solid ${field.color}20`,
                    }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${field.color}18` }}>
                          <FieldIcon size={12} style={{ color: field.color }} />
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: field.color }}>
                          {field.label}
                        </p>
                      </div>
                      {field.type === 'copy' && (
                        <button onClick={() => copy(field.id, field.content as string)}
                          className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-md flex items-center justify-center transition-all"
                          style={{ backgroundColor: `${field.color}18`, color: field.color }}>
                          {isCopied ? <Check size={11} /> : <Copy size={11} />}
                        </button>
                      )}
                    </div>

                    {field.type === 'list' ? (
                      <ul className="space-y-1.5">
                        {(field.content as string[]).map((m, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black flex-shrink-0 mt-0.5"
                              style={{ backgroundColor: `${field.color}18`, color: field.color }}>{i + 1}</span>
                            <span className="text-xs leading-snug" style={{ color: 'var(--color-text-2)' }}>{m}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-1)' }}>
                        {field.content as string}
                      </p>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Generating shimmer */}
        {generating && (
          <motion.div key="shimmer"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl p-4 space-y-2.5" style={{ border: '1.5px solid var(--color-border)' }}>
                <div className="h-3 w-24 rounded-full shimmer" />
                <div className="h-4 w-full rounded-full shimmer" />
                <div className="h-4 w-3/4 rounded-full shimmer" />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Channel Content Card ─────────────────────────────────────────────────────

// Colour map per channel for accent strip
const CHANNEL_COLOR: Record<string, string> = {
  'Push Notification': '#F59E0B',
  'Email Campaign':    '#0367FC',
  'In-App Promo':      '#8B5CF6',
  'Driver Alert':      '#EF4444',
  'Social Media':      '#10B981',
}

function ChannelCard({
  channel,
  content,
  generating,
  onGenerate,
  onCopy,
}: {
  channel: string
  content: ChannelContent | undefined
  generating: boolean
  onGenerate: () => void
  onCopy: () => void
}) {
  const [expanded, setExpanded] = useState(true)
  const [copied, setCopied] = useState(false)
  const Icon  = CHANNEL_ICON[channel] ?? Megaphone
  const color = CHANNEL_COLOR[channel] ?? '#0367FC'

  const copyContent = () => {
    if (!content) return
    const text = [content.headline, content.subheadline, '', content.bodyText, '', `CTA: ${content.cta}`, '', content.hashtags.join(' ')].join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    onCopy()
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      layout
      className="rounded-2xl overflow-hidden"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        boxShadow: 'var(--shadow-xs)',
        transition: 'box-shadow 0.2s ease',
      }}
      whileHover={{ boxShadow: 'var(--shadow-sm)' }}
    >
      {/* Card header */}
      <div
        className="flex items-center gap-4 px-5 py-4"
        style={{ borderBottom: '1.5px solid var(--color-border)' }}
      >
        {/* Icon badge */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}18`, border: `1.5px solid ${color}30` }}
        >
          <Icon size={18} style={{ color }} />
        </div>

        {/* Title + status */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-base font-bold leading-tight" style={{ color: 'var(--color-text-1)' }}>
              {channel}
            </span>
            {content && !generating && (
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: `${color}15`, color }}
              >
                ✓ Ready
              </span>
            )}
            {generating && (
              <span
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}
              >
                <Loader2 size={11} className="animate-spin" />
                Generating…
              </span>
            )}
          </div>
          {!content && !generating && (
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
              Ready to generate copy for this channel
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {content && (
            <button
              onClick={copyContent}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all btn-press"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                color: copied ? '#0367FC' : 'var(--color-text-2)',
                border: '1.5px solid var(--color-border)',
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
          <button
            onClick={onGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all btn-press disabled:opacity-60"
            style={{ backgroundColor: color, color: '#fff', boxShadow: `0 4px 14px ${color}40` }}
          >
            {generating
              ? <><Loader2 size={13} className="animate-spin" />Generating…</>
              : content
                ? <><RefreshCw size={13} />Regenerate</>
                : <><Wand2 size={13} />Generate</>
            }
          </button>
          {content && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
              style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}
            >
              <motion.div animate={{ rotate: expanded ? 0 : 180 }} transition={{ duration: 0.2 }}>
                <ChevronUp size={16} />
              </motion.div>
            </button>
          )}
        </div>
      </div>

      {/* Generated content body */}
      <AnimatePresence mode="wait" initial={false}>
        {content && expanded && !generating && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.18 } }}
            className="overflow-hidden"
          >
            <div className="p-5 grid gap-4">
              {/* Headline block */}
              <div
                className="rounded-xl p-4"
                style={{
                  background: `linear-gradient(135deg, ${color}08 0%, ${color}04 100%)`,
                  border: `1.5px solid ${color}20`,
                }}
              >
                <p
                  className="text-xs font-bold uppercase tracking-widest mb-2"
                  style={{ color }}
                >
                  Headline
                </p>
                <p
                  className="text-xl font-extrabold leading-snug"
                  style={{ color: 'var(--color-text-1)' }}
                >
                  {content.headline}
                </p>
                {content.subheadline && (
                  <p
                    className="text-sm mt-2 leading-relaxed"
                    style={{ color: 'var(--color-text-2)' }}
                  >
                    {content.subheadline}
                  </p>
                )}
              </div>

              {/* Body copy */}
              <div
                className="rounded-xl p-4"
                style={{ backgroundColor: 'var(--color-surface-2)' }}
              >
                <p
                  className="text-xs font-bold uppercase tracking-widest mb-2"
                  style={{ color: 'var(--color-text-3)' }}
                >
                  Body Copy
                </p>
                <p
                  className="text-base leading-relaxed"
                  style={{ color: 'var(--color-text-1)' }}
                >
                  {content.bodyText}
                </p>
              </div>

              {/* CTA + Hashtags row */}
              <div className="flex items-start gap-3 flex-wrap">
                <div
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm flex-shrink-0"
                  style={{ backgroundColor: color, color: '#fff', boxShadow: `0 4px 14px ${color}35` }}
                >
                  {content.cta}
                </div>
                {content.hashtags?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {content.hashtags.slice(0, 5).map(tag => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-full font-medium"
                        style={{
                          backgroundColor: 'var(--color-surface-2)',
                          color: 'var(--color-text-2)',
                          border: '1.5px solid var(--color-border)',
                        }}
                      >
                        <Hash size={11} />{tag.replace('#', '')}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Meta: send time + reach */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Clock, label: 'Best Send Time', value: content.sendTime },
                  { icon: Users, label: 'Estimated Reach', value: content.estimatedReach },
                ].map(item => {
                  const MetaIcon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl p-4"
                      style={{ backgroundColor: 'var(--color-surface-2)' }}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <MetaIcon size={13} style={{ color: 'var(--color-text-3)' }} />
                        <p
                          className="text-xs font-bold uppercase tracking-widest"
                          style={{ color: 'var(--color-text-3)' }}
                        >
                          {item.label}
                        </p>
                      </div>
                      <p
                        className="text-sm font-semibold leading-snug"
                        style={{ color: 'var(--color-text-1)' }}
                      >
                        {item.value}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Generating shimmer */}
        {generating && (
          <motion.div
            key="shimmer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-5 space-y-3"
          >
            {[80, 60, 95, 45].map((w, i) => (
              <div
                key={i}
                className="shimmer rounded-xl"
                style={{ height: i === 0 ? 80 : 48, width: `${w}%` }}
              />
            ))}
          </motion.div>
        )}

        {/* Empty state */}
        {!content && !generating && (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-4 px-5 py-6"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: 'var(--color-surface-2)' }}
            >
              <Icon size={18} style={{ color: 'var(--color-text-3)' }} />
            </div>
            <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>
              Click{' '}
              <strong className="font-semibold" style={{ color: 'var(--color-text-2)' }}>
                Generate
              </strong>{' '}
              to create AI-powered copy for this channel
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Workspace ────────────────────────────────────────────────────────────────

function CampaignWorkspace({
  campaign,
  onUpdate,
  onDelete,
}: {
  campaign: Campaign
  onUpdate: (updater: Campaign | ((prev: Campaign) => Campaign)) => void
  onDelete: () => void
}) {
  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal]         = useState(campaign.name)
  const [generating, setGenerating]   = useState<Set<string>>(new Set())
  const [generatingAll, setGeneratingAll] = useState(false)
  const [generatingPlan, setGeneratingPlan] = useState(false)
  const [toast, setToast]             = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)

  // Load custom tones/audiences from Brand Voice settings
  const bv = loadBrandVoice()
  const TONES     = bv.tones
  const AUDIENCES = bv.audiences

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3500) }

  const update = (patch: Partial<Campaign>) =>
    onUpdate({ ...campaign, ...patch, updatedAt: new Date().toISOString() })

  const saveName = () => {
    if (nameVal.trim()) update({ name: nameVal.trim() })
    setEditingName(false)
  }

  const generateOne = async (channel: string) => {
    setGenerating(prev => new Set([...prev, channel]))
    try {
      const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
      const content = await generateChannelContent(channel, campaign, ollamaModel)
      // Use functional updater to avoid stale-closure overwriting other channels
      onUpdate((prev: Campaign) => ({
        ...prev,
        channelContent: { ...prev.channelContent, [channel]: content },
        updatedAt: new Date().toISOString(),
      }))
    } catch (err) {
      showToast(`Failed to generate ${channel}: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setGenerating(prev => { const s = new Set(prev); s.delete(channel); return s })
    }
  }

  const generatePlan = async () => {
    setGeneratingPlan(true)
    try {
      const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
      const { brandGuidelines } = loadBrandVoice()
      const res = await fetch('/api/campaign/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-ollama-model': ollamaModel },
        body: JSON.stringify({
          mode: 'plan',
          opportunityTitle: campaign.opportunityTitle || campaign.name,
          opportunityType: campaign.opportunityType || 'EVENT',
          targetAudience: campaign.audience,
          tone: campaign.tone,
          description: campaign.description,
          brandGuidelines,
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      update({ plan: data.plan })
      showToast('Campaign plan generated!')
    } catch (err) {
      showToast(`Plan failed: ${err instanceof Error ? err.message : 'Check Ollama is running'}`)
    } finally {
      setGeneratingPlan(false)
    }
  }

  const generateAll = async () => {
    if (campaign.channels.length === 0) return
    setGeneratingAll(true)
    const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
    let successCount = 0
    let failCount = 0
    await Promise.all(
      campaign.channels.map(async ch => {
        setGenerating(prev => new Set([...prev, ch]))
        try {
          const content = await generateChannelContent(ch, campaign, ollamaModel)
          onUpdate((prev: Campaign) => ({
            ...prev,
            channelContent: { ...prev.channelContent, [ch]: content },
            updatedAt: new Date().toISOString(),
          }))
          successCount++
        } catch (err) {
          failCount++
          showToast(`${ch} failed: ${err instanceof Error ? err.message : 'error'}`)
        } finally {
          setGenerating(prev => { const s = new Set(prev); s.delete(ch); return s })
        }
      })
    )
    setGeneratingAll(false)
    if (successCount > 0) showToast(`${successCount} channel${successCount !== 1 ? 's' : ''} generated!`)
    else if (failCount > 0) showToast('All channels failed — check Ollama is running')
  }

  // ── Download helpers ────────────────────────────────────────────────────────

  const downloadContentReport = () => {
    const channels = campaign.channels.filter(ch => campaign.channelContent[ch])
    if (channels.length === 0) { showToast('No content generated yet — generate channels first'); return }

    const slug = campaign.name.replace(/[^a-z0-9]/gi, '_')
    const date = new Date(campaign.updatedAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' })

    let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${campaign.name} — Campaign Report</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8f9fb;color:#111;padding:40px 24px}
  .wrap{max-width:820px;margin:0 auto}
  .brand{font-size:11px;font-weight:700;letter-spacing:.08em;color:#0367FC;text-transform:uppercase;margin-bottom:28px}
  h1{font-size:30px;font-weight:900;line-height:1.15;margin-bottom:6px}
  .meta{font-size:13px;color:#888;margin-bottom:10px}
  .brief{background:#fff;border:1px solid #e8e8e8;border-radius:14px;padding:18px 20px;font-size:14px;line-height:1.65;color:#444;margin-bottom:36px}
  .section-label{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#aaa;margin-bottom:16px}
  .channel{background:#fff;border:1px solid #e8e8e8;border-radius:16px;padding:24px;margin-bottom:20px;page-break-inside:avoid}
  .ch-header{display:flex;align-items:center;gap:10px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid #f0f0f0}
  .ch-name{font-size:13px;font-weight:800;color:#111}
  .ch-badge{font-size:9px;font-weight:700;padding:3px 8px;border-radius:20px;background:rgba(3,103,252,.08);color:#0367FC;text-transform:uppercase;letter-spacing:.06em}
  .field-label{font-size:9px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#aaa;margin-bottom:6px}
  .headline-text{font-size:22px;font-weight:900;line-height:1.2;color:#111;margin-bottom:8px}
  .sub-text{font-size:13px;color:#555;line-height:1.5;margin-bottom:18px}
  .body-box{background:#f8f9fb;border-radius:10px;padding:14px;font-size:13px;line-height:1.65;color:#333;margin-bottom:18px}
  .cta-btn{display:inline-block;background:#0367FC;color:#fff;border-radius:10px;padding:10px 22px;font-weight:700;font-size:13px;margin-bottom:16px}
  .tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}
  .tag{background:#f0f0f0;border-radius:20px;padding:3px 10px;font-size:11px;color:#555}
  .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .meta-box{background:#f8f9fb;border-radius:10px;padding:12px}
  .meta-box .field-label{margin-bottom:4px}
  .meta-val{font-size:12px;font-weight:600;color:#222}
  .footer{margin-top:48px;padding-top:20px;border-top:1px solid #eee;font-size:11px;color:#bbb;text-align:center}
  @media print{body{background:#fff;padding:0}.channel{page-break-inside:avoid}}
</style>
</head>
<body>
<div class="wrap">
  <div class="brand">ComfortDelGro · ZigPulse AI</div>
  <h1>${campaign.name}</h1>
  <div class="meta">${campaign.tone} · ${campaign.audience} · ${channels.length} channel${channels.length !== 1 ? 's' : ''} · ${date}</div>
  ${campaign.description ? `<div class="brief">${campaign.description.replace(/\n/g, '<br>')}</div>` : ''}
  <div class="section-label">Channel Content</div>
`
    for (const ch of channels) {
      const c = campaign.channelContent[ch]
      html += `
  <div class="channel">
    <div class="ch-header">
      <span class="ch-name">${ch}</span>
      <span class="ch-badge">${ch.split(' ')[0]}</span>
    </div>
    <div class="field-label">Headline</div>
    <div class="headline-text">${c.headline}</div>
    ${c.subheadline ? `<div class="sub-text">${c.subheadline}</div>` : ''}
    <div class="field-label">Body Copy</div>
    <div class="body-box">${c.bodyText.replace(/\n/g, '<br>')}</div>
    <div class="field-label">Call to Action</div>
    <div class="cta-btn">${c.cta}</div>
    ${c.hashtags?.length ? `<div class="tags">${c.hashtags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
    <div class="meta-grid">
      <div class="meta-box"><div class="field-label">Best Send Time</div><div class="meta-val">${c.sendTime}</div></div>
      <div class="meta-box"><div class="field-label">Estimated Reach</div><div class="meta-val">${c.estimatedReach}</div></div>
    </div>
  </div>`
    }

    html += `
  <div class="footer">Generated by ZigPulse AI · ComfortDelGro · ${date}</div>
</div>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug}_Campaign_Report.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('Campaign report downloaded!')
  }

  const [showDownloadMenu, setShowDownloadMenu] = useState(false)

  const toggleChannel = (ch: string) => {
    const channels = campaign.channels.includes(ch)
      ? campaign.channels.length > 1 ? campaign.channels.filter(c => c !== ch) : campaign.channels
      : [...campaign.channels, ch]
    update({ channels })
  }

  const generatedCount = Object.keys(campaign.channelContent).length

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto" style={{ backgroundColor: 'var(--color-bg)' }}>

      {/* ════════════════════════════════════════
          PROJECT HEADER — sticky, elevated
      ════════════════════════════════════════ */}
      <div className="flex-shrink-0 sticky top-0 z-30 px-6 py-4"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          boxShadow: '0 1px 12px rgba(0,0,0,0.06)',
        }}>
        <div className="flex items-center gap-4">

          {/* Icon */}
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #0367FC 0%, #0255d4 100%)', boxShadow: '0 4px 12px rgba(3,103,252,0.3)' }}>
            <FolderKanban size={16} color="#fff" />
          </div>

          {/* Name + meta */}
          <div className="flex-1 min-w-0">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input ref={nameRef} value={nameVal}
                  onChange={e => setNameVal(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') setEditingName(false) }}
                  autoFocus
                  className="text-lg font-black bg-transparent outline-none border-b-2 flex-1 leading-tight"
                  style={{ color: 'var(--color-text-1)', borderColor: '#0367FC' }} />
                <button onClick={saveName} className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#0367FC', color: '#fff' }}><Check size={12} /></button>
                <button onClick={() => setEditingName(false)} className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}><X size={12} /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h2 className="text-lg font-black leading-tight truncate" style={{ color: 'var(--color-text-1)' }}>{campaign.name}</h2>
                <button onClick={() => setEditingName(true)}
                  className="w-6 h-6 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                  <Edit2 size={10} />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-sm font-medium px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
                {campaign.channels.length} channel{campaign.channels.length !== 1 ? 's' : ''}
              </span>
              {generatedCount > 0 && (
                <span className="text-sm font-medium px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}>
                  {generatedCount}/{campaign.channels.length} generated
                </span>
              )}
              <span className="text-sm" style={{ color: 'var(--color-text-3)' }}>
                {new Date(campaign.createdAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={generateAll} disabled={generatingAll || campaign.channels.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-60"
              style={{ backgroundColor: '#0367FC', color: '#fff', boxShadow: '0 4px 14px rgba(3,103,252,0.25)' }}
              onMouseEnter={e => { if (!generatingAll) (e.currentTarget as HTMLElement).style.backgroundColor = '#0255d4' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0367FC' }}>
              {generatingAll
                ? <><Loader2 size={14} className="animate-spin" />Generating…</>
                : <><Wand2 size={14} />Generate All Channels</>}
            </button>

            {/* Download dropdown */}
            <div className="relative">
              <button onClick={() => setShowDownloadMenu(v => !v)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-1)', border: '1px solid var(--color-border)' }}>
                <Download size={14} /> Export <ChevronDown size={11} />
              </button>
              <AnimatePresence>
                {showDownloadMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDownloadMenu(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 top-full mt-2 z-50 rounded-2xl overflow-hidden min-w-[230px]"
                      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }}>
                      <div className="p-1.5 space-y-0.5">
                        {[
                          { label: 'Content Report', desc: generatedCount > 0 ? `${generatedCount} channels as HTML` : 'Generate channels first', icon: FileText, action: () => { downloadContentReport(); setShowDownloadMenu(false) }, disabled: generatedCount === 0 },
                        ].map(item => {
                          const Ico = item.icon
                          return (
                            <button key={item.label} onClick={item.action} disabled={item.disabled}
                              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                              onMouseEnter={e => { if (!item.disabled) (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)' }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '' }}>
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: item.disabled ? 'var(--color-surface-2)' : 'rgba(3,103,252,0.1)' }}>
                                <Ico size={14} style={{ color: item.disabled ? 'var(--color-text-3)' : '#0367FC' }} />
                              </div>
                              <div>
                                <p className="text-xs font-semibold" style={{ color: 'var(--color-text-1)' }}>{item.label}</p>
                                <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>{item.desc}</p>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button onClick={onDelete}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
              style={{ backgroundColor: 'rgba(239,68,68,0.07)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.15)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(239,68,68,0.15)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(239,68,68,0.07)' }}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          WORKSPACE BODY
      ════════════════════════════════════════ */}
      <div className="flex-1 p-6 space-y-8 max-w-[1400px] w-full mx-auto">

        {/* ── ROW 1: Brief + Settings ── */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

          {/* Campaign Brief — wider */}
          <div className="xl:col-span-3 rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
                <AlignLeft size={14} style={{ color: '#0367FC' }} />
              </div>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>Campaign Brief</p>
              <span className="ml-auto text-xs" style={{ color: 'var(--color-text-3)' }}>
                Sent to AI for every generation
              </span>
            </div>
            <textarea
              value={campaign.description}
              onChange={e => update({ description: e.target.value })}
              placeholder="Describe the campaign goal, key message, target behaviour, unique selling points…&#10;&#10;Example: Drive bookings for F1 Night Race. Target fans arriving at Changi Airport. Offer 15% discount code CDG-F1. Emphasise reliability and speed."
              rows={7}
              className="w-full outline-none resize-none leading-relaxed px-5 py-4"
              style={{ color: 'var(--color-text-1)', backgroundColor: 'transparent', fontSize: 15 }}
            />
            <div className="px-5 pb-4 flex items-center gap-2">
              <div className="h-1.5 rounded-full flex-1" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <div className="h-1.5 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (campaign.description.length / 500) * 100)}%`, backgroundColor: campaign.description.length > 50 ? '#0367FC' : 'var(--color-border)' }} />
              </div>
              <span className="text-xs tabular-nums font-medium" style={{ color: 'var(--color-text-3)' }}>
                {campaign.description.length} chars
              </span>
            </div>
          </div>

          {/* Settings panel — narrower */}
          <div className="xl:col-span-2 rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(3,103,252,0.1)' }}>
                <Sparkles size={14} style={{ color: '#0367FC' }} />
              </div>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>AI Parameters</p>
            </div>

            <div className="p-5 space-y-5">
              {/* Channels */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-3)' }}>
                    Channels
                    <span className="normal-case font-black text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                      {campaign.channels.length}
                    </span>
                  </p>
                  <button onClick={() => update({ channels: campaign.channels.length === CAMPAIGN_TYPES.length ? ['Push Notification'] : [...CAMPAIGN_TYPES] })}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg transition-all"
                    style={{ color: '#0367FC', backgroundColor: 'rgba(3,103,252,0.08)' }}>
                    {campaign.channels.length === CAMPAIGN_TYPES.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CAMPAIGN_TYPES.map(ch => {
                    const sel = campaign.channels.includes(ch)
                    const Ico = CHANNEL_ICON[ch] ?? Megaphone
                    const col = CHANNEL_COLOR[ch] ?? '#0367FC'
                    return (
                      <button key={ch} onClick={() => toggleChannel(ch)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all btn-press"
                        style={sel
                          ? { backgroundColor: col, color: '#fff', boxShadow: `0 2px 10px ${col}35` }
                          : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1.5px solid var(--color-border)' }
                        }>
                        <Ico size={13} />{ch.split(' ')[0]}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, backgroundColor: 'var(--color-border)' }} />

              {/* Tone */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-text-3)' }}>Tone of Voice</p>
                <div className="flex flex-wrap gap-2">
                  {TONES.map(t => (
                    <button key={t} onClick={() => update({ tone: t })}
                      className="px-3 py-2 rounded-xl text-sm font-semibold transition-all btn-press"
                      style={campaign.tone === t
                        ? { backgroundColor: 'var(--color-text-1)', color: 'var(--color-surface)' }
                        : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1.5px solid var(--color-border)' }
                      }>{t}</button>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, backgroundColor: 'var(--color-border)' }} />

              {/* Audience */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-text-3)' }}>Target Audience</p>
                <div className="flex flex-wrap gap-2">
                  {AUDIENCES.map(a => (
                    <button key={a} onClick={() => update({ audience: a })}
                      className="px-3 py-2 rounded-xl text-sm font-semibold transition-all btn-press"
                      style={campaign.audience === a
                        ? { backgroundColor: 'var(--color-text-1)', color: 'var(--color-surface)' }
                        : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1.5px solid var(--color-border)' }
                      }>{a}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── ROW 2: AI Campaign Plan ── */}
        <CampaignPlanPanel
          plan={campaign.plan}
          generating={generatingPlan}
          onGenerate={generatePlan}
        />

        {/* ── ROW 3: Channel Content ── */}
        <div>
          {/* Section header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div>
                <h3 className="text-lg font-extrabold" style={{ color: 'var(--color-text-1)' }}>Channel Content</h3>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  AI-generated copy tailored to each medium
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Progress pill */}
              <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl"
                style={{ backgroundColor: generatedCount > 0 ? 'rgba(3,103,252,0.08)' : 'var(--color-surface-2)', border: `1.5px solid ${generatedCount > 0 ? 'rgba(3,103,252,0.2)' : 'var(--color-border)'}` }}>
                <div className="flex gap-1">
                  {campaign.channels.map(ch => (
                    <div key={ch} className="w-2 h-2 rounded-full transition-colors"
                      style={{ backgroundColor: campaign.channelContent[ch] ? '#0367FC' : 'var(--color-border)' }} />
                  ))}
                </div>
                <span className="text-sm font-bold" style={{ color: generatedCount > 0 ? '#0367FC' : 'var(--color-text-3)' }}>
                  {generatedCount}/{campaign.channels.length} generated
                </span>
              </div>
            </div>
          </div>

          {campaign.channels.length === 0 ? (
            <div className="rounded-2xl py-12 flex flex-col items-center gap-3 text-center"
              style={{ backgroundColor: 'var(--color-surface)', border: '1.5px dashed var(--color-border)' }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <Megaphone size={22} style={{ color: 'var(--color-text-3)' }} />
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>No channels selected</p>
              <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>Select at least one channel in AI Parameters above</p>
            </div>
          ) : (
            <div className="space-y-3">
              {campaign.channels.map(ch => (
                <ChannelCard
                  key={ch}
                  channel={ch}
                  content={campaign.channelContent[ch]}
                  generating={generating.has(ch)}
                  onGenerate={() => generateOne(ch)}
                  onCopy={() => showToast('Copied!')}
                />
              ))}
            </div>
          )}
        </div>

        {/* bottom padding */}
        <div className="h-4" />
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl"
            style={{
              backgroundColor: 'var(--color-text-1)',
              color: 'var(--color-surface)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.2)',
            }}>
            <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#0367FC' }}>
              <Check size={11} color="#fff" />
            </div>
            <span className="text-sm font-semibold">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── New Project Wizard ───────────────────────────────────────────────────────

const WIZARD_CHANNELS: { id: string; label: string; icon: React.ElementType; desc: string }[] = [
  { id: 'Push Notification', label: 'Push Notification', icon: Bell,          desc: 'Instant alerts sent to riders\' devices' },
  { id: 'Email Campaign',    label: 'Email Campaign',    icon: Mail,          desc: 'Rich email to subscriber list' },
  { id: 'In-App Promo',      label: 'In-App Promo',      icon: LayoutPanelLeft, desc: 'Banner inside the CDG app' },
  { id: 'Driver Alert',      label: 'Driver Alert',      icon: AlertTriangle, desc: 'Operational message to CDG drivers' },
  { id: 'Social Media',      label: 'Social Media',      icon: Share2,        desc: 'Facebook, Instagram post' },
]

const STEP_LABELS = ['Details', 'Channels']

function NewModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (name: string, description: string, assets: string[], channels: string[]) => void
}) {
  const [step, setStep]               = useState(0)
  const [dir, setDir]                 = useState(1)   // 1 = forward, -1 = back
  const [name, setName]               = useState('')
  const [description, setDescription] = useState('')
  const [assets, setAssets]           = useState<string[]>([])
  const [channels, setChannels]       = useState<string[]>(['Push Notification', 'Email Campaign', 'Social Media'])
  const [libraryImages, setLibraryImages] = useState<LibraryImage[]>([])
  const [showAssets, setShowAssets]   = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('zp_image_library')
      setLibraryImages(stored ? JSON.parse(stored) : [])
    } catch { setLibraryImages([]) }
  }, [])

  const toggleAsset   = (url: string)  => setAssets(p  => p.includes(url)  ? p.filter(u => u !== url)  : [...p, url])
  const toggleChannel = (id: string)   => setChannels(p => p.includes(id)   ? (p.length > 1 ? p.filter(c => c !== id) : p)  : [...p, id])

  const canCreate = name.trim().length > 0

  const goNext = () => { setDir(1); setStep(s => Math.min(s + 1, 1)) }
  const goBack = () => { setDir(-1); setStep(s => Math.max(s - 1, 0)) }
  const handleCreate = () => {
    if (!canCreate) return
    onCreate(name.trim(), description.trim(), assets, channels)
  }

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 40 : -40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:   (d: number) => ({ x: d > 0 ? -40 : 40, opacity: 0 }),
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}>
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl w-full overflow-hidden flex flex-col"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.22), 0 8px 24px rgba(0,0,0,0.12)',
          maxWidth: 560,
          maxHeight: '92vh',
        }}
        onClick={e => e.stopPropagation()}>

        {/* ── Top bar: step trail + close ── */}
        <div className="flex items-center justify-between px-6 pt-6 pb-0 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black transition-all"
                    style={i < step
                      ? { backgroundColor: '#0367FC', color: '#fff' }
                      : i === step
                        ? { backgroundColor: '#0367FC', color: '#fff', boxShadow: '0 0 0 3px rgba(3,103,252,0.15)' }
                        : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)', border: '1px solid var(--color-border)' }
                    }>
                    {i < step ? <Check size={10} /> : i + 1}
                  </div>
                  <span className="text-[11px] font-semibold transition-all"
                    style={{ color: i === step ? 'var(--color-text-1)' : 'var(--color-text-3)' }}>
                    {label}
                  </span>
                </div>
                {i < 2 && <div className="w-8 h-px" style={{ backgroundColor: i < step ? '#0367FC' : 'var(--color-border)' }} />}
              </div>
            ))}
          </div>
          <button onClick={onClose}
            className="w-7 h-7 rounded-xl flex items-center justify-center transition-all"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
            <X size={13} />
          </button>
        </div>

        {/* ── Step body (animated) ── */}
        <div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          <AnimatePresence mode="wait" custom={dir}>
            {step === 0 && (
              <motion.div key="step0"
                custom={dir} variants={variants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-y-auto px-6 pb-4"
                style={{ maxHeight: '60vh' }}>

                {/* Step heading */}
                <div className="pt-5 pb-6">
                  <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-1)' }}>
                    Name your project
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'var(--color-text-3)' }}>
                    Give it a clear title and a brief that helps the AI generate focused content
                  </p>
                </div>

                {/* Project name */}
                <div className="space-y-1.5 mb-5">
                  <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-text-3)' }}>
                    Project Title <span style={{ color: '#0367FC' }}>*</span>
                  </label>
                  <input
                    autoFocus
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && name.trim()) goNext() }}
                    placeholder="e.g. F1 Night Race 2026"
                    className="w-full px-4 py-3 rounded-2xl text-base font-semibold outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      border: '1.5px solid var(--color-border)',
                      color: 'var(--color-text-1)',
                    }}
                    onFocus={e => { (e.target as HTMLInputElement).style.borderColor = '#0367FC' }}
                    onBlur={e => { (e.target as HTMLInputElement).style.borderColor = 'var(--color-border)' }}
                  />
                </div>

                {/* Campaign brief */}
                <div className="space-y-1.5 mb-5">
                  <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-text-3)' }}>
                    Campaign Brief
                    <span className="ml-2 normal-case font-normal text-[10px]" style={{ color: 'var(--color-text-3)' }}>
                      optional — helps AI write better content
                    </span>
                  </label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe the campaign goal, key message, target behaviour, unique selling points…"
                    rows={4}
                    className="w-full px-4 py-3 rounded-2xl text-sm outline-none resize-none leading-relaxed transition-all"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      border: '1.5px solid var(--color-border)',
                      color: 'var(--color-text-1)',
                    }}
                    onFocus={e => { (e.target as HTMLTextAreaElement).style.borderColor = '#0367FC' }}
                    onBlur={e => { (e.target as HTMLTextAreaElement).style.borderColor = 'var(--color-border)' }}
                  />
                </div>

                {/* Digital assets */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-3)' }}>
                      Digital Assets
                      {assets.length > 0 && (
                        <span className="normal-case font-bold px-2 py-0.5 rounded-full text-[10px]"
                          style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                          {assets.length} selected
                        </span>
                      )}
                    </label>
                    {libraryImages.length > 0 && (
                      <button onClick={() => setShowAssets(!showAssets)}
                        className="text-[11px] font-semibold flex items-center gap-1" style={{ color: '#0367FC' }}>
                        {showAssets ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                        {showAssets ? 'Hide' : 'Browse'}
                      </button>
                    )}
                  </div>

                  {libraryImages.length === 0 ? (
                    <div className="rounded-2xl px-4 py-4 flex items-center gap-3 justify-center"
                      style={{ backgroundColor: 'var(--color-surface-2)', border: '1.5px dashed var(--color-border)' }}>
                      <ImageIcon size={14} style={{ color: 'var(--color-text-3)' }} />
                      <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>No images yet — generate some in Creative Studio first</p>
                    </div>
                  ) : (
                    <>
                      <AnimatePresence>
                        {showAssets && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <div className="grid grid-cols-4 gap-2 mt-2">
                              {libraryImages.map(img => {
                                const sel = assets.includes(img.imageUrl)
                                return (
                                  <button key={img.id} onClick={() => toggleAsset(img.imageUrl)}
                                    className="relative rounded-xl overflow-hidden aspect-square"
                                    style={{ border: sel ? '2px solid #0367FC' : '2px solid transparent' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img.imageUrl} alt={img.eventTitle} className="w-full h-full object-cover" />
                                    {sel && (
                                      <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(3,103,252,0.35)' }}>
                                        <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0367FC' }}>
                                          <Check size={9} color="#fff" />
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
                      {assets.length > 0 && !showAssets && (
                        <div className="flex gap-2 flex-wrap mt-1">
                          {assets.map(url => (
                            <div key={url} className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={url} alt="" className="w-full h-full object-cover" />
                              <button onClick={() => toggleAsset(url)}
                                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: 'rgba(0,0,0,0.65)', color: '#fff' }}>
                                <X size={8} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1"
                custom={dir} variants={variants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-y-auto px-6 pb-4"
                style={{ maxHeight: '60vh' }}>

                <div className="pt-5 pb-5">
                  <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-1)' }}>
                    Choose your channels
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'var(--color-text-3)' }}>
                    Select every medium you want to generate content for
                    <span className="ml-1.5 font-semibold" style={{ color: '#0367FC' }}>
                      {channels.length} selected
                    </span>
                  </p>
                </div>

                <div className="space-y-2">
                  {WIZARD_CHANNELS.map(ch => {
                    const sel = channels.includes(ch.id)
                    const Icon = ch.icon
                    return (
                      <button key={ch.id} onClick={() => toggleChannel(ch.id)}
                        className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-left transition-all"
                        style={{
                          backgroundColor: sel ? 'rgba(3,103,252,0.06)' : 'var(--color-surface-2)',
                          border: sel ? '1.5px solid rgba(3,103,252,0.35)' : '1.5px solid var(--color-border)',
                        }}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: sel ? '#0367FC' : 'var(--color-surface)', border: sel ? 'none' : '1px solid var(--color-border)' }}>
                          <Icon size={16} style={{ color: sel ? '#fff' : 'var(--color-text-3)' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold" style={{ color: sel ? '#0367FC' : 'var(--color-text-1)' }}>{ch.label}</p>
                          <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-3)' }}>{ch.desc}</p>
                        </div>
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: sel ? '#0367FC' : 'var(--color-surface)', border: sel ? 'none' : '1.5px solid var(--color-border)' }}>
                          {sel && <Check size={11} color="#fff" />}
                        </div>
                      </button>
                    )
                  })}
                </div>

                <p className="text-[11px] mt-4 text-center" style={{ color: 'var(--color-text-3)' }}>
                  You can add or remove channels later inside the project
                </p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t flex-shrink-0"
          style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={step === 0 ? onClose : goBack}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
            {step === 0 ? 'Cancel' : <><ChevronDown className="rotate-90" size={14} /> Back</>}
          </button>

          <div className="flex items-center gap-1.5">
            {[0,1].map(i => (
              <div key={i} className="rounded-full transition-all"
                style={{
                  width: i === step ? 20 : 6, height: 6,
                  backgroundColor: i === step ? '#0367FC' : 'var(--color-border)',
                }} />
            ))}
          </div>

          {step < 1 ? (
            <button onClick={goNext} disabled={step === 0 && !canCreate}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
              style={{ backgroundColor: '#0367FC', color: '#fff' }}>
              Next <ChevronDown className="-rotate-90" size={14} />
            </button>
          ) : (
            <button onClick={handleCreate} disabled={!canCreate}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
              style={{ backgroundColor: '#0367FC', color: '#fff' }}>
              <Check size={14} /> Create Project
            </button>
          )}
        </div>
      </motion.div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

function CampaignStudioInner() {
  const searchParams = useSearchParams()
  const oppId = searchParams.get('opportunity')

  const [campaigns, setCampaigns]       = useState<Campaign[]>([])
  const [selectedId, setSelectedId]     = useState<string | null>(null)
  const [showNew, setShowNew]           = useState(false)
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])

  useEffect(() => {
    const list = load()
    setCampaigns(list)
    if (list.length > 0) setSelectedId(list[0].id)

    api.getOpportunities().then(r => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw: any = r
      const opps = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : []
      setOpportunities(opps)

      // If launched from opportunity feed, auto-create a campaign
      if (oppId) {
        const opp = opps.find((o: Opportunity) => o.id === oppId)
        if (opp) {
          const existing = load()
          // Check if there's already a campaign for this opportunity
          const alreadyExists = existing.find(c => c.opportunityId === oppId)
          if (!alreadyExists) {
            const nc = newCampaign(opp.title)
            nc.opportunityId = opp.id
            nc.opportunityTitle = opp.title
            nc.opportunityType = opp.type
            const updated = [nc, ...existing]
            save(updated)
            setCampaigns(updated)
            setSelectedId(nc.id)
          } else {
            setSelectedId(alreadyExists.id)
          }
        }
      }
    }).catch(() => {})
  }, [oppId])

  const selected = campaigns.find(c => c.id === selectedId) ?? null

  const createCampaign = (name: string, description: string, assets: string[], channels: string[]) => {
    const nc = newCampaign(name, description, assets, channels)
    const updated = [nc, ...campaigns]
    setCampaigns(updated)
    save(updated)
    setSelectedId(nc.id)
    setShowNew(false)
  }

  const updateCampaign = (updater: Campaign | ((prev: Campaign) => Campaign)) => {
    setCampaigns(prev => {
      const updated = prev.map(c => {
        if (c.id !== selectedId) return c
        return typeof updater === 'function' ? updater(c) : updater
      })
      save(updated)
      return updated
    })
  }

  const deleteCampaign = (id: string) => {
    if (!confirm('Delete this campaign?')) return
    const updated = campaigns.filter(c => c.id !== id)
    setCampaigns(updated)
    save(updated)
    setSelectedId(updated[0]?.id ?? null)
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0" style={{ maxHeight: '100vh', overflow: 'hidden' }}>
        <TopBar title="Campaign Studio" />

        <div className="flex flex-1 min-h-0">

          {/* ── Folder list ── */}
          <div className="flex flex-col border-r flex-shrink-0"
            style={{ width: 260, borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>

            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div>
                <p className="text-xs font-black uppercase tracking-wide" style={{ color: 'var(--color-text-1)' }}>Projects</p>
                <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>{campaigns.length} project{campaigns.length !== 1 ? 's' : ''}</p>
              </div>
              <button onClick={() => setShowNew(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                <Plus size={12} /> New
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
              {campaigns.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 gap-3 text-center px-4">
                  <FolderKanban size={28} style={{ color: 'var(--color-text-3)' }} />
                  <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
                    Create a project to get started
                  </p>
                  <button onClick={() => setShowNew(true)}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl"
                    style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                    New Project
                  </button>
                </div>
              ) : campaigns.map(c => {
                const isActive = c.id === selectedId
                const generated = Object.keys(c.channelContent).length
                return (
                  <button key={c.id} onClick={() => setSelectedId(c.id)}
                    className="w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-start gap-2.5"
                    style={isActive
                      ? { backgroundColor: 'rgba(3,103,252,0.08)', border: '1px solid rgba(3,103,252,0.2)' }
                      : { border: '1px solid transparent' }
                    }>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: isActive ? '#0367FC' : 'var(--color-surface-2)' }}>
                      <FolderKanban size={14} style={{ color: isActive ? '#fff' : 'var(--color-text-3)' }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate" style={{ color: isActive ? '#0367FC' : 'var(--color-text-1)' }}>
                        {c.name}
                      </p>
                      <p className="text-[10px] mt-0.5 truncate" style={{ color: 'var(--color-text-3)' }}>
                        {c.channels.length > 0
                          ? c.channels.slice(0, 2).map(ch => ch.split(' ')[0]).join(' · ') + (c.channels.length > 2 ? ` +${c.channels.length - 2}` : '')
                          : 'No channels'
                        }
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        {generated > 0 && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold"
                            style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}>
                            {generated}/{c.channels.length} generated
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Workspace ── */}
          {selected ? (
            <CampaignWorkspace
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
                <p className="text-base font-bold" style={{ color: 'var(--color-text-2)' }}>Select a project</p>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-3)' }}>or create a new one to begin</p>
              </div>
              <button onClick={() => setShowNew(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
                style={{ backgroundColor: '#0367FC', color: '#fff' }}>
                <Plus size={15} /> New Project
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showNew && <NewModal onClose={() => setShowNew(false)} onCreate={createCampaign} />}
      </AnimatePresence>
    </div>
  )
}

export default function CampaignStudioPage() {
  return (
    <Suspense fallback={<div />}>
      <CampaignStudioInner />
    </Suspense>
  )
}
