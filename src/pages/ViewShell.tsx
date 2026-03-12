/**
 * 视图壳 — 根据路由参数展示不同视图（今天/所有/最近7天/收集箱/清单/标签）
 */

import { Outlet, useMatch, useParams, Navigate } from 'react-router-dom'
import { useTasksContext } from '@/contexts/TasksContext'
import { useViewState } from '@/hooks'
import { useViewTasks } from '@/hooks'
import { TaskListView } from '@/features/views'
import type { ViewType } from '@/hooks/useViewState'

const viewTitles: Record<string, string> = {
  today: '今天',
  all: '所有',
  recent7: '最近 7 天',
  inbox: '收集箱',
  list: '清单',
  tag: '标签',
}

const validViews = ['today', 'all', 'recent7', 'inbox']

export function ViewShell() {
  const { view, listId, tagId, id } = useParams()
  const { groupCollapsed, setGroupCollapsed } = useViewState()
  const { tasks } = useTasksContext()

  // 确定视图类型
  const viewType: ViewType = listId ? 'list' : tagId ? 'tag' : (view as ViewType)

  // 验证视图参数
  if (view && !validViews.includes(view)) {
    return <Navigate to="/today" replace />
  }

  const viewData = useViewTasks(tasks, viewType, listId ?? null, tagId ?? null)
  const title = viewTitles[viewType] ?? '任务'

  // 检测是否有任务详情打开
  const matchDetail = useMatch(`/${view}/tasks/:id`)
  const matchListDetail = useMatch('/list/:listId/tasks/:id')
  const matchTagDetail = useMatch('/tag/:tagId/tasks/:id')
  const isDetailOpen = !!(matchDetail || matchListDetail || matchTagDetail)
  const selectedTaskId = id ?? matchDetail?.params?.id ?? matchListDetail?.params?.id ?? matchTagDetail?.params?.id ?? null

  return (
    <div className="flex flex-1 min-w-0 h-full min-h-0 overflow-hidden">
      <div className={`flex flex-col min-h-0 overflow-hidden transition-all duration-300 ${isDetailOpen ? 'w-80 md:w-96 shrink-0 hidden md:flex' : 'flex-1'}`}>
        <TaskListView
          title={title}
          data={viewData}
          groupCollapsed={groupCollapsed}
          setGroupCollapsed={setGroupCollapsed}
          selectedTaskId={selectedTaskId}
        />
      </div>
      {isDetailOpen && (
        <>
          <div
            className="w-px shrink-0 bg-gray-300 dark:bg-zinc-600 self-stretch"
            aria-hidden
            role="presentation"
          />
          <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-zinc-950">
            <Outlet />
          </div>
        </>
      )}
    </div>
  )
}
