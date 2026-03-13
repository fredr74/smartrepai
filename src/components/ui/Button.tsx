import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react'
import { cloneElement, isValidElement } from 'react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  asChild?: boolean
  children?: ReactElement | ReactNode
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-blue-700',
  secondary: 'bg-secondary text-white hover:bg-slate-600',
  danger: 'bg-error text-white hover:bg-red-600',
  ghost: 'bg-transparent text-ink hover:bg-slate-100',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(props.disabled)
  const styles = cn(
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl font-medium shadow-soft transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 active:scale-[0.99]',
    isDisabled ? 'cursor-not-allowed opacity-55' : '',
    variantStyles[variant],
    sizeStyles[size],
    className,
  )

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>
    return cloneElement(child, {
      className: cn(styles, child.props.className),
    })
  }

  return (
    <button className={styles} {...props}>
      {children}
    </button>
  )
}
