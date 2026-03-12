/**
 * 任务存储 — Web 用 localStorage；§5.1、§5.2
 */

import type { Task } from '@/types'

const KEY = 'nexa_tasks'

export async function saveTasks(tasks: Task[]): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify(tasks))
}

export async function loadTasks(): Promise<Task[]> {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as Task[]
  } catch {
    return []
  }
}

export async function getTask(id: string): Promise<Task | null> {
  const tasks = await loadTasks()
  return tasks.find((t) => t.id === id) ?? null
}

export async function deleteTask(id: string): Promise<void> {
  const tasks = await loadTasks()
  const next = tasks.filter((t) => t.id !== id)
  await saveTasks(next)
}

export async function saveTask(task: Task): Promise<void> {
  const tasks = await loadTasks()
  const idx = tasks.findIndex((t) => t.id === task.id)
  const next = idx >= 0 ? [...tasks] : [...tasks, task]
  if (idx >= 0) next[idx] = task
  await saveTasks(next)
}
