/**
 * 配置：脱敏开关、千问超时、类别列表 — §5.2，Web 用 localStorage
 */

const KEY = 'nexa_settings'

/** 解析时标题处理（对标滴答清单，默认开启保留原文） */
export type ParseTitleMode = 'keep_original' | 'strip_time'

export interface AppSettings {
  sanitizeBeforeSend: boolean
  parseTimeoutMs: number
  categoryList: string[]
  /** 保留用户原文为标题 / 解析后简短标题（去除时间），默认 keep_original */
  parseTitleMode: ParseTitleMode
  /** 用户名（用于评论等场景），默认「我」 */
  userName?: string
}

export const DEFAULT_SETTINGS: AppSettings = {
  sanitizeBeforeSend: true,
  parseTimeoutMs: 2000,
  categoryList: ['工作', '生活', '学习'],
  parseTitleMode: 'keep_original',
  userName: '我',
}

export async function getSettings(): Promise<AppSettings> {
  const raw = localStorage.getItem(KEY)
  if (!raw) return { ...DEFAULT_SETTINGS }
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as AppSettings
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export async function setSettings(partial: Partial<AppSettings>): Promise<void> {
  const cur = await getSettings()
  const next = { ...cur, ...partial }
  localStorage.setItem(KEY, JSON.stringify(next))
}
