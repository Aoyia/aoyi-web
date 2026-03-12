/**
 * 任务列表 + 排序 — BL-1
 */

import type { Task } from '@/types'
import { Card } from '@/components/ui'
import { formatDateTimeToMinute } from '@/utils/dateTime'
import { EmptyState } from '@/components/feedback'
import { Link } from 'react-router-dom'

interface TaskListProps {
  tasks: Task[]
  onToggleStatus?: (task: Task) => void
}

export function TaskList({ tasks, onToggleStatus }: TaskListProps) {
  if (tasks.length === 0) {
    return <EmptyState message="暂无任务，在首页用一句话创建" />
  }
  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link to={`/tasks/${task.id}`}>
            <Card
              title={task.title}
              className="hover:bg-gray-50 cursor-pointer"
              onClick={() => onToggleStatus?.(task)}
            >
              <div className="flex justify-between text-sm text-gray-600">
                <span>{task.category}</span>
                <span>{task.dueDate ? formatDateTimeToMinute(task.dueDate) : '无截止'}</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {task.status} · {task.priority}
              </div>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  )
}
