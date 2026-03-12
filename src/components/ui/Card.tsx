import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { MagicCard } from './magic-card'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
  /** 设为 false 时使用普通卡片样式（无悬停渐变） */
  magic?: boolean
}

export function Card({ title, className = '', children, magic = true, ...rest }: CardProps) {
  const content = (
    <>
      {title && (
        <div className="border-b border-gray-100/80 px-4 py-2.5 font-medium text-gray-800 dark:border-zinc-700/80 dark:text-zinc-100">
          {title}
        </div>
      )}
      <div className="p-4">{children}</div>
    </>
  )
  if (magic) {
    return (
      <MagicCard
        className={cn('overflow-hidden', className)}
        gradientFrom="#6366f1"
        gradientTo="#8b5cf6"
        {...rest}
      >
        {content}
      </MagicCard>
    )
  }
  return (
    <div
      className={cn(
        'rounded-xl border border-gray-200/80 bg-white shadow-sm dark:border-zinc-700/80 dark:bg-zinc-800/50',
        className
      )}
      {...rest}
    >
      {content}
    </div>
  )
}
