import { useRef } from 'react'
import { CalendarDays } from 'lucide-react'
import { formatThaiDate } from '../utils/dates'

interface ThaiDateInputProps {
  id?: string
  name?: string
  value: string
  min?: string
  max?: string
  onChange: (nextValue: string) => void
  placeholder?: string
  ariaInvalid?: boolean
  iconClassName?: string
  className?: string
}

export default function ThaiDateInput({
  id,
  name,
  value,
  min,
  max,
  onChange,
  placeholder = 'เลือกวันที่',
  ariaInvalid = false,
  iconClassName = 'text-muted',
  className = '',
}: ThaiDateInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleOpenPicker = () => {
    const el = inputRef.current
    if (!el) return
    try {
      if (typeof el.showPicker === 'function') {
        el.showPicker()
      }
    } catch {
      // Fallback: native input click handles picker automatically
    }
  }

  return (
    <div
      className={`relative flex min-h-[42px] w-full min-w-0 items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2 text-sm shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] transition focus-within:ring-2 ${
        ariaInvalid
          ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-200'
          : 'border-slate-300 hover:border-slate-400 focus-within:border-aqua focus-within:ring-aqua/20'
      } ${className}`}
    >
      <span
        className={`truncate tabular-nums ${
          value ? 'font-medium text-ink' : 'font-normal text-slate-400'
        }`}
      >
        {value ? formatThaiDate(value) : placeholder}
      </span>
      <CalendarDays aria-hidden="true" className={`h-4 w-4 shrink-0 ${iconClassName}`} />
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="date"
        min={min}
        max={max}
        value={value}
        aria-invalid={ariaInvalid || undefined}
        onClick={handleOpenPicker}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  )
}
