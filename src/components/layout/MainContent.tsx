import type { ReactNode } from 'react'
import { Menu, ArrowDownUp, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useViewStateContext } from '@/contexts/ViewStateContext'

interface MainContentProps {
  title?: string
  children: ReactNode
  className?: string
  top?: ReactNode
}

export function MainContent({ title, children, top, className }: MainContentProps) {
  const { sidebarCollapsed, setSidebarCollapsed } = useViewStateContext()

  return (
    <div className={cn('flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden', className)}>
      {(title || top) && (
        <div className="shrink-0 border-b border-gray-100 bg-white/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/80">
          {title && (
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="p-1 -ml-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-100">{title}</h1>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                  title="排序"
                >
                  <ArrowDownUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
                  title="更多"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {top}
        </div>
      )}
      <div className="flex-1 min-h-0 overflow-y-auto p-4">{children}</div>
    </div>
  )
}
