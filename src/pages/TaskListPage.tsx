/**
 * 任务列表页 — BL-1
 */

import { useState, useMemo } from 'react'
import { TaskList, TaskFilters, useTaskCrud } from '@/features/tasks'
import { Loading } from '@/components/feedback'
import { useSettings } from '@/hooks'
import type { TaskStatus } from '@/types'

export function TaskListPage() {
  const { tasks, loading } = useTaskCrud()
  const { settings } = useSettings()
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const categoryList = settings?.categoryList ?? ['工作', '生活', '学习']
  const filtered = useMemo(() => {
    let list = tasks
    if (statusFilter) list = list.filter((t) => t.status === statusFilter)
    if (categoryFilter) list = list.filter((t) => t.category === categoryFilter)
    return list.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
  }, [tasks, statusFilter, categoryFilter])

  if (loading) return <Loading />
  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">任务列表</h1>
      <TaskFilters
        categoryList={categoryList}
        status={statusFilter}
        category={categoryFilter}
        onStatusChange={setStatusFilter}
        onCategoryChange={setCategoryFilter}
      />
      <TaskList tasks={filtered} />
    </div>
  )
}
