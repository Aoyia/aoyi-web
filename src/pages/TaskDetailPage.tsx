import { useParams, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { TaskDetail } from '@/features/tasks'
import { useTasksContext } from '@/contexts/TasksContext'
import { MainContent } from '@/components/layout'

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { tasks, removeTask } = useTasksContext()
  const task = id ? tasks.find((t) => t.id === id) ?? null : null

  return (
    <MainContent
      title="任务详情"
      top={
        <button
          type="button"
          onClick={() => navigate('/')}
          className="absolute right-4 top-3.5 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          title="关闭"
        >
          <X className="w-5 h-5" />
        </button>
      }
    >
      <TaskDetail task={task} onDelete={removeTask} />
    </MainContent>
  )
}
