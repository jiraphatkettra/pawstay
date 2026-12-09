import { useState, useEffect, useRef, type FormEvent } from 'react'
import {
  X,
  UploadCloud,
  BellRing,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  AlertTriangle,
  Trash2,
  ClipboardList,
} from 'lucide-react'
import {
  ADDON_SERVICES,
  calcAddonCost,
  calcAddonsTotal,
  getAddonForSpecies,
} from '../data/rooms'
import type { BookingRecord, PetProfile, RoomType } from '../types/petshop'
import { uploadImageToR2 } from '../lib/api'
import PetLoadingScreen from './PetLoadingScreen'
import { addDays, calcNights, formatThaiDate, getTodayString } from '../utils/dates'

const THAI_PHONE_REGEX = /^0[0-9]{8,9}$/

type BookingFormField =
  | 'dates'
  | 'ownerName'
  | 'ownerPhone'
  | 'petName'
  | 'breedWeight'
  | 'vaccineDate'

type BookingFormErrors = Partial<Record<BookingFormField, string>>

interface BookingModalProps {
  room: RoomType | null
  initialAddons?: string[]
  savedPets?: PetProfile[]
  checkIn: string
  checkOut: string
  connectedLineUser?: boolean
  onDatesChange: (nextIn: string, nextOut: string) => void
  onBookingCreated?: (record: BookingRecord) => void
  onOpenBookings?: () => void
  onClose: () => void
}

export default function BookingModal({
  room,
  initialAddons = [],
  savedPets = [],
  checkIn,
  checkOut,
  connectedLineUser = false,
  onDatesChange,
  onBookingCreated,
  onOpenBookings,
  onClose,
}: BookingModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const formBodyRef = useRef<HTMLDivElement | null>(null)
  const todayStr = getTodayString()

  const [selectedPetId, setSelectedPetId] = useState<string>('')
  const [ownerName, setOwnerName] = useState('')
  const [ownerPhone, setOwnerPhone] = useState('')
  const [petName, setPetName] = useState('')
  const [breedWeight, setBreedWeight] = useState('')
  const [petCount, setPetCount] = useState(1)
  const [selectedAddons, setSelectedAddons] = useState<string[]>(initialAddons)
  const [foodNote, setFoodNote] = useState('')
  const [medNote, setMedNote] = useState('')
  const [vaccineDate, setVaccineDate] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const [uploadedDocUrl, setUploadedDocUrl] = useState<string | undefined>(undefined)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<BookingFormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [createdBookingCode, setCreatedBookingCode] = useState('')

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
    setCreatedBookingCode('')
    setSelectedPetId('')
    setOwnerName(connectedLineUser ? 'คุณพลอย พัชรินทร์' : '')
    setOwnerPhone('')
    setPetName('')
    setBreedWeight('')
    setPetCount(1)
    setSelectedAddons(initialAddons)
    setFoodNote('')
    setMedNote('')
    setVaccineDate('')
    setPhotoFile(null)
    setPhotoPreviewUrl('')
    setUploadedDocUrl(undefined)
    setIsSubmitting(false)
    setErrors({})
  }, [room, initialAddons, connectedLineUser])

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
  const safeNights = Math.max(1, nights)
  const roomSubtotal = room.pricePerNight * safeNights
  const addonsSubtotal = calcAddonsTotal(selectedAddons, safeNights, petCount)
  const totalPrice = roomSubtotal + addonsSubtotal

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const clearFieldError = (field: BookingFormField) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleModalCheckIn = (nextIn: string) => {
    if (!nextIn) return
    const nextOut = checkOut <= nextIn ? addDays(nextIn, 1) : checkOut
    onDatesChange(nextIn, nextOut)
    clearFieldError('dates')
  }

  const handleModalCheckOut = (nextOut: string) => {
    if (!nextOut) return
    onDatesChange(checkIn, nextOut)
    clearFieldError('dates')
  }

  const validateForm = (): boolean => {
    const nextErrors: BookingFormErrors = {}
    if (!validDates) {
      nextErrors.dates = 'วันเช็กเอาท์ต้องอยู่หลังวันเช็กอินอย่างน้อย 1 คืน'
    }
    if (!ownerName.trim()) {
      nextErrors.ownerName = 'กรุณากรอกชื่อผู้ติดต่อ (เจ้าของ)'
    }
    const cleanPhone = ownerPhone.replace(/[\s-]/g, '')
    if (!cleanPhone) {
      nextErrors.ownerPhone = 'กรุณากรอกเบอร์โทรศัพท์ติดต่อฉุกเฉิน'
    } else if (!THAI_PHONE_REGEX.test(cleanPhone)) {
      nextErrors.ownerPhone = 'กรุณากรอกเบอร์โทรศัพท์ไทย 9–10 หลัก (ขึ้นต้นด้วย 0 เช่น 081-234-5678)'
    }
    if (!petName.trim()) {
      nextErrors.petName = 'กรุณากรอกชื่อสัตว์เลี้ยง'
    }
    if (!breedWeight.trim()) {
      nextErrors.breedWeight = 'กรุณาระบุสายพันธุ์และน้ำหนักของน้อง'
    }
    if (!vaccineDate) {
      nextErrors.vaccineDate = 'กรุณาระบุวันหมดอายุวัคซีนล่าสุดจากสมุดวัคซีน'
    } else if (vaccineDate < todayStr) {
      nextErrors.vaccineDate = 'วัคซีนหมดอายุแล้ว ไม่สามารถจองได้ กรุณาพาน้องไปฉีดกระตุ้นก่อนเข้าพัก'
    } else if (vaccineDate < checkOut) {
      nextErrors.vaccineDate = `วัคซีนจะหมดอายุก่อนวันรับกลับ (${formatThaiDate(checkOut)}) กรุณาฉีดกระตุ้นก่อนเข้าพัก`
    }

    setErrors(nextErrors)

    const fieldOrder: BookingFormField[] = [
      'dates',
      'ownerName',
      'ownerPhone',
      'petName',
      'breedWeight',
      'vaccineDate',
    ]
    const firstKey = fieldOrder.find((key) => Boolean(nextErrors[key]))
    if (firstKey) {
      const idMap: Record<BookingFormField, string> = {
        dates: 'modal-checkin',
        ownerName: 'modal-owner-name',
        ownerPhone: 'modal-owner-phone',
        petName: 'modal-pet-name',
        breedWeight: 'modal-breed-weight',
        vaccineDate: 'modal-vaccine-date',
      }
      const target = document.getElementById(idMap[firstKey])
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      target?.focus()
      return false
    }
    return true
  }

  const matchingSavedPets = savedPets.filter((p) => p.species === room.species)

  const handleApplySavedPet = (pet: PetProfile) => {
    setSelectedPetId(pet.id)
    setPetName(pet.name)
    setBreedWeight(`${pet.breed} / ${pet.weightKg} กก.`)
    setVaccineDate(pet.vaccineExpireDate)
    setFoodNote(pet.foodNote)
    setMedNote([pet.medNote, pet.specialNote].filter(Boolean).join(' • '))
    if (pet.emergencyPhone && !ownerPhone) {
      setOwnerPhone(pet.emergencyPhone)
    }
    setErrors({})
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validateForm() || isSubmitting) return
    setIsSubmitting(true)
    try {
      let docUrl = uploadedDocUrl
      if (photoFile && !docUrl) {
        const uploaded = await uploadImageToR2(photoFile, 'vaccines')
        docUrl = uploaded.publicUrl
        setUploadedDocUrl(docUrl)
      }

      const code = `PS-${Math.floor(1000 + Math.random() * 9000)}`
      setCreatedBookingCode(code)
      onBookingCreated?.({
        id: `${Date.now()}-${code}`,
        code,
        roomId: room.id,
        roomName: room.name,
        roomImage: room.image,
        roomSpecies: room.species,
        petId: selectedPetId || undefined,
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        petName: petName.trim(),
        breedWeight: breedWeight.trim(),
        petCount,
        checkIn,
        checkOut,
        nights: safeNights,
        addons: selectedAddons
          .map((id) => {
            const found = ADDON_SERVICES.find((a) => a.id === id)
            return found ? getAddonForSpecies(found, room.species).displayName : null
          })
          .filter((name): name is string => Boolean(name)),
        foodNote: foodNote.trim(),
        medNote: medNote.trim(),
        vaccineDate,
        vaccineDocUrl: docUrl,
        roomSubtotal,
        addonsSubtotal,
        extraCharges: 0,
        totalPrice,
        status: 'pending',
        statusStep: 1,
        createdAt: new Date().toISOString(),
      })
      setSubmitted(true)
      if (formBodyRef.current) formBodyRef.current.scrollTop = 0
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-labelledby="booking-modal-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl overflow-hidden rounded-3xl border border-white/90 bg-white/95 p-0 text-ink shadow-2xl backdrop-blur-2xl backdrop:bg-slate-900/45 backdrop:backdrop-blur-xs"
    >
      <div className="relative flex max-h-[90vh] flex-col">
        {isSubmitting && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-cream/90 backdrop-blur-md">
            <PetLoadingScreen
              pet={room.species}
              variant="section"
              message={
                photoFile
                  ? 'กำลังอัปโหลดสมุดวัคซีนและส่งคำขอจอง...'
                  : 'กำลังบันทึกคำขอจองห้องพัก...'
              }
              submessage="รอสักครู่นะครับ น้องกำลังตรวจสอบห้องว่างให้"
            />
          </div>
        )}
        {/* Sticky Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-xs font-semibold text-aqua-deep">
              <Calendar className="h-3.5 w-3.5" />
              {submitted ? 'ส่งคำขอจองสำเร็จ' : 'จองห้องพัก • ชำระค่าบริการที่ร้าน'}
            </span>
            <h3 id="booking-modal-title" className="mt-1.5 text-lg font-bold sm:text-2xl">
              {submitted ? 'ทางร้านได้รับคำขอจองของคุณแล้ว' : room.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ({safeNights} คืน) •{' '}
              ฿{room.pricePerNight.toLocaleString()} / ห้อง / คืน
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
          <form
            id="pawstay-booking-form"
            noValidate
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Scrollable Body */}
            <div ref={formBodyRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
              {/* Saved Pet Quick Picker */}
              {matchingSavedPets.length > 0 && (
                <div className="rounded-2xl border border-aqua/30 bg-sky/50 p-3.5">
                  <p className="text-xs font-semibold text-aqua-deep">
                    เลือกจากโปรไฟล์สัตว์เลี้ยงที่บันทึกไว้ (กรอกข้อมูลให้อัตโนมัติ)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {matchingSavedPets.map((pet) => {
                      const active = selectedPetId === pet.id
                      return (
                        <button
                          key={pet.id}
                          type="button"
                          onClick={() => handleApplySavedPet(pet)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-aqua bg-aqua text-white shadow-xs'
                              : 'border-white bg-white text-ink hover:border-aqua'
                          }`}
                        >
                          {pet.name} ({pet.breed})
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="grid gap-3 rounded-2xl border border-sand bg-cream p-3.5 sm:grid-cols-2">
                <label htmlFor="modal-checkin" className="block text-xs font-semibold text-muted">
                  <span className="flex items-center justify-between gap-2">
                    <span>วันเช็กอิน *</span>
                    <span className="font-normal text-aqua-deep">{formatThaiDate(checkIn)}</span>
                  </span>
                  <input
                    id="modal-checkin"
                    name="modalCheckIn"
                    type="date"
                    min={todayStr}
                    value={checkIn}
                    onChange={(e) => handleModalCheckIn(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-aqua"
                  />
                </label>

                <label htmlFor="modal-checkout" className="block text-xs font-semibold text-muted">
                  <span className="flex items-center justify-between gap-2">
                    <span>วันเช็กเอาท์ *</span>
                    <span className="font-normal text-coral">{formatThaiDate(checkOut)}</span>
                  </span>
                  <input
                    id="modal-checkout"
                    name="modalCheckOut"
                    type="date"
                    min={addDays(checkIn, 1)}
                    value={checkOut}
                    onChange={(e) => handleModalCheckOut(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-aqua"
                  />
                </label>

                {(errors.dates || !validDates) && (
                  <p className="col-span-full flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {errors.dates || 'วันเช็กเอาท์ต้องอยู่หลังวันเช็กอินอย่างน้อย 1 คืน'}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label htmlFor="modal-owner-name" className="block text-sm font-medium">
                  <span className="flex items-center justify-between gap-2">
                    <span>ชื่อผู้ติดต่อ (เจ้าของ) *</span>
                    {connectedLineUser && ownerName === 'คุณพลอย พัชรินทร์' && (
                      <span className="text-[11px] font-medium text-[#059640]">ใช้ชื่อจาก LINE</span>
                    )}
                  </span>
                  <input
                    id="modal-owner-name"
                    name="ownerName"
                    type="text"
                    value={ownerName}
                    onChange={(e) => {
                      setOwnerName(e.target.value)
                      clearFieldError('ownerName')
                    }}
                    placeholder="เช่น คุณพลอย พัชรินทร์"
                    aria-invalid={Boolean(errors.ownerName)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      errors.ownerName
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-aqua focus:ring-aqua/20'
                    }`}
                  />
                  {errors.ownerName && (
                    <span className="mt-1 block text-xs text-red-600">{errors.ownerName}</span>
                  )}
                </label>

                <label htmlFor="modal-owner-phone" className="block text-sm font-medium">
                  เบอร์โทรติดต่อฉุกเฉิน *
                  <input
                    id="modal-owner-phone"
                    name="ownerPhone"
                    type="tel"
                    inputMode="tel"
                    value={ownerPhone}
                    onChange={(e) => {
                      setOwnerPhone(e.target.value)
                      clearFieldError('ownerPhone')
                    }}
                    placeholder="เช่น 081-234-5678"
                    aria-invalid={Boolean(errors.ownerPhone)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      errors.ownerPhone
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-aqua focus:ring-aqua/20'
                    }`}
                  />
                  {errors.ownerPhone && (
                    <span className="mt-1 block text-xs text-red-600">{errors.ownerPhone}</span>
                  )}
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label htmlFor="modal-pet-name" className="block text-sm font-medium">
                  ชื่อสัตว์เลี้ยง *
                  <input
                    id="modal-pet-name"
                    name="petName"
                    type="text"
                    value={petName}
                    onChange={(e) => {
                      setPetName(e.target.value)
                      clearFieldError('petName')
                    }}
                    placeholder="เช่น น้องไข่ต้ม"
                    aria-invalid={Boolean(errors.petName)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      errors.petName
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-aqua focus:ring-aqua/20'
                    }`}
                  />
                  {errors.petName && (
                    <span className="mt-1 block text-xs text-red-600">{errors.petName}</span>
                  )}
                </label>

                <label htmlFor="modal-breed-weight" className="block text-sm font-medium">
                  สายพันธุ์ / น้ำหนัก (กก.) *
                  <input
                    id="modal-breed-weight"
                    name="breedWeight"
                    type="text"
                    value={breedWeight}
                    onChange={(e) => {
                      setBreedWeight(e.target.value)
                      clearFieldError('breedWeight')
                    }}
                    placeholder={
                      room.species === 'cat' ? 'เช่น บริติช / 4.5 กก.' : 'เช่น คอร์กี้ / 11 กก.'
                    }
                    aria-invalid={Boolean(errors.breedWeight)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      errors.breedWeight
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-aqua focus:ring-aqua/20'
                    }`}
                  />
                  {errors.breedWeight && (
                    <span className="mt-1 block text-xs text-red-600">{errors.breedWeight}</span>
                  )}
                </label>

                {room.maxPets === 1 ? (
                  <div className="block text-sm font-medium">
                    จำนวนสัตว์เลี้ยง
                    <div className="mt-1.5 rounded-xl border border-sand bg-cream px-3.5 py-2.5 text-sm font-medium text-muted">
                      1 ตัว (สูงสุด 1 ตัว/ห้อง)
                    </div>
                  </div>
                ) : (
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
                    <span className="mt-1 block text-[11px] font-normal text-muted">
                      คิดค่าห้องเหมาต่อห้อง ไม่บวกเพิ่มตามจำนวนน้อง
                    </span>
                  </label>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label htmlFor="modal-vaccine-date" className="block text-sm font-medium">
                  <span className="flex items-center justify-between gap-2">
                    <span>วันหมดอายุวัคซีนล่าสุด *</span>
                    {vaccineDate && (
                      <span className="text-xs font-normal text-aqua-deep">
                        {formatThaiDate(vaccineDate)}
                      </span>
                    )}
                  </span>
                  <input
                    id="modal-vaccine-date"
                    name="vaccineDate"
                    type="date"
                    min={todayStr}
                    value={vaccineDate}
                    onChange={(e) => {
                      setVaccineDate(e.target.value)
                      clearFieldError('vaccineDate')
                    }}
                    aria-invalid={Boolean(errors.vaccineDate)}
                    className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      errors.vaccineDate
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-aqua focus:ring-aqua/20'
                    }`}
                  />
                  {errors.vaccineDate ? (
                    <span className="mt-1 flex items-start gap-1 text-xs text-red-600">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {errors.vaccineDate}
                    </span>
                  ) : (
                    <span className="mt-1 block text-[11px] font-normal text-muted">
                      ต้องไม่หมดอายุก่อนวันรับกลับ ({formatThaiDate(checkOut)})
                    </span>
                  )}
                </label>

                <label htmlFor="modal-food-note" className="block text-sm font-medium">
                  ข้อมูลอาหาร &amp; เวลาให้กิน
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

              <div>
                <span className="block text-sm font-medium">แนบรูปสัตว์เลี้ยงหรือสมุดวัคซีน</span>
                {photoPreviewUrl ? (
                  <div className="mt-1.5 flex items-center justify-between gap-3 rounded-2xl border border-sand bg-cream p-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={photoPreviewUrl}
                        alt="รูปที่แนบมา"
                        width={56}
                        height={56}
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
                      <span>แนบรูปน้องหรือถ่ายภาพหน้าสมุดวัคซีน</span>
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

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">บริการเสริมเพิ่มเติม (ไม่บังคับ)</span>
                  {petCount > 1 && (
                    <span className="text-[11px] text-aqua-deep">
                      บริการที่คิดราคาต่อตัว คำนวณรวมให้ครบ {petCount} ตัวแล้ว
                    </span>
                  )}
                </div>
                <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ADDON_SERVICES.map((rawAddon) => {
                    const addon = getAddonForSpecies(rawAddon, room.species)
                    const checked = selectedAddons.includes(addon.id)
                    const cost = calcAddonCost(addon, safeNights, petCount)
                    return (
                      <label
                        key={addon.id}
                        className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                          checked
                            ? 'border-aqua bg-sky/60 text-ink'
                            : 'border-slate-200 bg-white text-muted hover:border-sand'
                        }`}
                      >
                        <span className="flex min-w-0 items-start gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#15bcd0]"
                          />
                          <span className="min-w-0">
                            <span className="block font-medium text-ink">{addon.displayName}</span>
                            <span className="block text-[10px] text-muted">
                              ฿{addon.price} {addon.unitLabel}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 font-bold tabular-nums text-coral">
                          +฿{cost.toLocaleString()}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-sand bg-cream px-5 py-3.5 sm:px-7 sm:py-4">
              <div>
                <p className="text-[11px] text-muted sm:text-xs">
                  ยอดชำระที่ร้านในวันรับฝาก (ค่าห้องคิดเหมาต่อห้อง)
                </p>
                <p className="mt-0.5 text-xl font-bold tabular-nums text-coral sm:text-2xl">
                  ฿{totalPrice.toLocaleString()}
                  <span className="ml-1.5 text-xs font-normal text-muted">
                    (ค่าห้อง ฿{roomSubtotal.toLocaleString()}
                    {addonsSubtotal > 0 ? ` + บริการเสริม ฿${addonsSubtotal.toLocaleString()}` : ''})
                  </span>
                </p>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-2xl bg-coral px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-coral/25 transition hover:bg-coral-hover disabled:opacity-60 sm:px-6 sm:py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
              >
                <ShieldCheck className="h-4 w-4" />
                {isSubmitting ? 'กำลังบันทึกคำขอจอง...' : 'ส่งคำขอจองห้องพัก'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-line" />
              <div className="text-sm">
                <p className="font-bold">ส่งคำขอจองให้พี่เลี้ยงเรียบร้อยแล้ว</p>
                <p className="mt-0.5 text-emerald-800">
                  ทางร้านจะตรวจสอบความพร้อมของห้องพักและส่งข้อความยืนยันกลับทาง LINE ภายใน 30 นาทีในเวลาทำการ
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#059640]">
                <BellRing className="h-4 w-4" />
                สรุปใบจองที่จะแจ้งเตือนเข้า LINE ของคุณ
              </div>
              <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm text-ink">
                {createdBookingCode && (
                  <p className="text-xs font-bold text-aqua-deep">รหัสคำขอจอง: {createdBookingCode}</p>
                )}
                <p className="font-bold">
                  ผู้จอง: {ownerName} ({ownerPhone})
                </p>
                <p className="text-muted">
                  สัตว์เลี้ยง: {petName} • {breedWeight} ({petCount} ตัว)
                </p>
                <p className="text-muted">ห้องพัก: {room.name}</p>
                <p className="text-muted">
                  วันเข้า–ออก: {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ({safeNights} คืน)
                </p>
                <p className="text-xs text-muted">
                  วันหมดอายุวัคซีน: {formatThaiDate(vaccineDate)}
                </p>
                {selectedAddons.length > 0 && (
                  <p className="text-xs text-muted">
                    บริการเสริม:{' '}
                    {selectedAddons
                      .map((id) => {
                        const found = ADDON_SERVICES.find((a) => a.id === id)
                        return found ? getAddonForSpecies(found, room.species).displayName : null
                      })
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                <p className="font-semibold tabular-nums text-coral">
                  ยอดชำระหน้าเคาน์เตอร์: ฿{totalPrice.toLocaleString()}
                </p>
                {foodNote && <p className="text-xs text-muted">อาหาร: {foodNote}</p>}
                {medNote && <p className="text-xs text-muted">หมายเหตุเพิ่มเติม: {medNote}</p>}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5">
              {onOpenBookings && (
                <button
                  type="button"
                  onClick={() => {
                    dialogRef.current?.close()
                    onClose()
                    requestAnimationFrame(() => onOpenBookings())
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-aqua hover:text-aqua-deep"
                >
                  <ClipboardList className="h-4 w-4" />
                  ติดตามสถานะการจอง
                </button>
              )}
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
