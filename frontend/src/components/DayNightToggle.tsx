import { Moon, Sun } from 'lucide-react'

interface DayNightToggleProps {
  isNight: boolean
  onToggle: () => void
  className?: string
}

/**
 * Motion.dev AnimateView-inspired 12:7 spring toggle (black & white palette)
 * with a pure white sliding circular knob housing Sun <-> Moon icons.
 */
export default function DayNightToggle({
  isNight,
  onToggle,
  className = '',
}: DayNightToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNight}
      aria-label={isNight ? 'สลับเป็นโหมดกลางวัน' : 'สลับเป็นโหมดกลางคืน (หรี่ไฟ 21:00 น.)'}
      onClick={onToggle}
      className={`motion-toggle-track relative inline-flex h-[35px] w-[60px] shrink-0 cursor-pointer items-center rounded-full p-[5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
        isNight
          ? 'bg-ink shadow-inner'
          : 'bg-[#e3e6eb] shadow-inner'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`motion-toggle-thumb relative flex h-[25px] w-[25px] items-center justify-center rounded-full bg-white text-ink shadow-[0_1px_3px_rgba(15,23,42,0.18)] ${
          isNight ? 'translate-x-[25px]' : 'translate-x-0'
        }`}
      >
        {/* Sun icon (Day) */}
        <Sun
          className={`absolute h-3.5 w-3.5 text-ink transition-[opacity,transform] duration-300 ease-out ${
            isNight
              ? 'scale-50 -rotate-90 opacity-0'
              : 'scale-100 rotate-0 opacity-100'
          }`}
          strokeWidth={2.2}
        />
        {/* Moon icon (Night) */}
        <Moon
          className={`absolute h-3.5 w-3.5 text-ink transition-[opacity,transform] duration-300 ease-out ${
            isNight
              ? 'scale-100 rotate-0 opacity-100'
              : 'scale-50 rotate-90 opacity-0'
          }`}
          strokeWidth={2.2}
        />
      </span>
    </button>
  )
}
