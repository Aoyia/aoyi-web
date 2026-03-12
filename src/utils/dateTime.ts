/**
 * 截止/提醒支持到分钟粒度 — 需求 BL-5、IN-3
 * ISO 8601 与 datetime-local、展示文案互转
 */

/** 将 ISO 8601 转为 datetime-local 的 value（YYYY-MM-DDTHH:mm） */
export function isoToDatetimeLocal(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day}T${h}:${min}`
}

/** 将 datetime-local 的 value 转为 ISO 8601（本地时区按 ISO 存） */
export function datetimeLocalToIso(value: string): string {
  if (!value) return ''
  const d = new Date(value)
  return d.toISOString()
}

/** 格式化为本地日期+时间（到分钟），用于列表/详情展示 */
export function formatDateTimeToMinute(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const y = d.getFullYear()
  const m = d.getMonth() + 1
  const day = d.getDate()
  const h = d.getHours()
  const min = d.getMinutes()
  return `${y}-${m}-${day} ${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
}
