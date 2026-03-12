/**
 * 任务详情 / 侧滑 — 可进入编辑
 */

import { Link, useParams } from 'react-router-dom'
import type { Task } from '@/types'
import { Card, Button } from '@/components/ui'
import { formatDateTimeToMinute } from '@/utils/dateTime'

interface TaskDetailProps {
  task: Task | null
  onDelete?: (id: string) => void
}

export function TaskDetail({ task, onDelete }: TaskDetailProps) {
  const { id } = useParams()
  if (!task) {
    return (
      <div className="py-8 text-center text-gray-500">
        未找到任务
        <Link to="/" className="block mt-2 text-blue-600">返回列表</Link>
      </div>
    )
  }
  return (
    <Card title={task.title}>
      <div className="space-y-2 text-sm">
        <p><strong>状态</strong> {task.status}</p>
        <p><strong>分类</strong> {task.category}</p>
        <p><strong>截止</strong> {task.dueDate ? formatDateTimeToMinute(task.dueDate) : '无'}</p>
        {task.reminderAt && <p><strong>提醒</strong> {formatDateTimeToMinute(task.reminderAt)}</p>}
        {task.note && <p><strong>备注</strong> {task.note}</p>}
        {task.location && <p><strong>地点</strong> {task.location}</p>}
        {task.people?.length ? <p><strong>人物</strong> {task.people.join('、')}</p> : null}
      </div>
      <div className="mt-4 flex gap-2">
        <Link to={`/tasks/${id}/edit`}>
          <Button variant="secondary">编辑</Button>
        </Link>
        {onDelete && (
          <Button variant="ghost" onClick={() => onDelete(task.id)}>
            删除
          </Button>
        )}
      </div>
    </Card>
  )
}
