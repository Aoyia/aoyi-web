import { cn } from '@/lib/utils'

interface SidebarNavItemProps {
  label: string
  count?: number
  active?: boolean
  onClick?: () => void
}

export function SidebarNavItem({ label, count = 0, active, onClick }: SidebarNavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition',
        active
          ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
          : 'text-gray-700 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
      )}
    >
      <span>{label}</span>
      {count >= 0 && (
        <span className={cn('tabular-nums', active ? 'text-indigo-600 dark:text-indigo-300' : 'text-gray-500 dark:text-zinc-400')}>
          {count}
        </span>
      )}
    </button>
  )
}
