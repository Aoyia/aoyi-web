/**
 * 按日期、状态、分类筛选 — BL-1
 */

import { Select } from '@/components/ui'
import type { TaskStatus } from '@/types'

const STATUS_OPTIONS: { value: TaskStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'todo', label: '待办' },
  { value: 'in_progress', label: '进行中' },
  { value: 'done', label: '已完成' },
]

interface TaskFiltersProps {
  categoryList: string[]
  status: TaskStatus | ''
  category: string
  onStatusChange: (s: TaskStatus | '') => void
  onCategoryChange: (c: string) => void
}

export function TaskFilters({
  categoryList,
  status,
  category,
  onStatusChange,
  onCategoryChange,
}: TaskFiltersProps) {
  const catOptions = [
    { value: '', label: '全部分类' },
    ...categoryList.map((c) => ({ value: c, label: c })),
  ]
  return (
    <div className="flex gap-4 flex-wrap mb-4">
      <Select
        options={STATUS_OPTIONS}
        value={status}
        onChange={(e) => onStatusChange((e.target.value || '') as TaskStatus | '')}
      />
      <Select
        options={catOptions}
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
      />
    </div>
  )
}
