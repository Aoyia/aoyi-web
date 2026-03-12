import type { ReactNode } from 'react'
import { useViewState } from '@/hooks'
import { useTasksContext } from '@/contexts/TasksContext'
import { useViewTasks } from '@/hooks'
import { Sidebar } from './Sidebar'
import { BlurFade } from '@/components/ui/blur-fade'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const { sidebarCollapsed } = useViewState()
  const { tasks } = useTasksContext()
  const { counts, listCounts, tagCounts } = useViewTasks(tasks, 'today', null, null)

  return (
    <div className="relative flex h-screen min-h-0 bg-[#fafaf9] dark:bg-zinc-950">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(to_bottom_right,rgba(255,255,255,0.9),rgba(243,232,255,0.15))] dark:bg-[linear-gradient(to_bottom_right,rgba(24,24,27,0.98),rgba(49,46,129,0.08))]"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.02] dark:opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }}
        aria-hidden
      />
      <Sidebar
        collapsed={sidebarCollapsed}
        counts={counts}
        listCounts={listCounts}
        tagCounts={tagCounts}
      />
      <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        <BlurFade delay={0.05} duration={0.4} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </BlurFade>
      </main>
    </div>
  )
}
