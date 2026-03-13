import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  tone?: 'default' | 'accent' | 'warning'
}

const toneStyles = {
  default: 'bg-white',
  accent: 'bg-emerald-50',
  warning: 'bg-amber-50',
}

export function Card({ className, tone = 'default', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-subtle p-4 shadow-soft transition',
        toneStyles[tone],
        className,
      )}
      {...props}
    />
  )
}
