'use client'
import { useTheme } from 'next-themes'
import { useEffect, useState, useRef } from 'react'
import { Sun, Moon, Monitor, Search, X, Command, FileText, CalendarDays, Megaphone, TrendingUp } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { STATIC_EVENTS, STATIC_OPPORTUNITIES } from '@/lib/static-data'
import { MEDIA_CHANNELS } from '@/lib/media-rates'

interface TopBarProps {
  title: string
  isLive?: boolean
}

interface SearchItem {
  label: string
  sublabel: string
  href: string
  type: 'Page' | 'Event' | 'Opportunity' | 'Media Channel' | 'Competitor'
  keywords: string[]
}

const PAGE_ROUTES: SearchItem[] = [
  { label: 'Dashboard',                sublabel: 'Overview & stats',        href: '/',                        type: 'Page', keywords: ['dashboard', 'home', 'overview'] },
  { label: 'Opportunity Feed',         sublabel: 'AI-detected opportunities', href: '/opportunity-feed',      type: 'Page', keywords: ['opportunity', 'feed', 'opportunities'] },
  { label: 'Upcoming Events',          sublabel: 'Concerts, sports, festivals', href: '/events',              type: 'Page', keywords: ['events', 'upcoming', 'concerts', 'sports'] },
  { label: 'Campaign Studio',          sublabel: 'Plan & launch campaigns', href: '/campaign-studio',         type: 'Page', keywords: ['campaign', 'studio', 'generate', 'projects'] },
  { label: 'Creative Studio',          sublabel: 'AI copywriting',          href: '/creative-studio',         type: 'Page', keywords: ['creative', 'content', 'copy', 'copywriting'] },
  { label: 'Competitor Intelligence',  sublabel: 'Market position & response plays', href: '/competitor-intelligence', type: 'Page', keywords: ['competitor', 'intelligence', 'market', 'analysis'] },
  { label: 'Media Budget Calculator',  sublabel: 'OOH & digital ad planning', href: '/media-budget',          type: 'Page', keywords: ['budget', 'calculator', 'media', 'spend', 'cost', 'pricing', 'vendor', 'rates'] },
  { label: 'Calendar',                 sublabel: 'Event & campaign calendar', href: '/calendar',              type: 'Page', keywords: ['calendar', 'schedule'] },
  { label: 'Weather Intelligence',     sublabel: 'Rain & demand forecast',  href: '/weather-intelligence',    type: 'Page', keywords: ['weather', 'rain', 'forecast', 'monsoon'] },
  { label: 'Transport Alerts',         sublabel: 'MRT & road disruptions',  href: '/transport',               type: 'Page', keywords: ['transport', 'mrt', 'disruption', 'breakdown'] },
  { label: 'Analytics',                sublabel: 'Performance metrics',     href: '/analytics',               type: 'Page', keywords: ['analytics', 'metrics', 'performance'] },
  { label: 'Image Library',            sublabel: 'Saved campaign images',   href: '/image-library',           type: 'Page', keywords: ['image', 'library', 'photos', 'posters'] },
  { label: 'Brand Voice',              sublabel: 'Tone & messaging AI',     href: '/brand-voice',             type: 'Page', keywords: ['brand', 'voice', 'tone', 'ai'] },
  { label: 'Settings',                 sublabel: 'Theme, Ollama, Instagram session', href: '/settings',       type: 'Page', keywords: ['settings', 'ollama', 'model', 'config', 'session', 'theme'] },
]

const COMPETITOR_ITEMS: SearchItem[] = [
  { label: 'Grab Singapore',  sublabel: 'Super-app competitor profile', href: '/competitor-intelligence', type: 'Competitor', keywords: ['grab', 'grabsg', 'grabfood', 'grabcar'] },
  { label: 'GoJek Singapore', sublabel: 'Value competitor profile', href: '/competitor-intelligence', type: 'Competitor', keywords: ['gojek', 'gojeksg', 'goride', 'gopay'] },
  { label: 'TADA',            sublabel: 'No-commission competitor profile', href: '/competitor-intelligence', type: 'Competitor', keywords: ['tada', 'tadamovsg', 'zero commission'] },
  { label: 'Zig by CDG',      sublabel: '@zigbycdg — your brand',     href: '/competitor-intelligence', type: 'Competitor', keywords: ['zig', 'zigbycdg', 'cdg', 'comfortdelgro'] },
]

// Full search index: pages + events + opportunities + media channels + competitors
const SEARCH_INDEX: SearchItem[] = [
  ...PAGE_ROUTES,
  ...COMPETITOR_ITEMS,
  ...STATIC_EVENTS.map(e => ({
    label: e.name,
    sublabel: `${e.venue} · ${new Date(e.startDate).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })} · score ${e.opportunityScore}`,
    href: '/events',
    type: 'Event' as const,
    keywords: [e.name.toLowerCase(), e.venue.toLowerCase(), e.zone.toLowerCase(), e.category.toLowerCase()],
  })),
  ...STATIC_OPPORTUNITIES.map(o => ({
    label: o.title,
    sublabel: `${o.location} · ${o.severity} · score ${o.score}`,
    href: '/opportunity-feed',
    type: 'Opportunity' as const,
    keywords: [o.title.toLowerCase(), o.location.toLowerCase(), o.type.toLowerCase()],
  })),
  ...MEDIA_CHANNELS.map(c => ({
    label: c.name,
    sublabel: `${c.vendor} · S$${c.costPerUnitPerWeek}/wk`,
    href: '/media-budget',
    type: 'Media Channel' as const,
    keywords: [c.name.toLowerCase(), c.vendor.toLowerCase(), c.category, c.bestFor.toLowerCase()],
  })),
]

const TYPE_ICONS: Record<SearchItem['type'], typeof FileText> = {
  'Page': FileText,
  'Event': CalendarDays,
  'Opportunity': TrendingUp,
  'Media Channel': Megaphone,
  'Competitor': TrendingUp,
}

const TYPE_COLORS: Record<SearchItem['type'], string> = {
  'Page': '#0367FC',
  'Event': '#F59E0B',
  'Opportunity': '#16A34A',
  'Media Channel': '#71717A',
  'Competitor': '#0A0A0A',
}

export default function TopBar({ title, isLive = false }: TopBarProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted]     = useState(false)
  const [search, setSearch]       = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [results, setResults]     = useState<SearchItem[]>([])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!search.trim()) { setResults([]); return }
    const q = search.toLowerCase()
    const matched = SEARCH_INDEX.filter(r =>
      r.label.toLowerCase().includes(q) ||
      r.sublabel.toLowerCase().includes(q) ||
      r.keywords.some(k => k.includes(q))
    )
    // Pages first, then events, opportunities, channels
    const order: SearchItem['type'][] = ['Page', 'Competitor', 'Event', 'Opportunity', 'Media Channel']
    matched.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
    setResults(matched.slice(0, 10))
    setSelectedIdx(0)
  }, [search])

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark')
    else if (theme === 'dark') setTheme('system')
    else setTheme('light')
  }

  const ThemeIcon = !mounted ? Monitor : theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor

  const goTo = (href: string) => {
    setSearch('')
    setSearchOpen(false)
    router.push(href)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown')  { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, results.length - 1)) }
    if (e.key === 'ArrowUp')    { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)) }
    if (e.key === 'Enter' && results[selectedIdx]) goTo(results[selectedIdx].href)
    if (e.key === 'Escape')     { setSearch(''); setSearchOpen(false) }
  }

  return (
    <header
      className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b px-4 sm:px-6"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* Page title */}
      <div className="flex min-w-0 flex-shrink-0 items-center gap-3">
        <h1 className="truncate text-base font-semibold leading-none" style={{ color: 'var(--color-text-1)' }}>
          {title}
        </h1>
        {isLive && (
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--success)' }}>LIVE</span>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative hidden max-w-xl flex-1 md:block">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--color-text-3)' }}
          />
          <input
            ref={inputRef}
            value={search}
            onChange={e => { setSearch(e.target.value); setSearchOpen(true) }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, events, opportunities, media rates"
            className="h-9 w-full rounded-xl pl-10 pr-10 text-sm outline-none transition-[border-color,box-shadow,background-color]"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-1)',
            }}
            onMouseEnter={e => { (e.currentTarget).style.borderColor = 'var(--color-text-3)' }}
            onMouseLeave={e => { if (document.activeElement !== e.currentTarget) (e.currentTarget).style.borderColor = 'var(--color-border)' }}
            onFocusCapture={e => { (e.currentTarget).style.borderColor = 'var(--brand)'; (e.currentTarget).style.boxShadow = '0 0 0 3px color-mix(in srgb, var(--brand) 14%, transparent)' }}
            onBlurCapture={e => { (e.currentTarget).style.borderColor = 'var(--color-border)'; (e.currentTarget).style.boxShadow = '' }}
          />
          {search ? (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity"
              style={{ color: 'var(--color-text-3)' }}
            >
              <X size={13} />
            </button>
          ) : (
            <kbd
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium pointer-events-none"
              style={{ backgroundColor: 'var(--color-border)', color: 'var(--color-text-3)' }}
            >
              <Command size={9} />K
            </kbd>
          )}
        </div>

        <AnimatePresence>
          {searchOpen && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-xl)',
              }}
            >
              <div className="p-1.5 max-h-96 overflow-y-auto">
                {results.map((r, i) => {
                  const Icon = TYPE_ICONS[r.type]
                  const color = TYPE_COLORS[r.type]
                  return (
                    <button
                      key={`${r.type}-${r.label}`}
                      onMouseDown={() => goTo(r.href)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: i === selectedIdx ? 'var(--color-surface-2)' : '',
                      }}
                      onMouseEnter={e => { (e.currentTarget).style.backgroundColor = 'var(--color-surface-2)' }}
                      onMouseLeave={e => { if (i !== selectedIdx) (e.currentTarget).style.backgroundColor = '' }}
                    >
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${color}14` }}>
                        <Icon size={13} style={{ color: r.type === 'Competitor' ? 'var(--foreground)' : color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium" style={{ color: 'var(--color-text-1)' }}>{r.label}</p>
                        <p className="text-[10px] truncate" style={{ color: 'var(--color-text-3)' }}>{r.sublabel}</p>
                      </div>
                      <span className="flex-shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--color-text-2)' }}>
                        {r.type}
                      </span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={cycleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border transition-colors"
          style={{ color: 'var(--color-text-2)', borderColor: 'var(--color-border)' }}
          aria-label="Toggle theme"
          onMouseEnter={e => { (e.currentTarget).style.backgroundColor = 'var(--color-surface-2)' }}
          onMouseLeave={e => { (e.currentTarget).style.backgroundColor = '' }}
        >
          <ThemeIcon size={18} />
        </button>
      </div>
    </header>
  )
}
