/**
 * 当前视图与 UI 状态 — 界面技术方案 §4.1
 * 边栏折叠、分组折叠；持久化到 localStorage
 * 注意：viewType、listId、tagId 现在从路由获取，不再存储在此
 */

import { useState, useCallback, useEffect } from 'react'

export type ViewType = 'today' | 'all' | 'recent7' | 'inbox' | 'list' | 'tag' | 'settings'

const SIDEBAR_COLLAPSED_KEY = 'nexa_sidebar_collapsed'
const GROUP_COLLAPSED_KEY = 'nexa_ui_group_collapsed'

const defaultGroupCollapsed: Record<string, boolean> = {
  overdue: false,
  today: false,
  habit: true,
  done: true,
}

function readSidebarCollapsed(): boolean {
  try {
    const v = localStorage.getItem(SIDEBAR_COLLAPSED_KEY)
    return v === '1'
  } catch {
    return false
  }
}

function readGroupCollapsed(): Record<string, boolean> {
  try {
    const v = localStorage.getItem(GROUP_COLLAPSED_KEY)
    if (!v) return { ...defaultGroupCollapsed }
    return { ...defaultGroupCollapsed, ...JSON.parse(v) }
  } catch {
    return { ...defaultGroupCollapsed }
  }
}

export function useViewState() {
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(readSidebarCollapsed)
  const [groupCollapsed, setGroupCollapsedState] = useState(readGroupCollapsed)

  const setSidebarCollapsed = useCallback((v: boolean) => {
    setSidebarCollapsedState(v)
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, v ? '1' : '0')
    } catch {}
  }, [])

  const setGroupCollapsed = useCallback((key: string, value: boolean) => {
    setGroupCollapsedState((prev) => {
      const next = { ...prev, [key]: value }
      try {
        localStorage.setItem(GROUP_COLLAPSED_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  useEffect(() => {
    setSidebarCollapsedState(readSidebarCollapsed())
    setGroupCollapsedState(readGroupCollapsed())
  }, [])

  return {
    sidebarCollapsed,
    setSidebarCollapsed,
    groupCollapsed,
    setGroupCollapsed,
  }
}
