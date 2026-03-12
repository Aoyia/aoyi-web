/**
 * 设置读写 — 与 platform config 同步
 */

import { useState, useEffect, useCallback } from 'react'
import { getSettings, setSettings, type AppSettings } from '@/platform'

export function useSettings() {
  const [settings, setSettingsState] = useState<AppSettings | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const s = await getSettings()
      setSettingsState(s)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const update = useCallback(
    async (partial: Partial<AppSettings>) => {
      await setSettings(partial)
      await refresh()
    },
    [refresh]
  )

  return { settings, loading, refresh, update }
}
