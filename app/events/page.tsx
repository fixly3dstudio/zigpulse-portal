'use client'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { useRouter } from 'next/navigation'
import type { Event } from '@/lib/types'
import { STATIC_EVENTS } from '@/lib/static-data'
import { Users, MapPin, Clock, Wand2, Calendar } from 'lucide-react'

const CATEGORIES = ['All', 'Concert', 'Sports', 'Festival', 'Exhibition', 'Conference']

function CountdownBadge({ date }: { date: string }) {
  const diff = new Date(date).getTime() - Date.now()
  const d = Math.ceil(diff / 86400000)
  if (d <= 0)  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-md" style={{ backgroundColor: 'rgba(3,103,252,0.1)', color: '#0367FC' }}>Today</span>
  if (d === 1) return <span className="text-[10px] font-bold px-2 py-0.5 rounded-md" style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}>Tomorrow</span>
  if (d <= 7)  return <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ backgroundColor: 'rgba(3,103,252,0.06)', color: '#0367FC' }}>in {d} days</span>
  return <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>in {d} days</span>
}

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 rounded-full" style={{ backgroundColor: 'var(--color-border)' }}>
        <div className="h-1 rounded-full" style={{ width: `${score}%`, backgroundColor: '#0367FC' }} />
      </div>
      <span className="text-[11px] font-bold" style={{ color: 'var(--color-text-1)' }}>{score}</span>
    </div>
  )
}

export default function EventsPage() {
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>(STATIC_EVENTS)
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState('All')

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/events`)
      .then(r => r.json())
      .then(data => {
        const live: Event[] = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
        if (live.length > 0) {
          const liveIds = new Set(live.map((e: Event) => e.id))
          setEvents([...live, ...STATIC_EVENTS.filter(e => !liveIds.has(e.id))])
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = category === 'All' ? events : events.filter(e => e.category === category)

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Upcoming Events" />
        <main className="flex-1 p-6 space-y-6">

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div>
              <h1 className="text-2xl font-black" style={{ color: 'var(--color-text-1)' }}>Upcoming Events</h1>
              <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                {filtered.length} events · Jun–Nov 2026
              </p>
            </div>
          </div>

          {/* Category filter — monochrome */}
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className="px-4 py-1.5 rounded-xl text-sm font-semibold transition-all"
                style={category === cat
                  ? { backgroundColor: '#0367FC', color: '#fff' }
                  : { backgroundColor: 'var(--color-surface)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }
                }
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Events list */}
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(event => (
                <div
                  key={event.id}
                  className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-all"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '' }}
                >
                  {/* Date column — monochrome */}
                  <div
                    className="w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-3)' }}>
                      {new Date(event.startDate).toLocaleDateString('en-SG', { month: 'short' })}
                    </span>
                    <span className="text-xl font-black leading-none" style={{ color: 'var(--color-text-1)' }}>
                      {new Date(event.startDate).getDate()}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}
                      >
                        {event.category}
                      </span>
                      <CountdownBadge date={event.startDate} />
                    </div>
                    <p className="text-sm font-bold truncate" style={{ color: 'var(--color-text-1)' }}>
                      {event.name}
                    </p>
                    <div className="flex items-center gap-4 mt-1 flex-wrap">
                      <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--color-text-3)' }}>
                        <MapPin size={10} /> {event.venue}
                      </span>
                      <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--color-text-3)' }}>
                        <Users size={10} /> {event.attendanceEst.toLocaleString()} est.
                      </span>
                      <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--color-text-3)' }}>
                        <Clock size={10} /> {new Date(event.startDate).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="mt-2 w-44">
                      <p className="text-[9px] font-bold mb-1 uppercase tracking-wide" style={{ color: 'var(--color-text-3)' }}>
                        Opportunity Score
                      </p>
                      <ScoreBar score={event.opportunityScore} />
                    </div>
                  </div>

                  {/* CTA — always blue */}
                  <button
                    onClick={() => router.push('/campaign-studio')}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold flex-shrink-0 transition-all"
                    style={{ backgroundColor: '#0367FC', color: '#fff' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0255d4' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0367FC' }}
                  >
                    <Wand2 size={13} /> Create Project
                  </button>
                </div>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Calendar size={40} style={{ color: 'var(--color-text-3)' }} />
              <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>No events in this category</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
