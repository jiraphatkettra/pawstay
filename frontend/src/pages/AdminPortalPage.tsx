import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Printer,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  UploadCloud,
  XCircle,
} from 'lucide-react'
import ReceiptModal from '../components/ReceiptModal'
import PetLoadingScreen from '../components/PetLoadingScreen'
import { usePetShop } from '../context/PetShopContext'
import { uploadImageToR2 } from '../lib/api'
import type { BookingRecord, BookingStatus, Species } from '../types/petshop'
import { formatThaiDate } from '../utils/dates'

type AdminTab = 'overview' | 'bookings' | 'care-logs' | 'rooms' | 'payments' | 'reports'

const STATUS_BADGE: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: 'รออนุมัติ', className: 'bg-amber-100 text-amber-800' },
  approved: { label: 'อนุมัติแล้ว', className: 'bg-sky text-aqua-deep' },
  checked_in: { label: 'กำลังเข้าพัก', className: 'bg-emerald-100 text-emerald-800' },
  checked_out: { label: 'ส่งคืนแล้ว', className: 'bg-slate-100 text-slate-700' },
  cancelled: { label: 'ยกเลิก', className: 'bg-red-50 text-red-700' },
  no_show: { label: 'ไม่มาตามนัด', className: 'bg-rose-100 text-rose-800' },
}

export default function AdminPortalPage() {
  const {
    userRole,
    setUserRole,
    isLiveBackend,
    todayStr,
    roomTypes,
    addRoomType,
    updateRoomType,
    toggleRoomActive,
    bookings,
    updateBookingStatus,
    recordPayment,
    careLogs,
    addCareLog,
  } = usePetShop()

  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [receiptBookingId, setReceiptBookingId] = useState<string | null>(null)

  // Care Log form state
  const checkedInBookings = useMemo(
    () => bookings.filter((b) => b.status === 'checked_in' || b.status === 'approved'),
    [bookings],
  )
  const [careBookingId, setCareBookingId] = useState<string>('')
  const [careSlot, setCareSlot] = useState('14:00 • รอบบ่าย')
  const [careMeal, setCareMeal] = useState('ทานหมดชาม')
  const [careNote, setCareNote] = useState('')
  const [carePhotoUrl, setCarePhotoUrl] = useState('')
  const [careUploading, setCareUploading] = useState(false)
  const [careSentNotice, setCareSentNotice] = useState('')

  // Add Room form state
  const [showAddRoom, setShowAddRoom] = useState(false)
  const [newRoomName, setNewRoomName] = useState('')
  const [newRoomSpecies, setNewRoomSpecies] = useState<Species>('cat')
  const [newRoomPrice, setNewRoomPrice] = useState('500')
  const [newRoomMaxPets, setNewRoomMaxPets] = useState('2')
  const [newRoomCount, setNewRoomCount] = useState('2')
  const [newRoomSize, setNewRoomSize] = useState('150 × 180 ซม.')

  // Reports filter state
  const [reportSpecies, setReportSpecies] = useState<'all' | Species>('all')
  const [reportFrom, setReportFrom] = useState(() => `${todayStr.slice(0, 7)}-01`)
  const [reportTo, setReportTo] = useState(() => `${todayStr.slice(0, 7)}-31`)

  const activeReceiptBooking: BookingRecord | null = useMemo(
    () => (receiptBookingId ? bookings.find((b) => b.id === receiptBookingId) ?? null : null),
    [receiptBookingId, bookings],
  )

  // Role Guard: Protect Admin Portal from regular customers
  if (userRole !== 'admin') {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <div className="glass-panel-strong rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky text-aqua-deep">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-ink">ผู้ดูแลร้าน (Admin)</h1>
          <p className="mt-2 text-sm text-muted">
            จัดการคิวจอง เช็กอิน–เช็กเอาท์ และออกใบเสร็จ
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setUserRole('admin')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <ShieldCheck className="h-4 w-4" />
              เข้าสู่ระบบผู้ดูแลร้าน
            </button>
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-sand bg-white px-5 py-2.5 text-sm font-semibold text-muted hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับหน้าลูกค้า
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // Dashboard Metrics
  const pendingCount = bookings.filter((b) => b.status === 'pending').length
  const activeStayCount = bookings.filter((b) => b.status === 'checked_in').length
  const paidRevenue = bookings.reduce((sum, b) => sum + (b.payment ? b.payment.amount : 0), 0)
  const expectedRevenue = bookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'no_show' && !b.payment)
    .reduce((sum, b) => sum + b.totalPrice, 0)
  const activeRoomUnits = roomTypes
    .filter((r) => r.isActive !== false)
    .reduce((sum, r) => sum + r.availableCount, 0)

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false
    if (!searchQuery.trim()) return true
    const q = searchQuery.trim().toLowerCase()
    return (
      b.code.toLowerCase().includes(q) ||
      b.ownerName.toLowerCase().includes(q) ||
      b.petName.toLowerCase().includes(q) ||
      b.roomName.toLowerCase().includes(q)
    )
  })

  // Filtered bookings for Reports tab
  const reportBookings = bookings.filter((b) => {
    if (b.status === 'cancelled' || b.status === 'no_show') return false
    if (reportSpecies !== 'all') {
      const room = roomTypes.find((r) => r.id === b.roomId)
      const species = b.roomSpecies ?? room?.species
      if (species !== reportSpecies) return false
    }
    if (reportFrom && b.checkIn < reportFrom) return false
    if (reportTo && b.checkIn > reportTo) return false
    return true
  })

  const reportPaidTotal = reportBookings.reduce(
    (sum, b) => sum + (b.payment ? b.payment.amount : 0),
    0,
  )
  const reportEstimatedTotal = reportBookings.reduce((sum, b) => sum + b.totalPrice, 0)

  const handleCarePhotoUpload = async (file: File | undefined) => {
    if (!file) return
    setCareUploading(true)
    try {
      const res = await uploadImageToR2(file, 'care-logs')
      setCarePhotoUrl(res.publicUrl)
    } finally {
      setCareUploading(false)
    }
  }

  const handleCareLogSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const targetId = careBookingId || checkedInBookings[0]?.id
    const target = checkedInBookings.find((b) => b.id === targetId)
    if (!target || !careNote.trim()) return

    await addCareLog(
      {
        bookingId: target.id,
        petName: target.petName,
        slotLabel: careSlot,
        mealStatus: careMeal,
        activityNote: careNote.trim(),
        photoUrl: carePhotoUrl || undefined,
      },
      true,
    )
    setCareNote('')
    setCarePhotoUrl('')
    setCareSentNotice(`บันทึกและเตรียมส่งรายงานของ${target.petName}เข้า LINE เรียบร้อยแล้ว`)
    setTimeout(() => setCareSentNotice(''), 4000)
  }

  const handleCreateRoom = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!newRoomName.trim()) return
    addRoomType({
      name: newRoomName.trim(),
      species: newRoomSpecies,
      speciesLabel: newRoomSpecies === 'cat' ? 'เฉพาะน้องแมว' : 'เฉพาะน้องสุนัข',
      pricePerNight: Math.max(100, Number(newRoomPrice) || 500),
      maxPets: Math.max(1, Number(newRoomMaxPets) || 1),
      weightLimit: newRoomSpecies === 'cat' ? 'เหมาะกับน้องแมวทุกสายพันธุ์' : 'เหมาะกับสุนัขตามขนาดห้อง',
      size: newRoomSize.trim() || '150 × 180 ซม.',
      cooling: 'แอร์ + เครื่องฟอกอากาศ',
      availableCount: Math.max(1, Number(newRoomCount) || 1),
      badge: newRoomSpecies === 'cat' ? 'โซนแมว' : 'โซนสุนัข',
      zoneNote: 'แยกอาคารสุนัข–แมว ควบคุมอุณหภูมิตลอด 24 ชม.',
      image:
        newRoomSpecies === 'cat'
          ? '/images/rooms/cat-sky-condo.webp'
          : '/images/rooms/dog-cozy-suite.webp',
      imageAlt: newRoomName.trim(),
      features: ['ทำความสะอาดทุกวัน', 'ส่งภาพอัปเดตทาง LINE'],
      description: 'ห้องพักสะอาด ปลอดภัย ดูแลโดยพี่เลี้ยงประจำตลอดวัน',
      fullDescription: 'ห้องพักส่วนตัวควบคุมอุณหภูมิและทำความสะอาดฆ่าเชื้อทุกวัน',
      includedServices: ['ดูแลอาหารและน้ำสะอาดตามตาราง', 'ส่งภาพถ่ายอัปเดตประจำวันผ่าน LINE'],
      dailySchedule: [
        { time: '08:30 น.', activity: 'เสิร์ฟมื้อเช้าและดูแลความสะอาดห้อง' },
        { time: '14:00 น.', activity: 'ทำกิจกรรมและถ่ายภาพส่งเจ้าของผ่าน LINE' },
        { time: '17:30 น.', activity: 'เสิร์ฟมื้อเย็นและตรวจเช็กอาการก่อนพักผ่อน' },
      ],
      preparationNotes: ['นำสมุดวัคซีนและอาหารประจำตัวของน้องมาด้วยในวันรับฝาก'],
    })
    setNewRoomName('')
    setShowAddRoom(false)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:pt-8">
      {/* Top Admin Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4 sm:pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-aqua" />
              Admin
            </span>
            <span className="rounded-full border border-sand bg-cream px-2.5 py-0.5 text-[11px] font-medium text-muted">
              {isLiveBackend ? 'Supabase' : 'Local'}
            </span>
          </div>
          <h1 className="mt-1.5 text-xl font-bold text-ink sm:text-3xl">PawStay Admin</h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sand bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:border-aqua hover:text-aqua-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            หน้าลูกค้า
          </Link>
          <button
            type="button"
            onClick={() => setUserRole('customer')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-muted hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            ออก
          </button>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="no-print no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 sm:mt-5">
        {(
          [
            { id: 'overview', label: 'ภาพรวม', icon: BarChart3 },
            { id: 'bookings', label: `การจอง (${bookings.length})`, icon: ClipboardList },
            { id: 'care-logs', label: `ดูแล (${careLogs.length})`, icon: Camera },
            { id: 'rooms', label: `ห้องพัก (${roomTypes.length})`, icon: BedDouble },
            { id: 'payments', label: 'ชำระเงิน', icon: Receipt },
            { id: 'reports', label: 'รายงาน', icon: Printer },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm ${
                active
                  ? 'bg-ink text-white shadow-sm'
                  : 'border border-sand bg-white text-muted hover:border-aqua hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <section className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-3xl border border-sand bg-white p-5 shadow-2xs">
              <p className="text-xs font-medium text-muted">คำขอรออนุมัติ</p>
              <p className="mt-1.5 text-3xl font-bold tabular-nums text-amber-600">{pendingCount}</p>
              <p className="mt-1 text-[11px] text-muted">รายการที่ต้องตรวจสอบวัคซีน</p>
            </div>
            <div className="rounded-3xl border border-sand bg-white p-5 shadow-2xs">
              <p className="text-xs font-medium text-muted">น้องที่กำลังเข้าพัก</p>
              <p className="mt-1.5 text-3xl font-bold tabular-nums text-emerald-600">
                {activeStayCount}
              </p>
              <p className="mt-1 text-[11px] text-muted">พร้อมบันทึกดูแลประจำวัน</p>
            </div>
            <div className="rounded-3xl border border-sand bg-white p-5 shadow-2xs">
              <p className="text-xs font-medium text-muted">ยอดรับชำระแล้ว</p>
              <p className="mt-1.5 text-3xl font-bold tabular-nums text-coral">
                ฿{paidRevenue.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                รอรับชำระหน้างาน ฿{expectedRevenue.toLocaleString()}
              </p>
            </div>
            <div className="rounded-3xl border border-sand bg-white p-5 shadow-2xs">
              <p className="text-xs font-medium text-muted">ห้องพักที่เปิดให้บริการ</p>
              <p className="mt-1.5 text-3xl font-bold tabular-nums text-aqua-deep">
                {activeRoomUnits}
              </p>
              <p className="mt-1 text-[11px] text-muted">จาก {roomTypes.length} ประเภทห้อง</p>
            </div>
          </div>

          <div className="rounded-3xl border border-sand bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-ink">คิวจองล่าสุดที่ต้องดำเนินการ</h2>
              <button
                type="button"
                onClick={() => setActiveTab('bookings')}
                className="text-xs font-semibold text-aqua-deep hover:underline"
              >
                ดูทั้งหมด →
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {bookings.slice(0, 5).map((b) => {
                const badge = STATUS_BADGE[b.status]
                return (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-cream/60 p-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-aqua-deep text-xs">{b.code}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                          {badge.label}
                        </span>
                        <span className="text-xs text-muted">
                          {formatThaiDate(b.checkIn)} – {formatThaiDate(b.checkOut)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-ink">
                        {b.petName} ({b.breedWeight}) • {b.roomName}
                      </p>
                      <p className="text-xs text-muted">
                        เจ้าของ: {b.ownerName} ({b.ownerPhone})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => void updateBookingStatus(b.id, 'approved')}
                          className="rounded-xl bg-aqua px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-aqua-deep"
                        >
                          อนุมัติการจอง
                        </button>
                      )}
                      {b.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => void updateBookingStatus(b.id, 'checked_in')}
                          className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          รับฝาก (Check-in)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReceiptBookingId(b.id)}
                        className="rounded-xl border border-sand bg-white px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-coral hover:text-coral"
                      >
                        {b.payment ? 'พิมพ์ใบเสร็จ' : 'รับชำระเงิน'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: BOOKINGS & CHECK-IN / CHECK-OUT */}
      {activeTab === 'bookings' && (
        <section className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="relative w-full min-w-0 sm:max-w-md sm:flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารหัสจอง ชื่อเจ้าของ หรือชื่อน้อง..."
                className="w-full rounded-2xl border border-sand bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-aqua"
              />
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
              {(
                [
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'pending', label: 'รออนุมัติ' },
                  { id: 'approved', label: 'อนุมัติแล้ว' },
                  { id: 'checked_in', label: 'กำลังเข้าพัก' },
                  { id: 'checked_out', label: 'ส่งคืนแล้ว' },
                  { id: 'cancelled', label: 'ยกเลิก' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={`min-h-[38px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                    statusFilter === s.id
                      ? 'bg-ink text-white'
                      : 'border border-sand bg-white text-muted hover:text-ink'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredBookings.map((b) => {
              const badge = STATUS_BADGE[b.status]
              return (
                <article
                  key={b.id}
                  className="rounded-3xl border border-sand bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-sky px-2.5 py-0.5 text-xs font-bold text-aqua-deep">
                          {b.code}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                          {badge.label}
                        </span>
                        {b.payment && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            ชำระแล้ว ({b.payment.receiptNo})
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-ink">
                        {b.roomName} — {b.petName} ({b.breedWeight}) • {b.petCount} ตัว
                      </h3>
                      <p className="mt-0.5 text-xs text-muted">
                        ผู้จอง: <strong className="text-ink">{b.ownerName}</strong> ({b.ownerPhone}) •
                        เข้าพัก {formatThaiDate(b.checkIn)} – {formatThaiDate(b.checkOut)} ({b.nights}{' '}
                        คืน)
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-muted">ยอดรวมสุทธิ</p>
                      <p className="text-xl font-bold tabular-nums text-coral">
                        ฿{b.totalPrice.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Care Info Box (Food, Medicine, Vaccine) for Staff */}
                  <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-sand/80 bg-cream/70 p-3.5 text-xs sm:grid-cols-3">
                    <div>
                      <p className="font-bold text-ink">อาหาร &amp; เวลาให้กิน</p>
                      <p className="mt-0.5 text-muted">{b.foodNote || 'ตามอาหารมาตรฐานของร้าน'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-ink">ยา / โรคประจำตัว / นิสัย</p>
                      <p className="mt-0.5 text-muted">{b.medNote || 'ไม่มี'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-ink">ประวัติวัคซีน</p>
                      <p className="mt-0.5 text-muted">
                        หมดอายุ:{' '}
                        {b.vaccineDate ? formatThaiDate(b.vaccineDate) : 'ตรวจสอบสมุดหน้างาน'}
                      </p>
                    </div>
                  </div>

                  {/* Admin Action Buttons */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                    <div className="flex flex-wrap gap-2">
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => void updateBookingStatus(b.id, 'approved')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-aqua px-3.5 py-2 text-xs font-semibold text-white hover:bg-aqua-deep"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          อนุมัติ &amp; แจ้ง LINE
                        </button>
                      )}
                      {(b.status === 'pending' || b.status === 'approved') && (
                        <button
                          type="button"
                          onClick={() => void updateBookingStatus(b.id, 'checked_in')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          บันทึกรับฝาก (Check-in)
                        </button>
                      )}
                      {b.status === 'checked_in' && (
                        <button
                          type="button"
                          onClick={() => void updateBookingStatus(b.id, 'checked_out')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          บันทึกส่งคืน (Check-out)
                        </button>
                      )}
                      {b.status !== 'cancelled' && b.status !== 'checked_out' && (
                        <button
                          type="button"
                          onClick={() =>
                            void updateBookingStatus(b.id, 'cancelled', 'ผู้ดูแลร้านยกเลิกรายการ')
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          ยกเลิก
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setReceiptBookingId(b.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-coral hover:text-coral"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      {b.payment ? `ดู / พิมพ์ใบเสร็จ (${b.payment.receiptNo})` : 'บันทึกชำระเงิน & ออกใบเสร็จ'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* TAB 3: DAILY CARE LOGS */}
      {activeTab === 'care-logs' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-sand bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-ink">บันทึกดูแลประจำวัน &amp; ส่ง LINE</h2>

            {careSentNotice && (
              <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                {careSentNotice}
              </p>
            )}

            <form onSubmit={handleCareLogSubmit} className="mt-4 space-y-3.5">
              <label htmlFor="care-booking" className="block text-xs font-semibold text-ink">
                เลือกน้องที่กำลังเข้าพัก / รอเข้าพัก
                <select
                  id="care-booking"
                  value={careBookingId || checkedInBookings[0]?.id || ''}
                  onChange={(e) => setCareBookingId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-aqua"
                >
                  {checkedInBookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} — {b.petName} ({b.roomName})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label htmlFor="care-slot" className="block text-xs font-semibold text-ink">
                  รอบเวลา
                  <select
                    id="care-slot"
                    value={careSlot}
                    onChange={(e) => setCareSlot(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                  >
                    <option value="08:30 • มื้อเช้า">08:30 • มื้อเช้า</option>
                    <option value="14:00 • รอบบ่าย">14:00 • รอบบ่าย</option>
                    <option value="18:00 • มื้อเย็น">18:00 • มื้อเย็น</option>
                  </select>
                </label>

                <label htmlFor="care-meal" className="block text-xs font-semibold text-ink">
                  การทานอาหาร
                  <select
                    id="care-meal"
                    value={careMeal}
                    onChange={(e) => setCareMeal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                  >
                    <option value="ทานหมดชาม">ทานหมดชาม</option>
                    <option value="ทานได้ประมาณครึ่งชาม">ทานได้ประมาณครึ่งชาม</option>
                    <option value="ทานน้อย (กำลังเฝ้าดูอาการ)">ทานน้อย (กำลังเฝ้าดูอาการ)</option>
                  </select>
                </label>
              </div>

              <label htmlFor="care-note" className="block text-xs font-semibold text-ink">
                บันทึกรายละเอียดกิจกรรม / อาการ / การป้อนยา *
                <textarea
                  id="care-note"
                  rows={3}
                  required
                  value={careNote}
                  onChange={(e) => setCareNote(e.target.value)}
                  placeholder="เช่น ทานมื้อบ่ายเรียบร้อย ขับถ่ายปกติ เล่นไม้ตกแมวร่าเริง..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-aqua"
                />
              </label>

              <div>
                <span className="block text-xs font-semibold text-ink">แนบภาพถ่ายอัปเดต</span>
                <div className="mt-1.5 flex items-center gap-3">
                  {carePhotoUrl && (
                    <img
                      src={carePhotoUrl}
                      alt="ภาพอัปเดต"
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                  )}
                  {careUploading ? (
                    <PetLoadingScreen
                      pet="cat"
                      variant="inline"
                      message="กำลังอัปโหลดภาพถ่ายน้อง..."
                    />
                  ) : (
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-aqua/60 bg-sky/60 px-3.5 py-2 text-xs font-semibold text-aqua-deep hover:bg-sky">
                      <UploadCloud className="h-4 w-4" />
                      <span>เลือกรูปถ่ายน้อง</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => void handleCarePhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={checkedInBookings.length === 0 || !careNote.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-line px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                บันทึก &amp; ส่งแจ้งเตือนเข้า LINE ลูกค้า
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-sand bg-white p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-ink">ประวัติบันทึกการดูแลล่าสุด</h2>
            <div className="mt-4 space-y-3">
              {careLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-cream/60 p-4"
                >
                  {log.photoUrl && (
                    <img
                      src={log.photoUrl}
                      alt={log.petName}
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-ink">
                        {log.petName} • <span className="text-aqua-deep">{log.slotLabel}</span>
                      </p>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {log.mealStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{log.activityNote}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted">
                      <Clock className="h-3 w-3" />
                      {new Date(log.createdAt).toLocaleString('th-TH')}
                      {log.sentToLine && (
                        <span className="font-semibold text-[#059640]">• ส่ง LINE แล้ว</span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: ROOMS & RATES CRUD (Soft Delete Protected) */}
      {activeTab === 'rooms' && (
        <section className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">จัดการห้องพักและราคา</h2>
            <button
              type="button"
              onClick={() => setShowAddRoom((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-coral px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-coral-hover"
            >
              <Plus className="h-4 w-4" />
              เพิ่มห้องใหม่
            </button>
          </div>

          {showAddRoom && (
            <form
              onSubmit={handleCreateRoom}
              className="grid gap-3 rounded-3xl border border-aqua/40 bg-sky/40 p-5 sm:grid-cols-3"
            >
              <label className="block text-xs font-semibold text-ink sm:col-span-2">
                ชื่อประเภทห้อง *
                <input
                  type="text"
                  required
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="เช่น ห้องแอร์ส่วนตัวแมวเดี่ยว"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                />
              </label>

              <label className="block text-xs font-semibold text-ink">
                โซนสัตว์เลี้ยง
                <select
                  value={newRoomSpecies}
                  onChange={(e) => setNewRoomSpecies(e.target.value as Species)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                >
                  <option value="cat">โซนแมว</option>
                  <option value="dog">โซนสุนัข</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-ink">
                ราคา/คืน (บาท)
                <input
                  type="number"
                  min="100"
                  value={newRoomPrice}
                  onChange={(e) => setNewRoomPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                />
              </label>

              <label className="block text-xs font-semibold text-ink">
                จำนวนห้องทั้งหมด
                <input
                  type="number"
                  min="1"
                  value={newRoomCount}
                  onChange={(e) => setNewRoomCount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                />
              </label>

              <label className="block text-xs font-semibold text-ink">
                รองรับสูงสุด (ตัว) / ขนาดห้อง
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={newRoomMaxPets}
                    onChange={(e) => setNewRoomMaxPets(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                  />
                  <input
                    type="text"
                    value={newRoomSize}
                    onChange={(e) => setNewRoomSize(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua"
                  />
                </div>
              </label>

              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setShowAddRoom(false)}
                  className="rounded-xl border border-sand bg-white px-4 py-2 text-xs font-semibold text-muted"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-coral px-5 py-2 text-xs font-semibold text-white"
                >
                  <Check className="h-4 w-4" />
                  บันทึกห้องใหม่
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roomTypes.map((r) => {
              const active = r.isActive !== false
              return (
                <div
                  key={r.id}
                  className={`rounded-3xl border bg-white p-5 shadow-2xs ${
                    active ? 'border-sand' : 'border-slate-200 opacity-65'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={r.image}
                      alt={r.name}
                      width={96}
                      height={72}
                      className="h-18 w-24 shrink-0 rounded-2xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-aqua-deep">
                          {r.species === 'cat' ? 'โซนแมว' : 'โซนสุนัข'}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {active ? 'เปิดให้บริการ' : 'ปิดชั่วคราว'}
                        </span>
                      </div>
                      <h3 className="mt-0.5 text-base font-bold text-ink">{r.name}</h3>
                      <p className="text-xs text-muted">
                        ขนาด {r.size} • รองรับสูงสุด {r.maxPets} ตัว
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3.5">
                    <label className="block text-[11px] font-semibold text-muted">
                      ราคาต่อคืน (บาท)
                      <input
                        type="number"
                        min="100"
                        step="50"
                        value={r.pricePerNight}
                        onChange={(e) =>
                          updateRoomType(r.id, {
                            pricePerNight: Math.max(100, Number(e.target.value) || r.pricePerNight),
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold tabular-nums text-coral outline-none focus:border-aqua"
                      />
                    </label>
                    <label className="block text-[11px] font-semibold text-muted">
                      จำนวนห้องทั้งหมด
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={r.availableCount}
                        onChange={(e) =>
                          updateRoomType(r.id, {
                            availableCount: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold tabular-nums text-ink outline-none focus:border-aqua"
                      />
                    </label>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleRoomActive(r.id)}
                      className="rounded-xl border border-sand bg-cream px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-aqua"
                    >
                      {active ? 'ปิดใช้งานห้องนี้ชั่วคราว' : 'เปิดใช้งานห้องนี้อีกครั้ง'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* TAB 5: PAYMENTS & RECEIPTS */}
      {activeTab === 'payments' && (
        <section className="mt-6 rounded-3xl border border-sand bg-white p-4 sm:p-6">
          <h2 className="text-lg font-bold text-ink">การชำระเงินและใบเสร็จ</h2>

          {/* Mobile Stacked Cards (zero horizontal scrolling on phones) */}
          <div className="mt-4 space-y-3 md:hidden">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-sand/80 bg-cream/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-aqua-deep">{b.code}</span>
                  {b.payment ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      ชำระแล้ว • {b.payment.receiptNo}
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      รอชำระที่ร้าน
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-bold text-ink">
                  {b.ownerName} · {b.petName}
                </p>
                <p className="text-xs text-muted">{b.roomName}</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-sand/60 pt-3">
                  <span className="text-base font-bold tabular-nums text-coral">
                    ฿{b.totalPrice.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReceiptBookingId(b.id)}
                    className="min-h-[38px] rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-coral"
                  >
                    {b.payment ? 'พิมพ์ใบเสร็จ' : 'รับชำระเงิน'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Semantic Table */}
          <div
            tabIndex={0}
            role="region"
            aria-label="ตารางการชำระเงินและใบเสร็จ"
            className="mt-4 hidden overflow-x-auto md:block"
          >
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-sand text-muted">
                  <th className="py-2.5 font-semibold">รหัสจอง</th>
                  <th className="py-2.5 font-semibold">ลูกค้า / สัตว์เลี้ยง</th>
                  <th className="py-2.5 font-semibold">ห้องพัก</th>
                  <th className="py-2.5 text-right font-semibold">ยอดสุทธิ</th>
                  <th className="py-2.5 font-semibold">สถานะชำระเงิน</th>
                  <th className="py-2.5 text-right font-semibold">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 font-bold text-aqua-deep">{b.code}</td>
                    <td className="py-3">
                      <p className="font-semibold text-ink">{b.ownerName}</p>
                      <p className="text-xs text-muted">{b.petName}</p>
                    </td>
                    <td className="py-3 text-muted">{b.roomName}</td>
                    <td className="py-3 text-right font-bold tabular-nums text-coral">
                      ฿{b.totalPrice.toLocaleString()}
                    </td>
                    <td className="py-3">
                      {b.payment ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          ชำระแล้ว • {b.payment.receiptNo}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                          รอชำระที่ร้าน
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setReceiptBookingId(b.id)}
                        className="rounded-xl bg-ink px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-coral"
                      >
                        {b.payment ? 'พิมพ์ใบเสร็จ' : 'รับชำระเงิน'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 6: SUMMARY REPORTS (Print-Ready) */}
      {activeTab === 'reports' && (
        <section className="mt-6 space-y-5">
          <div className="no-print flex flex-col gap-3 rounded-3xl border border-sand bg-white p-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:p-5">
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-end sm:gap-3">
              <label className="block min-w-0 text-xs font-semibold text-muted">
                ตั้งแต่วันเช็กอิน
                <input
                  type="date"
                  value={reportFrom}
                  onChange={(e) => setReportFrom(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-ink sm:w-auto sm:px-3"
                />
              </label>
              <label className="block min-w-0 text-xs font-semibold text-muted">
                ถึงวันที่
                <input
                  type="date"
                  value={reportTo}
                  onChange={(e) => setReportTo(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-ink sm:w-auto sm:px-3"
                />
              </label>
              <label className="col-span-2 block min-w-0 text-xs font-semibold text-muted sm:col-span-1">
                โซนสัตว์เลี้ยง
                <select
                  value={reportSpecies}
                  onChange={(e) => setReportSpecies(e.target.value as 'all' | Species)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink sm:w-auto"
                >
                  <option value="all">ทั้งหมด</option>
                  <option value="dog">เฉพาะสุนัข</option>
                  <option value="cat">เฉพาะแมว</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl bg-ink px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              พิมพ์รายงานสรุป
            </button>
          </div>

          <div className="rounded-3xl border border-sand bg-white p-4 sm:p-6">
            <h2 className="text-lg font-bold text-ink sm:text-xl">รายงานสรุปการจองและรายได้</h2>
            <p className="mt-1 text-xs text-muted">
              {formatThaiDate(reportFrom)} – {formatThaiDate(reportTo)} • โซน:{' '}
              {reportSpecies === 'all' ? 'ทั้งหมด' : reportSpecies === 'dog' ? 'สุนัข' : 'แมว'}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-4">
              <div className="rounded-2xl border border-sand bg-cream p-3.5 sm:p-4">
                <p className="text-xs text-muted">จำนวนการจองทั้งหมด</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">
                  {reportBookings.length} รายการ
                </p>
              </div>
              <div className="rounded-2xl border border-sand bg-cream p-3.5 sm:p-4">
                <p className="text-xs text-muted">รับชำระแล้ว</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-emerald-700 sm:text-2xl">
                  ฿{reportPaidTotal.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-sand bg-cream p-3.5 sm:p-4">
                <p className="text-xs text-muted">มูลค่าการจองรวม</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-coral sm:text-2xl">
                  ฿{reportEstimatedTotal.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Mobile Stacked Breakdown */}
            <div className="mt-5 space-y-2.5 md:hidden">
              {roomTypes.map((room) => {
                const matched = reportBookings.filter((b) => b.roomId === room.id)
                const totalNights = matched.reduce((s, b) => s + b.nights, 0)
                const totalVal = matched.reduce((s, b) => s + b.totalPrice, 0)
                return (
                  <div
                    key={room.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-sand/70 bg-cream/50 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">{room.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {matched.length} รายการ · {totalNights} คืน
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                      ฿{totalVal.toLocaleString()}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Desktop Semantic Table */}
            <div
              tabIndex={0}
              role="region"
              aria-label="ตารางสรุปรายได้แยกตามประเภทห้องพัก"
              className="mt-6 hidden overflow-x-auto md:block"
            >
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-y border-sand text-muted">
                    <th className="py-2.5 font-semibold">ประเภทห้องพัก</th>
                    <th className="py-2.5 text-right font-semibold">จำนวนการจอง</th>
                    <th className="py-2.5 text-right font-semibold">รวมจำนวนคืน</th>
                    <th className="py-2.5 text-right font-semibold">มูลค่ารวม</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {roomTypes.map((room) => {
                    const matched = reportBookings.filter((b) => b.roomId === room.id)
                    const totalNights = matched.reduce((s, b) => s + b.nights, 0)
                    const totalVal = matched.reduce((s, b) => s + b.totalPrice, 0)
                    return (
                      <tr key={room.id}>
                        <td className="py-3 font-medium text-ink">{room.name}</td>
                        <td className="py-3 text-right tabular-nums text-muted">{matched.length}</td>
                        <td className="py-3 text-right tabular-nums text-muted">{totalNights}</td>
                        <td className="py-3 text-right font-bold tabular-nums text-ink">
                          ฿{totalVal.toLocaleString()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <ReceiptModal
        booking={activeReceiptBooking}
        onRecordPayment={(bookingId, method, extra, note) => {
          recordPayment(bookingId, method, extra, note)
        }}
        onClose={() => setReceiptBookingId(null)}
      />
    </main>
  )
}

