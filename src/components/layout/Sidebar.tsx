import { NavLink, Link } from 'react-router-dom'
import { useState } from 'react'
import { ChevronDown, ChevronRight, Tags, ListTodo } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getTagColor } from '@/lib/colors'

interface SidebarProps {
  collapsed?: boolean
  counts: { today: number; all: number; recent7: number; inbox: number }
  listCounts: Record<string, number>
  tagCounts: Record<string, number>
}

export function Sidebar({ collapsed, counts, listCounts, tagCounts }: SidebarProps) {
  const categoryList = ['工作', '生活', '学习']
  const [listsExpanded, setListsExpanded] = useState(true)
  const [tagsExpanded, setTagsExpanded] = useState(true)
  const navItems: { path: string; label: string; shortLabel: string; count: number }[] = [
    { path: '/today', label: '今天', shortLabel: '今', count: counts.today },
    { path: '/all', label: '所有', shortLabel: '全', count: counts.all },
    { path: '/recent7', label: '最近 7 天', shortLabel: '7', count: counts.recent7 },
    { path: '/inbox', label: '收集箱', shortLabel: '收', count: counts.inbox },
  ]

  return (
    <aside
      className={cn(
        'flex flex-col border-r border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
        collapsed ? 'w-14' : 'w-56'
      )}
    >
      <div className="flex h-12 items-center border-b border-gray-100 px-3 dark:border-zinc-800">
        {!collapsed && (
          <Link to="/today" className="font-semibold text-gray-900 dark:text-zinc-100">
            Nexa
          </Link>
        )}
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {navItems.map(({ path, label, shortLabel, count }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                isActive
                  ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
              )
            }
          >
            <span className="truncate">{collapsed ? shortLabel : label}</span>
            {!collapsed && count > 0 && (
              <span className="tabular-nums text-xs text-gray-400 dark:text-zinc-500">
                {count}
              </span>
            )}
          </NavLink>
        ))}

        {!collapsed && (
          <>
            <div className="mt-4 mb-1">
              <button
                type="button"
                className="flex w-full items-center justify-between px-3 py-1 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-zinc-500 hover:dark:text-zinc-300 transition-colors"
                onClick={() => setListsExpanded(!listsExpanded)}
              >
                <div className="flex items-center gap-1">
                  {listsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  清单
                </div>
              </button>
              {listsExpanded && (
                <div className="mt-1 space-y-0.5">
                  {categoryList.map((listName: string) => (
                    <NavLink
                      key={listName}
                      to={`/list/${listName}`}
                      className={({ isActive }) =>
                        cn(
                          'w-full flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm font-medium transition',
                          isActive
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
                            : 'text-gray-700 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                        )
                      }
                    >
                      <div className="flex items-center gap-2">
                        <ListTodo className="w-4 h-4 text-gray-400 dark:text-zinc-500" />
                        <span className="truncate">{listName}</span>
                      </div>
                      {(listCounts[listName] || 0) > 0 && (
                        <span className="tabular-nums text-xs text-gray-400 dark:text-zinc-500">
                          {listCounts[listName]}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 mb-1">
              <button
                type="button"
                className="flex w-full items-center justify-between px-3 py-1 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-zinc-500 hover:dark:text-zinc-300 transition-colors"
                onClick={() => setTagsExpanded(!tagsExpanded)}
              >
                <div className="flex items-center gap-1">
                  {tagsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  标签
                </div>
              </button>
              {tagsExpanded && (
                <div className="mt-1 space-y-0.5">
                  {Object.keys(tagCounts).sort().map((tagName) => (
                    <NavLink
                      key={tagName}
                      to={`/tag/${tagName}`}
                      className={({ isActive }) =>
                        cn(
                          'w-full flex items-center justify-between gap-2 rounded-lg pl-3 pr-2 py-1.5 text-left text-sm font-medium transition',
                          isActive
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
                            : 'text-gray-700 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                        )
                      }
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Tags className="w-3.5 h-3.5 text-gray-400 dark:text-zinc-500 shrink-0" />
                        <span className="truncate">{tagName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(tagCounts[tagName] || 0) > 0 && (
                          <span className="tabular-nums text-xs text-gray-400 dark:text-zinc-500">
                            {tagCounts[tagName]}
                          </span>
                        )}
                        <span className={cn('w-2 h-2 rounded-full', getTagColor(tagName).dot)} />
                      </div>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </nav>
      <div className="border-t border-gray-100 p-2 dark:border-zinc-800">
        <Link
          to="/settings"
          className={cn(
            'block rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
            collapsed && 'px-2 text-center'
          )}
        >
          {collapsed ? '⚙' : '设置'}
        </Link>
      </div>
    </aside>
  )
}
