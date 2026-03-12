/**
 * 设置：脱敏开关、类别、权限说明 — NFR-3、NFR-5
 */

import { useSettings } from '@/hooks'
import { Loading } from '@/components/feedback'
import { Input, Card } from '@/components/ui'

export function SettingsPage() {
  const { settings, loading, update } = useSettings()

  if (loading || !settings) return <Loading />

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-800">设置</h1>

      <Card title="隐私与解析">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.sanitizeBeforeSend}
            onChange={(e) => update({ sanitizeBeforeSend: e.target.checked })}
          />
          <span>发往千问前对敏感信息脱敏（NFR-3）</span>
        </label>
        <p className="text-sm text-gray-500 mt-2">
          发送至千问的内容不用于训练、可删除；详见服务条款。
        </p>
      </Card>

      <Card title="解析超时（毫秒）">
        <Input
          type="number"
          value={settings.parseTimeoutMs}
          onChange={(e) => update({ parseTimeoutMs: Number(e.target.value) || 2000 })}
        />
      </Card>

      <Card title="解析时标题（对标滴答清单）">
        <p className="text-sm text-gray-600 mb-2">智能解析后，任务标题如何生成：</p>
        <label className="flex items-center gap-2 cursor-pointer mb-1">
          <input
            type="radio"
            name="parseTitleMode"
            checked={settings.parseTitleMode === 'strip_time'}
            onChange={() => update({ parseTitleMode: 'strip_time' })}
          />
          <span>去除时间信息：标题只保留事项（如「提醒我打游戏」），时间填入截止/提醒</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="parseTitleMode"
            checked={settings.parseTitleMode === 'keep_original'}
            onChange={() => update({ parseTitleMode: 'keep_original' })}
          />
          <span>保留用户原文：标题=你输入的那句话，时间仍解析到截止/提醒</span>
        </label>
      </Card>

      <Card title="权限说明（NFR-5）">
        <p className="text-sm text-gray-600">
          本应用可能使用：本地存储（任务与设置）、网络（千问解析）。未申请日历、位置、麦克风；拒绝存储时仅内存态，刷新后数据不保留。
        </p>
      </Card>
    </div>
  )
}
