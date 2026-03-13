import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export function ScreenContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-lg px-5 pb-24 pt-6 motion-safe:animate-[fadeIn_.28s_ease-out]', className)}
      {...props}
    />
  )
}
