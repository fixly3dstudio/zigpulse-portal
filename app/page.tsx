'use client'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { api } from '@/lib/api'
import type { Opportunity, Event, WeatherSummary, TransportAlert } from '@/lib/types'
import {
  STATIC_OPPORTUNITIES,
  STATIC_EVENTS,
  STATIC_WEATHER,
  STATIC_TRANSPORT,
} from '@/lib/static-data'
import {
  Sparkles, CalendarDays, CloudSun, Train, ArrowUpRight,
  X, MapPin, Users, Clock, AlertTriangle, TrendingUp,
  Droplets, Wind, ChevronRight, Zap, BarChart3,
  Paintbrush, FolderKanban, ImageIcon, BrainCircuit
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import EventsWidget from '@/components/dashboard/EventsWidget'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SEV_COLOR: Record<string, string> = {
  CRITICAL: 'var(--danger)', HIGH: 'var(--danger)', MEDIUM: 'var(--warn)', LOW: 'var(--success)',
}

function daysUntil(date?: string | null) {
  if (!date) return null
  const d = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000)
  if (d <= 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  return `in ${d}d`
}

function tint(color: string, amount = 12) {
  return `color-mix(in srgb, ${color} ${amount}%, transparent)`
}

function ScoreRing({ score, size = 52 }: { score: number; size?: number }) {
  const r = size / 2 - 5
  const circ = 2 * Math.PI * r
  const color = score >= 85 ? 'var(--danger)' : score >= 65 ? 'var(--warn)' : score >= 45 ? 'var(--brand)' : 'var(--success)'
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="4" style={{ stroke: 'var(--color-surface-2)' }} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="4" stroke={color} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - (score / 100) * circ} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold tabular-nums" style={{ color }}>{score}</span>
      </div>
    </div>
  )
}

// ─── Detail Drawer ────────────────────────────────────────────────────────────

type DrawerKind = 'opportunities' | 'events' | 'weather' | 'transport' | null

interface DrawerProps {
  kind: DrawerKind
  opportunities: Opportunity[]
  events: Event[]
  weather: WeatherSummary | null
  transport: TransportAlert[]
  onClose: () => void
}

function DetailDrawer({ kind, opportunities, events, weather, transport, onClose }: DrawerProps) {
  if (!kind) return null

  const titles: Record<string, string> = {
    opportunities: 'Active Opportunities',
    events: 'Upcoming Events',
    weather: 'Weather Intelligence',
    transport: 'Transport Alerts',
  }

  const hrefs: Record<string, string> = {
    opportunities: '/opportunity-feed',
    events: '/events',
    weather: '/weather-intelligence',
    transport: '/transport',
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-md flex flex-col h-full overflow-hidden"
        style={{ backgroundColor: 'var(--color-bg)', borderLeft: '1px solid var(--color-border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
          <h2 className="text-base font-bold" style={{ color: 'var(--color-text-1)' }}>{titles[kind]}</h2>
          <div className="flex items-center gap-2">
            <Link href={hrefs[kind]}
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-semibold"
              style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}>
              View All <ArrowUpRight size={12} />
            </Link>
            <button onClick={onClose} className="p-1.5 rounded-lg"
              style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">

          {kind === 'opportunities' && (
            opportunities.length === 0
              ? <p className="text-sm text-center py-10" style={{ color: 'var(--color-text-3)' }}>No active opportunities</p>
              : opportunities.map(opp => {
                const color = SEV_COLOR[opp.severity] || 'var(--brand)'
                return (
                  <div key={opp.id} className="rounded-xl p-4"
                    style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                    <div className="flex items-start gap-3">
                      <ScoreRing score={opp.score} size={44} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{opp.title}</p>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: tint(color), color }}>
                            {opp.severity}
                          </span>
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>{opp.type}</p>
                        {opp.suggestedCampaign && (
                          <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--color-text-2)' }}>
                            {opp.suggestedCampaign}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                            Reach: {opp.potentialReach?.toLocaleString()}
                          </span>
                          {opp.startDate && (
                            <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                              {daysUntil(opp.startDate)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
          )}

          {kind === 'events' && (
            events.length === 0
              ? <p className="text-sm text-center py-10" style={{ color: 'var(--color-text-3)' }}>No upcoming events</p>
              : events.map(ev => (
                <div key={ev.id} className="rounded-xl p-4"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{ev.name}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <MapPin size={11} style={{ color: 'var(--color-text-3)' }} />
                        <span className="text-xs" style={{ color: 'var(--color-text-3)' }}>{ev.venue}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1 text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                          <Users size={10} /> {ev.attendanceEst?.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1 text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                          <Clock size={10} /> {daysUntil(ev.startDate)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-semibold tabular-nums" style={{ color: ev.opportunityScore >= 85 ? 'var(--danger)' : ev.opportunityScore >= 65 ? 'var(--warn)' : 'var(--brand)' }}>
                        {ev.opportunityScore}
                      </div>
                      <div className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>score</div>
                    </div>
                  </div>
                </div>
              ))
          )}

          {kind === 'weather' && weather && (
            <>
              {weather.today && (
                <div className="rounded-xl p-5"
                  style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}>
                  <p className="text-xs font-bold opacity-75 uppercase tracking-wide">Today</p>
                  <p className="text-4xl font-semibold tabular-nums mt-1">{weather.today.high}°C</p>
                  <p className="text-sm mt-1 opacity-90">{weather.today.condition}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="flex items-center gap-1 text-xs opacity-80">
                      <Droplets size={12} /> {weather.today.rainProb}% rain
                    </span>
                    <span className="flex items-center gap-1 text-xs opacity-80">
                      <Wind size={12} /> {weather.today.low}°–{weather.today.high}°
                    </span>
                    <span className="flex items-center gap-1 text-xs opacity-80">
                      <TrendingUp size={12} /> +{weather.today.demandUplift}% demand
                    </span>
                  </div>
                </div>
              )}
              {weather.forecast.slice(0, 6).map(day => (
                <div key={day.id} className="rounded-xl p-3 flex items-center gap-3"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <div className="w-20 flex-shrink-0">
                    <p className="text-xs font-semibold" style={{ color: 'var(--color-text-1)' }}>
                      {new Date(day.date).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <p className="flex-1 text-xs" style={{ color: 'var(--color-text-2)' }}>{day.condition}</p>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs" style={{ color: '#0ea5e9' }}>
                      <Droplets size={10} className="inline" /> {day.rainProb}%
                    </span>
                    <span className="text-xs font-bold" style={{ color: 'var(--color-text-1)' }}>
                      {day.high}°
                    </span>
                  </div>
                </div>
              ))}
            </>
          )}

          {kind === 'transport' && (
            transport.length === 0
              ? (
                <div className="text-center py-10">
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-text-2)' }}>All Clear</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-3)' }}>No active transport disruptions</p>
                </div>
              )
              : transport.map(alert => {
                const color = SEV_COLOR[alert.severity] || 'var(--brand)'
                return (
                  <div key={alert.id} className="rounded-xl p-4"
                    style={{ backgroundColor: 'var(--color-surface)', border: `1px solid ${color}40` }}>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: tint(color) }}>
                        <Train size={14} style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>
                            {alert.affectedLine || alert.affectedRoad || alert.type}
                          </p>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: tint(color), color }}>
                            {alert.severity}
                          </span>
                        </div>
                        <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--color-text-2)' }}>
                          {alert.description}
                        </p>
                        <p className="text-[11px] mt-1.5" style={{ color: 'var(--color-text-3)' }}>
                          +{alert.demandUplift}% demand uplift
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })
          )}
        </div>
      </motion.div>
    </div>
  )
}

// ─── Quick Icon Card ──────────────────────────────────────────────────────────

interface QuickCardProps {
  icon: React.ElementType
  label: string
  value: string
  sublabel: string
  color: string
  badge?: number
  onClick: () => void
}

interface ActionTileProps {
  href: string
  icon: React.ElementType
  title: string
  description: string
}

function ActionTile({ href, icon: Icon, title, description }: ActionTileProps) {
  return (
    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }}>
      <Link
        href={href}
        className="group flex h-full flex-col gap-3 rounded-xl border p-4 transition-colors"
        style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--surface)' }}
        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--color-surface)' }}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <Icon size={16} style={{ color: 'var(--color-primary)' }} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold" style={{ color: 'var(--color-text-1)' }}>{title}</p>
          <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--color-text-3)' }}>{description}</p>
        </div>
      </Link>
    </motion.div>
  )
}

function QuickCard({ icon: Icon, label, value, sublabel, color, badge, onClick }: QuickCardProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      className="relative w-full rounded-xl border p-5 text-left transition-colors group"
      style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
    >
      {badge !== undefined && badge > 0 && (
        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full" style={{ backgroundColor: color }}>
          <span className="text-[10px] font-semibold text-white">{badge}</span>
        </div>
      )}
      <div className="flex items-start justify-between">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <Icon size={19} style={{ color }} />
        </div>
        <ArrowUpRight size={16} className="opacity-40 transition-opacity group-hover:opacity-100" style={{ color: 'var(--color-text-2)' }} />
      </div>
      <p className="text-3xl font-semibold tabular-nums leading-none" style={{ color: 'var(--color-text-1)' }}>{value}</p>
      <p className="mt-3 text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>{label}</p>
      <p className="mt-1 text-xs" style={{ color: 'var(--color-text-3)' }}>{sublabel}</p>
    </motion.button>
  )
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [weather, setWeather] = useState<WeatherSummary | null>(null)
  const [transport, setTransport] = useState<TransportAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [drawer, setDrawer] = useState<DrawerKind>(null)
  const [backendDown, setBackendDown] = useState(false)

  useEffect(() => {
    // Always seed with 6-month static data immediately — no loading delay
    setOpportunities(STATIC_OPPORTUNITIES.filter(o => !o.dismissed))
    setEvents(STATIC_EVENTS)
    setWeather(STATIC_WEATHER)
    setTransport(STATIC_TRANSPORT)
    setLoading(false)

    // Then try to merge live backend data on top
    Promise.allSettled([
      api.getOpportunities(),
      api.getUpcomingEvents(),
      api.getWeatherSummary(),
      api.getTransportAlerts(),
    ]).then(([opps, evs, wx, tr]) => {
      if (opps.status === 'fulfilled') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const raw: any = opps.value
        const live: Opportunity[] = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : []
        const liveIds = new Set(live.map(o => o.id))
        // Merge: live first, then static entries not already covered
        setOpportunities([
          ...live.filter(o => !o.dismissed),
          ...STATIC_OPPORTUNITIES.filter(o => !o.dismissed && !liveIds.has(o.id)),
        ])
      }
      if (evs.status === 'fulfilled') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const raw: any = evs.value
        const live: Event[] = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : []
        const liveIds = new Set(live.map(e => e.id))
        setEvents([...live, ...STATIC_EVENTS.filter(e => !liveIds.has(e.id))])
      }
      if (wx.status === 'fulfilled' && wx.value?.today) {
        // Merge live today + static forecast
        setWeather({
          today: wx.value.today,
          elNinoConfidence: wx.value.elNinoConfidence ?? 0,
          forecast: [
            ...(wx.value.forecast ?? []),
            ...STATIC_WEATHER.forecast,
          ],
        })
      }
      if (tr.status === 'fulfilled') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const raw: any = tr.value
        const live: TransportAlert[] = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : []
        const liveIds = new Set(live.map(t => t.id))
        setTransport([...live, ...STATIC_TRANSPORT.filter(t => !liveIds.has(t.id))])
      }
    }).catch(() => setBackendDown(true))
  }, [])

  const criticalCount = opportunities.filter(o => o.severity === 'CRITICAL' || o.severity === 'HIGH').length
  const topScore = opportunities.length ? Math.max(...opportunities.map(o => o.score)) : 0
  const todayWx = weather?.today
  const activeAlerts = transport.filter(t => t.severity === 'CRITICAL' || t.severity === 'HIGH').length

  const now = new Date()
  const upcomingEvents = events
    .filter(e => new Date(e.startDate) >= now)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 8)

  const topOpportunities = [...opportunities]
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Dashboard" />

        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col space-y-6 p-4 sm:p-6 lg:p-8"
        >

          {/* Backend warning */}
          {backendDown && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{ backgroundColor: 'color-mix(in srgb, var(--warn) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--warn) 30%, var(--border))', color: 'var(--warn)' }}>
              <AlertTriangle size={15} />
              <span className="text-xs font-medium">Backend offline — start the API on port 4000 for live data</span>
            </div>
          )}

          {/* Greeting */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
            <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
              Command centre
            </p>
            <h1 className="mt-1 text-2xl font-semibold leading-tight" style={{ color: 'var(--color-text-1)' }}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6" style={{ color: 'var(--color-text-2)' }}>
              {new Date().toLocaleDateString('en-SG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              {' · '}Singapore marketing intelligence and demand signals.
            </p>
            </div>
            <Link
              href="/campaign-studio"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
            >
              Create campaign <ArrowUpRight size={15} />
            </Link>
          </div>

          {/* ── Quick Intel Cards ── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-[148px] animate-pulse rounded-xl border" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }} />
              ))
            ) : (
              <>
                <QuickCard
                  icon={Sparkles}
                  label="Opportunities"
                  value={opportunities.length.toString()}
                  sublabel={`${criticalCount} high priority · Score ${topScore}`}
                  color="var(--brand)"
                  badge={criticalCount}
                  onClick={() => setDrawer('opportunities')}
                />
                <QuickCard
                  icon={CalendarDays}
                  label="Upcoming Events"
                  value={upcomingEvents.length.toString()}
                  sublabel={upcomingEvents[0] ? `Next: ${upcomingEvents[0].name.slice(0, 22)}…` : 'No events soon'}
                  color="var(--brand)"
                  onClick={() => setDrawer('events')}
                />
                <QuickCard
                  icon={CloudSun}
                  label="Weather Intel"
                  value={todayWx ? `${todayWx.high}°C` : '—'}
                  sublabel={todayWx ? `${todayWx.condition} · ${todayWx.rainProb}% rain` : 'No forecast data'}
                  color="var(--brand)"
                  onClick={() => setDrawer('weather')}
                />
                <QuickCard
                  icon={Train}
                  label="Transport Intel"
                  value={activeAlerts > 0 ? `${activeAlerts} Alert${activeAlerts !== 1 ? 's' : ''}` : 'All Clear'}
                  sublabel={activeAlerts > 0 ? 'Active disruptions detected' : 'No disruptions reported'}
                  color={activeAlerts > 0 ? 'var(--danger)' : 'var(--success)'}
                  badge={activeAlerts > 0 ? activeAlerts : undefined}
                  onClick={() => setDrawer('transport')}
                />
              </>
            )}
          </div>

          {/* ── Two-column widgets ── */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {/* Opportunities widget */}
            <div className="overflow-hidden rounded-xl border"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="flex items-center justify-between px-5 py-3 border-b"
                style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2">
                  <Sparkles size={15} style={{ color: 'var(--color-primary)' }} />
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>Top Opportunities</span>
                </div>
                <Link href="/opportunity-feed"
                  className="flex items-center gap-1 text-xs font-semibold"
                  style={{ color: 'var(--color-primary)' }}>
                  View all <ChevronRight size={13} />
                </Link>
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-5 py-3 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
                      <div className="flex-1 space-y-1">
                        <div className="h-3 rounded w-3/4 animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
                        <div className="h-2.5 rounded w-1/2 animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
                      </div>
                    </div>
                  ))
                ) : topOpportunities.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>No active opportunities</p>
                  </div>
                ) : (
                  topOpportunities.map((opp, i) => {
                    const color = SEV_COLOR[opp.severity] || 'var(--brand)'
                    return (
                      <motion.div
                        key={opp.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.2 }}
                        className="group flex cursor-pointer items-center gap-3 px-5 py-3 transition-colors"
                        style={{ backgroundColor: 'transparent' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--color-surface-2)')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                        onClick={() => setDrawer('opportunities')}
                      >
                        <ScoreRing score={opp.score} size={40} />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium" style={{ color: 'var(--color-text-1)' }}>{opp.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                              style={{ backgroundColor: tint(color), color }}>
                              {opp.severity}
                            </span>
                            <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                              {opp.type}
                            </span>
                            {opp.startDate && (
                              <span className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
                                · {daysUntil(opp.startDate)}
                              </span>
                            )}
                          </div>
                        </div>
                        <Link href={`/campaign-studio?opportunity=${opp.id}`}
                          onClick={e => e.stopPropagation()}
                          className="flex-shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-semibold opacity-0 transition-opacity group-hover:opacity-100"
                          style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}>
                          Campaign
                        </Link>
                      </motion.div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Upcoming & new events (auto-refreshes every 4h) */}
            <EventsWidget />
          </div>

          {/* ── Bottom row: Weather summary + Quick actions ── */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

            {/* Weather mini */}
            <div className="relative overflow-hidden rounded-xl border p-5"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <CloudSun size={16} style={{ color: 'var(--color-primary)' }} />
                  <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>Weather Today</span>
                </div>
                {todayWx ? (
                  <>
                    <p className="text-4xl font-semibold tabular-nums" style={{ color: 'var(--color-text-1)' }}>{todayWx.high}°<span className="text-2xl">C</span></p>
                    <p className="mt-1 text-sm" style={{ color: 'var(--color-text-2)' }}>{todayWx.condition}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-xs" style={{ color: 'var(--color-text-2)' }}>
                        <Droplets size={11} className="inline mr-0.5" />{todayWx.rainProb}%
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-text-2)' }}>
                        <TrendingUp size={11} className="inline mr-0.5" />+{todayWx.demandUplift}% demand
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--color-text-2)' }}>No data</p>
                )}
                <button onClick={() => setDrawer('weather')}
                  className="mt-4 flex items-center gap-1 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{ color: 'var(--color-primary)' }}>
                  Full forecast <ArrowUpRight size={12} />
                </button>
              </div>
            </div>

            {/* Quick actions */}
            <div className="rounded-xl border p-5 lg:col-span-2"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="flex items-center gap-2 mb-4">
                <Zap size={15} style={{ color: 'var(--color-primary)' }} />
                <span className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>Quick Actions</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Primary — full-width campaign CTA */}
                <Link href="/campaign-studio"
                  className="group col-span-1 flex items-center gap-4 rounded-xl p-4 transition-opacity hover:opacity-90 sm:col-span-3"
                  style={{ backgroundColor: 'var(--foreground)' }}>
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: 'color-mix(in srgb, var(--background) 12%, transparent)' }}>
                    <FolderKanban size={18} style={{ color: 'var(--background)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--background)' }}>Campaign Studio</p>
                    <p className="mt-0.5 text-xs" style={{ color: 'color-mix(in srgb, var(--background) 70%, transparent)' }}>Plan, brief and launch a new marketing campaign</p>
                  </div>
                  <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: 'var(--background)' }} />
                </Link>

                <ActionTile href="/creative-studio" icon={Paintbrush} title="Creative Studio" description="AI copy and content generation" />
                <ActionTile href="/competitor-intelligence" icon={TrendingUp} title="Competitors" description="Market position and response plays" />
                <ActionTile href="/opportunity-feed" icon={Sparkles} title="Opportunities" description="AI-surfaced campaign moments" />
                <ActionTile href="/image-library" icon={ImageIcon} title="Image Library" description="Browse and generate visuals" />
                <ActionTile href="/brand-voice" icon={BrainCircuit} title="Brand Voice" description="Tone, guidelines and AI persona" />
                <ActionTile href="/calendar" icon={CalendarDays} title="Calendar" description="Campaign schedule and events" />
              </div>
            </div>
          </div>

        </motion.main>
      </div>

      {/* Detail Drawer */}
      <AnimatePresence>
        {drawer && (
          <DetailDrawer
            kind={drawer}
            opportunities={opportunities}
            events={events}
            weather={weather}
            transport={transport}
            onClose={() => setDrawer(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
