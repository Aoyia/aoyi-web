import { useState } from 'react'
import { X, Sun, Cloud, Calendar, Moon, Trash2, ChevronLeft, ChevronRight, Clock, Bell, Repeat, RotateCcw } from 'lucide-react'
import type { RepeatRule } from '../../types/task'

interface DatePickerModalProps {
  isOpen: boolean
  onClose: () => void
  value: string | null // ISO 8601
  reminderAt: string | null
  repeatRule?: RepeatRule
  onConfirm: (date: string | null, reminderAt: string | null, repeatRule?: RepeatRule) => void
}

type TabType = 'date' | 'timeRange'

export function DatePickerModal({
  isOpen,
  onClose,
  value,
  reminderAt,
  repeatRule,
  onConfirm,
}: DatePickerModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('date')
  const [selectedDate, setSelectedDate] = useState<Date | null>(value ? new Date(value) : null)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [hasReminder, setHasReminder] = useState(!!reminderAt)
  const [hasRepeat, setHasRepeat] = useState(!!repeatRule)

  if (!isOpen) return null

  // 快捷日期设置
  const setQuickDate = (type: 'today' | 'tomorrow' | 'nextWeek' | 'evening' | 'clear') => {
    const now = new Date()
    switch (type) {
      case 'today':
        setSelectedDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
        break
      case 'tomorrow':
        setSelectedDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
        break
      case 'nextWeek':
        setSelectedDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7))
        break
      case 'evening':
        // 今天晚上 20:00
        setSelectedDate(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 0))
        break
      case 'clear':
        setSelectedDate(null)
        break
    }
  }

  // 获取月历数据
  const getCalendarDays = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDay = firstDay.getDay() // 0=周日
    const days: (Date | null)[] = []

    // 填充前面的空白
    for (let i = 0; i < startDay; i++) {
      days.push(null)
    }

    // 填充当月日期
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push(new Date(year, month, d))
    }

    return days
  }

  const calendarDays = getCalendarDays()

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
  }

  const handleConfirm = () => {
    const dateStr = selectedDate ? selectedDate.toISOString() : null
    const reminderStr = hasReminder && selectedDate ? selectedDate.toISOString() : null
    const repeat = hasRepeat ? (repeatRule || { frequency: 'weekly', endCondition: 'never' }) : undefined
    onConfirm(dateStr, reminderStr, repeat)
    onClose()
  }

  const handleClear = () => {
    setSelectedDate(null)
    setHasReminder(false)
    setHasRepeat(false)
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
  }

  const isSameDay = (d1: Date | null, d2: Date | null) => {
    if (!d1 || !d2) return false
    return d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl w-96 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* 头部 Tab */}
        <div className="flex border-b border-gray-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setActiveTab('date')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'date'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            日期
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeRange')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'timeRange'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            时间段
          </button>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 快捷图标行 */}
        <div className="flex items-center justify-around px-4 py-3 border-b border-gray-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setQuickDate('today')}
            className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="今天"
          >
            <Sun className="w-5 h-5 text-yellow-500" />
            <span className="text-xs text-gray-600 dark:text-gray-400">今天</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickDate('tomorrow')}
            className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="明天"
          >
            <Cloud className="w-5 h-5 text-gray-500" />
            <span className="text-xs text-gray-600 dark:text-gray-400">明天</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickDate('nextWeek')}
            className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="下周"
          >
            <Calendar className="w-5 h-5 text-blue-500" />
            <span className="text-xs text-gray-600 dark:text-gray-400">下周</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickDate('evening')}
            className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="晚上"
          >
            <Moon className="w-5 h-5 text-indigo-500" />
            <span className="text-xs text-gray-600 dark:text-gray-400">晚上</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickDate('clear')}
            className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="清除"
          >
            <Trash2 className="w-5 h-5 text-red-500" />
            <span className="text-xs text-gray-600 dark:text-gray-400">清除</span>
          </button>
        </div>

        {/* 月历 */}
        {activeTab === 'date' && (
          <div className="px-4 py-3">
            {/* 月份导航 */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium">
                {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}月
              </span>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* 星期标题 */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['日', '一', '二', '三', '四', '五', '六'].map(day => (
                <div key={day} className="text-center text-xs text-gray-500 dark:text-gray-400 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* 日期格子 */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((date, idx) => {
                if (!date) {
                  return <div key={`empty-${idx}`} className="aspect-square" />
                }

                const isSelected = isSameDay(date, selectedDate)
                const isTodayDate = isToday(date)

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => handleDateClick(date)}
                    className={`aspect-square flex flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                      isSelected
                        ? 'bg-blue-500 text-white'
                        : isTodayDate
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'hover:bg-gray-100 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span>{date.getDate()}</span>
                    {/* 农历占位（Phase 1 可选） */}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 时间段 Tab（Phase 1 占位） */}
        {activeTab === 'timeRange' && (
          <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
            时间段功能开发中...
          </div>
        )}

        {/* 提醒、重复、结束重复 */}
        <div className="px-4 py-3 space-y-2 border-t border-gray-200 dark:border-zinc-700">
          {/* 时间（Phase 1 占位） */}
          <button
            type="button"
            className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span>时间</span>
            </div>
            <span className="text-gray-400">›</span>
          </button>

          {/* 提醒 */}
          <button
            type="button"
            onClick={() => setHasReminder(!hasReminder)}
            className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              <Bell className={`w-4 h-4 ${hasReminder ? 'text-blue-500' : 'text-gray-500'}`} />
              <span className={hasReminder ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}>
                当天
              </span>
            </div>
            <span className="text-gray-400">›</span>
          </button>

          {/* 重复 */}
          <button
            type="button"
            onClick={() => setHasRepeat(!hasRepeat)}
            className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              <Repeat className={`w-4 h-4 ${hasRepeat ? 'text-blue-500' : 'text-gray-500'}`} />
              <span className={hasRepeat ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}>
                每周
              </span>
            </div>
            <span className="text-gray-400">›</span>
          </button>

          {/* 结束重复（仅在有重复时显示） */}
          {hasRepeat && (
            <button
              type="button"
              className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-gray-500" />
                <span>结束重复</span>
              </div>
              <span className="text-gray-500 text-xs">一直重复 ›</span>
            </button>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex gap-2 px-4 py-3 border-t border-gray-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={handleClear}
            className="flex-1 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
          >
            清除
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  )
}
