import type { Task } from '@/types'
import { TaskRow } from './TaskRow'
import { EmptyState } from '@/components/feedback'
import { ChevronDown, ChevronRight, Pin } from 'lucide-react'

export type GroupKey = 'overdue' | 'today_pinned' | 'today_normal' | 'habit' | 'done'

interface TaskGroupListProps {
  overdue: Task[]
  today: Task[]
  done: Task[]
  habit?: Task[]
  groupCollapsed: Record<string, boolean>
  setGroupCollapsed: (key: string, value: boolean) => void
  onToggleTask?: (task: Task) => void
  onDeleteTask?: (task: Task) => void
  selectedTaskId?: string | null
}

const groupLabels: Record<GroupKey, string> = {
  overdue: '已过期',
  today_pinned: '已置顶',
  today_normal: '未置顶',
  habit: '习惯',
  done: '已完成',
}

export function TaskGroupList({
  overdue,
  today,
  done,
  habit = [],
  groupCollapsed,
  setGroupCollapsed,
  onToggleTask,
  onDeleteTask,
  selectedTaskId,
}: TaskGroupListProps) {
  const renderGroup = (key: GroupKey, list: Task[], defaultCollapsed: boolean) => {
    const collapsed = groupCollapsed[key] ?? defaultCollapsed
    if (list.length === 0) return null
    return (
      <section className="mb-2">
        <button
          type="button"
          onClick={() => setGroupCollapsed(key, !collapsed)}
          className="flex w-full items-center gap-1.5 py-1.5 text-left text-sm font-medium text-gray-700 dark:text-zinc-300 hover:text-gray-900 transition-colors"
        >
          <span className="text-gray-400">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
          {key === 'today_pinned' && <Pin className="w-4 h-4 text-orange-400" />}
          <span>{groupLabels[key]} <span className="text-gray-400 ml-1 text-xs font-normal">{list.length}</span></span>
        </button>
        {!collapsed && (
          <ul className="space-y-0 mt-1">
            {list.map((task) => (
              <li key={task.id}>
                <TaskRow task={task} onToggle={onToggleTask} onDelete={onDeleteTask} isSelected={task.id === selectedTaskId} />
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  }

  const todayPinned = today.filter(t => t.priority === 'high')
  const todayNormal = today.filter(t => t.priority !== 'high')

  const total = overdue.length + today.length + done.length + habit.length
  if (total === 0) {
    return <EmptyState message="暂无任务，在上方输入框添加" />
  }

  return (
    <div className="space-y-1">
      {renderGroup('overdue', overdue, false)}
      {renderGroup('habit', habit, true)}
      {renderGroup('today_pinned', todayPinned, false)}
      {renderGroup('today_normal', todayNormal, false)}
      {renderGroup('done', done, true)}
    </div>
  )
}
