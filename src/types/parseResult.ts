/**
 * 千问解析返回结构 — 严格按 Phase1 技术方案 §3.2、§4.2
 */

export interface ParsedTaskItem {
  title: string
  action?: string
  due?: string // ISO 8601 或日期
  location?: string
  people?: string[]
  projectOrTags?: string[]
}

export interface ParseResult {
  tasks: ParsedTaskItem[]
}

/** 扩展：解析链路/思考过程（UX-4） */
export interface ParseResultWithThinking extends ParseResult {
  /** 各阶段步骤文案，用于展示「提交→千问→完成」 */
  thinkingSteps?: string[]
  /** 千问或 BFF 的思考摘要（可选） */
  thinking?: string
  /** 本次结果是否来自千问（false 表示 BFF 降级或前端请求失败） */
  fromQwen?: boolean
}
