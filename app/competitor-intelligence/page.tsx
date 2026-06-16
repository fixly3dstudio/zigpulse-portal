'use client'

import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Gauge,
  Loader2,
  MapPinned,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'

const COMPETITORS = [
  {
    id: 'grab',
    name: 'Grab',
    position: 'Super-app convenience',
    threat: 'High',
    priority: 91,
    share: 42,
    price: 'Dynamic',
    loyalty: 'Very strong',
    audience: 'Daily app users, food customers, families',
    strengths: ['Large ecosystem', 'Rewards habit', 'High ad recall'],
    vulnerabilities: ['Surge frustration', 'Premium pricing', 'Less taxi trust'],
    likelyMove: 'Bundle ride credits with food and grocery moments during wet-weather demand.',
    zigResponse: 'Counter with fixed-fare taxi reliability and business commuter proof points.',
  },
  {
    id: 'gojek',
    name: 'Gojek',
    position: 'Value and everyday mobility',
    threat: 'Medium',
    priority: 76,
    share: 24,
    price: 'Promo-led',
    loyalty: 'Moderate',
    audience: 'Price-sensitive commuters, younger riders',
    strengths: ['Aggressive promos', 'Driver community tone', 'Simple value messaging'],
    vulnerabilities: ['Smaller ecosystem', 'Less corporate appeal', 'Lower airport ownership'],
    likelyMove: 'Push cashback and referral campaigns around peak commuting periods.',
    zigResponse: 'Avoid discount matching; lead with reliability, receipts, and availability.',
  },
  {
    id: 'tada',
    name: 'TADA',
    position: 'Fairness and no-commission stance',
    threat: 'Medium',
    priority: 68,
    share: 11,
    price: 'Transparent',
    loyalty: 'Niche but vocal',
    audience: 'Ethical consumers, drivers, cost-conscious riders',
    strengths: ['Driver-friendly narrative', 'Transparent pricing', 'Clear ethical wedge'],
    vulnerabilities: ['Lower reach', 'Limited corporate trust', 'Fewer habitual touchpoints'],
    likelyMove: 'Own no-surge and driver-first messaging during periods of public fare sensitivity.',
    zigResponse: 'Pair fixed fare with CDG trust, service standards, and islandwide coverage.',
  },
  {
    id: 'zig',
    name: 'Zig by CDG',
    position: 'Trusted taxi network and professional rides',
    threat: 'Own brand',
    priority: 83,
    share: 23,
    price: 'Fixed and metered',
    loyalty: 'Under-leveraged',
    audience: 'Professionals, airport users, families, older commuters',
    strengths: ['Taxi trust', 'Professional drivers', 'Corporate use case', 'Airport credibility'],
    vulnerabilities: ['Less lifestyle salience', 'Lower youth recall', 'Needs clearer app habit'],
    likelyMove: 'Convert operational trust into repeat app usage and premium occasion ownership.',
    zigResponse: 'Own reliability moments competitors cannot credibly claim.',
  },
]

const MARKET_SIGNALS = [
  { label: 'Highest competitor threat', value: 'Grab', detail: 'Scale, rewards habit, and bundled moments', icon: Radar },
  { label: 'Best open position', value: 'Professional reliability', detail: 'Receipts, punctuality, trained drivers', icon: ShieldCheck },
  { label: 'Most urgent window', value: 'Rain + peak commute', detail: 'Surge frustration creates switching intent', icon: Clock },
  { label: 'Zig focus score', value: '83', detail: 'Strong trust base, weaker app habit', icon: Gauge },
]

const BATTLECARDS = [
  {
    title: 'Rainy commute defense',
    pressure: 'Grab and Gojek can win on convenience, but rainy surge pricing creates rider frustration.',
    move: 'Launch a wet-weather fixed-fare message with push, search, and office-district OOH.',
    metric: 'Switching intent',
    impact: 'High',
  },
  {
    title: 'Airport ownership',
    pressure: 'TADA talks transparent pricing, but nobody fully owns arrival peace of mind.',
    move: 'Bundle Changi pickup reassurance: fixed fare, trained driver, luggage-ready taxi, receipt-ready trip.',
    metric: 'Airport trips',
    impact: 'High',
  },
  {
    title: 'Corporate commuter wedge',
    pressure: 'Competitors are broad consumer apps; Zig can sound more credible for business travel.',
    move: 'Target PAs, finance teams, and CBD commuters with e-receipts and monthly billing value props.',
    metric: 'Corporate leads',
    impact: 'Medium',
  },
  {
    title: 'Driver trust proof',
    pressure: 'Gojek uses driver stories well; Zig has deeper operational proof but needs sharper storytelling.',
    move: 'Turn service standards, training hours, and long-tenure drivers into a recurring trust series.',
    metric: 'Trust lift',
    impact: 'Medium',
  },
]

const COMPARISON_ROWS = [
  { area: 'Price clarity', grab: 'Medium', gojek: 'Medium', tada: 'High', zig: 'High' },
  { area: 'Corporate fit', grab: 'Medium', gojek: 'Low', tada: 'Low', zig: 'High' },
  { area: 'Airport credibility', grab: 'Medium', gojek: 'Low', tada: 'Medium', zig: 'High' },
  { area: 'Rewards habit', grab: 'High', gojek: 'Medium', tada: 'Low', zig: 'Low' },
  { area: 'Driver trust', grab: 'Medium', gojek: 'High', tada: 'High', zig: 'High' },
  { area: 'Mass reach', grab: 'High', gojek: 'Medium', tada: 'Low', zig: 'Medium' },
]

const RECOMMENDATIONS = [
  {
    title: 'Do not fight every promo',
    body: 'Use discounts only in switching moments. Zig should compete on certainty, availability, and professional service where the brand has proof.',
  },
  {
    title: 'Make fixed fare concrete',
    body: 'Use specific scenarios: rain, airport, late-night, CBD meetings. Generic "reliable rides" will not cut through.',
  },
  {
    title: 'Build a recurring proof system',
    body: 'Publish repeatable trust assets: driver standards, safety metrics, airport readiness, business receipts, and customer use cases.',
  },
]

function impactColor(value: string) {
  if (value === 'High') return 'var(--danger)'
  if (value === 'Medium') return 'var(--warn)'
  return 'var(--success)'
}

function scoreColor(score: number) {
  if (score >= 85) return 'var(--danger)'
  if (score >= 75) return 'var(--warn)'
  return 'var(--brand)'
}

function MetricCard({ item, index }: { item: typeof MARKET_SIGNALS[0]; index: number }) {
  const Icon = item.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.2 }}
      className="rounded-xl border p-5"
      style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
        <Icon size={18} style={{ color: 'var(--color-primary)' }} />
      </div>
      <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>{item.label}</p>
      <p className="mt-2 text-3xl font-semibold leading-none tabular-nums" style={{ color: 'var(--color-text-1)' }}>{item.value}</p>
      <p className="mt-2 text-xs leading-5" style={{ color: 'var(--color-text-3)' }}>{item.detail}</p>
    </motion.div>
  )
}

function CompetitorCard({ competitor, index }: { competitor: typeof COMPETITORS[0]; index: number }) {
  const isZig = competitor.id === 'zig'
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.2 }}
      className="rounded-xl border p-5"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: isZig ? 'var(--brand)' : 'var(--color-border)',
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-1)' }}>{competitor.name}</h3>
            {isZig && (
              <span className="rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider" style={{ backgroundColor: 'var(--color-primary-dim)', color: 'var(--color-primary)' }}>
                Own brand
              </span>
            )}
          </div>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-2)' }}>{competitor.position}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-semibold tabular-nums" style={{ color: scoreColor(competitor.priority) }}>{competitor.priority}</p>
          <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>Priority</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          ['Share', `${competitor.share}%`],
          ['Pricing', competitor.price],
          ['Loyalty', competitor.loyalty],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border p-3" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
            <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>{label}</p>
            <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>Audience</p>
        <p className="mt-1 text-sm leading-6" style={{ color: 'var(--color-text-1)' }}>{competitor.audience}</p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--success)' }}>Strengths</p>
          <div className="space-y-2">
            {competitor.strengths.map((item) => (
              <div key={item} className="flex gap-2 text-sm leading-5" style={{ color: 'var(--color-text-2)' }}>
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                {item}
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--warn)' }}>Vulnerabilities</p>
          <div className="space-y-2">
            {competitor.vulnerabilities.map((item) => (
              <div key={item} className="flex gap-2 text-sm leading-5" style={{ color: 'var(--color-text-2)' }}>
                <AlertTriangle size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--warn)' }} />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-lg border p-4" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
        <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>Likely move</p>
        <p className="mt-1 text-sm leading-6" style={{ color: 'var(--color-text-1)' }}>{competitor.likelyMove}</p>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>Zig response</p>
        <p className="mt-1 text-sm leading-6" style={{ color: 'var(--color-text-1)' }}>{competitor.zigResponse}</p>
      </div>
    </motion.div>
  )
}

function ComparisonCell({ value }: { value: string }) {
  const color = value === 'High' ? 'var(--success)' : value === 'Medium' ? 'var(--warn)' : 'var(--color-text-3)'
  return (
    <td className="px-4 py-3 text-sm font-medium" style={{ color }}>
      {value}
    </td>
  )
}

export default function CompetitorIntelligencePage() {
  const router = useRouter()
  const [analysis, setAnalysis] = useState('')
  const [analyzing, setAnalyzing] = useState(false)

  const runAnalysis = useCallback(async () => {
    setAnalyzing(true)
    const ollamaModel = localStorage.getItem('OLLAMA_MODEL') || 'gemma4:latest'
    const landscape = COMPETITORS.map((c) => `${c.name}: position=${c.position}, strengths=${c.strengths.join(', ')}, vulnerabilities=${c.vulnerabilities.join(', ')}`).join('\n')

    try {
      const res = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          stream: false,
          messages: [
            {
              role: 'system',
              content: 'You are a Singapore mobility strategy analyst. Be concise, practical, and executive-ready. No generic marketing language.',
            },
            {
              role: 'user',
              content: `Ride-hailing competitor landscape:\n${landscape}\n\nGive Zig by ComfortDelGro the top 3 strategic actions for the next 30 days. Include what to defend, what to attack, and what to measure. Keep under 120 words.`,
            },
          ],
        }),
        signal: AbortSignal.timeout(20000),
      })
      const data = await res.json()
      setAnalysis(data.message?.content ?? '')
    } catch {
      setAnalysis('Start Ollama locally to generate a live strategic readout. Static guidance: defend rainy peak commute, attack airport assurance, and measure corporate account leads plus repeat booking rate.')
    } finally {
      setAnalyzing(false)
    }
  }, [])

  const launchBrief = (brief: string) => {
    sessionStorage.setItem('zp_prefill_brief', brief)
    router.push('/creative-studio')
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Competitor Intelligence" />

        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col space-y-6 p-4 sm:p-6 lg:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
                Competitive cockpit
              </p>
              <h1 className="mt-1 text-2xl font-semibold leading-tight" style={{ color: 'var(--color-text-1)' }}>
                Competitor Intelligence
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-6" style={{ color: 'var(--color-text-2)' }}>
                Compare market positions, threats, and response plays across Grab, Gojek, TADA, and Zig.
              </p>
            </div>
            <button
              onClick={runAnalysis}
              disabled={analyzing}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
            >
              {analyzing ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
              {analyzing ? 'Analysing' : 'Generate readout'}
            </button>
          </div>

          <AnimatePresence>
            {analysis && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="rounded-xl border p-5" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--color-border)' }}>
                  <div className="mb-2 flex items-center gap-2">
                    <Sparkles size={15} style={{ color: 'var(--color-primary)' }} />
                    <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>AI strategic readout</p>
                  </div>
                  <p className="text-sm leading-6" style={{ color: 'var(--color-text-1)' }}>{analysis}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MARKET_SIGNALS.map((item, index) => (
              <MetricCard key={item.label} item={item} index={index} />
            ))}
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {COMPETITORS.map((competitor, index) => (
              <CompetitorCard key={competitor.id} competitor={competitor} index={index} />
            ))}
          </section>

          <section className="grid grid-cols-12 gap-5">
            <div className="col-span-12 overflow-hidden rounded-xl border lg:col-span-7" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2 border-b px-5 py-4" style={{ borderColor: 'var(--color-border)' }}>
                <BarChart3 size={15} style={{ color: 'var(--color-primary)' }} />
                <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>Capability comparison</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--color-border)' }}>
                      {['Capability', 'Grab', 'Gojek', 'TADA', 'Zig'].map((head) => (
                        <th key={head} className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.area} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                        <td className="px-4 py-3 text-sm font-medium" style={{ color: 'var(--color-text-1)' }}>{row.area}</td>
                        <ComparisonCell value={row.grab} />
                        <ComparisonCell value={row.gojek} />
                        <ComparisonCell value={row.tada} />
                        <ComparisonCell value={row.zig} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="col-span-12 rounded-xl border p-5 lg:col-span-5" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="mb-4 flex items-center gap-2">
                <MapPinned size={15} style={{ color: 'var(--color-primary)' }} />
                <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>Market position map</h2>
              </div>
              <div className="relative h-[320px] rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="absolute left-4 top-4 text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>Premium trust</div>
                <div className="absolute bottom-4 left-4 text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>Price-led</div>
                <div className="absolute bottom-4 right-4 text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-3)' }}>Ecosystem-led</div>
                <div className="absolute left-1/2 top-0 h-full w-px" style={{ backgroundColor: 'var(--track)' }} />
                <div className="absolute left-0 top-1/2 h-px w-full" style={{ backgroundColor: 'var(--track)' }} />
                {[
                  { name: 'Zig', x: '34%', y: '26%', tone: 'var(--brand)' },
                  { name: 'Grab', x: '72%', y: '36%', tone: 'var(--danger)' },
                  { name: 'Gojek', x: '62%', y: '66%', tone: 'var(--warn)' },
                  { name: 'TADA', x: '28%', y: '62%', tone: 'var(--success)' },
                ].map((point) => (
                  <div key={point.name} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm" style={{ left: point.x, top: point.y, backgroundColor: 'var(--background)', borderColor: point.tone, color: point.tone }}>
                    {point.name}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center gap-2">
              <Target size={15} style={{ color: 'var(--color-primary)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>Response plays</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {BATTLECARDS.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.2 }}
                  className="flex flex-col rounded-xl border p-5"
                  style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider" style={{ backgroundColor: `color-mix(in srgb, ${impactColor(card.impact)} 12%, transparent)`, color: impactColor(card.impact) }}>
                      {card.impact} impact
                    </span>
                    <TrendingUp size={14} style={{ color: impactColor(card.impact) }} />
                  </div>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{card.title}</h3>
                  <p className="mt-3 text-xs leading-5" style={{ color: 'var(--color-text-2)' }}>{card.pressure}</p>
                  <p className="mt-3 flex-1 text-sm leading-6" style={{ color: 'var(--color-text-1)' }}>{card.move}</p>
                  <div className="mt-4 rounded-lg border p-3" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-2)' }}>Measure</p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{card.metric}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {RECOMMENDATIONS.map((item, index) => (
              <div key={item.title} className="rounded-xl border p-5" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                  {index === 0 ? <TrendingDown size={16} style={{ color: 'var(--warn)' }} /> : index === 1 ? <Zap size={16} style={{ color: 'var(--color-primary)' }} /> : <Users size={16} style={{ color: 'var(--success)' }} />}
                </div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-1)' }}>{item.title}</h3>
                <p className="mt-2 text-sm leading-6" style={{ color: 'var(--color-text-2)' }}>{item.body}</p>
              </div>
            ))}
          </section>

          <section className="rounded-xl border p-5" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>Next action</p>
                <h2 className="mt-1 text-lg font-semibold" style={{ color: 'var(--color-text-1)' }}>Turn the highest-confidence gap into campaign creative</h2>
                <p className="mt-1 text-sm leading-6" style={{ color: 'var(--color-text-2)' }}>Recommended brief: fixed-fare reliability during rain and peak commute for CBD professionals.</p>
              </div>
              <button
                onClick={() => launchBrief('Create a Zig campaign for CBD professionals during rainy peak commute. Emphasize fixed fare, trained taxi drivers, e-receipts, and reliable arrival for meetings. Tone: practical, confident, executive-ready.')}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
              >
                Launch brief <ArrowUpRight size={15} />
              </button>
            </div>
          </section>
        </motion.main>
      </div>
    </div>
  )
}
