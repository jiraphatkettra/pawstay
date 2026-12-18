import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Cat,
  Dog,
  Edit3,
  PawPrint,
  Plus,
  Syringe,
  Trash2,
  UploadCloud,
  AlertTriangle,
  Check,
  X,
} from 'lucide-react'
import { usePetShop } from '../context/PetShopContext'
import { uploadImageToR2 } from '../lib/api'
import PetLoadingScreen from '../components/PetLoadingScreen'
import PetImage from '../components/PetImage'
import ThaiDateInput from '../components/ThaiDateInput'
import type { PetProfile, Species } from '../types/petshop'
import { formatThaiDate } from '../utils/dates'

const THAI_PHONE_REGEX = /^0[0-9]{8,9}$/

interface PetFormState {
  name: string
  species: Species
  breed: string
  weightKg: string
  vaccineExpireDate: string
  foodNote: string
  medNote: string
  specialNote: string
  emergencyPhone: string
  photoUrl: string
}

const EMPTY_FORM: PetFormState = {
  name: '',
  species: 'cat',
  breed: '',
  weightKg: '',
  vaccineExpireDate: '',
  foodNote: '',
  medNote: '',
  specialNote: '',
  emergencyPhone: '',
  photoUrl: '',
}

export default function MyPetsPage() {
  const { activePets, addPet, updatePet, softDeletePet, todayStr } = usePetShop()
  const [formOpen, setFormOpen] = useState(false)
  const [editingPetId, setEditingPetId] = useState<string | null>(null)
  const [form, setForm] = useState<PetFormState>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const openCreate = () => {
    setEditingPetId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (pet: PetProfile) => {
    setEditingPetId(pet.id)
    setForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      weightKg: String(pet.weightKg),
      vaccineExpireDate: pet.vaccineExpireDate,
      foodNote: pet.foodNote,
      medNote: pet.medNote,
      specialNote: pet.specialNote,
      emergencyPhone: pet.emergencyPhone,
      photoUrl: pet.photoUrl ?? '',
    })
    setFormError('')
    setFormOpen(true)
  }

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setFormError('')
    try {
      const res = await uploadImageToR2(file, 'pets')
      setForm((prev) => ({ ...prev, photoUrl: res.publicUrl }))
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'อัปโหลดรูปไม่สำเร็จ')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setFormError('กรุณากรอกชื่อสัตว์เลี้ยง')
      return
    }
    if (!form.breed.trim()) {
      setFormError('กรุณากรอกสายพันธุ์')
      return
    }
    const weight = Number(form.weightKg)
    if (!form.weightKg || Number.isNaN(weight) || weight <= 0) {
      setFormError('กรุณากรอกน้ำหนักเป็นตัวเลขที่มากกว่า 0')
      return
    }
    if (!form.vaccineExpireDate) {
      setFormError('กรุณาระบุวันหมดอายุวัคซีนล่าสุด')
      return
    }
    const cleanPhone = form.emergencyPhone.replace(/[\s-]/g, '')
    if (cleanPhone && !THAI_PHONE_REGEX.test(cleanPhone)) {
      setFormError('เบอร์โทรฉุกเฉินต้องเป็นเบอร์ไทย 9–10 หลัก (ขึ้นต้นด้วย 0)')
      return
    }

    const payload = {
      name: form.name.trim(),
      species: form.species,
      breed: form.breed.trim(),
      weightKg: weight,
      vaccineExpireDate: form.vaccineExpireDate,
      foodNote: form.foodNote.trim(),
      medNote: form.medNote.trim(),
      specialNote: form.specialNote.trim(),
      emergencyPhone: form.emergencyPhone.trim(),
      photoUrl: form.photoUrl || undefined,
    }

    if (editingPetId) {
      updatePet(editingPetId, payload)
    } else {
      addPet(payload)
    }

    setFormOpen(false)
    setEditingPetId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-20 sm:pt-8">
      <div className="mb-5 flex items-center justify-between gap-2.5 sm:mb-6">
        <Link
          to="/"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-sand bg-white/90 px-3.5 py-2 text-xs font-semibold text-ink shadow-xs transition hover:border-aqua hover:text-aqua-deep sm:px-4 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าหลัก
        </Link>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-coral px-4 py-2 text-xs font-semibold text-white shadow-md shadow-coral/25 transition hover:bg-coral-hover sm:px-5 sm:py-2.5 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          เพิ่มสัตว์เลี้ยง
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">สัตว์เลี้ยงของฉัน</h1>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          บันทึกข้อมูลอาหาร ยา และวัคซีนไว้เลือกใช้ตอนจองได้ทันที
        </p>
      </div>

      {/* Add / Edit Pet Form Panel */}
      {formOpen && (
        <section className="glass-panel-strong mt-6 rounded-3xl p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-ink">
              {editingPetId ? 'แก้ไขข้อมูลสัตว์เลี้ยง' : 'เพิ่มข้อมูลสัตว์เลี้ยงใหม่'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="ปิดฟอร์ม"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {formError && (
              <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {formError}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <label htmlFor="pet-name" className="block text-sm font-medium">
                ชื่อสัตว์เลี้ยง *
                <input
                  id="pet-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="เช่น น้องไข่ต้ม"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>

              <div className="block text-sm font-medium">
                ประเภทสัตว์เลี้ยง *
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'cat', label: 'แมว', icon: Cat },
                      { id: 'dog', label: 'สุนัข', icon: Dog },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon
                    const active = form.species === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, species: opt.id }))}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'border-aqua bg-sky text-aqua-deep'
                            : 'border-slate-200 bg-white text-muted hover:text-ink'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <label htmlFor="pet-breed" className="block text-sm font-medium">
                สายพันธุ์ *
                <input
                  id="pet-breed"
                  type="text"
                  value={form.breed}
                  onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))}
                  placeholder={form.species === 'cat' ? 'เช่น สกอตติชโฟลด์' : 'เช่น คอร์กี้'}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label htmlFor="pet-weight" className="block text-sm font-medium">
                น้ำหนัก (กก.) *
                <input
                  id="pet-weight"
                  type="number"
                  step="0.1"
                  min="0.5"
                  value={form.weightKg}
                  onChange={(e) => setForm((p) => ({ ...p, weightKg: e.target.value }))}
                  placeholder="เช่น 4.5"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>

              <label htmlFor="pet-vaccine" className="block text-sm font-medium">
                วันหมดอายุวัคซีนล่าสุด *
                <ThaiDateInput
                  id="pet-vaccine"
                  value={form.vaccineExpireDate}
                  placeholder="เลือกวันหมดอายุวัคซีน"
                  iconClassName="text-aqua-deep"
                  onChange={(nextVal) => setForm((p) => ({ ...p, vaccineExpireDate: nextVal }))}
                  className="mt-1.5"
                />
              </label>

              <label htmlFor="pet-phone" className="block text-sm font-medium">
                เบอร์โทรติดต่อฉุกเฉิน
                <input
                  id="pet-phone"
                  type="tel"
                  value={form.emergencyPhone}
                  onChange={(e) => setForm((p) => ({ ...p, emergencyPhone: e.target.value }))}
                  placeholder="เช่น 081-234-5678"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label htmlFor="pet-food" className="block text-sm font-medium">
                อาหาร &amp; เวลาให้กิน
                <input
                  id="pet-food"
                  type="text"
                  value={form.foodNote}
                  onChange={(e) => setForm((p) => ({ ...p, foodNote: e.target.value }))}
                  placeholder="เช่น เม็ด 1 ถ้วย เช้า-เย็น (ห้ามไก่)"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>

              <label htmlFor="pet-med" className="block text-sm font-medium">
                ยา / โรคประจำตัว (ถ้ามี)
                <input
                  id="pet-med"
                  type="text"
                  value={form.medNote}
                  onChange={(e) => setForm((p) => ({ ...p, medNote: e.target.value }))}
                  placeholder="เช่น วิตามินบำรุงขน 1 เม็ดหลังอาหารเย็น"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>
            </div>

            <label htmlFor="pet-special" className="block text-sm font-medium">
              นิสัยเฉพาะตัว / ข้อควรระวังเพิ่มเติม
              <input
                id="pet-special"
                type="text"
                value={form.specialNote}
                onChange={(e) => setForm((p) => ({ ...p, specialNote: e.target.value }))}
                placeholder="เช่น ชอบให้เกาคาง ไม่ชอบเสียงไดร์เป่าขน"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
              />
            </label>

            <div>
              <span className="block text-sm font-medium">รูปโปรไฟล์สัตว์เลี้ยง</span>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                {form.photoUrl && (
                  <img
                    src={form.photoUrl}
                    alt="รูปโปรไฟล์สัตว์เลี้ยง"
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-2xl border border-sand object-cover"
                  />
                )}
                {uploading ? (
                  <PetLoadingScreen
                    pet={form.species}
                    variant="inline"
                    message="กำลังอัปโหลดรูปน้องขึ้นระบบ..."
                  />
                ) : (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-aqua/60 bg-sky/60 px-4 py-2.5 text-xs font-semibold text-aqua-deep transition hover:bg-sky">
                    <UploadCloud className="h-4 w-4" />
                    <span>เลือกรูปสัตว์เลี้ยง</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => void handlePhotoUpload(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="flex gap-2.5 border-t border-slate-100 pt-4 sm:justify-end">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-sand bg-white px-4 py-2.5 text-sm font-semibold text-muted hover:text-ink sm:flex-none"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-coral px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-coral-hover sm:flex-none"
              >
                <Check className="h-4 w-4" />
                {editingPetId ? 'บันทึก' : 'เพิ่มสัตว์เลี้ยง'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Pet Cards List */}
      {activePets.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-sand bg-white p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky text-aqua-deep">
            <PawPrint className="h-7 w-7" />
          </div>
          <p className="mt-3 text-base font-bold text-ink">ยังไม่มีข้อมูลสัตว์เลี้ยง</p>
          <p className="mt-1 text-xs text-muted">กดปุ่ม “เพิ่มสัตว์เลี้ยง” ด้านบนได้เลย</p>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {activePets.map((pet) => {
            const vaccineExpired = Boolean(pet.vaccineExpireDate && pet.vaccineExpireDate < todayStr)
            const isConfirming = confirmDeleteId === pet.id
            return (
              <article
                key={pet.id}
                className="flex flex-col justify-between rounded-3xl border border-sand bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {pet.photoUrl ? (
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl">
                          <PetImage
                            src={pet.photoUrl}
                            alt={pet.name}
                            species={pet.species}
                            width={56}
                            height={56}
                            className="h-14 w-14 object-cover"
                          />
                        </div>
                      ) : (
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky text-aqua-deep">
                          {pet.species === 'cat' ? (
                            <Cat className="h-7 w-7" />
                          ) : (
                            <Dog className="h-7 w-7 text-coral" />
                          )}
                        </span>
                      )}
                      <div>
                        <h2 className="text-lg font-bold text-ink">{pet.name}</h2>
                        <p className="text-xs text-muted">
                          {pet.species === 'cat' ? 'แมว' : 'สุนัข'} • {pet.breed} • {pet.weightKg} กก.
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        vaccineExpired
                          ? 'bg-red-50 text-red-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <Syringe className="h-3 w-3" />
                      {vaccineExpired
                        ? 'วัคซีนหมดอายุ'
                        : `วัคซีนถึง ${formatThaiDate(pet.vaccineExpireDate)}`}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-1.5 rounded-2xl border border-sand/70 bg-cream/60 p-3.5 text-xs">
                    <div>
                      <dt className="inline font-semibold text-ink">อาหาร: </dt>
                      <dd className="inline text-muted">{pet.foodNote || '-'}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-ink">ยา / โรคประจำตัว: </dt>
                      <dd className="inline text-muted">{pet.medNote || 'ไม่มี'}</dd>
                    </div>
                    {pet.specialNote && (
                      <div>
                        <dt className="inline font-semibold text-ink">นิสัยเพิ่มเติม: </dt>
                        <dd className="inline text-muted">{pet.specialNote}</dd>
                      </div>
                    )}
                    {pet.emergencyPhone && (
                      <div>
                        <dt className="inline font-semibold text-ink">เบอร์ฉุกเฉิน: </dt>
                        <dd className="inline text-muted">{pet.emergencyPhone}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(pet)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sand bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:border-aqua hover:text-aqua-deep"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    แก้ไข
                  </button>

                  {!isConfirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(pet.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium text-muted hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ลบ
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1">
                      <span className="text-[11px] font-semibold text-red-700">ยืนยันลบ?</span>
                      <button
                        type="button"
                        onClick={() => {
                          softDeletePet(pet.id)
                          setConfirmDeleteId(null)
                        }}
                        className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                      >
                        ลบ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] text-slate-600"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}

