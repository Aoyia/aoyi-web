/**
 * 解析链路/思考过程展示 — UX-4
 */

interface ParseThinkingStepsProps {
  steps: string[]
  thinking?: string
  /** 本次是否真正走了千问（false 时为降级/BFF 未开） */
  fromQwen?: boolean
  className?: string
}

export function ParseThinkingSteps({ steps, thinking, fromQwen, className = '' }: ParseThinkingStepsProps) {
  if (!steps?.length && !thinking) return null
  return (
    <div className={`rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm ${className}`}>
      <div className="font-medium text-gray-700 mb-2 flex items-center justify-between">
        <span>解析链路</span>
        {fromQwen === true && <span className="text-green-600 text-xs">已通过千问解析</span>}
        {fromQwen === false && <span className="text-amber-600 text-xs">未使用千问（降级结果，请确认 BFF 已启动）</span>}
      </div>
      {steps?.length > 0 && (
        <ul className="space-y-1 text-gray-600">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="text-blue-500 font-mono">{i + 1}.</span>
              {s}
            </li>
          ))}
        </ul>
      )}
      {thinking && (
        <div className="mt-2 pt-2 border-t border-gray-200 text-gray-500 italic">
          {thinking}
        </div>
      )}
    </div>
  )
}
