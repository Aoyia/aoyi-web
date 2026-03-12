import { useState, useRef, useEffect } from 'react'
import type { Priority } from '../../types/task'

interface PriorityOption {
  value: Priority
  label: string
  color: string // Tailwind 颜色类
  icon: string // 旗帜 emoji 或图标
}

const PRIORITY_OPTIONS: PriorityOption[] = [
  { value: 'high', label: '高优先级', color: 'text-red-500', icon: '🚩' },
  { value: 'medium', label: '中优先级', color: 'text-orange-500', icon: '🚩' },
  { value: 'low', label: '低优先级', color: 'text-blue-500', icon: '🚩' },
  { value: 'none', label: '无优先级', color: 'text-gray-400', icon: '🚩' },
]

interface PriorityDropdownProps {
  value: Priority
  onChange: (priority: Priority) => void
  className?: string
}

export function PriorityDropdown({ value, onChange, className = '' }: PriorityDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭下拉
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const currentOption = PRIORITY_OPTIONS.find(opt => opt.value === value) || PRIORITY_OPTIONS[3]

  const handleSelect = (priority: Priority) => {
    onChange(priority)
    setIsOpen(false)
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* 触发按钮：旗标图标 */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`p-1.5 rounded hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors ${currentOption.color}`}
        aria-label="设置优先级"
      >
        <span className="text-xl">{currentOption.icon}</span>
      </button>

      {/* 下拉菜单 */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-lg z-50">
          {PRIORITY_OPTIONS.map(option => (
            <button
              key={option.value as string}
              type="button"
              onClick={() => handleSelect(option.value)}
              className="w-full px-3 py-2 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-zinc-700 first:rounded-t-lg last:rounded-b-lg transition-colors"
            >
              <span className="flex items-center gap-2">
                <span className={option.color}>{option.icon}</span>
                <span className="text-sm text-gray-700 dark:text-gray-200">{option.label}</span>
              </span>
              {value === option.value && (
                <span className="text-blue-500 text-sm">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
