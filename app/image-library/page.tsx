'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { ImageIcon, Download, Trash2, Search, X, Copy, Check, Sparkles } from 'lucide-react'

export type LibraryImage = {
  id: string
  eventTitle: string
  eventKind: string
  venue?: string
  prompt: string
  imageUrl: string
  createdAt: string
}

const KIND_COLOR: Record<string, string> = {
  concert: '#7C3AED', sports: '#0367FC', festival: '#F59E0B',
  holiday: '#10B981', weather: '#EF4444', transport: '#64748B',
  opportunity: '#F97316',
}

function ImageCard({ img, onDelete }: { img: LibraryImage; onDelete: (id: string) => void }) {
  const [loaded, setLoaded] = useState(false)
  const [errored, setErrored] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const color = KIND_COLOR[img.eventKind] || '#0367FC'

  const download = async () => {
    try {
      const res = await fetch(img.imageUrl)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${img.eventTitle.replace(/\s+/g, '_')}_CDG.png`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      window.open(img.imageUrl, '_blank')
    }
  }

  const copyPrompt = () => {
    navigator.clipboard.writeText(img.prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      {/* Image area */}
      <div className="relative aspect-video bg-surface-2 overflow-hidden group"
        style={{ backgroundColor: 'var(--color-surface-2)' }}>
        {!errored ? (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                style={{ backgroundColor: 'var(--color-surface-2)' }}>
                <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: color, borderTopColor: 'transparent' }} />
                <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>Generating image…</p>
              </div>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.imageUrl}
              alt={img.eventTitle}
              className="w-full h-full object-cover transition-all duration-300"
              style={{ opacity: loaded ? 1 : 0 }}
              onLoad={() => setLoaded(true)}
              onError={() => setErrored(true)}
            />
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--color-surface-2)' }}>
            <ImageIcon size={32} style={{ color: 'var(--color-text-3)' }} />
            <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>Image unavailable</p>
          </div>
        )}

        {/* Overlay actions */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button onClick={download}
            className="p-2.5 rounded-xl backdrop-blur-sm transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff' }}
            title="Download">
            <Download size={16} />
          </button>
          <button onClick={copyPrompt}
            className="p-2.5 rounded-xl backdrop-blur-sm transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff' }}
            title="Copy prompt">
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
          <button onClick={() => setShowPrompt(!showPrompt)}
            className="p-2.5 rounded-xl backdrop-blur-sm transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff' }}
            title="View prompt">
            <Sparkles size={16} />
          </button>
          <button onClick={() => onDelete(img.id)}
            className="p-2.5 rounded-xl backdrop-blur-sm transition-colors"
            style={{ backgroundColor: 'rgba(239,68,68,0.4)', color: '#fff' }}
            title="Delete">
            <Trash2 size={16} />
          </button>
        </div>

        {/* Kind badge */}
        <div className="absolute top-2 left-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize"
            style={{ backgroundColor: color + 'cc', color: '#fff', backdropFilter: 'blur(4px)' }}>
            {img.eventKind}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <p className="text-sm font-bold leading-snug" style={{ color: 'var(--color-text-1)' }}>
          {img.eventTitle}
        </p>
        {img.venue && (
          <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>{img.venue}</p>
        )}
        <p className="text-[11px]" style={{ color: 'var(--color-text-3)' }}>
          {new Date(img.createdAt).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </p>

        {/* Prompt reveal */}
        <AnimatePresence>
          {showPrompt && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden">
              <div className="mt-1 p-2 rounded-lg text-[11px] leading-relaxed"
                style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-2)', border: '1px solid var(--color-border)' }}>
                {img.prompt}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions row */}
        <div className="flex items-center gap-2 mt-auto pt-1">
          <button onClick={download}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold flex-1 justify-center"
            style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}>
            <Download size={12} /> Download
          </button>
          <button onClick={() => onDelete(img.id)}
            className="p-1.5 rounded-lg"
            style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444' }}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default function ImageLibraryPage() {
  const [images, setImages] = useState<LibraryImage[]>([])
  const [search, setSearch] = useState('')
  const [activeKind, setActiveKind] = useState<string>('all')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('zp_image_library')
    if (stored) {
      try { setImages(JSON.parse(stored)) } catch { /* ignore */ }
    }
  }, [])

  const handleDelete = (id: string) => {
    setImages(prev => {
      const next = prev.filter(i => i.id !== id)
      localStorage.setItem('zp_image_library', JSON.stringify(next))
      return next
    })
  }

  const handleClearAll = () => {
    if (!confirm('Delete all images from library?')) return
    setImages([])
    localStorage.removeItem('zp_image_library')
  }

  const kinds = ['all', ...Array.from(new Set(images.map(i => i.eventKind)))]

  const filtered = images.filter(img => {
    const matchKind = activeKind === 'all' || img.eventKind === activeKind
    const matchSearch = !search ||
      img.eventTitle.toLowerCase().includes(search.toLowerCase()) ||
      img.prompt.toLowerCase().includes(search.toLowerCase())
    return matchKind && matchSearch
  })

  if (!mounted) return null

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Image Library" />
        <main className="flex-1 overflow-y-auto p-6">

          {/* Header */}
          <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
            <div>
              <h1 className="text-2xl font-black" style={{ color: 'var(--color-text-1)' }}>Image Library</h1>
              <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                AI-generated marketing visuals — powered by Ollama gemma4 + Flux
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-2)' }}>
                {images.length} image{images.length !== 1 ? 's' : ''}
              </span>
              {images.length > 0 && (
                <button onClick={handleClearAll}
                  className="text-sm font-semibold px-3 py-1.5 rounded-xl"
                  style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          {images.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 mb-5">
              {/* Search */}
              <div className="relative flex-1 min-w-48 max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-3)' }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search images…"
                  className="w-full pl-9 pr-8 py-2 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-1)',
                  }}
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--color-text-3)' }}>
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Kind filters */}
              <div className="flex gap-2 flex-wrap">
                {kinds.map(kind => (
                  <button key={kind} onClick={() => setActiveKind(kind)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all"
                    style={activeKind === kind
                      ? { backgroundColor: KIND_COLOR[kind] || 'var(--color-primary)', color: '#fff' }
                      : { backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-2)' }
                    }>
                    {kind === 'all' ? `All (${images.length})` : `${kind} (${images.filter(i => i.eventKind === kind).length})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Grid */}
          {images.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <ImageIcon size={36} style={{ color: 'var(--color-text-3)' }} />
              </div>
              <div>
                <p className="text-lg font-bold" style={{ color: 'var(--color-text-2)' }}>No images yet</p>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-3)' }}>
                  Go to the Opportunity Calendar, click an event, and hit Generate Image
                </p>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>No images match your search</p>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence>
                {filtered.map(img => (
                  <ImageCard key={img.id} img={img} onDelete={handleDelete} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  )
}
