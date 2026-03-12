/**
 * 任务数据模型 — 严格按 Phase1 技术方案 §3.1、§3.3
 */

export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type Priority = 'high' | 'medium' | 'low' | 'none' | null | number

export interface Comment {
  id: string
  authorName: string
  authorAvatar?: string
  body: string
  createdAt: string // ISO 8601
}

export interface RepeatRule {
  frequency: 'daily' | 'weekly' | 'monthly' // Phase 1 支持
  interval?: number // 每 N 天/周/月
  weekdays?: number[] // 周几（0=周日，1=周一...6=周六），仅 weekly 时有效
  endCondition?: 'never' | 'date' | 'count' // 结束条件
  endDate?: string // endCondition='date' 时的终止日期
  endCount?: number // endCondition='count' 时的重复次数
}

export interface Subtask {
  id: string
  title: string
  completed?: boolean
  estimatedMinutes?: number
}

export interface Attachment {
  id: string
  name: string
  path: string // Web: Blob URL 或 IndexedDB key；桌面：本地路径
}

export interface Task {
  id: string
  title: string
  note: string
  subtasks: Subtask[]
  attachments: Attachment[]
  dueDate: string | null // ISO 8601
  reminderAt: string | null
  category: string
  priority: Priority
  status: TaskStatus
  location: string
  people: string[]
  tags: string[]
  action: string
  createdAt: string
  updatedAt: string
  // v1.1 新增字段（对标滴答清单）
  comments?: Comment[] // 评论列表（TD-CMT）
  repeatRule?: RepeatRule // 重复规则（TD-D7～D8）
}
