import { Menu } from 'lucide-react'
import { Button } from '../ui/Button'

type HeaderProps = {
  title?: string
  onMenuClick?: () => void
}

export function Header({ title = 'SmartRepair', onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-white/50 bg-white/70 px-5 py-4 backdrop-blur-md">
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.2em] text-secondary">Repair OS</p>
        <h1 className="font-heading text-xl font-semibold text-ink">{title}</h1>
      </div>
      <Button variant="ghost" size="sm" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={18} />
      </Button>
    </header>
  )
}

