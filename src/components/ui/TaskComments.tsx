import { useState, useRef, KeyboardEvent } from 'react'
import { Send, Smile, Trash2 } from 'lucide-react'
import type { Comment } from '../../types/task'

interface TaskCommentsProps {
  comments: Comment[]
  onAddComment: (body: string) => void
  onDeleteComment: (commentId: string) => void
  _currentUserName?: string // Phase 1 单用户，暂未使用
}

export function TaskComments({
  comments = [],
  onAddComment,
  onDeleteComment,
}: TaskCommentsProps) {
  const [inputValue, setInputValue] = useState('')
  const [hoveredCommentId, setHoveredCommentId] = useState<string | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return

    onAddComment(trimmed)
    setInputValue('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const formatDate = (isoString: string) => {
    const date = new Date(isoString)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  return (
    <div className="px-6 py-4 space-y-4">
      {/* 评论区标题 */}
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
        评论 {comments.length}
      </h3>

      {/* 评论列表 */}
      {comments.length > 0 && (
        <div className="space-y-3">
          {comments.map(comment => (
            <div
              key={comment.id}
              className="flex gap-3 group"
              onMouseEnter={() => setHoveredCommentId(comment.id)}
              onMouseLeave={() => setHoveredCommentId(null)}
            >
              {/* 头像 */}
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-medium">
                {comment.authorName.charAt(0)}
              </div>

              {/* 评论内容 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {comment.authorName}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                  {comment.body}
                </p>
              </div>

              {/* 删除按钮（悬停显示） */}
              {hoveredCommentId === comment.id && (
                <button
                  type="button"
                  onClick={() => onDeleteComment(comment.id)}
                  className="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
                  title="删除评论"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 添加评论输入框 */}
      <div className="flex gap-2 items-end">
        <textarea
          ref={inputRef}
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="添加评论..."
          rows={1}
          className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          style={{ minHeight: '40px', maxHeight: '120px' }}
          onInput={e => {
            const target = e.target as HTMLTextAreaElement
            target.style.height = 'auto'
            target.style.height = `${Math.min(target.scrollHeight, 120)}px`
          }}
        />

        {/* Emoji 选择器（Phase 1 占位） */}
        <button
          type="button"
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          title="Emoji"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* 发送按钮 */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!inputValue.trim()}
          className="p-2 text-blue-500 hover:text-blue-600 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
          title="发送"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
