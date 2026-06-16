export default function Loading() {
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="w-[200px] flex-shrink-0" style={{ backgroundColor: 'var(--color-surface)', borderRight: '1px solid var(--color-border)' }} />
      <div className="flex-1 flex flex-col">
        <div className="h-14 border-b" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }} />
        <div className="flex flex-1">
          <div className="w-[260px] border-r p-4 space-y-2" style={{ borderColor: 'var(--color-border)' }}>
            {[1,2,3,4].map(i => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
            ))}
          </div>
          <div className="flex-1 p-6 space-y-4">
            <div className="h-8 w-64 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
            <div className="grid grid-cols-6 gap-3">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="h-40 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
