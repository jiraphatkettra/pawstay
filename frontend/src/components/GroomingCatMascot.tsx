interface GroomingCatMascotProps {
  className?: string
}

/**
 * Animated sitting ginger tabby cat grooming / licking its raised front paw.
 * Perched above the FAQ cards in the Framewisp Questions header style.
 */
export default function GroomingCatMascot({
  className = 'h-24 w-28 sm:h-28 sm:w-32',
}: GroomingCatMascotProps) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      {/* Soft ground shadow resting right on top of the FAQ card edge */}
      <ellipse cx="68" cy="111" rx="38" ry="5" fill="#1B2430" opacity="0.1" />

      {/* Gently swishing tail behind seated body (grouped so tip moves cleanly with tail) */}
      <g className="animate-cat-tail">
        <path
          d="M96 98C114 98 124 85 121 70C119 60 111 58 109 65C108 71 112 76 110 83C108 90 101 92 92 92"
          stroke="#E4964C"
          strokeWidth="9.5"
          strokeLinecap="round"
        />
        <path
          d="M119 67C117 61 111 60 110 65"
          stroke="#FFF7EB"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* Seated plump body & curled haunch */}
      <ellipse cx="69" cy="87" rx="30" ry="24" fill="#F3B574" />
      {/* Warm cream chest & belly */}
      <ellipse cx="66" cy="91" rx="17" ry="16" fill="#FFF7EB" />
      {/* Subtle tabby flank markings */}
      <path
        d="M91 79C87 81 85 83 84 85M94 86C89 87 87 89 86 91"
        stroke="#D37F33"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Tucked hind paw (right) */}
      <ellipse
        cx="91"
        cy="105"
        rx="10.5"
        ry="6.5"
        fill="#FFF7EB"
        stroke="#E4B887"
        strokeWidth="1.5"
      />
      {/* Supporting front paw (left) planted firmly on ground */}
      <ellipse
        cx="53"
        cy="107"
        rx="8.5"
        ry="5.8"
        fill="#FFF7EB"
        stroke="#E4B887"
        strokeWidth="1.5"
      />

      {/* Aqua PawStay collar + tiny gold bell */}
      <path
        d="M47 72C56 77 78 77 87 71"
        stroke="#15BCD0"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="67" cy="77.5" r="4" fill="#F59E0B" />
      <circle cx="65.8" cy="76.3" r="1.1" fill="#FEF3C7" />

      {/* Animated Head Group — tilts toward raised paw while licking */}
      <g className="animate-groom-head">
        {/* Left Ear */}
        <path
          d="M43 44L38 17L59 31Z"
          fill="#E9A159"
          stroke="#E9A159"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M44 39L41.5 23.5L54 33Z" fill="#FFC5B5" />

        {/* Right Ear (subtle twitch) */}
        <g className="animate-pet-ear">
          <path
            d="M91 44L96 17L75 31Z"
            fill="#E9A159"
            stroke="#E9A159"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M90 39L92.5 23.5L80 33Z" fill="#FFC5B5" />
        </g>

        {/* Head oval */}
        <ellipse cx="67" cy="49" rx="28" ry="23" fill="#F6BC7D" />
        {/* Tabby forehead stripes */}
        <path
          d="M61 29V36M67 27V37M73 29V36"
          stroke="#D37F33"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Rosy cheeks */}
        <ellipse cx="48" cy="54.5" rx="5.2" ry="3" fill="#FF9E8A" opacity="0.55" />
        <ellipse cx="86" cy="54.5" rx="5.2" ry="3" fill="#FF9E8A" opacity="0.55" />

        {/* Open curious eyes (visible between grooming licks) */}
        <g className="animate-groom-eyes-open">
          <circle cx="55" cy="47.5" r="4.1" fill="#1B2430" />
          <circle cx="53.6" cy="46.1" r="1.35" fill="#FFFFFF" />
          <circle cx="79" cy="47.5" r="4.1" fill="#1B2430" />
          <circle cx="77.6" cy="46.1" r="1.35" fill="#FFFFFF" />
        </g>

        {/* Happy closed curved eyes (visible while licking paw) */}
        <g className="animate-groom-eyes-closed">
          <path
            d="M50.5 48.5C52.5 45 57.5 45 59.5 48.5"
            stroke="#1B2430"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M74.5 48.5C76.5 45 81.5 45 83.5 48.5"
            stroke="#1B2430"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Pink nose */}
        <path d="M64 53H70L67 56.5Z" fill="#FF7C6B" />

        {/* Little pink tongue peeking out to lick the paw */}
        <path
          d="M65 59.5C65.5 66.5 73 67.5 74.5 61.5C75 59.2 71.5 58 68.5 58.2Z"
          fill="#FF857A"
          stroke="#E5645A"
          strokeWidth="1"
          className="animate-groom-tongue"
        />

        {/* Cat mouth */}
        <path
          d="M60.5 58C63 60.8 65.5 60 67 57.2C68.5 60 71 60.8 73.5 58"
          stroke="#493529"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Whiskers */}
        <path
          d="M42 51L29 49M42 56L30 58M92 51L105 49M92 56L104 58"
          stroke="#C58246"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Lifted Right Front Paw — raises up to mouth for licking/grooming */}
      <g className="animate-groom-paw">
        {/* Forearm */}
        <path
          d="M84 86C88 79 88 71 82 65"
          stroke="#F3B574"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Fluffy white paw */}
        <ellipse
          cx="80"
          cy="64"
          rx="8.5"
          ry="7"
          transform="rotate(-20 80 64)"
          fill="#FFF7EB"
          stroke="#E4B887"
          strokeWidth="1.4"
        />
        {/* Cute pink toe beans */}
        <ellipse cx="79.5" cy="65.5" rx="3" ry="2.2" fill="#FF9E8A" opacity="0.85" />
        <circle cx="76" cy="61.5" r="1.4" fill="#FF9E8A" opacity="0.85" />
        <circle cx="79.5" cy="60.3" r="1.4" fill="#FF9E8A" opacity="0.85" />
        <circle cx="83" cy="61.5" r="1.4" fill="#FF9E8A" opacity="0.85" />
      </g>

      {/* Tiny subtle grooming motion sparkles beside paw during licks */}
      <g className="animate-groom-ticks" stroke="#15BCD0" strokeWidth="1.8" strokeLinecap="round">
        <path d="M97 58L102 55" />
        <path d="M99 64L105 64" />
      </g>
    </svg>
  )
}
