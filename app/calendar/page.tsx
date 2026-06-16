'use client'
import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import {
  ChevronLeft, ChevronRight, CalendarDays, Zap, Music, Cloud,
  Train, Star, Filter, X, MapPin, Clock, TrendingUp, Megaphone,
  ImageIcon, Loader2, ExternalLink, ArrowRight, Check
} from 'lucide-react'
import type { LibraryImage } from '@/app/image-library/page'
import { generateImage as genImg } from '@/lib/generate-image'

// ─── Types ───────────────────────────────────────────────────────────────────

type EventKind = 'concert' | 'sports' | 'festival' | 'holiday' | 'weather' | 'transport' | 'opportunity'

interface CalItem {
  id: string
  date: Date
  endDate?: Date
  title: string
  kind: EventKind
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  score?: number
  venue?: string
  description?: string
  category?: string
}

// ─── Static data ─────────────────────────────────────────────────────────────

const y = 2026

const STATIC_ITEMS: CalItem[] = [
  { id: 'sg-sale',       date: new Date(y,5,1),  endDate: new Date(y,5,30), title: 'Great Singapore Sale',           kind: 'festival',    venue: 'Islandwide',          description: 'Annual retail sale — major footfall boost across Orchard & malls. Expect sustained demand throughout the month.', score: 80 },
  { id: 'f1-ann',        date: new Date(y,5,8),                             title: 'F1 SGP Ticket Release',          kind: 'sports',      venue: 'Marina Bay',          description: 'Ticket release day drives airport & hotel pickups as international visitors begin planning travel.', score: 72, severity: 'HIGH' },
  { id: 'dragon-boat',   date: new Date(y,5,13),                            title: 'Dragon Boat Festival',           kind: 'festival',    venue: 'Marina Bay',          description: 'Dragon Boat races at Padang & Kallang. Area congestion expected throughout the day.', score: 65 },
  { id: 'jazz-jun',      date: new Date(y,5,19), endDate: new Date(y,5,22), title: 'Singapore Jazz Festival',        kind: 'concert',     venue: 'Esplanade',           description: 'International artists performing over 4 nights. Late-night rides spike after 10pm. Premium pickup zone around Esplanade.', score: 78 },
  { id: 'rain-jun',      date: new Date(y,5,10),                            title: 'Monsoon Alert — SW Monsoon',     kind: 'weather',                                   description: 'SW monsoon begins — afternoon thunderstorms expected island-wide. Surge demand likely 4–7pm.', severity: 'HIGH' },
  { id: 'mrt-jun',       date: new Date(y,5,24),                            title: 'EW Line Maintenance (NSL)',      kind: 'transport',   venue: 'NSL Corridor',        description: 'NSL planned maintenance 10pm–5am — surge taxi demand expected in Woodlands, Yishun, and Ang Mo Kio corridors.', severity: 'MEDIUM' },
  { id: 'airshow-prep',  date: new Date(y,6,1),                             title: 'Singapore Airshow Prep',         kind: 'opportunity', venue: 'Changi',              description: 'Corporate arrivals begin — airport pickups spike. Business travellers booking premium rides to hotels.', score: 85, severity: 'HIGH' },
  { id: 'sg-food',       date: new Date(y,6,4),  endDate: new Date(y,6,13), title: 'Singapore Food Festival',        kind: 'festival',    venue: 'Clarke Quay / Gardens', description: 'Top food event across two venues. Clarke Quay & CBD restaurant demand surge every evening 6–11pm.', score: 75 },
  { id: 'nba-game',      date: new Date(y,6,11),                            title: 'NBA Pre-Season Singapore',       kind: 'sports',      venue: 'Indoor Stadium',      description: 'NBA pre-season game — 15,000 pax. Kallang area demand spike pre and post game. Book surge pricing strategy.', score: 90, severity: 'CRITICAL' },
  { id: 'artscience',    date: new Date(y,6,18),                            title: 'ArtScience Museum Gala',         kind: 'festival',    venue: 'Marina Bay Sands',    description: 'Annual gala — MBS late-night rides increase. Premium corporate clientele.', score: 60 },
  { id: 'rain-jul',      date: new Date(y,6,7),                             title: 'Heavy Rain Warning — CBD',       kind: 'weather',                                   description: 'Red-level rain warning forecast for CBD & Orchard zones. Demand surges 30–50% during downpours.', severity: 'CRITICAL' },
  { id: 'mrt-jul',       date: new Date(y,6,15),                            title: 'CCL Track Works',                kind: 'transport',   venue: 'Circle Line',         description: 'Circle Line partial closure 11pm–6am — Bishan to Promenade affected. Increased demand in affected zones.', severity: 'HIGH' },
  { id: 'ndp',           date: new Date(y,7,9),                             title: 'National Day Parade',            kind: 'holiday',     venue: 'The Float @ MBS',     description: "Singapore NDP — highest ridership day of the year. All zones active. Maximum fleet deployment required. Road closures around Marina Bay from 12pm.", score: 99, severity: 'CRITICAL' },
  { id: 'ndp-rehear1',   date: new Date(y,7,1),                             title: 'NDP Rehearsal 1',                kind: 'holiday',     venue: 'The Float @ MBS',     description: 'NDP dress rehearsal — Marina Bay road closures 3–11pm. Similar demand pattern to the main parade.', score: 80, severity: 'HIGH' },
  { id: 'ndp-rehear2',   date: new Date(y,7,8),                             title: 'NDP Rehearsal 2 (Preview)',      kind: 'holiday',     venue: 'The Float @ MBS',     description: 'Final rehearsal open to public — expect near-NDP-level demand for the Marina Bay circuit.', score: 85, severity: 'HIGH' },
  { id: 'hari-raya-haji',date: new Date(y,7,20),                            title: 'Hari Raya Haji',                 kind: 'holiday',     venue: 'Islandwide',          description: 'Public holiday — mosques, family gatherings, Geylang Serai as hub. Evening demand elevated.', score: 70 },
  { id: 'comedy-aug',    date: new Date(y,7,14), endDate: new Date(y,7,16), title: 'Singapore Comedy Festival',      kind: 'concert',     venue: 'Resorts World Sentosa', description: 'Three-night comedy festival at RWS. Late-night rides surge after 10:30pm at Harbourfront exit.', score: 65 },
  { id: 'rain-aug',      date: new Date(y,7,5),                             title: 'Thunderstorm Cluster — NE',      kind: 'weather',                                   description: 'NE Singapore storm cluster — Sengkang, Punggol, Pasir Ris impacted. Afternoon/evening peak demand.', severity: 'HIGH' },
  { id: 'f1-gp',         date: new Date(y,8,18), endDate: new Date(y,8,20), title: 'F1 Singapore Grand Prix',        kind: 'sports',      venue: 'Marina Bay Circuit',  description: 'Flagship event — 250k+ attendees over 3 days. Night race ends ~11pm. Maximum fleet deployment. Book hotel pickup corridors.', score: 99, severity: 'CRITICAL' },
  { id: 'f1-setup',      date: new Date(y,8,10), endDate: new Date(y,8,17), title: 'F1 Circuit Road Closures',       kind: 'transport',   venue: 'Marina Bay',          description: 'Pre-race road closures — Raffles Ave, Republic Ave, Marina Blvd affected. Diversions add 10–20min to CBD trips.', severity: 'HIGH' },
  { id: 'mid-autumn',    date: new Date(y,8,29),                            title: 'Mid-Autumn Festival',            kind: 'holiday',     venue: 'Chinatown / Gardens', description: 'Lantern walks at Gardens by the Bay — family gatherings, evening crowd at Chinatown.', score: 68 },
  { id: 'wine-dine',     date: new Date(y,8,5),  endDate: new Date(y,8,7),  title: 'Wine & Dine Festival',           kind: 'festival',    venue: 'Marina Bay',          description: 'Upscale food event — MBS & waterfront restaurants at full capacity. Premium clientele, late-night demand.', score: 74 },
  { id: 'rain-sep',      date: new Date(y,8,3),                             title: 'Flash Flood Warning — Orchard',  kind: 'weather',                                   description: 'Flash flood risk Orchard / Somerset — underground mall exits impacted. Stranded commuters drive demand spike.', severity: 'CRITICAL' },
  { id: 'it-show',       date: new Date(y,9,1),  endDate: new Date(y,9,4),  title: 'IT Show @ Suntec City',          kind: 'festival',    venue: 'Suntec City',         description: "Singapore's largest consumer tech show — 80k+ visitors over 4 days. Suntec and City Hall MRT area saturation.", score: 76, severity: 'HIGH' },
  { id: 'deepavali',     date: new Date(y,9,15),                            title: 'Deepavali',                      kind: 'holiday',     venue: 'Little India',        description: 'Public holiday — Little India light-up, night bazaar. Family gatherings drive evening demand islandwide.', score: 82, severity: 'HIGH' },
  { id: 'halloween-usp', date: new Date(y,9,24), endDate: new Date(y,9,31), title: 'Halloween Horror Nights (RWS)',  kind: 'concert',     venue: 'Resorts World Sentosa', description: 'Annual event — 8 consecutive nights. Late-night RWS rides surge post-midnight. Harbourfront station overflow.', score: 88, severity: 'CRITICAL' },
  { id: 'marathon-prep', date: new Date(y,9,20),                            title: 'Standard Chartered Marathon Reg.', kind: 'opportunity', venue: 'City Hall',          description: 'Registration opens — early morning training drives increase. Airport corridor demand from overseas runners.', score: 55 },
  { id: 'rain-oct',      date: new Date(y,9,12),                            title: 'NE Monsoon Transition',          kind: 'weather',                                   description: 'NE monsoon transition begins — more frequent evening showers island-wide. Sustained demand uplift for 3–4 weeks.', severity: 'MEDIUM' },
  { id: 'marathon',      date: new Date(y,10,1),                            title: 'Standard Chartered Marathon',    kind: 'sports',      venue: 'CBD / ECP',           description: 'SG marathon — 50k runners. CBD road closures 5am–2pm. Major early morning demand. Fleet position around Kallang and East Coast.', score: 91, severity: 'CRITICAL' },
  { id: 'natas-travel',  date: new Date(y,10,6), endDate: new Date(y,10,8), title: 'NATAS Travel Fair',              kind: 'festival',    venue: 'Suntec City',         description: 'Travel fair — Suntec congestion, airport pickup inquiries spike as travellers book holiday trips.', score: 67 },
  { id: 'diwali-concert',date: new Date(y,10,14),                           title: 'Diwali Concert — Indoor Stadium', kind: 'concert',    venue: 'Singapore Indoor Stadium', description: 'Large Indian cultural concert at Kallang. Late-night demand, spillover to Aljunied and Dakota.', score: 72 },
  { id: 'xmas-lights',   date: new Date(y,10,20),                           title: 'Christmas Light-Up (Orchard)',   kind: 'holiday',     venue: 'Orchard Road',        description: 'Annual Orchard Christmas light-up ceremony — evening crowd, weekend spikes begin and sustain through December.', score: 78 },
  { id: 'rain-nov',      date: new Date(y,10,8),                            title: 'Red Rain Warning — NE Monsoon',  kind: 'weather',                                   description: 'NE monsoon active — red-level rain alerts expected multiple days this week. Demand uplift across all zones.', severity: 'CRITICAL' },
  { id: 'mrt-nov',       date: new Date(y,10,22),                           title: 'TEL Extension Opening',          kind: 'transport',   venue: 'Thomson-East Coast Line', description: 'TEL new stations open — demand pattern shifts in Upper Changi & East Coast. Opportunity to capture new commuter segments.', severity: 'LOW' },
]

// ─── Config ──────────────────────────────────────────────────────────────────

const KIND_CONFIG: Record<EventKind, { color: string; bg: string; icon: React.ElementType; label: string }> = {
  concert:     { color: '#7C3AED', bg: 'rgba(124,58,237,0.1)',  icon: Music,        label: 'Concert / Show' },
  sports:      { color: '#0367FC', bg: 'rgba(3,103,252,0.1)',   icon: Star,         label: 'Sports Event' },
  festival:    { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',  icon: CalendarDays, label: 'Festival / Fair' },
  holiday:     { color: '#10B981', bg: 'rgba(16,185,129,0.1)',  icon: Star,         label: 'Public Holiday' },
  weather:     { color: '#EF4444', bg: 'rgba(239,68,68,0.1)',   icon: Cloud,        label: 'Weather Alert' },
  transport:   { color: '#64748B', bg: 'rgba(100,116,139,0.1)', icon: Train,        label: 'Transport Alert' },
  opportunity: { color: '#F97316', bg: 'rgba(249,115,22,0.1)',  icon: Zap,          label: 'CDG Opportunity' },
}

const SEVERITY_COLOR: Record<string, string> = {
  CRITICAL: '#EF4444', HIGH: '#F97316', MEDIUM: '#0367FC', LOW: '#10B981',
}

const SEVERITY_BG: Record<string, string> = {
  CRITICAL: 'rgba(239,68,68,0.1)', HIGH: 'rgba(249,115,22,0.1)', MEDIUM: 'rgba(3,103,252,0.1)', LOW: 'rgba(16,185,129,0.1)',
}

const ALL_KINDS: EventKind[] = ['concert','sports','festival','holiday','weather','transport','opportunity']

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
function inRange(day: Date, item: CalItem) {
  if (!item.endDate) return sameDay(day, item.date)
  return day.getTime() >= item.date.getTime() && day.getTime() <= item.endDate.getTime()
}
function fmtDateLong(d: Date) {
  return d.toLocaleDateString('en-SG', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}
function fmtShort(d: Date) {
  return d.toLocaleDateString('en-SG', { month: 'short', day: 'numeric' })
}
function fmtDateRange(item: CalItem) {
  if (!item.endDate || sameDay(item.date, item.endDate)) return fmtDateLong(item.date)
  return `${fmtShort(item.date)} – ${fmtShort(item.endDate)}, ${item.date.getFullYear()}`
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────

function EventModal({ item, onClose, onCampaign, onImage, generatingImage }: {
  item: CalItem
  onClose: () => void
  onCampaign: () => void
  onImage: () => Promise<void>
  generatingImage: boolean
}) {
  const cfg = KIND_CONFIG[item.kind]
  const Icon = cfg.icon
  const [imgDone, setImgDone] = useState(false)

  const handleImage = async () => {
    await onImage()
    setImgDone(true)
    setTimeout(() => setImgDone(false), 3000)
  }

  const daysUntil = Math.ceil((item.date.getTime() - Date.now()) / 86400000)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)' }}
      onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 12 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl w-full overflow-hidden flex flex-col"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.25)',
          maxWidth: 520,
          maxHeight: '88vh',
        }}
        onClick={e => e.stopPropagation()}>

        {/* Colour bar */}
        <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}88)` }} />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: cfg.bg, border: `1.5px solid ${cfg.color}30` }}>
            <Icon size={22} style={{ color: cfg.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                {cfg.label}
              </span>
              {item.severity && (
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: SEVERITY_BG[item.severity], color: SEVERITY_COLOR[item.severity] }}>
                  {item.severity}
                </span>
              )}
              {daysUntil > 0 && daysUntil <= 30 && (
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(3,103,252,0.08)', color: '#0367FC' }}>
                  in {daysUntil}d
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold leading-snug" style={{ color: 'var(--color-text-1)' }}>
              {item.title}
            </h2>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)' }}>
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6 overflow-y-auto space-y-5">

          {/* Meta row */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Clock size={12} style={{ color: 'var(--color-text-3)' }} />
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-2)' }}>
                {fmtDateRange(item)}
              </span>
            </div>
            {item.venue && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                <MapPin size={12} style={{ color: 'var(--color-text-3)' }} />
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-2)' }}>{item.venue}</span>
              </div>
            )}
          </div>

          {/* Description */}
          {item.description && (
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-2)' }}>
              {item.description}
            </p>
          )}

          {/* Opportunity score */}
          {item.score && (
            <div className="rounded-2xl p-4" style={{ backgroundColor: cfg.bg, border: `1.5px solid ${cfg.color}25` }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} style={{ color: cfg.color }} />
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: cfg.color }}>
                    Opportunity Score
                  </span>
                </div>
                <span className="text-2xl font-black" style={{ color: cfg.color }}>{item.score}</span>
              </div>
              <div className="h-2 rounded-full w-full" style={{ backgroundColor: 'rgba(0,0,0,0.1)' }}>
                <div className="h-2 rounded-full transition-all"
                  style={{ width: `${item.score}%`, background: `linear-gradient(90deg, ${cfg.color}cc, ${cfg.color})` }} />
              </div>
              <p className="text-[11px] mt-1.5 font-medium" style={{ color: `${cfg.color}cc` }}>
                {item.score >= 90 ? 'Critical — deploy full campaign immediately'
                  : item.score >= 75 ? 'High value — recommend dedicated campaign'
                  : item.score >= 60 ? 'Moderate — worth a targeted push'
                  : 'Low priority — monitor and revisit'}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {item.score && (
              <button onClick={onCampaign}
                className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all"
                style={{ background: `linear-gradient(135deg, #0367FC, #7C3AED)`, color: '#fff', boxShadow: '0 4px 16px rgba(3,103,252,0.3)' }}>
                <Megaphone size={14} /> Create Campaign
                <ArrowRight size={13} />
              </button>
            )}
            <button onClick={handleImage} disabled={generatingImage || imgDone}
              className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-70"
              style={{
                backgroundColor: imgDone ? 'rgba(16,185,129,0.1)' : 'var(--color-surface-2)',
                border: imgDone ? '1.5px solid rgba(16,185,129,0.4)' : '1.5px solid var(--color-border)',
                color: imgDone ? '#10B981' : 'var(--color-text-1)',
              }}>
              {generatingImage
                ? <><Loader2 size={14} className="animate-spin" /> Generating…</>
                : imgDone
                  ? <><Check size={14} /> Saved to Library</>
                  : <><ImageIcon size={14} /> Generate Image</>
              }
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Mini Month Strip ─────────────────────────────────────────────────────────

function MiniMonth({ year, month, items, activeMonth, onClick }: {
  year: number; month: number; items: CalItem[]; activeMonth: number; onClick: () => void
}) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const isActive = month === activeMonth
  const activeDayCount = Array.from({ length: daysInMonth }, (_, i) => i + 1)
    .filter(d => items.some(item => inRange(new Date(year, month, d), item))).length

  return (
    <button onClick={onClick}
      className="rounded-2xl p-3 flex-1 min-w-[130px] text-left transition-all"
      style={isActive
        ? { backgroundColor: '#0367FC', border: '2px solid #0367FC', boxShadow: '0 4px 16px rgba(3,103,252,0.3)' }
        : { backgroundColor: 'var(--color-surface)', border: '2px solid var(--color-border)' }
      }>
      <p className="text-xs font-bold mb-2"
        style={{ color: isActive ? '#fff' : 'var(--color-text-2)' }}>
        {new Date(year, month, 1).toLocaleDateString('en-SG', { month: 'short', year: 'numeric' })}
      </p>
      <div className="grid grid-cols-7 gap-[2px]">
        {Array(firstDay).fill(null).map((_, i) => <div key={`e${i}`} className="w-2.5 h-2.5" />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = new Date(year, month, i + 1)
          const dayItems = items.filter(item => inRange(day, item))
          const topItem = dayItems[0]
          return (
            <div key={i} className="w-2.5 h-2.5 rounded-[2px]"
              style={{ backgroundColor: topItem ? (isActive ? 'rgba(255,255,255,0.4)' : KIND_CONFIG[topItem.kind].color + '70') : 'transparent' }} />
          )
        })}
      </div>
      <p className="text-[10px] mt-2 font-semibold"
        style={{ color: isActive ? 'rgba(255,255,255,0.75)' : 'var(--color-text-3)' }}>
        {activeDayCount} active day{activeDayCount !== 1 ? 's' : ''}
      </p>
    </button>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const router = useRouter()
  const startMonth = 5
  const [activeMonth, setActiveMonth] = useState(startMonth)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [modalItem, setModalItem] = useState<CalItem | null>(null)
  const [filters, setFilters] = useState<Set<EventKind>>(new Set(ALL_KINDS))
  const [showFilters, setShowFilters] = useState(false)
  const [generatingImageFor, setGeneratingImageFor] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const [backendItems, setBackendItems] = useState<CalItem[]>([])
  const today = new Date()

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
    Promise.all([
      fetch(`${API}/opportunities?page=1`).then(r => r.json()).catch(() => ({ data: [] })),
      fetch(`${API}/events`).then(r => r.json()).catch(() => []),
    ]).then(([oppsRes, eventsData]) => {
      const opps = (oppsRes.data || []) as Array<{ id: string; title: string; startDate?: string; severity: string; score: number; description?: string }>
      const evs = Array.isArray(eventsData) ? eventsData : []
      const oppItems: CalItem[] = opps.filter(o => o.startDate).map(o => ({
        id: `opp-${o.id}`, date: new Date(o.startDate!), title: o.title,
        kind: 'opportunity', severity: o.severity as CalItem['severity'], score: o.score, description: o.description,
      }))
      const evItems: CalItem[] = evs.map((e: { id: string; name: string; startDate: string; endDate?: string; venue?: string; description?: string }) => ({
        id: `ev-${e.id}`, date: new Date(e.startDate), endDate: e.endDate ? new Date(e.endDate) : undefined,
        title: e.name, kind: 'concert' as EventKind, venue: e.venue, description: e.description,
      }))
      setBackendItems([...oppItems, ...evItems])
    })
  }, [])

  const allItems = useMemo(() => {
    const merged = [...STATIC_ITEMS, ...backendItems]
    const seen = new Set<string>()
    return merged.filter(item => {
      const key = `${item.title}-${item.date.toDateString()}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [backendItems])

  const visibleItems = useMemo(() => allItems.filter(i => filters.has(i.kind)), [allItems, filters])

  const monthItems = useMemo(() => {
    const start = new Date(y, activeMonth, 1).getTime()
    const end = new Date(y, activeMonth + 1, 0).getTime()
    return visibleItems.filter(i => {
      const iEnd = (i.endDate ?? i.date).getTime()
      return iEnd >= start && i.date.getTime() <= end
    })
  }, [visibleItems, activeMonth])

  const daysInMonth = new Date(y, activeMonth + 1, 0).getDate()
  const firstDayOfWeek = new Date(y, activeMonth, 1).getDay()
  const days: (Date | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(y, activeMonth, i + 1)),
  ]

  const itemsOnDay = useCallback((day: Date) => visibleItems.filter(i => inRange(day, i)), [visibleItems])

  const upcomingItems = useMemo(() => {
    const future = new Date(today)
    future.setDate(future.getDate() + 60)
    return visibleItems.filter(i => i.date >= today && i.date <= future)
      .sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 8)
  }, [visibleItems])

  const toggleFilter = (kind: EventKind) => setFilters(prev => {
    const next = new Set(prev)
    if (next.has(kind)) { if (next.size > 1) next.delete(kind) } else next.add(kind)
    return next
  })

  const generateImage = async (item: CalItem) => {
    setGeneratingImageFor(item.id)
    try {
      const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
      const { imageUrl, prompt } = await genImg(item.title, item.kind, item.venue || 'Singapore', item.description || '', ollamaModel)
      const newImg: LibraryImage = { id: `img-${Date.now()}`, eventTitle: item.title, eventKind: item.kind, venue: item.venue, prompt, imageUrl, createdAt: new Date().toISOString() }
      const existing: LibraryImage[] = JSON.parse(localStorage.getItem('zp_image_library') ?? '[]')
      localStorage.setItem('zp_image_library', JSON.stringify([newImg, ...existing]))
      setToast({ msg: 'Image saved to library!', ok: true })
    } catch {
      setToast({ msg: 'Image generation failed', ok: false })
    } finally {
      setGeneratingImageFor(null)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const goToCampaign = (item: CalItem) => {
    sessionStorage.setItem('zp_prefill_brief', `Campaign for: ${item.title}. Venue: ${item.venue || 'Singapore'}. ${item.description || ''}`)
    router.push('/campaign-studio')
  }

  const monthName = new Date(y, activeMonth, 1).toLocaleDateString('en-SG', { month: 'long', year: 'numeric' })
  const selectedItems = selectedDay ? itemsOnDay(selectedDay) : []

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Opportunity Calendar" />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-5">

            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl font-extrabold" style={{ color: 'var(--color-text-1)' }}>Opportunity Calendar</h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                  6-month view · {allItems.length} events tracked · click any event to explore
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setActiveMonth(new Date().getMonth()); setSelectedDay(null) }}
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)', color: 'var(--color-text-2)' }}>
                  Today
                </button>
                <button onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    backgroundColor: showFilters ? '#0367FC' : 'var(--color-surface)',
                    border: '1.5px solid var(--color-border)',
                    color: showFilters ? '#fff' : 'var(--color-text-2)',
                  }}>
                  <Filter size={14} /> Filter
                  {filters.size < ALL_KINDS.length && (
                    <span className="w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center"
                      style={{ backgroundColor: '#EF4444', color: '#fff' }}>
                      {ALL_KINDS.length - filters.size}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Filter panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="rounded-2xl p-4 flex flex-wrap gap-2 items-center"
                    style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                    <span className="text-[10px] font-bold uppercase tracking-widest mr-1" style={{ color: 'var(--color-text-3)' }}>SHOW</span>
                    {ALL_KINDS.map(kind => {
                      const cfg = KIND_CONFIG[kind]
                      const Icon = cfg.icon
                      const active = filters.has(kind)
                      return (
                        <button key={kind} onClick={() => toggleFilter(kind)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
                          style={active
                            ? { backgroundColor: cfg.color, color: '#fff' }
                            : { backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-3)', border: '1px solid var(--color-border)' }
                          }>
                          <Icon size={11} /> {cfg.label}
                        </button>
                      )
                    })}
                    <button onClick={() => setFilters(new Set(ALL_KINDS))}
                      className="ml-auto text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all"
                      style={{ color: '#0367FC', backgroundColor: 'rgba(3,103,252,0.08)' }}>
                      Reset
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 6-month strip */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {Array.from({ length: 6 }, (_, i) => startMonth + i).map(m => (
                <MiniMonth key={m} year={y} month={m} items={visibleItems} activeMonth={activeMonth}
                  onClick={() => { setActiveMonth(m); setSelectedDay(null) }} />
              ))}
            </div>

            {/* Content grid */}
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">

              {/* ── Calendar grid ── */}
              <div className="rounded-2xl overflow-hidden"
                style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>

                {/* Month nav */}
                <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <button onClick={() => { if (activeMonth > startMonth) { setActiveMonth(m => m - 1); setSelectedDay(null) } }}
                    disabled={activeMonth === startMonth}
                    className="w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-30 transition-all"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)' }}>
                    <ChevronLeft size={16} />
                  </button>
                  <div className="text-center">
                    <h2 className="text-base font-extrabold" style={{ color: 'var(--color-text-1)' }}>{monthName}</h2>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                      {monthItems.length} event{monthItems.length !== 1 ? 's' : ''} this month
                    </p>
                  </div>
                  <button onClick={() => { if (activeMonth < startMonth + 5) { setActiveMonth(m => m + 1); setSelectedDay(null) } }}
                    disabled={activeMonth === startMonth + 5}
                    className="w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-30 transition-all"
                    style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)' }}>
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Weekday headers */}
                <div className="grid grid-cols-7" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => (
                    <div key={d} className="py-3 text-center text-[11px] font-bold uppercase tracking-widest"
                      style={{ color: i === 0 || i === 6 ? 'var(--color-text-3)' : 'var(--color-text-3)' }}>
                      {d}
                    </div>
                  ))}
                </div>

                {/* Day cells */}
                <div className="grid grid-cols-7">
                  {days.map((day, i) => {
                    if (!day) return (
                      <div key={`e${i}`} className="min-h-[108px] border-b border-r"
                        style={{ borderColor: 'var(--color-border)', opacity: 0.25,
                          borderRight: (i + 1) % 7 === 0 ? 'none' : undefined }} />
                    )
                    const dayItems = itemsOnDay(day)
                    const isToday = sameDay(day, today)
                    const isSel = selectedDay ? sameDay(selectedDay, day) : false
                    const isWknd = day.getDay() === 0 || day.getDay() === 6
                    const noBorderR = (i + 1) % 7 === 0
                    const hasCritical = dayItems.some(it => it.severity === 'CRITICAL')

                    return (
                      <div key={i}
                        className="min-h-[108px] flex flex-col items-start gap-0.5 relative border-b border-r transition-colors"
                        style={{
                          borderColor: 'var(--color-border)',
                          borderRight: noBorderR ? 'none' : undefined,
                          backgroundColor: isSel
                            ? 'rgba(3,103,252,0.07)'
                            : isToday
                              ? 'rgba(3,103,252,0.04)'
                              : isWknd ? 'rgba(0,0,0,0.012)' : 'transparent',
                          outline: isSel ? '2px solid #0367FC' : isToday ? '2px solid rgba(3,103,252,0.3)' : 'none',
                          outlineOffset: '-1px',
                        }}>

                        {/* CRITICAL dot */}
                        {hasCritical && (
                          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: '#EF4444', boxShadow: '0 0 4px #EF4444' }} />
                        )}

                        {/* Day number — clickable to select */}
                        <button
                          onClick={() => setSelectedDay(isSel ? null : day)}
                          className="p-1.5 w-full flex items-start"
                        >
                          <span className="w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: isToday ? '#0367FC' : isSel ? 'rgba(3,103,252,0.15)' : 'transparent',
                              color: isToday ? '#fff' : isSel ? '#0367FC' : isWknd ? 'var(--color-text-3)' : 'var(--color-text-2)',
                            }}>
                            {day.getDate()}
                          </span>
                        </button>

                        {/* Event pills — each individually clickable */}
                        <div className="px-1 pb-1.5 w-full flex flex-col gap-0.5">
                          {dayItems.slice(0, 3).map((item, j) => {
                            const cfg = KIND_CONFIG[item.kind]
                            const isFirst = sameDay(day, item.date)
                            return (
                              <button key={j}
                                onClick={(e) => { e.stopPropagation(); setModalItem(item) }}
                                className="w-full text-left text-[9px] font-bold px-1.5 py-[3px] rounded-md truncate leading-tight transition-all hover:brightness-110"
                                style={{
                                  backgroundColor: cfg.bg,
                                  color: cfg.color,
                                  borderLeft: isFirst ? `2.5px solid ${cfg.color}` : '2.5px solid transparent',
                                }}>
                                {item.title}
                              </button>
                            )
                          })}
                          {dayItems.length > 3 && (
                            <button
                              onClick={() => setSelectedDay(isSel ? null : day)}
                              className="text-[9px] font-bold pl-1.5 text-left hover:underline"
                              style={{ color: 'var(--color-text-3)' }}>
                              +{dayItems.length - 3} more
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* ── Right panel ── */}
              <div className="space-y-4">

                {/* Selected day */}
                <AnimatePresence mode="wait">
                  {selectedDay && (
                    <motion.div key="sel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="rounded-2xl overflow-hidden"
                      style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid rgba(3,103,252,0.3)', boxShadow: '0 0 0 4px rgba(3,103,252,0.06)' }}>
                      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#0367FC' }}>Selected</p>
                          <p className="text-xs font-bold mt-0.5" style={{ color: 'var(--color-text-1)' }}>
                            {selectedDay.toLocaleDateString('en-SG', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <button onClick={() => setSelectedDay(null)}
                          className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ color: 'var(--color-text-3)' }}>
                          <X size={12} />
                        </button>
                      </div>
                      <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
                        {selectedItems.length === 0
                          ? <p className="text-xs py-3 text-center" style={{ color: 'var(--color-text-3)' }}>No events this day</p>
                          : selectedItems.map((item, i) => {
                            const cfg = KIND_CONFIG[item.kind]
                            const Icon = cfg.icon
                            return (
                              <button key={i} onClick={() => setModalItem(item)}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group"
                                style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
                                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = cfg.bg; (e.currentTarget as HTMLElement).style.borderColor = cfg.color + '40' }}
                                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)' }}>
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                                  style={{ backgroundColor: cfg.bg }}>
                                  <Icon size={13} style={{ color: cfg.color }} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold truncate" style={{ color: 'var(--color-text-1)' }}>{item.title}</p>
                                  {item.venue && <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>{item.venue}</p>}
                                </div>
                                <ExternalLink size={11} className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--color-text-3)' }} />
                              </button>
                            )
                          })
                        }
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Month stats */}
                <div className="rounded-2xl p-4"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-text-3)' }}>
                    {new Date(y, activeMonth, 1).toLocaleDateString('en-SG', { month: 'long' })} at a Glance
                  </p>
                  <div className="space-y-2.5">
                    {ALL_KINDS.map(kind => {
                      const cfg = KIND_CONFIG[kind]
                      const count = monthItems.filter(i => i.kind === kind).length
                      if (!count) return null
                      const Icon = cfg.icon
                      return (
                        <div key={kind} className="flex items-center gap-2">
                          <Icon size={12} style={{ color: cfg.color }} />
                          <span className="text-xs flex-1" style={{ color: 'var(--color-text-2)' }}>{cfg.label}</span>
                          <div className="flex items-center gap-1.5">
                            <div className="h-1.5 rounded-full"
                              style={{ width: `${Math.max(10, (count / monthItems.length) * 64)}px`, backgroundColor: cfg.color + '50' }} />
                            <span className="text-xs font-bold w-4 text-right" style={{ color: cfg.color }}>{count}</span>
                          </div>
                        </div>
                      )
                    })}
                    <div className="border-t pt-2.5 mt-1 grid grid-cols-2 gap-2" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--color-surface-2)' }}>
                        <p className="text-[10px]" style={{ color: 'var(--color-text-3)' }}>Total events</p>
                        <p className="text-base font-extrabold" style={{ color: 'var(--color-text-1)' }}>{monthItems.length}</p>
                      </div>
                      <div className="rounded-xl p-2.5" style={{ backgroundColor: 'rgba(3,103,252,0.06)' }}>
                        <p className="text-[10px]" style={{ color: '#0367FC' }}>Active days</p>
                        <p className="text-base font-extrabold" style={{ color: '#0367FC' }}>
                          {new Set(monthItems.map(i => i.date.toDateString())).size}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upcoming */}
                <div className="rounded-2xl overflow-hidden"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-text-3)' }}>
                      Upcoming — 60 Days
                    </p>
                    <Clock size={11} style={{ color: 'var(--color-text-3)' }} />
                  </div>
                  <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {upcomingItems.length === 0
                      ? <p className="px-4 py-4 text-xs" style={{ color: 'var(--color-text-3)' }}>No upcoming events</p>
                      : upcomingItems.map((item, i) => {
                        const cfg = KIND_CONFIG[item.kind]
                        const Icon = cfg.icon
                        return (
                          <button key={i}
                            onClick={() => setModalItem(item)}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors group"
                            style={{ borderColor: 'var(--color-border)' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '' }}>
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                              style={{ backgroundColor: cfg.bg }}>
                              <Icon size={14} style={{ color: cfg.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold truncate" style={{ color: 'var(--color-text-1)' }}>{item.title}</p>
                              <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                                {fmtShort(item.date)}{item.endDate && !sameDay(item.date, item.endDate) ? ` – ${fmtShort(item.endDate)}` : ''}
                                {item.venue ? ` · ${item.venue}` : ''}
                              </p>
                            </div>
                            {item.score && (
                              <span className="text-xs font-black flex-shrink-0" style={{ color: cfg.color }}>{item.score}</span>
                            )}
                          </button>
                        )
                      })
                    }
                  </div>
                </div>

                {/* Legend */}
                <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--color-surface)', border: '1.5px solid var(--color-border)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-text-3)' }}>Legend</p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                    {ALL_KINDS.map(kind => {
                      const cfg = KIND_CONFIG[kind]
                      const Icon = cfg.icon
                      return (
                        <div key={kind} className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: cfg.bg }}>
                            <Icon size={10} style={{ color: cfg.color }} />
                          </div>
                          <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-2)' }}>{cfg.label}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Event detail modal */}
      <AnimatePresence>
        {modalItem && (
          <EventModal
            item={modalItem}
            onClose={() => setModalItem(null)}
            onCampaign={() => { setModalItem(null); goToCampaign(modalItem) }}
            onImage={() => generateImage(modalItem)}
            generatingImage={generatingImageFor === modalItem.id}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl"
            style={{
              backgroundColor: toast.ok ? 'rgba(16,185,129,0.95)' : 'rgba(239,68,68,0.95)',
              color: '#fff', backdropFilter: 'blur(10px)',
            }}>
            {toast.ok ? <Check size={15} /> : <X size={15} />}
            <span className="text-sm font-semibold">{toast.msg}</span>
            {toast.ok && (
              <button onClick={() => router.push('/image-library')}
                className="ml-1 text-xs underline font-bold opacity-90">
                View Library
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
