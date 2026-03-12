/**
 * 任务列表状态与 platform 同步 — §2.3
 */

import { useState, useEffect, useCallback } from 'react'
import type { Task } from '@/types'
import { loadTasks, saveTasks as saveTasksStorage, saveTask, deleteTask } from '@/platform'

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const list = await loadTasks()
      setTasks(list)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addTask = useCallback(
    async (task: Task) => {
      await saveTask(task)
      await refresh()
    },
    [refresh]
  )

  const updateTask = useCallback(
    async (task: Task) => {
      await saveTask(task)
      await refresh()
    },
    [refresh]
  )

  const removeTask = useCallback(
    async (id: string) => {
      await deleteTask(id)
      await refresh()
    },
    [refresh]
  )

  const saveTasks = useCallback(
    async (list: Task[]) => {
      await saveTasksStorage(list)
      await refresh()
    },
    [refresh]
  )

  return {
    tasks,
    loading,
    refresh,
    addTask,
    updateTask,
    removeTask,
    saveTasks,
  }
}
