/**
 * 通用任务列表视图 — 今天/所有/最近7天/收集箱 共用
 * 展示 QuickAddBar + TaskGroupList
 */

import { useNavigate } from 'react-router-dom'
import type { Task } from '@/types'
import type { ViewTasksResult } from '@/hooks/useViewTasks'
import { QuickAddBar } from '@/features/input'
import { TaskGroupList } from '@/features/tasks'
import { useTasksContext } from '@/contexts/TasksContext'
import { MainContent } from '@/components/layout'

interface TaskListViewProps {
  title: string
  data: ViewTasksResult
  groupCollapsed: Record<string, boolean>
  setGroupCollapsed: (key: string, value: boolean) => void
  selectedTaskId?: string | null
}

export function TaskListView({ title, data, groupCollapsed, setGroupCollapsed, selectedTaskId }: TaskListViewProps) {
  const navigate = useNavigate()
  const { updateTask, removeTask, refresh } = useTasksContext()

  const handleToggle = async (task: Task) => {
    const next = task.status === 'done' ? 'todo' : 'done'
    await updateTask({ ...task, status: next })
  }

  const handleDelete = async (task: Task) => {
    await removeTask(task.id)
    navigate('/')
    refresh()
  }

  return (
    <MainContent
      title={title}
      top={<QuickAddBar onSaved={refresh} />}
    >
      <TaskGroupList
        overdue={data.overdue}
        today={data.today}
        done={data.done}
        habit={data.habit}
        groupCollapsed={groupCollapsed}
        setGroupCollapsed={setGroupCollapsed}
        onToggleTask={handleToggle}
        onDeleteTask={handleDelete}
        selectedTaskId={selectedTaskId}
      />
    </MainContent>
  )
}
