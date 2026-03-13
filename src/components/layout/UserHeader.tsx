import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { userHeaderRoutes } from '../../config/navigation'

export function UserHeader() {
  const location = useLocation()

  const meta = useMemo(() => {
    return userHeaderRoutes[location.pathname] ?? userHeaderRoutes['/user/dashboard']
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-30 mx-auto w-full max-w-6xl border-b border-white/50 bg-white/75 px-5 py-4 backdrop-blur-md">
      <p className="text-xs uppercase tracking-[0.22em] text-secondary">RepairHub App</p>
      <div className="mt-1">
        <h1 className="font-heading text-xl font-semibold text-ink">{meta.title}</h1>
        <p className="text-xs text-secondary">{meta.subtitle}</p>
      </div>
    </header>
  )
}
