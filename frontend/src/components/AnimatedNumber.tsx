import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  prefix?: string
  suffix?: string
  durationMs?: number
  className?: string
}

/**
 * Smooth eased rolling number counter for live price updates.
 */
export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  durationMs = 340,
  className = '',
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState<number>(value)
  const prevRef = useRef<number>(value)

  useEffect(() => {
    const startVal = prevRef.current
    const endVal = value
    if (startVal === endVal) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      prevRef.current = endVal
      setDisplayValue(endVal)
      return
    }

    let rafId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const t = Math.min(1, elapsed / durationMs)
      // Smooth exponential ease-out
      const eased = 1 - Math.pow(1 - t, 3)
      const current = Math.round(startVal + (endVal - startVal) * eased)
      setDisplayValue(current)

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        prevRef.current = endVal
        setDisplayValue(endVal)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      prevRef.current = endVal
    }
  }, [value, durationMs])

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  )
}
