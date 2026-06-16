export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      {/* Sidebar placeholder */}
      <div className="w-[200px] flex-shrink-0 border-r" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* TopBar placeholder */}
        <div className="h-[56px] border-b flex items-center px-5 gap-3" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
          <div className="h-4 w-28 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
          <div className="h-8 flex-1 max-w-sm rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
        </div>

        {/* Content skeleton */}
        <main className="flex-1 p-5 space-y-5">
          <div className="h-7 w-48 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-36 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)', animationDelay: `${i * 60}ms` }} />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)', animationDelay: `${i * 80}ms` }} />
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
