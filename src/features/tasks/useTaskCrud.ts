/**
 * 任务增删改查封装 — 委托给 useTasks
 */

import { useTasks } from '@/hooks'

export function useTaskCrud() {
  const { tasks, loading, addTask, updateTask, removeTask, refresh } = useTasks()
  return {
    tasks,
    loading,
    addTask,
    updateTask,
    removeTask,
    refresh,
  }
}
