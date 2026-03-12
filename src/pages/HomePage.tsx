/**
 * 主界面：智能输入 + 今日/列表入口 — §6.1、UX-4 解析链路
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SmartInputBox, ParseResultCards, ParseThinkingSteps, useParseSubmit } from '@/features/input'
import { Loading } from '@/components/feedback'
import { useTasks } from '@/hooks'
import { saveTask } from '@/platform'
import type { Task } from '@/types'

type SubmitResult = { tasks: Task[]; thinkingSteps?: string[]; thinking?: string; fromQwen?: boolean }

export function HomePage() {
  const { submit, loading } = useParseSubmit()
  const { refresh } = useTasks()
  const [result, setResult] = useState<SubmitResult | null>(null)

  const handleSubmit = async (text: string) => {
    const res = await submit(text)
    setResult(res)
  }

  const handleConfirm = async () => {
    if (!result?.tasks?.length) return
    for (const t of result.tasks) {
      await saveTask(t)
    }
    setResult(null)
    await refresh()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-800">新建待办</h1>
      <SmartInputBox onSubmit={handleSubmit} disabled={loading} />
      {loading && <Loading text="思考中..." />}
      {result && (result.thinkingSteps?.length || result.thinking) && !loading && (
        <ParseThinkingSteps
          steps={result.thinkingSteps ?? []}
          thinking={result.thinking}
          fromQwen={result.fromQwen}
        />
      )}
      {result && result.tasks.length > 0 && !loading && (
        <ParseResultCards tasks={result.tasks} onConfirm={handleConfirm} />
      )}
      <p className="text-gray-600">
        <Link to="/tasks" className="text-blue-600 hover:underline">查看全部任务 →</Link>
      </p>
    </div>
  )
}
