export default function Loading() {
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="w-[200px] flex-shrink-0 border-r" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }} />
      <div className="flex-1 flex flex-col">
        <div className="h-[56px] border-b" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }} />
        <div className="flex-1 p-5 space-y-4">
          <div className="h-7 w-48 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="h-64 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)' }} />
            <div className="h-64 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)', animationDelay: '80ms' }} />
          </div>
          <div className="h-48 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--color-surface-2)', animationDelay: '160ms' }} />
        </div>
      </div>
    </div>
  )
}
