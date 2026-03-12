/**
 * 智能输入框 — UX-1
 */

import { useState } from 'react'
import { Input, Button } from '@/components/ui'

interface SmartInputBoxProps {
  onSubmit: (text: string) => void
  disabled?: boolean
  placeholder?: string
}

export function SmartInputBox({
  onSubmit,
  disabled = false,
  placeholder = '说一句话创建待办',
}: SmartInputBoxProps) {
  const [text, setText] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (t) {
      onSubmit(t)
      setText('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="flex-1"
      />
      <Button type="submit" disabled={disabled || !text.trim()}>
        解析
      </Button>
    </form>
  )
}
