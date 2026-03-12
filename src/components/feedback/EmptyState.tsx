interface EmptyStateProps {
  message?: string
}

export function EmptyState({ message = '暂无内容' }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-12 text-center text-sm text-gray-500 dark:border-zinc-700 dark:bg-zinc-800/30 dark:text-zinc-400">
      {message}
    </div>
  )
}
