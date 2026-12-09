import { useEffect, useRef, useState } from 'react'
import {
  CalendarDays,
  Check,
  ClipboardList,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import type { BookingRecord, BookingStatusStep } from '../types/petshop'
import { formatThaiDate } from '../utils/dates'

const STATUS_STEPS: ReadonlyArray<{ step: BookingStatusStep; label: string }> = [
  { step: 1, label: 'ส่งคำขอจอง' },
  { step: 2, label: 'ยืนยันห้องพัก' },
  { step: 3, label: 'กำลังเข้าพัก' },
  { step: 4, label: 'พร้อมรับกลับ' },
]

interface MyBookingsDrawerProps {
  open: boolean
  bookings: BookingRecord[]
  onClose: () => void
  onAdvanceStatus: (bookingId: string) => void
  onDeleteBooking: (bookingId: string) => void
  onCreateDemoBooking: () => void
  onExploreRooms: () => void
}

export default function MyBookingsDrawer({
  open,
  bookings,
  onClose,
  onAdvanceStatus,
  onDeleteBooking,
  onCreateDemoBooking,
  onExploreRooms,
}: MyBookingsDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
    if (!open) {
      setConfirmDeleteId(null)
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-labelledby="my-bookings-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl rounded-3xl border border-white/90 bg-white/95 p-0 text-ink shadow-2xl backdrop-blur-2xl backdrop:bg-slate-900/45 backdrop:backdrop-blur-xs"
    >
      <div className="max-h-[88vh] overflow-y-auto p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-xs font-semibold text-aqua-deep">
              <ClipboardList className="h-3.5 w-3.5" />
              ติดตามสถานะการจอง
            </span>
            <h2 id="my-bookings-title" className="mt-2 text-xl font-bold text-ink sm:text-2xl">
              การจองของฉัน ({bookings.length})
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              ตรวจสอบสถานะห้องพัก ตารางวันเข้า–ออก และบริการเสริมที่คุณเลือกไว้ได้ตลอดเวลา
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างการจองของฉัน"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-aqua"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky text-aqua-deep">
              <ClipboardList className="h-7 w-7" />
            </div>
            <p className="mt-4 text-base font-bold text-ink">คุณยังไม่มีรายการจอง</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted">
              เมื่อส่งคำขอจองห้องพักแล้ว ใบจองและสถานะการดูแลน้องจะแสดงที่นี่ให้ติดตามได้ตลอดเวลา
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onExploreRooms()
                }}
                className="rounded-2xl bg-coral px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-coral/25 transition hover:bg-coral-hover sm:text-sm"
              >
                เลือกห้องพักเพื่อจอง
              </button>
              <button
                type="button"
                onClick={onCreateDemoBooking}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-sand bg-cream px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-aqua hover:text-aqua-deep sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-[#d98a32]" />
                ลองสร้างใบจองตัวอย่าง
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {bookings.map((booking) => {
              const currentStep = booking.statusStep || 1
              const isConfirming = confirmDeleteId === booking.id
              return (
                <article
                  key={booking.id}
                  className="overflow-hidden rounded-2xl border border-sand bg-cream/60 p-4 shadow-2xs"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <img
                        src={booking.roomImage}
                        alt={booking.roomName}
                        width={80}
                        height={64}
                        className="h-16 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-sand bg-white px-2 py-0.5 text-[11px] font-bold tracking-wider text-aqua-deep">
                            {booking.code}
                          </span>
                          <span className="text-[11px] font-semibold text-[#059640]">
                            {STATUS_STEPS[currentStep - 1]?.label}
                          </span>
                        </div>
                        <h3 className="mt-1 truncate text-sm font-bold text-ink sm:text-base">
                          {booking.roomName}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted">
                          {booking.petName} ({booking.breedWeight}) • {booking.petCount} ตัว • ผู้จอง{' '}
                          {booking.ownerName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <p className="text-base font-bold tabular-nums text-coral">
                        ฿{Number(booking.totalPrice).toLocaleString()}
                      </p>
                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(booking.id)}
                          aria-label={`ลบรายการจอง ${booking.code}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-muted transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          ลบ
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2 py-1">
                          <span className="text-[11px] font-semibold text-red-700">
                            ลบ {booking.code}?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBooking(booking.id)
                              setConfirmDeleteId(null)
                            }}
                            className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-red-700"
                          >
                            ยืนยัน
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-sand/80 bg-white px-2.5 py-1 font-medium text-ink">
                      <CalendarDays className="h-3.5 w-3.5 text-aqua-deep" />
                      {formatThaiDate(booking.checkIn)} – {formatThaiDate(booking.checkOut)} (
                      {booking.nights} คืน)
                    </span>
                    {booking.addons?.map((addonName) => (
                      <span
                        key={addonName}
                        className="rounded-lg bg-sky/70 px-2.5 py-1 text-[11px] font-medium text-aqua-deep"
                      >
                        + {addonName}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-sand/80 bg-white p-3.5">
                    <div className="grid grid-cols-4 gap-2">
                      {STATUS_STEPS.map((s) => {
                        const completed = s.step <= currentStep
                        const isCurrent = s.step === currentStep
                        return (
                          <div key={s.step} className="relative flex flex-col items-center text-center">
                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition ${
                                completed
                                  ? 'bg-[#06c755] text-white shadow-2xs'
                                  : 'bg-slate-100 text-muted'
                              } ${isCurrent ? 'ring-4 ring-[#e8f8ee]' : ''}`}
                            >
                              {completed ? <Check className="h-3.5 w-3.5" /> : s.step}
                            </span>
                            <span
                              className={`mt-1.5 text-[10px] leading-tight sm:text-[11px] ${
                                completed ? 'font-bold text-ink' : 'text-muted'
                              }`}
                            >
                              {s.label}
                            </span>
                          </div>
                        )
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          โหมดตัวอย่าง
                        </span>
                        กดเพื่อดูตัวอย่างการอัปเดตสถานะจากพี่เลี้ยง
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdvanceStatus(booking.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-cream px-2.5 py-1 text-[11px] font-semibold text-aqua-deep transition hover:bg-sky"
                      >
                        <RefreshCw className="h-3 w-3" />
                        {currentStep < 4 ? 'ดูสถานะถัดไป' : 'ย้อนกลับขั้นแรก'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </dialog>
  )
}
