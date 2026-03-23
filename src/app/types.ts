export type Priority = 0 | 1 | 2 | 3; // 0=无, 1=低, 2=中, 3=高
export type RepeatType = 'none' | 'daily' | 'weekday' | 'weekly' | 'monthly' | 'yearly' | 'lunar' | 'spaced';
export type ViewType = 'today' | 'upcoming' | 'month' | 'all' | string;

export interface Reminder {
  id: string;
  type: 'relative' | 'exact';
  offsetMinutes?: number; // 相对提醒: 0=准时, 正数=提前分钟数
  exactTime?: string; // 精确提醒: ISO datetime
}

export interface LunarRepeatConfig {
  /** monthly: 每月某农历日；yearly: 每年农历某月某日 */
  mode: 'monthly' | 'yearly';
  /** 农历月（1-12），monthly 模式下可选；yearly 模式必填 */
  lunarMonth?: number;
  /** 农历日（1-30） */
  lunarDay: number;
  /** 是否闰月（yearly 可选；不填则不区分闰月） */
  isLeapMonth?: boolean;
}

export interface SpacedRepeatConfig {
  /** 间隔天数序列，例如 [1,3,7,15,30] */
  intervalsDays: number[];
  /** 当前步（用于取 intervalsDays[currentStep]） */
  currentStep: number;
  /** 最近一次完成时间（ISO），未完成过为 null */
  lastCompletedAt: string | null;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null; // YYYY-MM-DD
  dueTime: string | null; // HH:mm
  reminders: Reminder[];
  listId: string;
  tags: string[];
  subtasks: Subtask[];
  repeat: RepeatType;
  lunarRepeat?: LunarRepeatConfig;
  spacedRepeat?: SpacedRepeatConfig;
  createdAt: string;
  completedAt: string | null;
}

export interface TaskList {
  id: string;
  name: string;
  color: string;
}
