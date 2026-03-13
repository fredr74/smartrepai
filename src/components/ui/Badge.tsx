import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

type BadgeTone = 'success' | 'warning' | 'info' | 'error' | 'neutral'

const toneStyles: Record<BadgeTone, string> = {
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  info: 'bg-blue-100 text-blue-700',
  error: 'bg-red-100 text-red-700',
  neutral: 'bg-slate-100 text-slate-700',
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
        toneStyles[tone],
        className,
      )}
      {...props}
    />
  )
}
