import { Link } from 'react-router-dom'
import { Repeat, Trash2 } from 'lucide-react'
import type { Task } from '@/types'
import { cn } from '@/lib/utils'
import { getTagColor } from '@/lib/colors'

interface TaskRowProps {
  task: Task
  onToggle?: (task: Task) => void
  onDelete?: (task: Task) => void
  /** 是否为当前选中（与右侧详情栏一致，由路由 :id 决定） */
  isSelected?: boolean
}

function formatDueShort(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const today = new Date()
  const isToday = d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const isYesterday = d.getDate() === yesterday.getDate() && d.getMonth() === yesterday.getMonth() && d.getFullYear() === yesterday.getFullYear()
  if (isToday) return '今天'
  if (isYesterday) return '昨天'
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

function renderTitleWithLinks(title: string) {
  const urlRegex = /(https?:\/\/[^\s]+)/g
  const parts = title.split(urlRegex)
  return parts.map((part, i) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:underline inline-block"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      )
    }
    return part
  })
}

export function TaskRow({ task, onToggle, onDelete, isSelected }: TaskRowProps) {
  return (
    <div
      className={cn(
        'group flex items-center gap-3 rounded-lg py-2 px-3 -mx-2 transition-colors cursor-pointer',
        isSelected
          ? 'bg-indigo-50 dark:bg-indigo-950/40 border-l-2 border-l-indigo-500 dark:border-l-indigo-400'
          : 'hover:bg-black/5 dark:hover:bg-white/5'
      )}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onToggle?.(task)
        }}
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition',
          task.status === 'done'
            ? 'border-indigo-500 bg-indigo-500 text-white'
            : 'border-gray-300 dark:border-zinc-500'
        )}
      >
        {task.status === 'done' && <span className="text-xs">✓</span>}
      </button>
      <Link to={`tasks/${task.id}`} relative="path" className="min-w-0 flex-1 flex items-start gap-0">
        <div className="min-w-0 flex-1">
          <div className={cn('font-medium text-gray-900 dark:text-zinc-100', task.status === 'done' && 'line-through text-gray-500 dark:text-zinc-400')}>
            {renderTitleWithLinks(task.title)}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-zinc-400">
            {task.category && <span>{task.category}</span>}
            {task.dueDate && <span>{formatDueShort(task.dueDate)}</span>}
            {task.action === 'repeat' && (
              <span className="flex items-center text-blue-500" title="重复任务">
                <Repeat className="w-3 h-3 mr-0.5" />
              </span>
            )}
            {task.priority === 'high' && <span className="text-red-500 dark:text-red-400 font-medium">重要</span>}
            {task.tags && task.tags.map((tag) => {
              const colors = getTagColor(tag)
              return (
                <span key={tag} className={cn('flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px]', colors.bg, colors.text)}>
                  <span className={cn('w-1.5 h-1.5 rounded-full', colors.dot)} />
                  {tag}
                </span>
              )
            })}
          </div>
        </div>
      </Link>
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onDelete(task)
          }}
          className="opacity-0 group-hover:opacity-100 p-1.5 -mr-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded transition-all"
          title="删除任务"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
