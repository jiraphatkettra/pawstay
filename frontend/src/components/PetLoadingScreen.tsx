import { PawPrint } from 'lucide-react'

export type PetLoaderCharacter = 'cat' | 'dog' | 'duo'
export type PetLoaderVariant = 'fullscreen' | 'overlay' | 'section' | 'inline'

export interface PetLoadingScreenProps {
  pet?: PetLoaderCharacter
  variant?: PetLoaderVariant
  message?: string
  submessage?: string
  progress?: number
  isExiting?: boolean
}

function CuteCatSvg({ className = 'h-24 w-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Curved ginger tail */}
      <path
        d="M90 94C108 94 116 79 111 64C108 55 100 54 98 61C97 66 101 70 100 76C99 83 93 86 86 86"
        stroke="#E4964C"
        strokeWidth="9"
        strokeLinecap="round"
        className="animate-cat-tail"
      />
      {/* Body */}
      <ellipse cx="62" cy="89" rx="28" ry="22" fill="#F3B574" />
      <ellipse cx="62" cy="94" rx="16" ry="14" fill="#FFF7EB" />
      {/* Left Ear */}
      <path
        d="M36 53L31 24L53 38Z"
        fill="#E9A159"
        stroke="#E9A159"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M37 47L35 31L48 40Z" fill="#FFC5B5" />
      {/* Right Ear (subtle twitch) */}
      <g className="animate-pet-ear">
        <path
          d="M88 53L93 24L71 38Z"
          fill="#E9A159"
          stroke="#E9A159"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M87 47L89 31L76 40Z" fill="#FFC5B5" />
      </g>
      {/* Head */}
      <ellipse cx="62" cy="57" rx="29" ry="24" fill="#F6BC7D" />
      {/* Cute tabby forehead stripes */}
      <path d="M56 36V43M62 34V44M68 36V43" stroke="#D37F33" strokeWidth="2.8" strokeLinecap="round" />
      {/* Rosy cheeks */}
      <ellipse cx="42" cy="63" rx="5.5" ry="3.2" fill="#FF9E8A" opacity="0.55" />
      <ellipse cx="82" cy="63" rx="5.5" ry="3.2" fill="#FF9E8A" opacity="0.55" />
      {/* Eyes (blinking) */}
      <g className="animate-pet-blink">
        <circle cx="49" cy="56" r="4.3" fill="#1B2430" />
        <circle cx="47.6" cy="54.6" r="1.4" fill="#FFFFFF" />
        <circle cx="75" cy="56" r="4.3" fill="#1B2430" />
        <circle cx="73.6" cy="54.6" r="1.4" fill="#FFFFFF" />
      </g>
      {/* Pink nose & smile */}
      <path d="M59 61.5H65L62 65Z" fill="#FF7C6B" />
      <path
        d="M55 66.5C57.5 69.5 60.5 68.5 62 65.5C63.5 68.5 66.5 69.5 69 66.5"
        stroke="#493529"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Whiskers */}
      <path
        d="M36 59L23 57M36 64L24 66M88 59L101 57M88 64L100 66"
        stroke="#C58246"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Aqua scarf/collar with tiny gold bell */}
      <path
        d="M42 77C50 82 74 82 82 77"
        stroke="#15BCD0"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="62" cy="82.5" r="4" fill="#F59E0B" />
      <circle cx="60.8" cy="81.3" r="1.1" fill="#FEF3C7" />
      {/* Front Paws */}
      <ellipse cx="50" cy="107" rx="7.5" ry="5.5" fill="#FFF7EB" stroke="#E8C69F" strokeWidth="1.5" />
      <ellipse cx="74" cy="107" rx="7.5" ry="5.5" fill="#FFF7EB" stroke="#E8C69F" strokeWidth="1.5" />
    </svg>
  )
}

function CuteDogSvg({ className = 'h-24 w-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Wagging fluffy tail */}
      <path
        d="M90 92C102 86 109 75 106 66"
        stroke="#D98A42"
        strokeWidth="9"
        strokeLinecap="round"
        className="animate-dog-tail"
      />
      {/* Body */}
      <ellipse cx="62" cy="90" rx="28" ry="21" fill="#EBA662" />
      <ellipse cx="62" cy="94" rx="16" ry="14" fill="#FFF8EE" />
      {/* Floppy Left Ear */}
      <path
        d="M36 47C23 48 19 66 25 74C30 80 39 74 40 62Z"
        fill="#C97532"
      />
      {/* Floppy Right Ear (subtle bob/twitch) */}
      <g className="animate-pet-ear">
        <path
          d="M88 47C101 48 105 66 99 74C94 80 85 74 84 62Z"
          fill="#C97532"
        />
      </g>
      {/* Head */}
      <ellipse cx="62" cy="56" rx="28" ry="25" fill="#F4B878" />
      {/* Cute white snout blaze */}
      <ellipse cx="62" cy="65" rx="14" ry="11" fill="#FFF8EE" />
      <path d="M62 34C57 42 57 52 62 56C67 52 67 42 62 34Z" fill="#FFF8EE" opacity="0.9" />
      {/* Rosy cheeks */}
      <ellipse cx="42" cy="63" rx="5" ry="3" fill="#FF9882" opacity="0.5" />
      <ellipse cx="82" cy="63" rx="5" ry="3" fill="#FF9882" opacity="0.5" />
      {/* Eyes (blinking) */}
      <g className="animate-pet-blink">
        <circle cx="49" cy="54" r="4.3" fill="#1B2430" />
        <circle cx="47.6" cy="52.6" r="1.4" fill="#FFFFFF" />
        <circle cx="75" cy="54" r="4.3" fill="#1B2430" />
        <circle cx="73.6" cy="52.6" r="1.4" fill="#FFFFFF" />
      </g>
      {/* Cute nose & happy tongue */}
      <ellipse cx="62" cy="61" rx="4.8" ry="3.5" fill="#2A2421" />
      <path
        d="M55 66.5C57.5 69.5 60.5 69 62 66C63.5 69 66.5 69.5 69 66.5"
        stroke="#3A2B22"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M58.5 68.2C58.5 72.5 65.5 72.5 65.5 68.2"
        fill="#FF7B6B"
      />
      {/* Coral collar + tag */}
      <path
        d="M42 78C50 83 74 83 82 78"
        stroke="#FF6B3D"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="62" cy="83.5" r="4" fill="#15BCD0" />
      <circle cx="60.9" cy="82.4" r="1.1" fill="#E0F7FA" />
      {/* Front Paws */}
      <ellipse cx="50" cy="107" rx="7.5" ry="5.5" fill="#FFF8EE" stroke="#E0BC92" strokeWidth="1.5" />
      <ellipse cx="74" cy="107" rx="7.5" ry="5.5" fill="#FFF8EE" stroke="#E0BC92" strokeWidth="1.5" />
    </svg>
  )
}

function PawTrail({ compact = false }: { compact?: boolean }) {
  const delays = ['0ms', '180ms', '360ms', '540ms']
  return (
    <div className="flex items-center justify-center gap-2" aria-hidden="true">
      {delays.map((delay, idx) => (
        <PawPrint
          key={delay}
          style={{ animationDelay: delay }}
          className={`animate-paw-step ${
            compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
          } ${idx % 2 === 0 ? 'text-aqua' : 'text-coral'}`}
        />
      ))}
    </div>
  )
}

function PetStage({
  pet,
  compact = false,
}: {
  pet: PetLoaderCharacter
  compact?: boolean
}) {
  const singleSize = compact ? 'h-16 w-16' : 'h-28 w-28 sm:h-32 sm:w-32'
  const duoSize = compact ? 'h-14 w-14' : 'h-24 w-24 sm:h-28 sm:w-28'

  if (pet === 'duo') {
    return (
      <div className="relative flex items-end justify-center gap-1 sm:gap-2">
        <div className="flex flex-col items-center">
          <div className="animate-pet-bob">
            <CuteCatSvg className={duoSize} />
          </div>
          <span
            aria-hidden="true"
            className="animate-pet-shadow -mt-2 h-2.5 w-14 rounded-full bg-ink/20 blur-[2px]"
          />
        </div>

        {/* Floating warm heart between cat & dog */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="animate-loader-heart -mx-2 mb-14 h-5 w-5 text-coral sm:mb-16 sm:h-6 sm:w-6"
          fill="currentColor"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>

        <div className="flex flex-col items-center">
          <div className="animate-pet-bob-delayed">
            <CuteDogSvg className={duoSize} />
          </div>
          <span
            aria-hidden="true"
            className="animate-pet-shadow -mt-2 h-2.5 w-14 rounded-full bg-ink/20 blur-[2px]"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center">
      <div className="animate-pet-bob">
        {pet === 'cat' ? (
          <CuteCatSvg className={singleSize} />
        ) : (
          <CuteDogSvg className={singleSize} />
        )}
      </div>
      <span
        aria-hidden="true"
        className="animate-pet-shadow -mt-2 h-2.5 w-16 rounded-full bg-ink/20 blur-[2px]"
      />
    </div>
  )
}

export default function PetLoadingScreen({
  pet = 'duo',
  variant = 'fullscreen',
  message = 'กำลังเตรียมห้องพักให้น้อง...',
  submessage = 'กำลังโหลดข้อมูลและภาพห้องพัก รอสักครู่นะครับ',
  progress,
  isExiting = false,
}: PetLoadingScreenProps) {
  if (variant === 'inline') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-3 py-1 text-left"
      >
        <div className="animate-pet-bob shrink-0">
          {pet === 'dog' ? (
            <CuteDogSvg className="h-11 w-11" />
          ) : (
            <CuteCatSvg className="h-11 w-11" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-ink">{message}</p>
          <div className="mt-1 flex items-center gap-2">
            <PawTrail compact />
            {typeof progress === 'number' && (
              <span className="text-[11px] font-semibold tabular-nums text-aqua-deep">
                {Math.min(100, Math.max(0, Math.round(progress)))}%
              </span>
            )}
          </div>
        </div>
      </div>
    )
  }

  const content = (
    <div className="relative z-10 flex max-w-sm flex-col items-center px-6 text-center">
      {variant === 'fullscreen' && (
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-coral text-white shadow-xs">
            <PawPrint className="h-4 w-4" />
          </span>
          <span className="font-display-chunky text-lg font-bold tracking-tight text-ink">
            Paw<span className="text-aqua">Stay</span>
          </span>
        </div>
      )}

      <PetStage pet={pet} compact={variant === 'section'} />

      <div className="mt-5">
        <PawTrail compact={variant === 'section'} />
      </div>

      <p className="mt-4 text-base font-bold text-ink sm:text-lg">{message}</p>
      {submessage && (
        <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{submessage}</p>
      )}

      {typeof progress === 'number' && (
        <div className="mt-4 w-48">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-aqua to-coral transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-semibold tabular-nums text-muted">
            {Math.min(100, Math.max(0, Math.round(progress)))}%
          </p>
        </div>
      )}
    </div>
  )

  if (variant === 'section') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[260px] w-full items-center justify-center py-12"
      >
        {content}
      </div>
    )
  }

  if (variant === 'overlay') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[90] flex items-center justify-center bg-cream/80 backdrop-blur-md transition-opacity duration-300"
      >
        {content}
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_18%_12%,#ddf3fa_0%,#fbfaf7_48%,#fff3e8_100%)] transition-all duration-400 ease-out ${
        isExiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Soft ambient studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-aqua/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-coral/15 blur-3xl"
      />
      {content}
    </div>
  )
}
