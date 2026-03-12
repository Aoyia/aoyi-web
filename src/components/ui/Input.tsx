import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, className = '', ...rest }: InputProps) {
  const el = (
    <input
      className={cn(
        'w-full rounded-lg border border-gray-200 bg-white/80 px-3 py-2.5 text-gray-900 shadow-sm transition',
        'placeholder:text-gray-400',
        'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
        'dark:border-zinc-600 dark:bg-zinc-800/50 dark:text-zinc-100 dark:placeholder:text-zinc-500',
        className
      )}
      {...rest}
    />
  )
  if (label) {
    return (
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-zinc-300">
          {label}
        </span>
        {el}
      </label>
    )
  }
  return el
}
