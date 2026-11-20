import { Search } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { ACTION_LABELS } from '@/constants/labels'

interface DataTableSearchProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  delayMs?: number
}

export function DataTableSearch({ value, onChange, placeholder = ACTION_LABELS.search, delayMs = 300 }: DataTableSearchProps) {
  const [text, setText] = useState(value)
  const [applied, setApplied] = useState(value)

  // The term changed from outside (back button, a link).
  if (value !== applied) {
    setApplied(value)
    setText(value)
  }

  const apply = useEffectEvent((term: string) => {
    setApplied(term)
    onChange(term)
  })

  useEffect(() => {
    const term = text.trim()

    if (term === value) {
      return
    }

    const timer = setTimeout(() => apply(term), delayMs)

    return () => clearTimeout(timer)
  }, [text, value, delayMs])

  return (
    <div className="relative w-full sm:ml-auto sm:max-w-xs">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
      <Input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 pr-4 pl-9"
      />
    </div>
  )
}
