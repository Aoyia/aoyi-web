import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navLinkClass =
  'rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className={cn(
            'font-semibold text-gray-900 dark:text-zinc-100',
            'rounded-md px-2 py-1 transition hover:bg-gray-100 dark:hover:bg-zinc-800'
          )}
        >
          Nexa
        </Link>
        <nav className="flex gap-1">
          <Link to="/" className={navLinkClass}>
            首页
          </Link>
          <Link to="/tasks" className={navLinkClass}>
            任务
          </Link>
          <Link to="/settings" className={navLinkClass}>
            设置
          </Link>
        </nav>
      </div>
    </header>
  )
}
