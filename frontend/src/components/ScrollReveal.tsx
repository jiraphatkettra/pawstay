import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type SupportedTag = 'div' | 'li' | 'section' | 'article'

interface ScrollRevealProps {
  as?: SupportedTag
  children: ReactNode
  className?: string
  delay?: number
  immediate?: boolean
  style?: CSSProperties
}

export default function ScrollReveal({
  as = 'div',
  children,
  className = '',
  delay = 0,
  immediate = false,
  style,
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [revealed, setRevealed] = useState(immediate)

  useEffect(() => {
    if (immediate) {
      setRevealed(true)
      return
    }
    const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    if (!prefersMotion) {
      setRevealed(true)
      return
    }

    const el = ref.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.96) {
      setRevealed(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true)
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -2% 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [immediate])

  const mergedStyle: (CSSProperties & { '--reveal-delay'?: string }) | undefined = delay
    ? { ...style, '--reveal-delay': `${Math.min(delay, 180)}ms` }
    : style

  const commonProps = {
    className: `${immediate ? '' : 'scroll-reveal-fallback'} ${className}`.trim(),
    'data-revealed': revealed ? 'true' : undefined,
    style: mergedStyle,
  }

  if (as === 'li') {
    return (
      <li ref={(node) => { ref.current = node }} {...commonProps}>
        {children}
      </li>
    )
  }
  if (as === 'section') {
    return (
      <section ref={(node) => { ref.current = node }} {...commonProps}>
        {children}
      </section>
    )
  }
  if (as === 'article') {
    return (
      <article ref={(node) => { ref.current = node }} {...commonProps}>
        {children}
      </article>
    )
  }
  return (
    <div ref={(node) => { ref.current = node }} {...commonProps}>
      {children}
    </div>
  )
}
