import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { cn } from '../../utils/cn'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, className, ...props },
  ref,
) {
  return (
    <label className="flex w-full flex-col gap-2 text-sm text-ink">
      {label ? <span className="font-medium">{label}</span> : null}
      <input
        ref={ref}
        className={cn(
          'min-h-[44px] rounded-xl border border-subtle bg-white px-4 py-2 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
          error ? 'border-error focus:ring-red-200' : '',
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-error">{error}</span> : null}
    </label>
  )
})
