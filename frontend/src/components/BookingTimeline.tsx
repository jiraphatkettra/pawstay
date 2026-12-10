import { useEffect, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'

export interface BookingTimelineStep {
  step: string
  icon: LucideIcon
  activeNodeClass: string
  activeCardClass: string
  iconWrapClass: string
  labelClass: string
  title: string
  desc: string
}

interface BookingTimelineProps {
  steps: readonly BookingTimelineStep[]
}

export default function BookingTimeline({ steps }: BookingTimelineProps) {
  const containerRef = useRef<HTMLOListElement | null>(null)
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([])
  const fillRef = useRef<HTMLDivElement | null>(null)

  const [litSteps, setLitSteps] = useState<boolean[]>(() =>
    steps.map((_, idx) => idx === 0),
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      if (fillRef.current) fillRef.current.style.transform = 'scaleY(1)'
      setLitSteps(steps.map(() => true))
      return
    }

    let rafId = 0
    let isVisible = true
    let prevLitMask = ''

    const updateProgress = () => {
      rafId = 0
      const rect = container.getBoundingClientRect()
      const trackInset = 20
      const trackLength = Math.max(1, rect.height - trackInset * 2)

      // Match Framewisp's ~70% viewport anchor so the glowing tip follows scroll smoothly 1:1
      const anchorY = window.innerHeight * 0.7
      const raw = (anchorY - (rect.top + trackInset)) / trackLength
      const progress = Math.min(1, Math.max(0, raw))

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${progress.toFixed(4)})`
      }

      const beamBottomLocalY = trackInset + progress * trackLength
      const nextLit = steps.map((_, idx) => {
        if (idx === 0 && progress > 0) return true
        const node = nodeRefs.current[idx]
        if (!node) return false
        const nodeRect = node.getBoundingClientRect()
        const nodeMidLocalY = nodeRect.top - rect.top + nodeRect.height / 2 - 6
        return beamBottomLocalY >= nodeMidLocalY
      })

      const mask = nextLit.map((v) => (v ? '1' : '0')).join('')
      if (mask !== prevLitMask) {
        prevLitMask = mask
        setLitSteps(nextLit)
      }
    }

    const scheduleUpdate = () => {
      if (!isVisible || rafId) return
      rafId = window.requestAnimationFrame(updateProgress)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting)
        if (isVisible) scheduleUpdate()
      },
      { rootMargin: '200px 0px 200px 0px' },
    )

    observer.observe(container)
    updateProgress()

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [steps])

  return (
    <ol ref={containerRef} className="relative space-y-5 sm:space-y-6">
      {/* Background muted vertical rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 bottom-5 left-[19px] w-[2px] rounded-full bg-sand/90"
      />

      {/* Scroll-scrubbed gradient line */}
      <div
        ref={fillRef}
        aria-hidden="true"
        style={{ transform: 'scaleY(0)', transformOrigin: 'top' }}
        className="pointer-events-none absolute top-5 bottom-5 left-[19px] w-[2px] rounded-full bg-gradient-to-b from-line via-aqua to-coral will-change-transform"
      />

      {steps.map((item, idx) => {
        const Icon = item.icon
        const isLit = litSteps[idx] ?? false

        return (
          <li key={item.step} className="relative flex items-start gap-4 sm:gap-5">
            {/* Rounded-square numbered step badge (Framewisp 40x40 rail node) */}
            <div
              ref={(el) => {
                nodeRefs.current[idx] = el
              }}
              aria-hidden="true"
              className={`font-display-chunky relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition-[background-color,border-color,color,box-shadow,transform] duration-400 ease-out ${
                isLit
                  ? `${item.activeNodeClass} scale-[1.03]`
                  : 'border-sand bg-white text-muted shadow-2xs'
              }`}
            >
              {item.step}
            </div>

            {/* Horizontal step card */}
            <div
              className={`min-w-0 flex-1 rounded-2xl border px-5 py-4 transition-[border-color,background-color,box-shadow] duration-400 ease-out sm:px-6 sm:py-5 ${
                isLit
                  ? `${item.activeCardClass} bg-white shadow-sm`
                  : 'border-sand/85 bg-white/80 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink sm:text-lg">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.desc}</p>
                </div>

                <span
                  aria-hidden="true"
                  className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-[background-color,color,transform] duration-400 sm:flex ${
                    isLit ? `${item.iconWrapClass} scale-105` : 'bg-cream text-muted/70'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
