import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { ShimmerButton } from './shimmer-button'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function Button({ variant = 'primary', className = '', children, ...rest }: ButtonProps) {
  if (variant === 'primary') {
    return (
      <ShimmerButton
        className={cn('rounded-lg', className)}
        background="rgba(79, 70, 229, 1)"
        {...rest}
      >
        {children}
      </ShimmerButton>
    )
  }
  const base = 'px-3 py-2 rounded-lg font-medium transition-colors disabled:opacity-50'
  const variants = {
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600',
    ghost: 'hover:bg-gray-100 text-gray-700 dark:hover:bg-zinc-800 dark:text-zinc-300',
  }
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </button>
  )
}
