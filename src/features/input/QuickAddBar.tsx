/**
 * 主区顶部快速添加 — UI-L4、UI-M8～M9
 * 支持智能解析或直接收集箱
 */

import { useState } from 'react'
import { Input, Button } from '@/components/ui'
import { ParseResultCards, ParseThinkingSteps, useParseSubmit } from '@/features/input'
import { Loading } from '@/components/feedback'
import { saveTask } from '@/platform'
import type { Task } from '@/types'

function createInboxTask(title: string): Task {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title,
    note: '',
    subtasks: [],
    attachments: [],
    dueDate: null,
    reminderAt: null,
    category: '生活',
    priority: 'medium',
    status: 'todo',
    location: '',
    people: [],
    tags: [],
    action: '',
    createdAt: now,
    updatedAt: now,
  }
}

type SubmitResult = { tasks: Task[]; thinkingSteps?: string[]; fromQwen?: boolean }

interface QuickAddBarProps {
  onSaved?: () => void
}

export function QuickAddBar({ onSaved }: QuickAddBarProps) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<'inbox' | 'parse'>('parse')
  const [result, setResult] = useState<SubmitResult | null>(null)
  const { submit, loading } = useParseSubmit()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    if (mode === 'inbox') {
      await saveTask(createInboxTask(t))
      setText('')
      onSaved?.()
      return
    }
    const res = await submit(t)
    setResult({ tasks: res.tasks, thinkingSteps: res.thinkingSteps, fromQwen: res.fromQwen })
  }

  const handleConfirmParse = async (tasksToSave: Task[]) => {
    for (const task of tasksToSave) {
      await saveTask(task)
    }
    setResult(null)
    setText('')
    onSaved?.()
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="+ 添加任务至收集箱"
          disabled={loading}
          className="flex-1"
        />
        <div className="flex gap-1">
          <Button
            type="button"
            variant={mode === 'parse' ? 'primary' : 'secondary'}
            onClick={() => setMode('parse')}
          >
            解析
          </Button>
          <Button
            type="button"
            variant={mode === 'inbox' ? 'primary' : 'secondary'}
            onClick={() => setMode('inbox')}
          >
            直接添加
          </Button>
          <Button type="submit" disabled={loading || !text.trim()}>
            {loading ? '…' : '添加'}
          </Button>
        </div>
      </form>
      {loading && <Loading text="思考中..." />}
      {result && result.thinkingSteps?.length && !loading && (
        <ParseThinkingSteps
          steps={result.thinkingSteps}
          fromQwen={result.fromQwen}
        />
      )}
      {result && result.tasks.length > 0 && !loading && (
        <ParseResultCards tasks={result.tasks} onConfirm={(tasksToSave) => void handleConfirmParse(tasksToSave)} />
      )}
    </div>
  )
}
