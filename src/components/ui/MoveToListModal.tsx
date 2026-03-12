import { useState } from 'react'
import { X, Search, Inbox, List } from 'lucide-react'

interface MoveToListModalProps {
  isOpen: boolean
  onClose: () => void
  currentCategory: string
  categoryList: string[]
  onConfirm: (category: string) => void
}

export function MoveToListModal({
  isOpen,
  onClose,
  currentCategory,
  categoryList,
  onConfirm,
}: MoveToListModalProps) {
  const [searchQuery, setSearchQuery] = useState('')

  if (!isOpen) return null

  // 过滤清单
  const filteredCategories = categoryList.filter(cat =>
    cat.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // 判断是否为文件夹（Phase 1 简化：所有清单都是普通清单）
  const getIcon = (category: string) => {
    if (category === '收集箱') return <Inbox className="w-4 h-4 text-gray-500" />
    // Phase 1: 所有清单用统一图标
    return <List className="w-4 h-4 text-gray-500" />
  }

  const handleSelect = (category: string) => {
    onConfirm(category)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl w-80 max-h-[70vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-zinc-700">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">移动到</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 搜索框 */}
        <div className="px-4 py-3 border-b border-gray-200 dark:border-zinc-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索清单..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* 清单列表 */}
        <div className="flex-1 overflow-y-auto">
          {filteredCategories.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              未找到匹配的清单
            </div>
          ) : (
            <div className="py-2">
              {filteredCategories.map(category => {
                const isCurrent = category === currentCategory
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleSelect(category)}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {getIcon(category)}
                      <span
                        className={`text-sm ${
                          isCurrent
                            ? 'text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {category}
                      </span>
                    </div>
                    {/* Phase 1: 不显示文件夹展开箭头 */}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
