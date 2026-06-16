'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'
import {
  LayoutDashboard, Sparkles, CalendarDays,
  Paintbrush, Calendar, Settings,
  ChevronLeft, LogOut, FolderKanban, BrainCircuit, TrendingUp, Calculator
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

const NAV_GROUPS = [
  {
    label: 'INTEL',
    items: [
      { href: '/',                  label: 'Dashboard',    icon: LayoutDashboard },
      { href: '/opportunity-feed',  label: 'Opportunities', icon: Sparkles, badge: true },
      { href: '/events',            label: 'Events',        icon: CalendarDays },
    ],
  },
  {
    label: 'STUDIO',
    items: [
      { href: '/campaign-studio',  label: 'Campaigns',  icon: FolderKanban },
      { href: '/creative-studio',        label: 'Creative',    icon: Paintbrush },
      { href: '/competitor-intelligence', label: 'Competitors', icon: TrendingUp },
      { href: '/media-budget',     label: 'Budget',     icon: Calculator },
      { href: '/calendar',         label: 'Calendar',   icon: Calendar },
    ],
  },
  {
    label: 'BRAND',
    items: [
      { href: '/brand-voice', label: 'Brand Voice', icon: BrainCircuit },
      { href: '/settings',    label: 'Settings',    icon: Settings },
    ],
  },
]

export default function Sidebar() {
  const pathname  = usePathname()
  const router    = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('zp_auth')
    router.push('/login')
  }

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen sticky top-0 z-40 border-r transition-[width] duration-200',
        collapsed ? 'w-[64px]' : 'w-[240px]'
      )}
      style={{
        backgroundColor: 'var(--sidebar)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* ── Logo ── */}
      <div
        className={cn(
          'flex items-center h-[64px] border-b flex-shrink-0 transition-all duration-200',
          collapsed ? 'px-4 justify-center' : 'px-5 gap-3'
        )}
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border"
          style={{
            backgroundColor: 'var(--foreground)',
            borderColor: 'var(--border)',
          }}
        >
          <Image src="/brand/logo.png" alt="Zig" width={20} height={20} priority />
        </div>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2 min-w-0"
            >
              <span
                className="font-semibold text-base leading-none truncate"
                style={{ color: 'var(--color-text-1)' }}
              >
                ZigPulse
              </span>
              <span
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex-shrink-0"
                style={{ backgroundColor: 'var(--color-primary-dim)', color: 'var(--color-primary)' }}
              >
                AI
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 py-3 overflow-y-auto px-2.5 space-y-1">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-2">
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-[10px] font-bold uppercase tracking-[0.12em] px-3 mb-1.5 mt-2"
                  style={{ color: 'var(--color-text-3)' }}
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>

            {group.items.map(({ href, label, icon: Icon, badge }) => {
              const active = pathname === href || (href !== '/' && pathname.startsWith(href))
              return (
                <Link
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  className={cn(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-150 group',
                    collapsed && 'justify-center px-0'
                  )}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--foreground)',
                          color: 'var(--background)',
                        }
                      : { color: 'var(--color-text-2)' }
                  }
                  onMouseEnter={e => {
                    if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)'
                  }}
                  onMouseLeave={e => {
                    if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = ''
                  }}
                >
                  <Icon
                    size={18}
                    className="flex-shrink-0 transition-transform duration-150 group-hover:scale-110"
                    style={{ color: active ? 'var(--background)' : 'var(--color-text-3)' }}
                  />

                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.15 }}
                        className="text-sm font-medium truncate leading-none"
                        style={{ color: active ? 'var(--background)' : 'var(--color-text-1)' }}
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Active indicator dot */}
                  {active && !collapsed && (
                    <span
                      className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    />
                  )}

                  {/* Notification badge */}
                  {badge && !active && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full border-2 border-background" style={{ backgroundColor: 'var(--danger)' }} />
                  )}

                  {/* Tooltip for collapsed */}
                  {collapsed && (
                    <span
                      className="absolute left-full ml-3 px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50"
                      style={{
                        backgroundColor: 'var(--color-text-1)',
                        color: 'var(--color-surface)',
                        boxShadow: 'var(--shadow-md)',
                      }}
                    >
                      {label}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="border-t p-3 space-y-1 flex-shrink-0" style={{ borderColor: 'var(--color-border)' }}>
        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-colors duration-150 group',
            collapsed && 'justify-center'
          )}
          style={{ color: 'var(--color-text-3)' }}
          title="Sign out"
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)'
            ;(e.currentTarget as HTMLElement).style.color = 'var(--color-danger)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.backgroundColor = ''
            ;(e.currentTarget as HTMLElement).style.color = 'var(--color-text-3)'
          }}
        >
          <LogOut size={17} className="flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="text-sm font-semibold"
              >
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'flex items-center justify-center w-full py-2.5 rounded-xl transition-colors duration-150',
            collapsed ? 'px-0' : 'px-3'
          )}
          style={{ color: 'var(--color-text-3)' }}
          title={collapsed ? 'Expand' : 'Collapse'}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-surface-2)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '' }}
        >
          <motion.div
            animate={{ rotate: collapsed ? 0 : 180 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <ChevronLeft size={16} />
          </motion.div>
        </button>
      </div>
    </aside>
  )
}
