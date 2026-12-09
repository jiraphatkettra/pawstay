import { useState, useEffect, useRef } from 'react'
import {
  X,
  UploadCloud,
  BellRing,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  AlertTriangle,
  Trash2,
} from 'lucide-react'
import { addDays, calcNights, formatThaiDate, getTodayString } from '../utils/dates'

export default function BookingModal({ room, checkIn, checkOut, onDatesChange, onClose }) {
  const dialogRef = useRef(null)
  const todayStr = getTodayString()

  const [ownerName, setOwnerName] = useState('')
  const [ownerPhone, setOwnerPhone] = useState('')
  const [petName, setPetName] = useState('')
  const [breedWeight, setBreedWeight] = useState('')
  const [petCount, setPetCount] = useState(1)
  const [foodNote, setFoodNote] = useState('')
  const [medNote, setMedNote] = useState('')
  const [vaccineDate, setVaccineDate] = useState(() => addDays(todayStr, 180))
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (room && !dialog.open) {
      dialog.showModal()
    } else if (!room && dialog.open) {
      dialog.close()
    }
  }, [room])

  useEffect(() => {
    setSubmitted(false)
    setOwnerName('')
    setOwnerPhone('')
    setPetName('')
    setBreedWeight('')
    setPetCount(1)
    setFoodNote('')
    setMedNote('')
    setVaccineDate(addDays(getTodayString(), 180))
    setPhotoFile(null)
    setPhotoPreviewUrl('')
  }, [room])

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl('')
      return
    }
    const url = URL.createObjectURL(photoFile)
    setPhotoPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [photoFile])

  if (!room) return null

  const nights = calcNights(checkIn, checkOut)
  const validDates = nights >= 1
  const totalPrice = room.pricePerNight * Math.max(1, nights)
  const vaccineExpiredBeforeCheckout = Boolean(vaccineDate && checkOut && vaccineDate < checkOut)

  const handleModalCheckIn = (nextIn) => {
    if (!nextIn) return
    const nextOut = checkOut <= nextIn ? addDays(nextIn, 1) : checkOut
    onDatesChange(nextIn, nextOut)
  }

  const handleModalCheckOut = (nextOut) => {
    if (!nextOut) return
    onDatesChange(checkIn, nextOut)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validDates) return
    setSubmitted(true)
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-labelledby="booking-modal-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl rounded-3xl border border-white/90 bg-white/95 p-0 text-ink shadow-2xl backdrop-blur-2xl backdrop:bg-slate-900/45 backdrop:backdrop-blur-xs"
    >
      <div className="relative max-h-[90vh] overflow-y-auto p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-xs font-semibold text-aqua-deep">
              <Calendar className="h-3.5 w-3.5" />
              {submitted ? 'ส่งคำขอจองสำเร็จ' : 'จองห้องพัก • ชำระค่าบริการที่ร้าน'}
            </span>
            <h3 id="booking-modal-title" className="mt-2 text-xl font-bold sm:text-2xl">
              {submitted ? 'ทางร้านได้รับคำขอจองของคุณแล้ว' : room.name}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ({Math.max(1, nights)} คืน)
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Editable Dates inside Modal */}
            <div className="grid gap-3 rounded-2xl border border-sand bg-cream p-3.5 sm:grid-cols-2">
              <label htmlFor="modal-checkin" className="block text-xs font-semibold text-muted">
                วันเช็กอิน *
                <input
                  id="modal-checkin"
                  name="modalCheckIn"
                  type="date"
                  required
                  min={todayStr}
                  value={checkIn}
                  onChange={(e) => handleModalCheckIn(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-aqua"
                />
              </label>

              <label htmlFor="modal-checkout" className="block text-xs font-semibold text-muted">
                วันเช็กเอาท์ *
                <input
                  id="modal-checkout"
                  name="modalCheckOut"
                  type="date"
                  required
                  min={addDays(checkIn, 1)}
                  value={checkOut}
                  onChange={(e) => handleModalCheckOut(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-aqua"
                />
              </label>

              {!validDates && (
                <p className="col-span-full flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  วันเช็กเอาท์ต้องอยู่หลังวันเช็กอินอย่างน้อย 1 คืน
                </p>
              )}
            </div>

            {/* Owner Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label htmlFor="modal-owner-name" className="block text-sm font-medium">
                ชื่อผู้ติดต่อ (เจ้าของ) *
                <input
                  id="modal-owner-name"
                  name="ownerName"
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="เช่น คุณพลอย พัชรินทร์"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                />
              </label>

              <label htmlFor="modal-owner-phone" className="block text-sm font-medium">
                เบอร์โทรติดต่อฉุกเฉิน *
                <input
                  id="modal-owner-phone"
                  name="ownerPhone"
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="เช่น 08X-XXX-XXXX"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                />
              </label>
            </div>

            {/* Pet Info */}
            <div className="grid gap-4 sm:grid-cols-3">
              <label htmlFor="modal-pet-name" className="block text-sm font-medium">
                ชื่อสัตว์เลี้ยง *
                <input
                  id="modal-pet-name"
                  name="petName"
                  type="text"
                  required
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="เช่น น้องไข่ต้ม"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                />
              </label>

              <label htmlFor="modal-breed-weight" className="block text-sm font-medium">
                สายพันธุ์ / น้ำหนัก (กก.) *
                <input
                  id="modal-breed-weight"
                  name="breedWeight"
                  type="text"
                  required
                  value={breedWeight}
                  onChange={(e) => setBreedWeight(e.target.value)}
                  placeholder="เช่น คอร์กี้ / 11 กก."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                />
              </label>

              <label htmlFor="modal-pet-count" className="block text-sm font-medium">
                จำนวน (สูงสุด {room.maxPets} ตัว)
                <select
                  id="modal-pet-count"
                  name="petCount"
                  value={petCount}
                  onChange={(e) => setPetCount(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                >
                  {Array.from({ length: room.maxPets }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} ตัว
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Care & Vaccine */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label htmlFor="modal-vaccine-date" className="block text-sm font-medium">
                วันหมดอายุวัคซีนล่าสุด *
                <input
                  id="modal-vaccine-date"
                  name="vaccineDate"
                  type="date"
                  required
                  value={vaccineDate}
                  onChange={(e) => setVaccineDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                />
                {vaccineExpiredBeforeCheckout && (
                  <span className="mt-1 flex items-center gap-1 text-xs text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    วัคซีนหมดอายุก่อนวันรับกลับ กรุณาฉีดกระตุ้นก่อนเข้าพัก
                  </span>
                )}
              </label>

              <label htmlFor="modal-food-note" className="block text-sm font-medium">
                ข้อมูลอาหาร & เวลาให้กิน
                <input
                  id="modal-food-note"
                  name="foodNote"
                  type="text"
                  value={foodNote}
                  onChange={(e) => setFoodNote(e.target.value)}
                  placeholder="เช่น เม็ด 1 ถ้วย เช้า-เย็น (ห้ามไก่)"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
                />
              </label>
            </div>

            <label htmlFor="modal-med-note" className="block text-sm font-medium">
              ยา / โรคประจำตัว / นิสัยเฉพาะ (ถ้ามี)
              <input
                id="modal-med-note"
                name="medNote"
                type="text"
                value={medNote}
                onChange={(e) => setMedNote(e.target.value)}
                placeholder="เช่น ยาบำรุงขนหลังอาหารเย็น หรือขี้อายเวลาเจอคนแปลกหน้า"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/20"
              />
            </label>

            {/* Photo Upload with Real Thumbnail Preview + Clear */}
            <div>
              <span className="block text-sm font-medium">แนบรูปสัตว์เลี้ยงหรือสมุดวัคซีน</span>
              {photoPreviewUrl ? (
                <div className="mt-1.5 flex items-center justify-between gap-3 rounded-2xl border border-sand bg-cream p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={photoPreviewUrl}
                      alt="รูปที่แนบมา"
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{photoFile?.name}</p>
                      <p className="text-xs text-muted">พร้อมส่งให้พี่เลี้ยงตรวจสอบก่อนเข้าพัก</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhotoFile(null)}
                    aria-label="ลบรูปที่เลือก"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="modal-pet-photo"
                  className="mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed border-aqua/60 bg-sky/70 px-4 py-3 text-sm transition hover:bg-sky"
                >
                  <span className="flex items-center gap-2.5 text-aqua-deep">
                    <UploadCloud className="h-5 w-5 shrink-0" />
                    <span>เลือกรูปน้องหรือหน้าสมุดวัคซีน (.jpg, .png)</span>
                  </span>
                  <span className="shrink-0 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-ink shadow-xs">
                    เลือกไฟล์
                  </span>
                  <input
                    id="modal-pet-photo"
                    name="petPhoto"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setPhotoFile(file)
                    }}
                  />
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand bg-cream p-4">
              <div>
                <p className="text-xs text-muted">ค่าบริการตลอดการเข้าพัก (ชำระที่ร้านวันรับฝาก)</p>
                <p className="mt-0.5 text-2xl font-bold tabular-nums text-coral">
                  ฿{totalPrice.toLocaleString()}
                  <span className="ml-1.5 text-sm font-normal text-muted">
                    ({room.pricePerNight.toLocaleString()} × {Math.max(1, nights)} คืน)
                  </span>
                </p>
              </div>
              <button
                type="submit"
                disabled={!validDates}
                className="inline-flex items-center gap-2 rounded-2xl bg-coral px-6 py-3 text-sm font-semibold text-white shadow-md shadow-coral/25 transition hover:bg-coral-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
              >
                <ShieldCheck className="h-4 w-4" />
                ส่งคำขอจองห้องพัก
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-line" />
              <div className="text-sm">
                <p className="font-bold">ส่งคำขอจองให้พี่เลี้ยงเรียบร้อยแล้ว</p>
                <p className="mt-0.5 text-emerald-800">
                  ทางร้านจะตรวจสอบความพร้อมของห้องพักและส่งข้อความยืนยันกลับทาง LINE ภายใน 30 นาทีในเวลาทำการ
                </p>
              </div>
            </div>

            {/* Clean Customer LINE Confirmation Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#059640]">
                <BellRing className="h-4 w-4" />
                สรุปใบจองที่จะแจ้งเตือนเข้า LINE ของคุณ
              </div>
              <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm text-ink">
                <p className="font-bold">
                  ผู้จอง: {ownerName || 'คุณลูกค้า'} ({ownerPhone || '-'})
                </p>
                <p className="text-muted">
                  สัตว์เลี้ยง: {petName || 'น้อง'} • {breedWeight || '-'} ({petCount} ตัว)
                </p>
                <p className="text-muted">ห้องพัก: {room.name}</p>
                <p className="text-muted">
                  วันเข้า–ออก: {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ({nights} คืน)
                </p>
                <p className="font-semibold text-coral tabular-nums">
                  ยอดชำระหน้าเคาน์เตอร์: ฿{totalPrice.toLocaleString()}
                </p>
                {foodNote && <p className="text-xs text-muted">อาหาร: {foodNote}</p>}
                {medNote && <p className="text-xs text-muted">หมายเหตุเพิ่มเติม: {medNote}</p>}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                เรียบร้อย
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
