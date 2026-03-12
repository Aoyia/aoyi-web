import { MoreHorizontal, Repeat } from 'lucide-react'
import { PriorityDropdown } from './PriorityDropdown'
import type { Task, Priority } from '../../types/task'

interface TaskDetailHeaderProps {
  task: Task
  onToggleComplete: () => void
  onDateClick: () => void
  onRepeatClick: () => void
  onMoreClick: () => void
  onPriorityChange: (priority: Priority) => void
}

export function TaskDetailHeader({
  task,
  onToggleComplete,
  onDateClick,
  onRepeatClick,
  onMoreClick,
  onPriorityChange,
}: TaskDetailHeaderProps) {
  // 计算日期 chip 显示文本与���色
  const getDateChipInfo = () => {
    if (!task.dueDate) return null

    const dueDate = new Date(task.dueDate)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const dueDay = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate())

    const diffDays = Math.floor((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    let relativeText = ''
    let colorClass = 'bg-gray-100 text-gray-700 dark:bg-zinc-700 dark:text-gray-300'

    if (diffDays < 0 && task.status !== 'done') {
      // 已过期
      relativeText = `${Math.abs(diffDays)}天前`
      colorClass = 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    } else if (diffDays === 0) {
      relativeText = '今天'
      colorClass = 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    } else if (diffDays === 1) {
      relativeText = '明天'
    } else if (diffDays > 1 && diffDays <= 7) {
      relativeText = `${diffDays}天后`
    } else {
      relativeText = ''
    }

    const dateText = `${dueDate.getMonth() + 1}月${dueDate.getDate()}日`
    const displayText = relativeText ? `${relativeText}, ${dateText}` : dateText

    return { displayText, colorClass }
  }

  const dateInfo = getDateChipInfo()

  return (
    <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 dark:border-zinc-700">
      {/* 左侧：复选框 */}
      <input
        type="checkbox"
        checked={task.status === 'done'}
        onChange={onToggleComplete}
        className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
      />

      {/* 中间：日期 chip + 重复图标 + 更多 */}
      <div className="flex items-center gap-2 flex-1">
        {dateInfo && (
          <button
            type="button"
            onClick={onDateClick}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors hover:opacity-80 ${dateInfo.colorClass}`}
          >
            📅 {dateInfo.displayText}
          </button>
        )}

        {task.repeatRule && (
          <button
            type="button"
            onClick={onRepeatClick}
            className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            title="重复规则"
          >
            <Repeat className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onMoreClick}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors ml-auto"
          title="更多操作"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* 右侧：优先级旗标 */}
      <PriorityDropdown value={task.priority} onChange={onPriorityChange} />
    </div>
  )
}
