/**
 * 任务编辑表单 — BL-5：标题、备注、子任务、附件、截止、提醒（支持到分钟粒度）
 * 备注为 Markdown 编辑面板（TD-B0）
 * 编辑后自动保存，无保存/取消按钮（见 docs/任务编辑自动保存-设计文档.md）
 */

import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import { Loader2, Check, AlertCircle } from 'lucide-react'
import type { Task } from '@/types'
import { Input, Select } from '@/components/ui'
import { cn } from '@/lib/utils'
import { isoToDatetimeLocal, datetimeLocalToIso } from '@/utils/dateTime'

const PRIORITY_OPTIONS = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]
const STATUS_OPTIONS = [
  { value: 'todo', label: '待办' },
  { value: 'in_progress', label: '进行中' },
  { value: 'done', label: '已完成' },
]

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

interface TaskFormProps {
  task: Task
  categoryList: string[]
  /** 自动保存时调用，返回 Promise 以便显示保存状态 */
  onSave: (task: Task) => void | Promise<void>
}

export function TaskForm({ task, categoryList, onSave }: TaskFormProps) {
  const [form, setForm] = useState<Task>({ ...task })
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const formRef = useRef(form)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  formRef.current = form

  useEffect(() => {
    setForm({ ...task })
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
      saveTimeoutRef.current = null
    }
  }, [task.id])

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    }
  }, [])

  const saveNow = async (payload: Task) => {
    setSaveStatus('saving')
    try {
      await onSave(payload)
      setSaveStatus('saved')
      const t = setTimeout(() => setSaveStatus('idle'), 1000)
      return () => clearTimeout(t)
    } catch {
      setSaveStatus('error')
    }
  }

  const update = <K extends keyof Task>(key: K, value: Task[K], immediate = false) => {
    const updated: Task = { ...form, [key]: value, updatedAt: new Date().toISOString() }
    setForm(updated)
    if (immediate) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
        saveTimeoutRef.current = null
      }
      saveNow(updated)
    } else {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
      saveTimeoutRef.current = setTimeout(() => {
        saveTimeoutRef.current = null
        saveNow(formRef.current)
      }, 500)
    }
  }

  const catOptions = categoryList.map((c) => ({ value: c, label: c }))
  return (
    <div className="space-y-4">
      {saveStatus !== 'idle' && (
        <div
          className={cn(
            'flex items-center gap-1.5 text-xs',
            saveStatus === 'saving' && 'text-gray-500 dark:text-zinc-400',
            saveStatus === 'saved' && 'text-green-600 dark:text-green-400',
            saveStatus === 'error' && 'text-red-600 dark:text-red-400'
          )}
        >
          {saveStatus === 'saving' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {saveStatus === 'saved' && <Check className="w-3.5 h-3.5" />}
          {saveStatus === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
          <span>
            {saveStatus === 'saving' && '保存中...'}
            {saveStatus === 'saved' && '已保存'}
            {saveStatus === 'error' && '保存失败，请重试'}
          </span>
        </div>
      )}
      <Input
        label="标题"
        value={form.title}
        onChange={(e) => update('title', e.target.value)}
        required
      />
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300">
          备注 <span className="text-gray-400 font-normal">（支持 Markdown）</span>
        </label>
        <textarea
          value={form.note ?? ''}
          onChange={(e) => update('note', e.target.value)}
          placeholder="可输入 Markdown，如 **粗体**、列表、链接等"
          rows={6}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        {(form.note ?? '').trim() && (
          <div className="rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
            <p className="mb-1.5 text-xs font-medium text-gray-500 dark:text-zinc-400">预览</p>
            <div className="markdown-preview text-sm text-gray-700 dark:text-zinc-300 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h1]:text-lg [&_h2]:text-base [&_a]:text-indigo-600 [&_a]:underline">
              <ReactMarkdown>{form.note ?? ''}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
      <Input
        label="截止日期时间（到分钟）"
        type="datetime-local"
        value={isoToDatetimeLocal(form.dueDate)}
        onChange={(e) => update('dueDate', e.target.value ? datetimeLocalToIso(e.target.value) : null, true)}
      />
      <Input
        label="提醒时间（到分钟）"
        type="datetime-local"
        value={isoToDatetimeLocal(form.reminderAt)}
        onChange={(e) => update('reminderAt', e.target.value ? datetimeLocalToIso(e.target.value) : null, true)}
      />
      <Select
        label="分类"
        options={catOptions}
        value={form.category}
        onChange={(e) => update('category', e.target.value, true)}
      />
      <Select
        label="优先级"
        options={PRIORITY_OPTIONS}
        value={String(form.priority)}
        onChange={(e) => update('priority', e.target.value as Task['priority'], true)}
      />
      <Select
        label="状态"
        options={STATUS_OPTIONS}
        value={form.status}
        onChange={(e) => update('status', e.target.value as Task['status'], true)}
      />
    </div>
  )
}
