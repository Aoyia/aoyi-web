/**
 * 提交 → 调解析 → 返回 tasks + 思考过程 — IN-1～IN-7、UX-4、IN-13
 * 使用真实千问 BFF（/api/parse）；支持解析时标题：保留原文/去除时间（对标滴答）
 */

import { useState, useCallback } from 'react'
import type { Task } from '@/types'
import type { ParsedTaskItem, ParseResultWithThinking } from '@/types'
import { parseNaturalLanguage } from '@/services'
import { getSettings } from '@/platform'

function createTaskFromParsed(item: ParsedTaskItem): Task {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title: item.title,
    note: '',
    subtasks: [],
    attachments: [],
    dueDate: item.due ?? null,
    reminderAt: null,
    category: item.projectOrTags?.[0] ?? '生活',
    priority: 'medium',
    status: 'todo',
    location: item.location ?? '',
    people: item.people ?? [],
    tags: item.projectOrTags ?? [],
    action: item.action ?? '',
    createdAt: now,
    updatedAt: now,
  }
}

export function useParseSubmit() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = useCallback(async (text: string): Promise<ParseResultWithThinking & { tasks: Task[] }> => {
    setLoading(true)
    setError(null)
    try {
      const settings = await getSettings()
      const titleMode = settings.parseTitleMode ?? 'keep_original'
      const result = await parseNaturalLanguage(text, { titleMode })
      let tasks = result.tasks.map(createTaskFromParsed)
      if (titleMode === 'keep_original' && tasks.length === 1) {
        tasks = [{ ...tasks[0], title: text }]
      }
      return {
        tasks,
        thinkingSteps: result.thinkingSteps,
        thinking: result.thinking,
        fromQwen: result.fromQwen,
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : '解析失败'
      setError(msg)
      const fallback = [{ title: text }].map(createTaskFromParsed)
      return {
        tasks: fallback,
        thinkingSteps: ['已接收输入', '请求异常（可能 BFF 未启动）', '已降级为单条任务'],
        fromQwen: false,
      }
    } finally {
      setLoading(false)
    }
  }, [])

  return { submit, loading, error }
}
