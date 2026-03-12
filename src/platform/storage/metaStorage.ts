/**
 * Meta 存储 — 类别列表等，Web 用 localStorage
 */

const KEY = 'nexa_meta'

export interface MetaStore {
  categoryList: string[]
}

const defaultMeta: MetaStore = {
  categoryList: ['工作', '生活', '学习'],
}

export async function getCategoryList(): Promise<string[]> {
  const raw = localStorage.getItem(KEY)
  if (!raw) return defaultMeta.categoryList
  try {
    const m = JSON.parse(raw) as MetaStore
    return m.categoryList ?? defaultMeta.categoryList
  } catch {
    return defaultMeta.categoryList
  }
}

export async function setCategoryList(list: string[]): Promise<void> {
  const raw = localStorage.getItem(KEY)
  let m: MetaStore = defaultMeta
  if (raw) {
    try {
      m = { ...defaultMeta, ...JSON.parse(raw) }
    } catch {
      // ignore
    }
  }
  m.categoryList = list
  localStorage.setItem(KEY, JSON.stringify(m))
}
