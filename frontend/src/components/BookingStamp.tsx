import { PawPrint } from 'lucide-react'

interface BookingStampProps {
  code?: string
  className?: string
}

/**
 * Tactile boutique hotel check-in paw stamp that stamps once onto the booking confirmation card.
 */
export default function BookingStamp({ code, className = '' }: BookingStampProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-paw-stamp pointer-events-none relative flex h-[86px] w-[86px] shrink-0 select-none flex-col items-center justify-center rounded-full border-2 border-dashed border-coral/70 bg-coral/[0.04] text-coral ${className}`}
    >
      <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border border-coral/45">
        <span className="font-display-chunky text-[8px] font-bold tracking-[0.18em] uppercase">
          PAWSTAY
        </span>
        <PawPrint className="my-0.5 h-5 w-5" strokeWidth={2.2} />
        <span className="font-display-chunky text-[9px] font-bold tracking-[0.16em] uppercase">
          BOOKED
        </span>
        {code && (
          <span className="mt-0.5 text-[7.5px] font-semibold tabular-nums opacity-80">
            {code}
          </span>
        )}
      </div>
    </div>
  )
}
