interface LineIconProps {
  className?: string
  variant?: 'app' | 'bubble'
  'aria-hidden'?: boolean
}

/**
 * Current official LINE brand icon:
 * - `variant="app"` (default): Official #06C755 rounded-square app badge with white speech bubble & crisp LINE letters.
 * - `variant="bubble"`: Crisp white speech bubble with #06C755 LINE letters (ideal on solid #06C755 green buttons).
 */
export default function LineIcon({
  className = 'h-5 w-5',
  variant = 'app',
  'aria-hidden': ariaHidden = true,
}: LineIconProps) {
  if (variant === 'bubble') {
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden={ariaHidden}
        className={className}
      >
        <path
          d="M44 21.4C44 12.5 35 5.2 24 5.2S4 12.5 4 21.4c0 8 7.1 14.7 16.7 16 .65.14 1.54.43 1.76.99.2.5.13 1.3.07 1.8l-.28 1.7c-.08.51-.4 2 1.76 1.09 2.16-.91 11.67-6.87 15.92-11.77C42.8 28.05 44 24.9 44 21.4Z"
          fill="#FFFFFF"
        />
        <g fill="#06C755">
          {/* L */}
          <path d="M12.2 16.4h2.1v8.2h3.8v2h-5.9V16.4Z" />
          {/* I */}
          <path d="M19.5 16.4h2.1v10.2h-2.1V16.4Z" />
          {/* N */}
          <path d="M23.3 16.4h2l4.1 6.1v-6.1h2.1v10.2h-2l-4.1-6.1v6.1h-2.1V16.4Z" />
          {/* E */}
          <path d="M33.2 16.4h5.9v2h-3.8v2.1h3.5v1.9h-3.5v2.2h3.8v2h-5.9V16.4Z" />
        </g>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden={ariaHidden}
      className={className}
    >
      <rect width="48" height="48" rx="11.5" fill="#06C755" />
      <path
        d="M40 22.3C40 15.1 32.8 9.2 24 9.2S8 15.1 8 22.3c0 6.45 5.7 11.86 13.4 12.9.52.11 1.23.35 1.41.8.16.4.11 1.04.05 1.45l-.23 1.37c-.07.41-.32 1.61 1.41.88 1.74-.73 9.38-5.52 12.79-9.45C39.04 27.67 40 25.13 40 22.3Z"
        fill="#FFFFFF"
      />
      <g fill="#06C755">
        {/* L */}
        <path d="M14.2 18.2h1.75v6.65h3.15v1.65H14.2V18.2Z" />
        {/* I */}
        <path d="M20.2 18.2h1.75v8.3H20.2v-8.3Z" />
        {/* N */}
        <path d="M23.35 18.2h1.7l3.35 4.95V18.2h1.75v8.3h-1.7l-3.35-4.95v4.95h-1.75v-8.3Z" />
        {/* E */}
        <path d="M31.5 18.2h4.9v1.65h-3.15v1.7h2.9v1.55h-2.9v1.75h3.15v1.65h-4.9V18.2Z" />
      </g>
    </svg>
  )
}
