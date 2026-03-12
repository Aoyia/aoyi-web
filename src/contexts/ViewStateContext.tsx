import { createContext, useContext, type ReactNode } from 'react'
import { useViewState } from '@/hooks'

const ViewStateContext = createContext<ReturnType<typeof useViewState> | null>(null)

export function ViewStateProvider({ children }: { children: ReactNode }) {
  const value = useViewState()
  return <ViewStateContext.Provider value={value}>{children}</ViewStateContext.Provider>
}

export function useViewStateContext() {
  const ctx = useContext(ViewStateContext)
  if (!ctx) throw new Error('ViewStateProvider missing')
  return ctx
}
