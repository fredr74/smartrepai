import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn'
import { userBottomTabs } from '../../config/navigation'

export function UserBottomTabs() {
  return (
    <nav className="fixed bottom-3 left-0 right-0 z-40 px-3">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center">
        <div className="flex w-full max-w-lg items-center justify-between rounded-2xl border border-white/70 bg-white/90 px-2 py-2 shadow-soft backdrop-blur">
          {userBottomTabs.map((tab) => {
            const Icon = tab.icon
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[44px] flex-col items-center gap-1 rounded-xl px-3 py-2 text-[10px] font-semibold uppercase tracking-wide transition',
                    isActive ? 'bg-blue-50 text-primary' : 'text-secondary hover:bg-slate-100',
                  )
                }
              >
                {Icon ? <Icon size={18} /> : null}
                {tab.label}
              </NavLink>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
