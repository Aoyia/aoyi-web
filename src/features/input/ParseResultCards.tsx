/**
 * 解析结果结构化卡片，可编辑 — IN-7、§6.1
 */

import type { Task } from '@/types'
import { Card, Button } from '@/components/ui'
import { formatDateTimeToMinute } from '@/utils/dateTime'

interface ParseResultCardsProps {
  tasks: Task[]
  onConfirm: (tasks: Task[]) => void
  onEditTask?: (task: Task, field: keyof Task, value: unknown) => void
}

export function ParseResultCards({ tasks, onConfirm }: ParseResultCardsProps) {
  if (tasks.length === 0) return null

  const handleConfirm = () => {
    onConfirm(tasks)
  }

  return (
    <div className="space-y-3 mt-4">
      <p className="text-sm text-gray-600">解析到 {tasks.length} 条，确认后保存</p>
      {tasks.map((task) => (
        <Card key={task.id} title={task.title}>
          <div className="space-y-2 text-sm text-gray-600">
            {task.dueDate && <p>截止：{formatDateTimeToMinute(task.dueDate)}</p>}
            {task.category && <p>分类：{task.category}</p>}
            {task.location && <p>地点：{task.location}</p>}
            {task.people?.length ? <p>人物：{task.people.join('、')}</p> : null}
          </div>
        </Card>
      ))}
      <Button onClick={handleConfirm}>全部保存</Button>
    </div>
  )
}
