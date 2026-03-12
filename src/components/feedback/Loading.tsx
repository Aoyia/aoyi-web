/**
 * 思考中 / 加载状态 — UX-3，Magic UI 风格
 */
interface LoadingProps {
  text?: string
}

export function Loading({ text = '思考中...' }: LoadingProps) {
  return (
    <div className="flex items-center gap-3 py-5 text-gray-500 dark:text-zinc-400">
      <span className="inline-block h-5 w-5 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin" />
      <span className="text-sm font-medium">{text}</span>
    </div>
  )
}
