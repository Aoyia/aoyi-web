/**
 * 按视图筛选并分组任务 — 界面技术方案 §4.2
 */

import { useMemo } from 'react'
import type { Task } from '@/types'
import type { ViewType } from './useViewState'

function todayStartEnd(): { start: string; end: string } {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return {
    start: `${y}-${m}-${day}T00:00:00`,
    end: `${y}-${m}-${day}T23:59:59`,
  }
}

function recent7End(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString()
}

export interface ViewTasksResult {
  overdue: Task[]
  today: Task[]
  done: Task[]
  habit: Task[]
  counts: {
    today: number
    all: number
    recent7: number
    inbox: number
  }
  listCounts: Record<string, number>
  tagCounts: Record<string, number>
}

export function useViewTasks(
  tasks: Task[],
  viewType: ViewType,
  listId: string | null,
  tagId: string | null
): ViewTasksResult {
  return useMemo(() => {
    const now = new Date()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

    let filtered = tasks

    if (viewType === 'today') {
      const { start, end } = todayStartEnd()
      filtered = tasks.filter((t) => t.dueDate && t.dueDate >= start && t.dueDate <= end)
    } else if (viewType === 'all') {
      filtered = tasks
    } else if (viewType === 'recent7') {
      const end = recent7End()
      filtered = tasks.filter((t) => t.dueDate && t.dueDate <= end && new Date(t.dueDate).getTime() >= todayStart)
    } else if (viewType === 'inbox') {
      filtered = tasks.filter((t) => !t.dueDate || t.dueDate === '')
    } else if (viewType === 'list' && listId) {
      filtered = tasks.filter((t) => t.category === listId)
    } else if (viewType === 'tag' && tagId) {
      filtered = tasks.filter((t) => Array.isArray(t.tags) && t.tags.includes(tagId))
    }

    const overdue = filtered.filter((t) => {
      if (t.status === 'done') return false
      if (!t.dueDate) return false
      return new Date(t.dueDate).getTime() < todayStart
    })
    const done = filtered.filter((t) => t.status === 'done')
    const today = filtered.filter((t) => t.status !== 'done' && !overdue.includes(t))
    const habit = filtered.filter((t) => Array.isArray(t.tags) && t.tags.includes('习惯'))

    overdue.sort((a, b) => (a.dueDate && b.dueDate ? a.dueDate.localeCompare(b.dueDate) : 0))
    today.sort((a, b) => {
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
    done.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

    const { start: tStart, end: tEnd } = todayStartEnd()
    const countToday = tasks.filter((t) => t.dueDate && t.dueDate >= tStart && t.dueDate <= tEnd && t.status !== 'done').length
    const countRecent7 = tasks.filter((t) => {
      if (!t.dueDate) return false
      const tms = new Date(t.dueDate).getTime()
      return tms >= todayStart && tms <= new Date(recent7End()).getTime()
    }).length
    const countInbox = tasks.filter((t) => !t.dueDate || t.dueDate === '').length

    const listCounts: Record<string, number> = {}
    const tagCounts: Record<string, number> = {}
    tasks.forEach((t) => {
      if (t.status === 'done') return

      if (t.category) {
        listCounts[t.category] = (listCounts[t.category] || 0) + 1
      }
      if (Array.isArray(t.tags)) {
        t.tags.forEach((tag) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1
        })
      }
    })

    return {
      overdue,
      today,
      done,
      habit,
      counts: {
        today: countToday,
        all: tasks.filter((t) => t.status !== 'done').length,
        recent7: countRecent7,
        inbox: countInbox,
      },
      listCounts,
      tagCounts,
    }
  }, [tasks, viewType, listId, tagId])
}
