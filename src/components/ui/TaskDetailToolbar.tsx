import { Type, MessageCircle, MoreHorizontal } from 'lucide-react'

interface TaskDetailToolbarProps {
  currentListName: string
  commentCount?: number
  onListClick: () => void
  onFormatClick: () => void
  onCommentClick: () => void
  onMoreClick: () => void
}

export function TaskDetailToolbar({
  currentListName,
  commentCount = 0,
  onListClick,
  onFormatClick,
  onCommentClick,
  onMoreClick,
}: TaskDetailToolbarProps) {
  return (
    <div className="sticky bottom-0 flex items-center justify-between px-6 py-3 border-t border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
      {/* 左侧：当前清单名 */}
      <button
        type="button"
        onClick={onListClick}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
      >
        <span>📅</span>
        <span>{currentListName}</span>
      </button>

      {/* 右侧：格式 / 评论 / 更多 */}
      <div className="flex items-center gap-2">
        {/* 格式按钮 A（Phase 1 占位） */}
        <button
          type="button"
          onClick={onFormatClick}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          title="格式"
        >
          <Type className="w-5 h-5" />
        </button>

        {/* 评论按钮 💬 */}
        <button
          type="button"
          onClick={onCommentClick}
          className="relative p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          title="评论"
        >
          <MessageCircle className="w-5 h-5" />
          {commentCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {commentCount}
            </span>
          )}
        </button>

        {/* 更多按钮 ··· */}
        <button
          type="button"
          onClick={onMoreClick}
          className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          title="更多"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
