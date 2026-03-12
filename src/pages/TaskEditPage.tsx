import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { X } from 'lucide-react'
import { TaskForm } from '@/features/tasks'
import { useTasksContext } from '@/contexts/TasksContext'
import { useSettings } from '@/hooks'
import { MainContent } from '@/components/layout'
import { TaskDetailHeader } from '@/components/ui/TaskDetailHeader'
import { TaskDetailToolbar } from '@/components/ui/TaskDetailToolbar'
import { TaskComments } from '@/components/ui/TaskComments'
import { DatePickerModal } from '@/components/ui/DatePickerModal'
import { MoveToListModal } from '@/components/ui/MoveToListModal'
import type { Task, Priority, Comment, RepeatRule } from '@/types'

export function TaskEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { tasks, updateTask } = useTasksContext()
  const { settings } = useSettings()
  const task = id ? tasks.find((t) => t.id === id) ?? null : null
  const categoryList = settings?.categoryList ?? ['工作', '生活', '学习']

  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showMoveList, setShowMoveList] = useState(false)

  if (!task) {
    return (
      <MainContent title="未找到任务">
        <div className="py-8 text-gray-500">
          该任务不存在或已被删除
          <button type="button" onClick={() => navigate('/')} className="text-blue-600 ml-2">
            返回列表
          </button>
        </div>
      </MainContent>
    )
  }

  const handleSave = async (t: Task) => {
    await updateTask(t)
  }

  const handleToggleComplete = async () => {
    const newStatus = task.status === 'done' ? 'todo' : 'done'
    await updateTask({ ...task, status: newStatus, updatedAt: new Date().toISOString() })
  }

  const handlePriorityChange = async (priority: Priority) => {
    await updateTask({ ...task, priority, updatedAt: new Date().toISOString() })
  }

  const handleAddComment = async (body: string) => {
    const newComment: Comment = {
      id: crypto.randomUUID(),
      authorName: settings?.userName || '我',
      body,
      createdAt: new Date().toISOString(),
    }
    const updatedComments = [...(task.comments || []), newComment]
    await updateTask({ ...task, comments: updatedComments, updatedAt: new Date().toISOString() })
  }

  const handleDeleteComment = async (commentId: string) => {
    const updatedComments = (task.comments || []).filter(c => c.id !== commentId)
    await updateTask({ ...task, comments: updatedComments, updatedAt: new Date().toISOString() })
  }

  const handleCommentClick = () => {
    // 滚动至评论区
    const commentsSection = document.getElementById('task-comments-section')
    if (commentsSection) {
      commentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
      // 聚焦输入框
      const textarea = commentsSection.querySelector('textarea')
      if (textarea) {
        setTimeout(() => textarea.focus(), 300)
      }
    }
  }

  const handleDateConfirm = async (date: string | null, reminderAt: string | null, repeatRule?: RepeatRule) => {
    await updateTask({
      ...task,
      dueDate: date,
      reminderAt,
      repeatRule,
      updatedAt: new Date().toISOString(),
    })
  }

  const handleMoveToList = async (category: string) => {
    await updateTask({
      ...task,
      category,
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900">
      {/* 顶栏 */}
      <TaskDetailHeader
        task={task}
        onToggleComplete={handleToggleComplete}
        onDateClick={() => setShowDatePicker(true)}
        onRepeatClick={() => {/* TODO: 打开重复设置 */}}
        onMoreClick={() => {/* TODO: 打开更多菜单 */}}
        onPriorityChange={handlePriorityChange}
      />

      {/* 关闭按钮 */}
      <button
        type="button"
        onClick={() => navigate('..', { relative: 'path' })}
        className="absolute right-4 top-3.5 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors z-10"
        title="关闭"
      >
        <X className="w-5 h-5" />
      </button>

      {/* 主内容区（可滚动） */}
      <div className="flex-1 overflow-y-auto">
        <TaskForm
          task={task}
          categoryList={categoryList}
          onSave={handleSave}
        />

        {/* 评论区 */}
        <div id="task-comments-section" className="border-t border-gray-200 dark:border-zinc-700">
          <TaskComments
            comments={task.comments || []}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
          />
        </div>
      </div>

      {/* 底部工具栏 */}
      <TaskDetailToolbar
        currentListName={task.category || '收集箱'}
        commentCount={task.comments?.length || 0}
        onListClick={() => setShowMoveList(true)}
        onFormatClick={() => {/* TODO: Phase 1 占位 */}}
        onCommentClick={handleCommentClick}
        onMoreClick={() => {/* TODO: 打开更多菜单 */}}
      />

      {/* 日期选择器弹层 */}
      <DatePickerModal
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        value={task.dueDate}
        reminderAt={task.reminderAt}
        repeatRule={task.repeatRule}
        onConfirm={handleDateConfirm}
      />

      {/* 移动清单弹层 */}
      <MoveToListModal
        isOpen={showMoveList}
        onClose={() => setShowMoveList(false)}
        currentCategory={task.category}
        categoryList={categoryList}
        onConfirm={handleMoveToList}
      />
    </div>
  )
}
