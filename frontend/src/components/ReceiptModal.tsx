import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Printer, Receipt, X } from 'lucide-react'
import type { BookingRecord, PaymentMethod } from '../types/petshop'
import { formatThaiDate } from '../utils/dates'

interface ReceiptModalProps {
  booking: BookingRecord | null
  onRecordPayment: (
    bookingId: string,
    method: PaymentMethod,
    extraChargeAmount: number,
    extraChargeNote: string,
  ) => void
  onClose: () => void
}

export default function ReceiptModal({ booking, onRecordPayment, onClose }: ReceiptModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('transfer_qr')
  const [extraAmount, setExtraAmount] = useState<string>('0')
  const [extraNote, setExtraNote] = useState<string>('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (booking && !dialog.open) {
      dialog.showModal()
    } else if (!booking && dialog.open) {
      dialog.close()
    }
  }, [booking])

  useEffect(() => {
    if (!booking) return
    setMethod(booking.payment?.method ?? 'transfer_qr')
    setExtraAmount(String(booking.payment?.extraChargeAmount ?? booking.extraCharges ?? 0))
    setExtraNote(booking.payment?.extraChargeNote ?? '')
  }, [booking])

  if (!booking) return null

  const payment = booking.payment
  const parsedExtra = Math.max(0, Number(extraAmount) || 0)
  const baseTotal =
    booking.roomSubtotal !== undefined
      ? booking.roomSubtotal + (booking.addonsSubtotal ?? 0)
      : booking.totalPrice - (booking.extraCharges ?? 0)
  const previewFinal = payment ? payment.amount : baseTotal + parsedExtra

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-labelledby="receipt-modal-title"
      className="m-auto mb-0 w-full max-w-xl overflow-hidden rounded-t-3xl border border-sand bg-white p-0 text-ink shadow-2xl sm:mb-auto sm:w-[calc(100%-1.5rem)] sm:rounded-3xl backdrop:bg-slate-900/45 backdrop:backdrop-blur-xs"
    >
      <div className="safe-bottom-bar print-receipt-area max-h-[92dvh] overflow-y-auto p-5 sm:max-h-[90vh] sm:p-7">
        <div className="no-print flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky text-aqua-deep">
              <Receipt className="h-5 w-5" />
            </span>
            <div>
              <h2 id="receipt-modal-title" className="text-lg font-bold text-ink">
                {payment ? 'ใบเสร็จรับเงิน (พร้อมพิมพ์)' : 'บันทึกการชำระเงินที่ร้าน'}
              </h2>
              <p className="text-xs text-muted">รหัสการจอง {booking.code}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างใบเสร็จ"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div className="mt-5 rounded-2xl border border-sand bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-sand pb-4">
            <div>
              <p className="font-display-chunky text-lg font-bold text-ink">PawStay Pet Hotel</p>
              <p className="text-xs text-muted">ซอยเอกมัย 12 เขตวัฒนา กรุงเทพฯ • โทร. 02-118-4920</p>
              <p className="text-xs text-muted">LINE ของร้าน: @pawstay</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-bold text-aqua-deep">ใบเสร็จรับเงิน / RECEIPT</p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-ink">
                {payment ? payment.receiptNo : 'รอออกเลขที่ใบเสร็จ'}
              </p>
              <p className="text-[11px] text-muted">
                วันที่ออก:{' '}
                {payment
                  ? new Date(payment.paidAt).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : new Date().toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div>
              <p className="text-muted">ลูกค้าผู้เข้าใช้บริการ</p>
              <p className="font-bold text-ink">{booking.ownerName}</p>
              <p className="text-muted">{booking.ownerPhone}</p>
            </div>
            <div>
              <p className="text-muted">สัตว์เลี้ยง &amp; ช่วงวันเข้าพัก</p>
              <p className="font-bold text-ink">
                {booking.petName} ({booking.breedWeight}) • {booking.petCount} ตัว
              </p>
              <p className="text-muted">
                {formatThaiDate(booking.checkIn)} – {formatThaiDate(booking.checkOut)} ({booking.nights}{' '}
                คืน)
              </p>
            </div>
          </div>

          <table className="mt-4 w-full border-collapse text-xs">
            <thead>
              <tr className="border-y border-sand text-left text-muted">
                <th className="py-2 font-semibold">รายการ</th>
                <th className="py-2 text-right font-semibold">จำนวนเงิน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 text-ink">
                  {booking.roomName} ({booking.nights} คืน)
                </td>
                <td className="py-2.5 text-right font-semibold tabular-nums text-ink">
                  ฿{(booking.roomSubtotal ?? baseTotal).toLocaleString()}
                </td>
              </tr>
              {booking.addons.length > 0 && (
                <tr>
                  <td className="py-2.5 text-ink">
                    บริการเสริม: {booking.addons.join(', ')}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums text-ink">
                    ฿{(booking.addonsSubtotal ?? 0).toLocaleString()}
                  </td>
                </tr>
              )}
              {(payment ? payment.extraChargeAmount : parsedExtra) > 0 && (
                <tr>
                  <td className="py-2.5 text-ink">
                    ค่าบริการเพิ่มเติมหน้างาน
                    {(payment ? payment.extraChargeNote : extraNote)
                      ? ` (${payment ? payment.extraChargeNote : extraNote})`
                      : ''}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums text-ink">
                    ฿{(payment ? payment.extraChargeAmount : parsedExtra).toLocaleString()}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-sand text-sm font-bold text-ink">
                <td className="pt-3">ยอดสุทธิ</td>
                <td className="pt-3 text-right tabular-nums text-coral">
                  ฿{previewFinal.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>

          {payment && (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-line" />
                ชำระเงินเรียบร้อยแล้ว
              </span>
              <span>
                ช่องทาง: {payment.method === 'cash' ? 'เงินสดหน้าเคาน์เตอร์' : 'โอนสแกน QR'}
              </span>
            </div>
          )}
        </div>

        {/* Counter Payment Input Form (shown before payment is recorded) */}
        {!payment ? (
          <div className="no-print mt-4 space-y-3 rounded-2xl border border-sand bg-cream p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label htmlFor="pay-extra-amount" className="block text-xs font-semibold text-ink">
                ค่าบริการเพิ่มเติมหน้างาน (บาท)
                <input
                  id="pay-extra-amount"
                  type="number"
                  min="0"
                  step="10"
                  value={extraAmount}
                  onChange={(e) => setExtraAmount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums outline-none focus:border-aqua"
                />
              </label>

              <label htmlFor="pay-extra-note" className="block text-xs font-semibold text-ink">
                หมายเหตุค่าใช้จ่ายเพิ่ม (ถ้ามี)
                <input
                  id="pay-extra-note"
                  type="text"
                  value={extraNote}
                  onChange={(e) => setExtraNote(e.target.value)}
                  placeholder="เช่น รับช้าเกินเวลา / อาหารเสริมเพิ่ม"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                />
              </label>
            </div>

            <div>
              <span className="block text-xs font-semibold text-ink">ช่องทางรับชำระที่ร้าน</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'transfer_qr', label: 'โอนสแกน QR' },
                    { id: 'cash', label: 'เงินสดหน้าเคาน์เตอร์' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      method === opt.id
                        ? 'border-aqua bg-sky text-aqua-deep'
                        : 'border-slate-200 bg-white text-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-sand bg-white px-4 py-2 text-xs font-semibold text-muted"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => onRecordPayment(booking.id, method, parsedExtra, extraNote)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-coral px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-coral-hover"
              >
                <CheckCircle2 className="h-4 w-4" />
                ยืนยันรับชำระ &amp; ออกใบเสร็จ
              </button>
            </div>
          </div>
        ) : (
          <div className="no-print mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              พิมพ์ใบเสร็จ
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-sand bg-white px-4 py-2.5 text-xs font-semibold text-ink sm:text-sm"
            >
              ปิด
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}

