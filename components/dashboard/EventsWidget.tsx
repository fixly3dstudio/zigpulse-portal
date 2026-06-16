'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, MapPin, RefreshCw, Sparkles, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { STATIC_EVENTS } from '@/lib/static-data'
import type { Event } from '@/lib/types'

const SEEN_KEY = 'zp_seen_event_ids'
const REFRESH_MS = 4 * 60 * 60 * 1000 // 4 hours

const CATEGORY_COLORS: Record<string, string> = {
  Festival: 'var(--warn)',
  Sports: 'var(--success)',
  Concert: 'var(--brand)',
  Exhibition: 'var(--brand)',
}

function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
}

export default function EventsWidget() {
  const [events, setEvents] = useState<Event[]>([])
  const [newIds, setNewIds] = useState<Set<string>>(new Set())
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const loadEvents = useCallback(async () => {
    setRefreshing(true)
    // Static events + any backend events (failure-safe)
    let merged: Event[] = [...STATIC_EVENTS]
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
      const res = await fetch(`${apiUrl}/events`, { signal: AbortSignal.timeout(4000) })
      if (res.ok) {
        const backend = await res.json() as Event[]
        if (Array.isArray(backend)) {
          const staticIds = new Set(merged.map(e => e.id))
          merged = [...merged, ...backend.filter(e => !staticIds.has(e.id))]
        }
      }
    } catch { /* backend optional */ }

    // Upcoming only, soonest first
    const upcoming = merged
      .filter(e => daysUntil(e.startDate) >= 0)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())

    // Detect events the user hasn't seen before
    const seenRaw = localStorage.getItem(SEEN_KEY)
    const seen = new Set<string>(seenRaw ? JSON.parse(seenRaw) : [])
    const fresh = new Set(upcoming.filter(e => !seen.has(e.id)).map(e => e.id))

    setEvents(upcoming)
    setNewIds(fresh)
    setLastRefresh(new Date())
    setRefreshing(false)

    // Mark all as seen for next visit (badge shows this session only)
    localStorage.setItem(SEEN_KEY, JSON.stringify(upcoming.map(e => e.id)))
  }, [])

  useEffect(() => {
    loadEvents()
    const interval = setInterval(loadEvents, REFRESH_MS)
    return () => clearInterval(interval)
  }, [loadEvents])

  const visible = events.slice(0, 6)
  const newCount = visible.filter(e => newIds.has(e.id)).length

  return (
    <div className="overflow-hidden rounded-xl border"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      {/* Header */}
      <div className="px-5 py-4 flex items-center gap-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <CalendarDays size={15} style={{ color: 'var(--color-primary)' }} />
        <span className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>Upcoming Events</span>
        {newCount > 0 && (
          <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
            style={{ backgroundColor: 'color-mix(in srgb, var(--success) 12%, transparent)', color: 'var(--success)' }}>
            <Sparkles size={9} /> {newCount} NEW
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          {lastRefresh && (
            <span className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>
              Updated {lastRefresh.toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' })} · auto every 4h
            </span>
          )}
          <button onClick={loadEvents} disabled={refreshing}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: 'var(--color-text-3)', backgroundColor: 'var(--color-surface-2)' }}>
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Events list */}
      <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
        {visible.length === 0 && (
          <p className="px-5 py-6 text-sm text-center" style={{ color: 'var(--color-text-3)' }}>
            No upcoming events
          </p>
        )}
        {visible.map((ev, i) => {
          const days = daysUntil(ev.startDate)
          const catColor = CATEGORY_COLORS[ev.category] ?? '#64748B'
          const isNew = newIds.has(ev.id)
          const scoreColor = ev.opportunityScore >= 85 ? 'var(--danger)' : ev.opportunityScore >= 70 ? 'var(--warn)' : 'var(--success)'
          return (
            <motion.div
              key={ev.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.2 }}
              className="px-5 py-3 flex items-center gap-3"
            >
              {/* Date block */}
              <div className="w-11 flex-shrink-0 text-center rounded-xl border py-1.5"
                style={{ backgroundColor: `color-mix(in srgb, ${catColor} 10%, transparent)`, borderColor: `color-mix(in srgb, ${catColor} 28%, var(--border))` }}>
                <p className="text-[9px] font-bold uppercase" style={{ color: catColor }}>
                  {new Date(ev.startDate).toLocaleDateString('en-SG', { month: 'short' })}
                </p>
                <p className="text-base font-semibold leading-none tabular-nums" style={{ color: 'var(--color-text-1)' }}>
                  {new Date(ev.startDate).getDate()}
                </p>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text-1)' }}>{ev.name}</p>
                  {isNew && (
                    <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: 'var(--success)', color: 'var(--background)' }}>NEW</span>
                  )}
                </div>
                <p className="text-[11px] flex items-center gap-1 mt-0.5 truncate" style={{ color: 'var(--color-text-3)' }}>
                  <MapPin size={9} className="flex-shrink-0" /> {ev.venue} · {ev.category}
                </p>
              </div>

              <div className="flex-shrink-0 text-right">
                <p className="text-sm font-semibold tabular-nums" style={{ color: scoreColor }}>{ev.opportunityScore}</p>
                <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>
                  {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `in ${days}d`}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Footer */}
      <Link href="/events"
        className="flex items-center justify-center gap-1 py-3 text-xs font-bold border-t transition-colors"
        style={{ borderColor: 'var(--color-border)', color: 'var(--color-primary)' }}>
        View all events <ArrowUpRight size={12} />
      </Link>
    </div>
  )
}
