'use client'
import { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calculator, Plus, Trash2, TrendingUp, Sparkles, Loader2,
  Target, Zap, PieChart, ArrowRight, Download, Lightbulb,
  Building2, Link2, Check, X,
} from 'lucide-react'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import {
  MEDIA_CHANNELS, CATEGORY_META, calcLine, fmtSGD, fmtImpressions,
  type MediaChannel, type LineItem, type LineResult,
} from '@/lib/media-rates'

const ZIG_BLUE = '#0367FC'

// ─── Budget optimizer ─────────────────────────────────────────────────────────
// Greedy allocation by CPM efficiency, respecting channel minimums.

interface OptimizedPlan {
  lines: LineResult[]
  totalCost: number
  totalImpressions: number
  blendedCpm: number
  leftover: number
}

const ALL_CHANNEL_IDS = MEDIA_CHANNELS.map(c => c.id)

const GOAL_PRESETS: Record<string, { label: string; desc: string; channelIds: string[] }> = {
  all: {
    label: '🌐 All Mediums',
    desc: 'Every channel considered — pure CPM efficiency',
    channelIds: ALL_CHANNEL_IDS,
  },
  awareness: {
    label: '📣 Mass Awareness',
    desc: 'Maximum eyeballs across the island',
    channelIds: ['taxi-door-decal', 'bus-side-panel', 'tiktok-ads', 'taxi-rooftop', 'facebook-ads', 'bus-full-wrap', 'radio-english-drive', 'tv-ch5-ch8', 'mrt-in-train-panel'],
  },
  heartland: {
    label: '🏘️ Heartland Domination',
    desc: 'Own the residential estates',
    channelIds: ['hdb-lift-door', 'hdb-lift-interior', 'hdb-notice-board', 'bus-stop-6sheet', 'facebook-ads', 'radio-chinese', 'zaobao-half-page', 'lamppost-banner'],
  },
  cbd: {
    label: '🏙️ CBD Professionals',
    desc: 'Premium corporate commuters',
    channelIds: ['mrt-platform-screen', 'billboard-digital-cbd', 'taxi-full-wrap', 'google-ads', 'bus-stop-digital', 'linkedin-ads', 'st-half-page', 'mrt-station-lightbox'],
  },
  app: {
    label: '📲 App Downloads',
    desc: 'Drive installs & conversions',
    channelIds: ['instagram-ads', 'facebook-ads', 'google-ads', 'tiktok-ads', 'hdb-lift-interior', 'mrt-platform-screen', 'youtube-ads', 'spotify-audio'],
  },
  youth: {
    label: '🎵 Youth & Nightlife',
    desc: 'Under-35 acquisition',
    channelIds: ['tiktok-ads', 'instagram-ads', 'cinema-onscreen', 'spotify-audio', 'influencer-kol', 'youtube-ads'],
  },
  trust: {
    label: '🏛️ Trust & Heritage',
    desc: 'Credibility-first media',
    channelIds: ['st-full-page', 'st-half-page', 'tv-ch5-ch8', 'radio-english-drive', 'influencer-kol', 'berita-tamil'],
  },
}

function optimizeBudget(budget: number, weeks: number, goal: string): OptimizedPlan {
  const eligible = MEDIA_CHANNELS
    .filter(c => GOAL_PRESETS[goal]?.channelIds.includes(c.id))
    .map(c => {
      const w = Math.max(weeks, c.minWeeks)
      const minCost = c.costPerUnitPerWeek * c.minUnits * w + c.productionCost * c.minUnits
      const minImpr = c.weeklyImpressionsPerUnit * c.minUnits * w
      return { channel: c, weeks: w, minCost, effCpm: (minCost / minImpr) * 1000 }
    })
    .sort((a, b) => a.effCpm - b.effCpm)

  const lines: LineResult[] = []
  let remaining = budget

  for (const e of eligible) {
    if (e.minCost > remaining) continue
    // Start at minimum units, then add units while budget allows (cap at 35% of total per channel)
    const channelCap = budget * 0.4
    const perUnitCost = e.channel.costPerUnitPerWeek * e.weeks + e.channel.productionCost
    let units = e.channel.minUnits
    let cost = e.minCost
    while (cost + perUnitCost <= Math.min(remaining, channelCap)) {
      units += 1
      cost += perUnitCost
    }
    const line = calcLine({ channelId: e.channel.id, units, weeks: e.weeks })
    if (line) {
      lines.push(line)
      remaining -= line.totalCost
    }
  }

  const totalCost = lines.reduce((s, l) => s + l.totalCost, 0)
  const totalImpressions = lines.reduce((s, l) => s + l.totalImpressions, 0)
  return {
    lines,
    totalCost,
    totalImpressions,
    blendedCpm: totalImpressions > 0 ? (totalCost / totalImpressions) * 1000 : 0,
    leftover: budget - totalCost,
  }
}

// ─── Channel picker card ──────────────────────────────────────────────────────

function ChannelCard({ channel, onAdd, added }: { channel: MediaChannel; onAdd: () => void; added: boolean }) {
  const cat = CATEGORY_META[channel.category]
  const weeklyMinCost = channel.costPerUnitPerWeek * channel.minUnits
  const cpmAtMin = ((channel.costPerUnitPerWeek + channel.productionCost / channel.minWeeks) / channel.weeklyImpressionsPerUnit) * 1000

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-4 flex flex-col gap-2.5 relative"
      style={{ backgroundColor: 'var(--color-surface)', border: `1.5px solid ${added ? cat.color : 'var(--color-border)'}` }}
    >
      {channel.cdgOwned && (
        <span className="absolute top-3 right-3 text-[9px] font-black px-2 py-0.5 rounded-full"
          style={{ backgroundColor: 'rgba(3,103,252,0.1)', color: ZIG_BLUE }}>
          CDG OWNED
        </span>
      )}

      <div className="flex items-center gap-2.5">
        <span className="text-2xl">{channel.icon}</span>
        <div className="min-w-0">
          <p className="text-sm font-bold leading-tight" style={{ color: 'var(--color-text-1)' }}>{channel.name}</p>
          <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>{channel.vendor}</p>
        </div>
      </div>

      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full self-start"
        style={{ backgroundColor: `${cat.color}15`, color: cat.color }}>
        {cat.label}
      </span>

      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg py-1.5" style={{ backgroundColor: 'var(--color-surface-2)' }}>
          <p className="text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-text-3)' }}>Per {channel.unitLabel.split(' ')[0]}/wk</p>
          <p className="text-xs font-bold" style={{ color: 'var(--color-text-1)' }}>{fmtSGD(channel.costPerUnitPerWeek)}</p>
        </div>
        <div className="rounded-lg py-1.5" style={{ backgroundColor: 'var(--color-surface-2)' }}>
          <p className="text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-text-3)' }}>Est. CPM</p>
          <p className="text-xs font-bold" style={{ color: cpmAtMin < 3 ? '#10B981' : cpmAtMin < 8 ? '#F59E0B' : '#EF4444' }}>
            S${cpmAtMin.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="text-[10px] space-y-1" style={{ color: 'var(--color-text-3)' }}>
        <p>👁 {fmtImpressions(channel.weeklyImpressionsPerUnit)} views/{channel.unitLabel.split(' ')[0]}/wk · ⏱ {channel.dwellTime}</p>
        <p>Min: {channel.minUnits} {channel.unitLabel.split(' ')[0]}(s) × {channel.minWeeks} wks ≈ {fmtSGD(weeklyMinCost * channel.minWeeks + channel.productionCost * channel.minUnits)}</p>
      </div>

      <button
        onClick={onAdd}
        disabled={added}
        className="mt-auto flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
        style={added
          ? { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }
          : { backgroundColor: ZIG_BLUE, color: '#fff' }}
      >
        {added ? '✓ In Plan' : <><Plus size={13} /> Add to Plan</>}
      </button>
    </motion.div>
  )
}

// ─── Vendors directory ────────────────────────────────────────────────────────

function VendorsTab() {
  // Group channels by vendor
  const vendors = useMemo(() => {
    const map = new Map<string, typeof MEDIA_CHANNELS>()
    for (const c of MEDIA_CHANNELS) {
      const list = map.get(c.vendor) ?? []
      list.push(c)
      map.set(c.vendor, list)
    }
    // CDG-owned vendors first, then by channel count
    return [...map.entries()].sort((a, b) => {
      const aCdg = a[1].some(c => c.cdgOwned) ? 1 : 0
      const bCdg = b[1].some(c => c.cdgOwned) ? 1 : 0
      if (aCdg !== bCdg) return bCdg - aCdg
      return b[1].length - a[1].length
    })
  }, [])

  return (
    <div className="space-y-4">
      {vendors.map(([vendor, channels]) => {
        const isCdg = channels.some(c => c.cdgOwned)
        const cheapest = Math.min(...channels.map(c => c.costPerUnitPerWeek))
        const priciest = Math.max(...channels.map(c => c.costPerUnitPerWeek))
        return (
          <div key={vendor} className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--color-surface)', border: `1.5px solid ${isCdg ? 'rgba(3,103,252,0.35)' : 'var(--color-border)'}` }}>
            {/* Vendor header */}
            <div className="px-5 py-4 flex items-center gap-3 border-b"
              style={{ borderColor: 'var(--color-border)', backgroundColor: isCdg ? 'rgba(3,103,252,0.04)' : 'transparent' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: isCdg ? ZIG_BLUE : 'var(--color-surface-2)' }}>
                <Building2 size={17} style={{ color: isCdg ? '#fff' : 'var(--color-text-3)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>{vendor}</h3>
                  {isCdg && (
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'rgba(3,103,252,0.1)', color: ZIG_BLUE }}>
                      CDG GROUP — PREFERENTIAL RATES
                    </span>
                  )}
                </div>
                <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                  {channels.length} service{channels.length > 1 ? 's' : ''} · {fmtSGD(cheapest)}{cheapest !== priciest ? ` – ${fmtSGD(priciest)}` : ''} per unit/week
                </p>
              </div>
            </div>

            {/* Services table */}
            <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {channels.map(c => {
                const cat = CATEGORY_META[c.category]
                const minBuy = c.costPerUnitPerWeek * c.minUnits * c.minWeeks + c.productionCost * c.minUnits
                return (
                  <div key={c.id} className="px-5 py-3 flex items-center gap-3">
                    <span className="text-lg flex-shrink-0">{c.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{c.name}</p>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ backgroundColor: `${cat.color}12`, color: cat.color }}>
                          {cat.label}
                        </span>
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-3)' }}>{c.bestFor}</p>
                    </div>
                    <div className="text-right flex-shrink-0 w-28">
                      <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>{fmtSGD(c.costPerUnitPerWeek)}</p>
                      <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>per {c.unitLabel.split(' (')[0]}/wk</p>
                    </div>
                    <div className="text-right flex-shrink-0 w-28 hidden md:block">
                      <p className="text-xs font-semibold" style={{ color: 'var(--color-text-2)' }}>{c.productionCost > 0 ? fmtSGD(c.productionCost) : 'Free'}</p>
                      <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>production/unit</p>
                    </div>
                    <div className="text-right flex-shrink-0 w-32 hidden lg:block">
                      <p className="text-xs font-semibold" style={{ color: '#F59E0B' }}>{fmtSGD(minBuy)}</p>
                      <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>min entry ({c.minUnits} × {c.minWeeks}wk)</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Link plan to project ─────────────────────────────────────────────────────

interface StoredCampaign { id: string; name: string }

function LinkToProjectButton({ planResults, total, goalLabel }: {
  planResults: LineResult[]
  total: number
  goalLabel: string
}) {
  const [open, setOpen] = useState(false)
  const [campaigns, setCampaigns] = useState<StoredCampaign[]>([])
  const [linkedTo, setLinkedTo] = useState<string | null>(null)

  const loadCampaigns = () => {
    try {
      const raw = localStorage.getItem('zp_campaigns')
      const parsed = raw ? JSON.parse(raw) as StoredCampaign[] : []
      setCampaigns(parsed.map(c => ({ id: c.id, name: c.name })))
    } catch {
      setCampaigns([])
    }
  }

  const linkPlan = (campaign: StoredCampaign) => {
    try {
      const raw = localStorage.getItem('zp_campaign_budgets')
      const budgets = raw ? JSON.parse(raw) as Record<string, unknown> : {}
      budgets[campaign.id] = {
        campaignName: campaign.name,
        goal: goalLabel,
        totalCost: Math.round(total),
        savedAt: new Date().toISOString(),
        lines: planResults.map(l => ({
          channel: l.channel.name,
          vendor: l.channel.vendor,
          units: l.units,
          weeks: l.weeks,
          totalCost: Math.round(l.totalCost),
          impressions: l.totalImpressions,
        })),
      }
      localStorage.setItem('zp_campaign_budgets', JSON.stringify(budgets))
      setLinkedTo(campaign.name)
      setOpen(false)
      setTimeout(() => setLinkedTo(null), 3000)
    } catch { /* storage full — ignore */ }
  }

  return (
    <div className="relative">
      <button
        onClick={() => { loadCampaigns(); setOpen(!open) }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
        style={linkedTo
          ? { backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981' }
          : { backgroundColor: 'rgba(3,103,252,0.08)', color: ZIG_BLUE }}>
        {linkedTo ? <><Check size={12} /> Linked to {linkedTo}</> : <><Link2 size={12} /> Link to Project</>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl z-50 overflow-hidden"
            style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md, 0 8px 30px rgba(0,0,0,0.12))' }}>
            <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: 'var(--color-border)' }}>
              <p className="text-xs font-bold" style={{ color: 'var(--color-text-1)' }}>Attach budget to project</p>
              <button onClick={() => setOpen(false)}><X size={13} style={{ color: 'var(--color-text-3)' }} /></button>
            </div>
            {campaigns.length === 0 ? (
              <p className="px-4 py-4 text-xs" style={{ color: 'var(--color-text-3)' }}>
                No projects yet — create one in Campaign Studio first.
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y" style={{ borderColor: 'var(--color-border)' }}>
                {campaigns.map(c => (
                  <button key={c.id} onClick={() => linkPlan(c)}
                    className="w-full px-4 py-2.5 text-left text-sm font-semibold transition-colors hover:opacity-70"
                    style={{ color: 'var(--color-text-1)' }}>
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function MediaBudgetPage() {
  const [view, setView] = useState<'calculator' | 'vendors'>('calculator')
  const [mode, setMode] = useState<'builder' | 'optimizer'>('optimizer')
  const [items, setItems] = useState<LineItem[]>([])
  const [catFilter, setCatFilter] = useState<string>('all')

  // Optimizer state
  const [budget, setBudget] = useState(50000)
  const [weeks, setWeeks] = useState(4)
  const [goal, setGoal] = useState('all')

  // AI insight
  const [aiLoading, setAiLoading] = useState(false)
  const [aiInsight, setAiInsight] = useState('')

  const lineResults = useMemo(
    () => items.map(calcLine).filter((l): l is LineResult => l !== null),
    [items]
  )
  const builderTotal = lineResults.reduce((s, l) => s + l.totalCost, 0)
  const builderImpr = lineResults.reduce((s, l) => s + l.totalImpressions, 0)

  const plan = useMemo(() => optimizeBudget(budget, weeks, goal), [budget, weeks, goal])

  const addChannel = useCallback((c: MediaChannel) => {
    setItems(prev => prev.some(i => i.channelId === c.id)
      ? prev
      : [...prev, { channelId: c.id, units: c.minUnits, weeks: c.minWeeks }])
  }, [])

  const updateItem = useCallback((id: string, field: 'units' | 'weeks', value: number) => {
    setItems(prev => prev.map(i => i.channelId === id ? { ...i, [field]: value } : i))
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.channelId !== id))
  }, [])

  const activeResults = mode === 'builder' ? lineResults : plan.lines
  const activeTotal = mode === 'builder' ? builderTotal : plan.totalCost
  const activeImpr = mode === 'builder' ? builderImpr : plan.totalImpressions

  const askAI = async () => {
    setAiLoading(true)
    setAiInsight('')
    const planDesc = activeResults.map(l =>
      `${l.channel.name}: ${l.units} units × ${l.weeks} wks = ${fmtSGD(l.totalCost)} (${fmtImpressions(l.totalImpressions)} impressions, CPM S$${l.cpm.toFixed(2)})`
    ).join('\n')
    try {
      const model = localStorage.getItem('OLLAMA_MODEL') || 'gemma3:4b'
      const res = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          stream: false,
          messages: [
            { role: 'system', content: 'You are a senior Singapore media planner for ComfortDelGro (Zig taxi app). Be concise — 4 short bullet points max. Focus on actionable optimisation, channel mix risks, and one competitive angle vs Grab/GoJek.' },
            { role: 'user', content: `Review this media plan (budget ${fmtSGD(activeTotal)}, ${fmtImpressions(activeImpr)} total impressions):\n${planDesc}\n\nGive sharp recommendations.` },
          ],
        }),
      })
      const data = await res.json()
      setAiInsight(data?.message?.content || 'No response from Ollama.')
    } catch {
      setAiInsight('⚠️ Could not reach Ollama. Make sure it is running locally (ollama serve).')
    } finally {
      setAiLoading(false)
    }
  }

  const exportPlan = () => {
    const rows = [
      ['Channel', 'Vendor', 'Units', 'Weeks', 'Media Cost', 'Production', 'Total', 'Impressions', 'CPM'],
      ...activeResults.map(l => [
        l.channel.name, l.channel.vendor, l.units, l.weeks,
        Math.round(l.mediaCost), Math.round(l.productionCost), Math.round(l.totalCost),
        l.totalImpressions, l.cpm.toFixed(2),
      ]),
      ['TOTAL', '', '', '', '', '', Math.round(activeTotal), activeImpr, activeImpr > 0 ? ((activeTotal / activeImpr) * 1000).toFixed(2) : '0'],
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `zigpulse-media-plan-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  const filteredChannels = catFilter === 'all'
    ? MEDIA_CHANNELS
    : MEDIA_CHANNELS.filter(c => c.category === catFilter)

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Media Budget Calculator" />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-[1200px] mx-auto space-y-6">

            {/* Top tabs: Calculator | Vendors */}
            <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
              {([
                { id: 'calculator', label: 'Budget Calculator', icon: Calculator },
                { id: 'vendors', label: 'Vendors & Rate Card', icon: Building2 },
              ] as const).map(t => (
                <button key={t.id} onClick={() => setView(t.id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                  style={view === t.id
                    ? { backgroundColor: ZIG_BLUE, color: '#fff' }
                    : { backgroundColor: 'transparent', color: 'var(--color-text-3)' }}>
                  <t.icon size={14} /> {t.label}
                </button>
              ))}
            </div>

            {/* ── VENDORS TAB ── */}
            {view === 'vendors' && <VendorsTab />}

            {/* ── CALCULATOR TAB ── */}
            {view === 'calculator' && (<>

            {/* Mode switch */}
            <div className="flex items-center gap-2">
              {([
                { id: 'optimizer', label: 'Smart Optimizer', icon: Zap, desc: 'Enter budget → get the best mix' },
                { id: 'builder', label: 'Manual Builder', icon: Calculator, desc: 'Pick channels yourself' },
              ] as const).map(m => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  className="flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-all"
                  style={mode === m.id
                    ? { backgroundColor: ZIG_BLUE, color: '#fff', boxShadow: '0 4px 14px rgba(3,103,252,0.3)' }
                    : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                  <m.icon size={16} />
                  <div className="text-left">
                    <p className="text-sm font-bold leading-tight">{m.label}</p>
                    <p className="text-[10px] opacity-80">{m.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* ── OPTIMIZER MODE ── */}
            {mode === 'optimizer' && (
              <div className="rounded-2xl p-6 space-y-5"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold block mb-2" style={{ color: 'var(--color-text-2)' }}>
                      Total Budget (SGD)
                    </label>
                    <input type="number" value={budget} min={1000} step={1000}
                      onChange={e => setBudget(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl text-lg font-bold"
                      style={{ backgroundColor: 'var(--color-surface-2)', border: '1.5px solid var(--color-border)', color: 'var(--color-text-1)', outline: 'none' }} />
                    <input type="range" min={5000} max={500000} step={5000} value={budget}
                      onChange={e => setBudget(Number(e.target.value))}
                      className="w-full mt-2 accent-blue-600" />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-2" style={{ color: 'var(--color-text-2)' }}>
                      Campaign Duration
                    </label>
                    <div className="flex gap-1.5 flex-wrap">
                      {[2, 4, 8, 12].map(w => (
                        <button key={w} onClick={() => setWeeks(w)}
                          className="px-3.5 py-2 rounded-xl text-sm font-bold"
                          style={weeks === w
                            ? { backgroundColor: ZIG_BLUE, color: '#fff' }
                            : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                          {w} wks
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-2" style={{ color: 'var(--color-text-2)' }}>
                      Campaign Goal
                    </label>
                    <select value={goal} onChange={e => setGoal(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl text-sm font-semibold"
                      style={{ backgroundColor: 'var(--color-surface-2)', border: '1.5px solid var(--color-border)', color: 'var(--color-text-1)', outline: 'none' }}>
                      {Object.entries(GOAL_PRESETS).map(([id, g]) => (
                        <option key={id} value={id}>{g.label} — {g.desc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {plan.leftover > 0 && plan.lines.length > 0 && (
                  <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
                    💡 {fmtSGD(plan.leftover)} unallocated — channel minimums prevent further spend. Try a longer duration or different goal.
                  </p>
                )}
              </div>
            )}

            {/* ── BUILDER MODE: channel catalogue ── */}
            {mode === 'builder' && (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <button onClick={() => setCatFilter('all')}
                    className="px-3 py-1.5 rounded-full text-xs font-bold"
                    style={catFilter === 'all'
                      ? { backgroundColor: ZIG_BLUE, color: '#fff' }
                      : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                    All Channels
                  </button>
                  {Object.entries(CATEGORY_META).map(([id, c]) => (
                    <button key={id} onClick={() => setCatFilter(id)}
                      className="px-3 py-1.5 rounded-full text-xs font-bold"
                      style={catFilter === id
                        ? { backgroundColor: c.color, color: '#fff' }
                        : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredChannels.map(c => (
                    <ChannelCard key={c.id} channel={c}
                      added={items.some(i => i.channelId === c.id)}
                      onAdd={() => addChannel(c)} />
                  ))}
                </div>
              </>
            )}

            {/* ── RESULTS: the plan table ── */}
            {activeResults.length > 0 && (
              <motion.div layout className="rounded-2xl overflow-hidden"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="px-6 py-4 flex items-center justify-between border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center gap-2">
                    <PieChart size={16} style={{ color: ZIG_BLUE }} />
                    <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>
                      {mode === 'optimizer' ? `Optimized Plan — ${GOAL_PRESETS[goal].label}` : 'Your Media Plan'}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <LinkToProjectButton
                      planResults={activeResults}
                      total={activeTotal}
                      goalLabel={mode === 'optimizer' ? GOAL_PRESETS[goal].label : 'Manual plan'} />
                    <button onClick={askAI} disabled={aiLoading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                      style={{ backgroundColor: 'rgba(139,92,246,0.1)', color: '#8B5CF6' }}>
                      {aiLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                      AI Review
                    </button>
                    <button onClick={exportPlan}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                      style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                      <Download size={12} /> CSV
                    </button>
                  </div>
                </div>

                {/* Lines */}
                <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  {activeResults.map(l => {
                    const cat = CATEGORY_META[l.channel.category]
                    const share = activeTotal > 0 ? (l.totalCost / activeTotal) * 100 : 0
                    return (
                      <div key={l.channel.id} className="px-6 py-4 flex items-center gap-4">
                        <span className="text-xl flex-shrink-0">{l.channel.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold truncate" style={{ color: 'var(--color-text-1)' }}>{l.channel.name}</p>
                            {l.channel.cdgOwned && (
                              <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: 'rgba(3,103,252,0.1)', color: ZIG_BLUE }}>CDG</span>
                            )}
                          </div>
                          {/* Share bar */}
                          <div className="h-1.5 rounded-full mt-1.5 overflow-hidden" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                            <div className="h-full rounded-full transition-all" style={{ width: `${share}%`, backgroundColor: cat.color }} />
                          </div>
                        </div>

                        {/* Editable in builder mode */}
                        {mode === 'builder' ? (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="text-center">
                              <p className="text-[9px] uppercase" style={{ color: 'var(--color-text-3)' }}>Units</p>
                              <input type="number" value={l.units} min={l.channel.minUnits}
                                onChange={e => updateItem(l.channel.id, 'units', Number(e.target.value))}
                                className="w-16 px-2 py-1 rounded-lg text-xs font-bold text-center"
                                style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-1)', outline: 'none' }} />
                            </div>
                            <div className="text-center">
                              <p className="text-[9px] uppercase" style={{ color: 'var(--color-text-3)' }}>Weeks</p>
                              <input type="number" value={l.weeks} min={l.channel.minWeeks}
                                onChange={e => updateItem(l.channel.id, 'weeks', Number(e.target.value))}
                                className="w-14 px-2 py-1 rounded-lg text-xs font-bold text-center"
                                style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-1)', outline: 'none' }} />
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs flex-shrink-0" style={{ color: 'var(--color-text-3)' }}>
                            {l.units} × {l.weeks} wks
                          </p>
                        )}

                        <div className="text-right flex-shrink-0 w-24">
                          <p className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>{fmtSGD(l.totalCost)}</p>
                          <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>{share.toFixed(0)}% of plan</p>
                        </div>
                        <div className="text-right flex-shrink-0 w-20">
                          <p className="text-xs font-bold" style={{ color: 'var(--color-text-2)' }}>{fmtImpressions(l.totalImpressions)}</p>
                          <p className="text-[10px]" style={{ color: l.cpm < 3 ? '#10B981' : l.cpm < 8 ? '#F59E0B' : '#EF4444' }}>
                            CPM S${l.cpm.toFixed(2)}
                          </p>
                        </div>

                        {mode === 'builder' && (
                          <button onClick={() => removeItem(l.channel.id)}
                            className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ color: 'var(--color-danger)' }}>
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Totals */}
                <div className="px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 border-t"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-2)' }}>
                  {[
                    { label: 'Total Investment', value: fmtSGD(activeTotal), color: ZIG_BLUE },
                    { label: 'Total Impressions', value: fmtImpressions(activeImpr), color: '#10B981' },
                    { label: 'Blended CPM', value: activeImpr > 0 ? `S$${((activeTotal / activeImpr) * 1000).toFixed(2)}` : '—', color: '#F59E0B' },
                    { label: 'Est. Weekly Reach', value: fmtImpressions(activeImpr / Math.max(weeks, 1) * 0.6), color: '#8B5CF6' },
                  ].map(s => (
                    <div key={s.label}>
                      <p className="text-[10px] uppercase tracking-wide font-bold" style={{ color: 'var(--color-text-3)' }}>{s.label}</p>
                      <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Empty state for builder */}
            {mode === 'builder' && lineResults.length === 0 && (
              <div className="rounded-2xl p-10 text-center"
                style={{ backgroundColor: 'var(--color-surface)', border: '1.5px dashed var(--color-border)' }}>
                <Target size={28} className="mx-auto mb-2" style={{ color: 'var(--color-text-3)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>No channels in your plan yet</p>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-3)' }}>Add channels from the catalogue above to see real-time cost & reach calculations</p>
              </div>
            )}

            {/* AI Insight */}
            <AnimatePresence>
              {aiInsight && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl p-5"
                  style={{ backgroundColor: 'rgba(139,92,246,0.05)', border: '1.5px solid rgba(139,92,246,0.25)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb size={15} style={{ color: '#8B5CF6' }} />
                    <h4 className="text-sm font-bold" style={{ color: 'var(--color-text-1)' }}>AI Media Planner Review</h4>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(139,92,246,0.12)', color: '#8B5CF6' }}>
                      OLLAMA · LOCAL
                    </span>
                  </div>
                  <div className="text-sm whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--color-text-2)' }}>
                    {aiInsight}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            </>)}

            {/* Rate disclaimer */}
            <p className="text-[10px] text-center pb-4" style={{ color: 'var(--color-text-3)' }}>
              Rates are 2026 planning estimates based on published Singapore OOH market data (Moove Media, JCDecaux, Clear Channel, SMRT Media, Stellar Ace).
              Actual quotes vary by location tier and volume. CDG-owned channels (Moove Media) may carry internal preferential rates.
            </p>

          </div>
        </main>
      </div>
    </div>
  )
}
