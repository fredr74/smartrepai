import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { adminMenuItems } from '../../config/navigation'

type SideMenuProps = {
  open: boolean
  onClose?: () => void
}

export function SideMenu({ open, onClose }: SideMenuProps) {
  if (!open) return null
  const { signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 p-4">
      <aside className="h-full w-full max-w-xs rounded-2xl bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">Menu</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <nav className="mt-6 flex flex-col gap-3 text-sm">
          {adminMenuItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-xl px-3 py-2 hover:bg-slate-100"
              onClick={() => onClose?.()}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Button
          className="mt-6 w-full"
          variant="secondary"
          onClick={async () => {
            await signOut()
            navigate('/login')
            onClose?.()
          }}
        >
          Logout
        </Button>
      </aside>
    </div>
  )
}
