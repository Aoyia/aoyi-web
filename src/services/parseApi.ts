/**
 * 千问解析 — 调 BFF/代理；超时降级为单条任务 §4.4、§11.3
 * 响应可含 thinkingSteps/thinking（UX-4 解析链路）
 */

import type { ParseResult, ParseResultWithThinking } from '@/types'

const PARSE_TIMEOUT_MS = 2000

/** Mock：返回一条或两条示例任务，便于前端并行开发 */
function mockParse(text: string): ParseResult {
  const trimmed = text.trim()
  if (!trimmed) return { tasks: [] }
  return {
    tasks: [
      {
        title: trimmed,
        action: '待办',
        due: new Date().toISOString().slice(0, 10),
        location: '',
        people: [],
        projectOrTags: [],
      },
    ],
  }
}

/** 解析时标题模式（IN-13，对标滴答清单） */
export type ParseTitleMode = 'keep_original' | 'strip_time'

/** BFF 根地址：未设置时用相对路径 /api（依赖 Vite 代理或同域） */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

/**
 * parseNaturalLanguage(text, options?) — 契约 §11.3
 * 请求 BFF /api/parse；可选 titleMode（保留原文/去除时间）
 */
export async function parseNaturalLanguage(
  text: string,
  options?: { titleMode?: ParseTitleMode }
): Promise<ParseResultWithThinking> {
  const timeoutMs = PARSE_TIMEOUT_MS
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  const fallbackSteps = ['已接收输入', '请求超时或失败', '已降级为单条任务']

  try {
    const res = await fetch(`${API_BASE}/api/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, titleMode: options?.titleMode ?? 'keep_original' }),
      signal: controller.signal,
    })
    clearTimeout(timeoutId)
    if (res.ok) {
      const data = (await res.json()) as ParseResultWithThinking
      return data
    }
  } catch {
    clearTimeout(timeoutId)
  }
  return {
    tasks: [{ title: text.trim() || '未解析' }],
    thinkingSteps: fallbackSteps,
    fromQwen: false,
  }
}

/**
 * 开发阶段可直接用 Mock，不依赖 BFF
 */
export async function parseNaturalLanguageMock(text: string): Promise<ParseResult> {
  await new Promise((r) => setTimeout(r, 300))
  return mockParse(text)
}
