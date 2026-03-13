import { useEffect } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'
import { cn } from '../../utils/cn'

type ModalProps = HTMLAttributes<HTMLDivElement> & {
  open: boolean
  title?: string
  description?: string
  children: ReactNode
  onClose?: () => void
}

export function Modal({
  open,
  title,
  description,
  children,
  className,
  onClose,
  ...props
}: ModalProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={() => onClose?.()}
    >
      <div
        className={cn(
          'w-full max-w-lg rounded-2xl bg-white p-6 shadow-soft',
          className,
        )}
        onClick={(event) => event.stopPropagation()}
        {...props}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            {title ? <h2 className="font-heading text-xl font-semibold">{title}</h2> : null}
            {description ? <p className="mt-2 text-sm text-slate-600">{description}</p> : null}
          </div>
          {onClose ? (
            <Button variant="ghost" size="sm" className="min-h-0 px-2 py-1 shadow-none" onClick={onClose}>
              <X size={16} />
            </Button>
          ) : null}
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}
