import { CheckCircle2, Circle, Clock } from 'lucide-react'
import { cn } from '../../utils/cn'

type TimelineStatus = 'done' | 'active' | 'pending'

export type TimelineItem = {
  time: string
  label: string
  status: TimelineStatus
  note?: string
}

const statusIcon: Record<TimelineStatus, typeof CheckCircle2> = {
  done: CheckCircle2,
  active: Clock,
  pending: Circle,
}

const statusColor: Record<TimelineStatus, string> = {
  done: 'text-emerald-600',
  active: 'text-amber-600',
  pending: 'text-slate-300',
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, index) => {
        const Icon = statusIcon[item.status]
        const isLast = index === items.length - 1
        return (
          <li key={`${item.time}-${item.label}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <Icon className={cn('h-5 w-5', statusColor[item.status])} />
              {!isLast ? <span className="mt-2 h-full w-px bg-slate-200" /> : null}
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wide text-secondary">{item.time}</p>
              <p className="text-sm font-semibold text-ink">{item.label}</p>
              {item.note ? <p className="text-xs text-secondary">{item.note}</p> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
