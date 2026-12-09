import { useState, useMemo, useEffect, useRef } from 'react'
import {
  PawPrint,
  CalendarDays,
  Check,
  ShieldCheck,
  MessageCircle,
  Camera,
  ArrowRight,
  Dog,
  Cat,
  Clock,
  Receipt,
  MapPin,
  Phone,
  Menu,
  X,
  ChevronDown,
  Stethoscope,
  Syringe,
} from 'lucide-react'
import { ROOM_TYPES } from './data/rooms'
import BookingModal from './components/BookingModal'
import { addDays, calcNights, formatThaiDate, getTodayString } from './utils/dates'

const FAQ_ITEMS = [
  {
    q: 'ก่อนเข้าพักต้องเตรียมเอกสารหรือฉีดวัคซีนอะไรบ้าง?',
    a: 'น้องสุนัขและน้องแมวต้องได้รับวัคซีนรวมและวัคซีนพิษสุนัขบ้าครบตามกำหนด (ยังไม่หมดอายุ) รวมถึงหยดยาป้องกันเห็บหมัดภายใน 30 วันก่อนเข้าพัก โดยนำสมุดวัคซีนตัวจริงหรือรูปถ่ายมายืนยันในวันรับฝากครับ',
  },
  {
    q: 'ต้องโอนมัดจำก่อนไหม หรือชำระเงินอย่างไร?',
    a: 'สามารถกดจองวันเข้าพักผ่านหน้าเว็บไว้ก่อนได้โดยยังไม่หักเงิน และชำระค่าบริการหน้าเคาน์เตอร์ในวันพาสัตว์เลี้ยงมาส่ง (รับทั้งเงินสดและโอนสแกน QR)',
  },
  {
    q: 'น้องกินยากหรือแพ้อาหาร สามารถนำอาหารมาเองได้ไหม?',
    a: 'นำอาหารประจำ ขนม หรือยาบำรุงของน้องมาเองได้เลยครับ ทางร้านมีตู้เย็นแยกเก็บอาหารสดและตารางป้อนอาหาร-ป้อนยาตามเวลาที่เจ้าของระบุไว้ในใบจอง',
  },
  {
    q: 'หากน้องป่วยหรือมีอาการผิดปกติระหว่างเข้าพัก ร้านดูแลอย่างไร?',
    a: 'พี่เลี้ยงจะสังเกตอาการและถ่ายอัปเดตส่งให้ดูทาง LINE ทุกวัน หากพบอาการผิดปกติจะรีบโทรแจ้งเจ้าของทันที และนำส่งคลินิกสัตวแพทย์คู่สัญญาใกล้ร้านซึ่งดูแลตลอด 24 ชั่วโมง',
  },
]

const HERO_THEMES = {
  all: {
    topWord: 'PAW',
    bottomWord: 'STAY',
    topColor: 'text-aqua/85',
    bottomColor: 'text-aqua-deep/30',
    blobGradient: 'from-[#a5f3fc]/70 via-[#cffafe]/80 to-[#fde68a]/45',
    ribbonBg: 'bg-aqua/15 border-aqua/30 text-aqua-deep',
  },
  dog: {
    topWord: 'WOOF',
    bottomWord: 'CLUB',
    topColor: 'text-coral/85',
    bottomColor: 'text-coral/30',
    blobGradient: 'from-[#fed7aa]/75 via-[#ffedd5]/80 to-[#bae6fd]/45',
    ribbonBg: 'bg-coral/15 border-coral/30 text-[#c94118]',
  },
  cat: {
    topWord: 'MEOW',
    bottomWord: 'SUITE',
    topColor: 'text-aqua-deep/85',
    bottomColor: 'text-aqua/35',
    blobGradient: 'from-[#99f6e4]/70 via-[#e0f2fe]/80 to-[#fde68a]/40',
    ribbonBg: 'bg-aqua-deep/15 border-aqua-deep/25 text-aqua-deep',
  },
}

const RIBBON_ITEMS = [
  'แยกอาคารสุนัข–แมว 100%',
  'แอร์และเครื่องฟอกอากาศ 24 ชม.',
  'ส่งภาพถ่ายอัปเดตผ่าน LINE ทุกวัน',
  'ตรวจวัคซีนก่อนเข้าพักทุกตัว',
  'ชำระค่าบริการที่ร้านวันรับฝาก',
]

export default function App() {
  const todayStr = useMemo(() => getTodayString(), [])
  const [speciesFilter, setSpeciesFilter] = useState('all')
  const [checkIn, setCheckIn] = useState(todayStr)
  const [checkOut, setCheckOut] = useState(() => addDays(todayStr, 2))
  const [selectedRoom, setSelectedRoom] = useState(null)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [linePopoverOpen, setLinePopoverOpen] = useState(false)
  const [connectedLineUser, setConnectedLineUser] = useState(false)

  const linePopoverRef = useRef(null)
  const heroTheme = HERO_THEMES[speciesFilter] || HERO_THEMES.all

  // Close LINE popover when clicking outside or pressing Escape
  useEffect(() => {
    if (!linePopoverOpen) return
    const handlePointerDown = (e) => {
      if (linePopoverRef.current && !linePopoverRef.current.contains(e.target)) {
        setLinePopoverOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLinePopoverOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [linePopoverOpen])

  const nights = useMemo(() => Math.max(1, calcNights(checkIn, checkOut)), [checkIn, checkOut])

  const handleDatesChange = (nextIn, nextOut) => {
    const safeIn = nextIn || todayStr
    const safeOut = !nextOut || nextOut <= safeIn ? addDays(safeIn, 1) : nextOut
    setCheckIn(safeIn)
    setCheckOut(safeOut)
  }

  const filteredRooms = useMemo(() => {
    if (speciesFilter === 'all') return ROOM_TYPES
    return ROOM_TYPES.filter((r) => r.species === speciesFilter)
  }, [speciesFilter])

  const scrollToRooms = () => {
    setMobileMenuOpen(false)
    document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[radial-gradient(circle_at_15%_8%,#ddf3fa_0%,#fbfaf7_46%,#fff5ee_100%)] text-ink">
      {/* Floating Frosted Glass Navbar */}
      <header className="sticky top-3 z-50 mx-auto max-w-6xl px-3 sm:top-4 sm:px-4">
        <div ref={linePopoverRef} className="relative">
          <nav
            aria-label="เมนูหลัก"
            className="glass-panel-strong flex items-center justify-between gap-2 rounded-full px-3 py-2 sm:gap-3 sm:px-6 sm:py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="เปิดเมนูนำทาง"
                aria-expanded={mobileMenuOpen}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-slate-100 md:hidden focus-visible:outline-2 focus-visible:outline-aqua"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              <a href="#" className="flex min-w-0 items-center gap-2 whitespace-nowrap">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-coral text-white shadow-xs sm:h-9 sm:w-9">
                  <PawPrint className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <span className="font-display-chunky text-lg font-bold tracking-tight text-ink sm:text-xl">
                  Paw<span className="text-aqua">Stay</span>
                </span>
              </a>
            </div>

            <div className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
              <a href="#rooms" className="whitespace-nowrap transition hover:text-ink">
                ห้องพัก &amp; ราคา
              </a>
              <a href="#care-updates" className="whitespace-nowrap transition hover:text-ink">
                อัปเดตผ่าน LINE
              </a>
              <a href="#how-it-works" className="whitespace-nowrap transition hover:text-ink">
                ขั้นตอนฝากเลี้ยง
              </a>
              <a href="#faq" className="whitespace-nowrap transition hover:text-ink">
                คำถามที่พบบ่อย
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                aria-expanded={linePopoverOpen}
                onClick={() => setLinePopoverOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-line px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-95 sm:px-4 sm:py-2 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">
                  {connectedLineUser ? 'คุณพลอย (LINE)' : 'เชื่อม LINE รับแจ้งเตือน'}
                </span>
                <span className="sm:hidden">{connectedLineUser ? 'พลอย' : 'LINE'}</span>
              </button>

              <button
                type="button"
                onClick={scrollToRooms}
                className="whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:px-4 sm:py-2 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                จองห้องพัก
              </button>
            </div>
          </nav>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="glass-panel-strong mt-2 rounded-2xl p-3 md:hidden">
              <div className="flex flex-col gap-1 text-sm font-medium text-ink">
                <a
                  href="#rooms"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 transition hover:bg-white/80"
                >
                  ห้องพัก &amp; ราคา
                </a>
                <a
                  href="#care-updates"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 transition hover:bg-white/80"
                >
                  อัปเดตผ่าน LINE
                </a>
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 transition hover:bg-white/80"
                >
                  ขั้นตอนฝากเลี้ยง
                </a>
                <a
                  href="#faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 transition hover:bg-white/80"
                >
                  คำถามที่พบบ่อย
                </a>
              </div>
            </div>
          )}

          {/* Customer LINE Account Popover */}
          {linePopoverOpen && (
            <div className="glass-panel-strong mt-2 ml-auto max-w-sm rounded-2xl p-4 text-sm text-ink">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">เชื่อมต่อบัญชี LINE OA ของร้าน</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    รับการแจ้งเตือนสถานะการจอง ภาพถ่ายน้องตอนทานอาหาร และเวลาพร้อมรับกลับส่งตรงเข้าแชท LINE ส่วนตัวของคุณ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLinePopoverOpen(false)}
                  aria-label="ปิดหน้าต่าง LINE"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-slate-100 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                <span className="text-xs text-muted">LINE Official: @pawstay</span>
                <button
                  type="button"
                  onClick={() => {
                    setConnectedLineUser((prev) => !prev)
                    setLinePopoverOpen(false)
                  }}
                  className="rounded-xl bg-line px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-95"
                >
                  {connectedLineUser ? 'ออกจากบัญชี LINE' : 'เข้าสู่ระบบด้วย LINE'}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* SECTION 1: 3-LAYER DEPTH HERO (Kinetic Behind-Pets Ribbon + Species-Reactive Words + Glass Booking Dock) */}
      <section className="relative mx-auto max-w-6xl overflow-x-clip px-4 pt-6 pb-14 sm:pt-10 sm:pb-20">
        {/* Clean Editorial Eyebrow */}
        <p className="mb-3 text-center text-xs font-semibold tracking-wide text-aqua-deep sm:text-sm md:hidden">
          โรงแรมรับฝากเลี้ยงสุนัขและแมว • แยกอาคารสุนัข–แมว
        </p>

        <div className="mb-5 text-center md:hidden">
          <h1 className="text-2xl leading-snug font-bold text-ink sm:text-3xl">
            ฝากน้องไว้ อุ่นใจเหมือนอยู่บ้าน
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            จองวันเข้าพักล่วงหน้า ระบุมื้ออาหาร ยา และวัคซีนของน้องได้ครบ พร้อมรับอัปเดตผ่าน LINE ทุกวัน
          </p>
        </div>

        {/* Layered Stage */}
        <div className="relative mx-auto flex min-h-[290px] max-w-5xl flex-col items-center justify-end sm:min-h-[430px] md:min-h-[520px]">
          {/* Soft Pastel Aura Blob Behind Pets (color shifts with species filter!) */}
          <div aria-hidden="true" className="pointer-events-none absolute bottom-10 md:translate-x-10">
            <div
              className={`h-60 w-60 rounded-full bg-gradient-to-tr ${heroTheme.blobGradient} blur-2xl transition-colors duration-500 sm:h-96 sm:w-96`}
            />
          </div>

          {/* LAYER 1 (z-10): Giant Chunky Display Typography BEHIND pets — reacts when switching species! */}
          <div
            key={speciesFilter}
            aria-hidden="true"
            className="animate-hero-word pointer-events-none absolute inset-x-0 top-1 z-10 flex flex-col items-center select-none sm:top-2 md:translate-x-10"
          >
            <span
              className={`font-display-chunky text-center text-[20vw] leading-[0.82] font-bold tracking-[0.06em] transition-colors duration-300 sm:text-[128px] md:text-[160px] ${heroTheme.topColor}`}
            >
              {heroTheme.topWord}
            </span>
            <span
              className={`font-display-chunky mt-1 text-center text-[18vw] leading-[0.85] font-bold tracking-[0.14em] transition-colors duration-300 sm:text-[116px] md:text-[144px] ${heroTheme.bottomColor}`}
            >
              {heroTheme.bottomWord}
            </span>
          </div>

          {/* LAYER 1.5 (z-15): Moving Kinetic Glass Ribbon passing BEHIND the dog & cat */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-20 z-[15] overflow-hidden py-4 sm:bottom-28"
          >
            <div
              className={`ribbon-container pointer-events-auto -mx-2 -rotate-2 overflow-hidden rounded-full border py-2 backdrop-blur-md transition-colors duration-300 ${heroTheme.ribbonBg}`}
            >
              <div className="animate-ribbon-track">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 items-center gap-6 px-4 text-xs font-semibold sm:text-sm">
                    {RIBBON_ITEMS.map((label) => (
                      <span key={`${dup}-${label}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                        <PawPrint className="h-3.5 w-3.5 shrink-0 opacity-75" />
                        {label}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Desktop Left Copy (Clean, non-colliding) */}
          <div className="z-20 hidden md:absolute md:top-16 md:left-0 md:block md:w-72 md:text-left">
            <p className="text-xs font-bold tracking-wider text-aqua-deep uppercase">
              โรงแรมสัตว์เลี้ยงแยกโซนสุนัข–แมว
            </p>
            <h1 className="mt-2 text-3xl leading-snug font-bold text-ink lg:text-4xl">
              ฝากน้องไว้
              <br />
              อุ่นใจเหมือนอยู่บ้าน
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              เลือกห้องพักที่เหมาะกับนิสัยของน้อง ระบุอาหาร ยา และวัคซีนล่วงหน้า ชำระค่าบริการที่ร้านวันรับฝาก
            </p>
          </div>

          {/* LAYER 2 (z-20): Cutout Dog & Cat Overlapping Giant Typography & Moving Ribbon */}
          <div className="relative z-20 mx-auto w-[250px] sm:w-[355px] md:w-[410px] md:translate-x-10">
            <img
              src="/images/hero-duo.png"
              alt="สุนัขโกลเด้นรีทรีฟเวอร์และแมวลายสลิด"
              fetchPriority="high"
              width={1334}
              height={1400}
              className="animate-hero-pet h-auto w-full drop-shadow-[0_24px_32px_rgba(14,116,144,0.18)] select-none"
            />
          </div>
        </div>

        {/* LAYER 3 (z-30): Frosted Glass Booking Dock Overlapping Bottom Edge of Pets */}
        <div className="glass-panel-strong relative z-30 mx-auto -mt-8 max-w-4xl rounded-3xl p-4 sm:-mt-14 sm:p-6">
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-4">
              <span className="mb-1.5 block text-xs font-semibold text-muted">ประเภทสัตว์เลี้ยง</span>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/85 p-1">
                {[
                  { id: 'all', label: 'ทั้งหมด', icon: PawPrint },
                  { id: 'dog', label: 'สุนัข', icon: Dog },
                  { id: 'cat', label: 'แมว', icon: Cat },
                ].map((opt) => {
                  const Icon = opt.icon
                  const active = speciesFilter === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSpeciesFilter(opt.id)}
                      className={`flex min-w-0 items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-aqua ${
                        active ? 'bg-white text-coral shadow-xs' : 'text-muted hover:text-ink'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <label htmlFor="dock-checkin" className="block min-w-0 lg:col-span-3">
              <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-muted">
                <CalendarDays className="h-3.5 w-3.5 text-aqua" />
                วันเช็กอิน
              </span>
              <input
                id="dock-checkin"
                name="checkIn"
                type="date"
                min={todayStr}
                value={checkIn}
                onChange={(e) => handleDatesChange(e.target.value, checkOut)}
                className="w-full min-w-0 rounded-xl border border-slate-200/90 bg-white/95 px-3 py-2.5 text-sm font-medium outline-none focus:border-aqua"
              />
            </label>

            <label htmlFor="dock-checkout" className="block min-w-0 lg:col-span-3">
              <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-muted">
                <CalendarDays className="h-3.5 w-3.5 text-coral" />
                วันเช็กเอาท์ ({nights} คืน)
              </span>
              <input
                id="dock-checkout"
                name="checkOut"
                type="date"
                min={addDays(checkIn, 1)}
                value={checkOut}
                onChange={(e) => handleDatesChange(checkIn, e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-200/90 bg-white/95 px-3 py-2.5 text-sm font-medium outline-none focus:border-aqua"
              />
            </label>

            <div className="min-w-0 lg:col-span-2">
              <button
                type="button"
                onClick={scrollToRooms}
                className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-coral px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-coral/25 transition hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
              >
                เช็กห้องว่าง
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SAFETY STANDARDS + PEEKING CAT (Authentic trust points, zero meta-copy) */}
      <section className="mx-auto max-w-6xl overflow-x-clip px-4 py-6 sm:py-10">
        <div className="group relative overflow-hidden rounded-[2rem] border border-white/90 bg-gradient-to-r from-[#e2f5fa] via-[#f4fbfe] to-[#fff4ec] p-6 pb-48 shadow-lg shadow-cyan-900/5 sm:p-10 sm:pb-10 md:p-12">
          <div className="relative z-10 max-w-xl sm:pr-52 md:pr-64">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-aqua-deep shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5" />
              มาตรฐานความปลอดภัยก่อนเข้าพัก
            </span>
            <h2 className="mt-4 text-2xl leading-snug font-bold text-ink sm:text-3xl">
              ดูแลน้องอย่างใส่ใจในพื้นที่ที่ออกแบบเพื่อความสบายใจของสัตว์เลี้ยง
            </h2>

            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
              <li className="flex items-start gap-2.5">
                <Syringe className="mt-0.5 h-4 w-4 shrink-0 text-aqua-deep" />
                <span>ตรวจสมุดวัคซีนและประวัติป้องกันเห็บหมัดครบทุกตัวก่อนเช็กอิน</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Cat className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <span>แยกอาคารสุนัขและแมวออกจากกันเด็ดขาด ลดเสียงเห่าและกลิ่นรบกวน</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-aqua-deep" />
                <span>มีคลินิกสัตวแพทย์คู่สัญญาพร้อมประสานงานทันทีหากมีเหตุฉุกเฉิน 24 ชม.</span>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3 pr-24 sm:pr-0">
              <button
                type="button"
                onClick={() => {
                  setSpeciesFilter('cat')
                  scrollToRooms()
                }}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-aqua px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-aqua/25 transition hover:bg-aqua-deep sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
              >
                ดูห้องเฉพาะน้องแมว
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Peeking Cat flush against right edge */}
          <div className="pointer-events-none absolute right-0 bottom-0 z-20 w-28 transition-transform duration-500 ease-out group-hover:-translate-x-2.5 group-hover:-rotate-2 sm:w-56 md:w-72">
            <img
              src="/images/peeking-cat.png"
              alt="น้องแมวบริติชชอร์ตแฮร์ชะโงกหน้าจากขอบการ์ด"
              width={761}
              height={1400}
              className="h-auto w-full drop-shadow-[-12px_10px_22px_rgba(15,23,42,0.16)]"
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: ROOM CARDS WITH REAL INTERIOR PHOTOS & IN-SECTION FILTER */}
      <section id="rooms" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-10 sm:scroll-mt-28 sm:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl leading-snug font-bold text-ink sm:text-3xl">
              ห้องพักและอัตราค่าบริการ
            </h2>
            <p className="mt-1 text-sm text-muted">
              ราคาประเมินสำหรับ{' '}
              <strong className="text-ink">
                {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ({nights} คืน)
              </strong>
            </p>
          </div>

          {/* In-Section Species Filter Tabs */}
          <div className="inline-flex self-start rounded-2xl border border-sand bg-white p-1 shadow-xs">
            {[
              { id: 'all', label: `ทั้งหมด (${ROOM_TYPES.length})` },
              { id: 'dog', label: 'โซนสุนัข' },
              { id: 'cat', label: 'โซนแมว' },
            ].map((tab) => {
              const active = speciesFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSpeciesFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition sm:text-sm focus-visible:outline-2 focus-visible:outline-aqua ${
                    active ? 'bg-ink text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredRooms.map((room) => {
            const estimated = room.pricePerNight * nights
            return (
              <article
                key={room.id}
                className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-sand bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  {/* Real Room Interior Photograph */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={room.image}
                      alt={room.imageAlt}
                      loading="lazy"
                      width={1200}
                      height={900}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="glass-panel-strong inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-ink">
                        {room.species === 'cat' ? (
                          <Cat className="h-3.5 w-3.5 text-aqua-deep" />
                        ) : (
                          <Dog className="h-3.5 w-3.5 text-coral" />
                        )}
                        {room.badge}
                      </span>
                      <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                        ว่าง {room.availableCount} ห้อง
                      </span>
                    </div>
                  </div>

                  <div className="p-6 pb-4">
                    <p className="text-xs font-semibold text-aqua-deep">{room.speciesLabel}</p>
                    <h3 className="mt-1 text-xl font-bold text-ink">{room.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{room.description}</p>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
                      <span className="rounded-lg bg-cream px-2.5 py-1 font-medium border border-sand">
                        ขนาด {room.size}
                      </span>
                      <span className="rounded-lg bg-cream px-2.5 py-1 font-medium border border-sand">
                        {room.cooling}
                      </span>
                      <span className="rounded-lg bg-cream px-2.5 py-1 font-medium border border-sand">
                        สูงสุด {room.maxPets} ตัว
                      </span>
                    </div>

                    <ul className="mt-4 space-y-1.5">
                      {room.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-ink">
                          <Check className="h-4 w-4 shrink-0 text-line" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mx-6 mb-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-muted">
                      ฿{room.pricePerNight.toLocaleString()} / คืน
                    </p>
                    <p className="text-xl font-bold tabular-nums text-coral">
                      ฿{estimated.toLocaleString()}
                      <span className="ml-1 text-xs font-normal text-muted">/ {nights} คืน</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
                  >
                    จองห้องนี้
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* SECTION 4: THREE CATS TOP-DOWN + LEGIBLE OVERLAP + LINE CARE UPDATES */}
      <section
        id="care-updates"
        className="scroll-mt-24 mx-auto max-w-6xl overflow-x-clip px-4 py-10 sm:scroll-mt-28 sm:py-16"
      >
        <div className="relative rounded-[2.25rem] border border-sand bg-white px-5 pt-10 pb-12 shadow-sm sm:px-10">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f8ee] px-3.5 py-1 text-xs font-semibold text-[#059640]">
              <MessageCircle className="h-3.5 w-3.5" />
              อัปเดตดูแลรายวันทาง LINE
            </span>
            <h2 className="mt-3 text-2xl leading-snug font-bold text-ink sm:text-4xl">
              ส่งภาพถ่าย มื้ออาหาร และรายงานสุขภาพถึงมือคุณทุกวัน
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              เจ้าของไม่ต้องกังวลระหว่างเดินทาง พี่เลี้ยงจะส่งภาพน้องตอนทานอาหาร เดินเล่น
              และแจ้งสถานะการรับ-ส่งคืนตรงเข้า LINE ของคุณตลอดการเข้าพัก
            </p>
          </div>

          {/* Balanced 3-Column Stage: Glass Cards flank the 3 Cats cleanly without covering them */}
          <div className="mt-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left LINE Glass Card */}
            <div className="order-2 lg:order-1 lg:col-span-3">
              <div className="glass-panel-strong rounded-2xl border border-emerald-100 bg-[#f6fcf8]/90 p-4 shadow-md">
                <div className="flex items-center gap-2 text-xs font-bold text-[#059640]">
                  <Camera className="h-4 w-4 shrink-0" />
                  อัปเดตประจำวัน • 14:00 น.
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  น้องถุงเงินทานมื้อเที่ยงหมดชาม ขับถ่ายปกติ และเล่นไม้ตกแมวช่วงบ่ายเรียบร้อยครับ
                </p>
              </div>
            </div>

            {/* Center 3 Cats Stepping Over Giant Chunky Word (Legible CARE above/behind heads!) */}
            <div className="order-1 relative flex min-h-[280px] flex-col items-center justify-end lg:order-2 lg:col-span-6 sm:min-h-[380px]">
              <div
                aria-hidden="true"
                className="font-display-chunky pointer-events-none absolute inset-x-0 top-0 z-10 text-center text-[20vw] leading-none font-bold tracking-[0.08em] text-[#ff8a4c]/90 select-none sm:text-[130px] md:text-[152px]"
              >
                CARE
              </div>

              <div className="relative z-20 mt-10 w-[250px] sm:mt-14 sm:w-[390px] md:w-[440px]">
                <img
                  src="/images/cats-topdown.png"
                  alt="แมวสามตัวมองกล้องจากมุมบน"
                  loading="lazy"
                  width={1400}
                  height={1267}
                  className="h-auto w-full"
                />
              </div>
            </div>

            {/* Right LINE Glass Card */}
            <div className="order-3 lg:col-span-3">
              <div className="glass-panel-strong rounded-2xl border border-orange-100 bg-[#fff9f5]/90 p-4 shadow-md">
                <div className="flex items-center gap-2 text-xs font-bold text-coral">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  แจ้งเตือนสถานะการจอง
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  ยืนยันห้องพักเรียบร้อย พร้อมรับฝากวันที่{' '}
                  <span className="font-semibold whitespace-nowrap">{formatThaiDate(checkIn)}</span>{' '}
                  เวลา <span className="whitespace-nowrap">10:00–18:00 น.</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: ASYMMETRIC HOW-IT-WORKS & CHECK-IN POLICY */}
      <section
        id="how-it-works"
        className="scroll-mt-24 mx-auto max-w-6xl px-4 py-10 sm:scroll-mt-28 sm:py-16"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Policy Summary */}
          <div className="lg:col-span-5">
            <h2 className="text-2xl leading-snug font-bold text-ink sm:text-3xl">
              ขั้นตอนการจองและเตรียมตัวก่อนเข้าพัก
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              เราออกแบบขั้นตอนให้ไม่ยุ่งยาก เพื่อให้น้องปรับตัวเข้ากับห้องพักใหม่ได้อย่างราบรื่นตั้งแต่วันแรก
            </p>

            <div className="mt-6 rounded-3xl border border-sand bg-white p-5 shadow-xs">
              <p className="text-sm font-bold text-ink">สิ่งที่ต้องเตรียมมาในวันส่งน้อง</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-aqua-deep" />
                  สมุดวัคซีนตัวจริง หรือภาพถ่ายหน้าประวัติวัคซีนล่าสุด
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-aqua-deep" />
                  อาหารประจำตัวของน้อง (ช่วยลดอาการท้องเสียจากการเปลี่ยนอาหาร)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-aqua-deep" />
                  เวลา Check-in / Check-out: 10:00 – 18:00 น. ทุกวัน
                </li>
              </ul>
            </div>
          </div>

          {/* Right Vertical Timeline List */}
          <div className="space-y-4 lg:col-span-7">
            {[
              {
                step: '01',
                icon: MessageCircle,
                title: 'เชื่อมต่อบัญชี LINE เพื่อรับแจ้งเตือน',
                desc: 'ผูกบัญชี LINE เพียงครั้งเดียวเพื่อรับลิงก์ติดตามผล รูปถ่ายประจำวัน และแจ้งเตือนสถานะการจองอัตโนมัติ',
              },
              {
                step: '02',
                icon: PawPrint,
                title: 'ระบุข้อมูลสัตว์เลี้ยง อาหาร และวัคซีน',
                desc: 'กรอกชื่อ สายพันธุ์ อาหารที่แพ้ ตารางป้อนยา และแนบภาพสมุดวัคซีนไว้ให้พี่เลี้ยงเตรียมห้องรอรับ',
              },
              {
                step: '03',
                icon: Clock,
                title: 'เลือกวันเข้าพักและรอการยืนยัน',
                desc: 'เลือกห้องพักตามช่วงวันที่ต้องการ พี่เลี้ยงตรวจสอบความพร้อมและส่งข้อความยืนยันกลับผ่าน LINE',
              },
              {
                step: '04',
                icon: Receipt,
                title: 'พาน้องมาเช็กอินและชำระเงินที่ร้าน',
                desc: 'ตรวจสุขภาพเบื้องต้นร่วมกันหน้าเคาน์เตอร์ ชำระค่าบริการพร้อมรับใบเสร็จรับเงินอย่างเป็นระบบ',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="flex items-start gap-4 rounded-3xl border border-sand bg-white p-5 shadow-xs"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky text-aqua-deep">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-display-chunky text-xs font-bold tracking-wider text-coral">
                      ขั้นตอนที่ {item.step}
                    </span>
                    <h3 className="mt-0.5 text-base font-bold text-ink">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: FAQ ACCORDION */}
      <section id="faq" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-8 pb-16 sm:scroll-mt-28">
        <h2 className="text-center text-2xl font-bold text-ink sm:text-3xl">คำถามที่พบบ่อย</h2>
        <div className="mt-6 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-sand bg-white px-5 py-4 shadow-xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-ink sm:text-base">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-muted">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* SECTION 7: COMPLETE BRAND FOOTER */}
      <footer className="border-t border-sand bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-white">
                <PawPrint className="h-4 w-4" />
              </span>
              <span className="font-display-chunky text-lg font-bold text-ink">
                Paw<span className="text-aqua">Stay</span>
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              โรงแรมรับฝากเลี้ยงสุนัขและแมว แยกโซนห้องแอร์ ดูแลโดยพี่เลี้ยงประจำและรายงานอาการผ่าน LINE ทุกวัน
            </p>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">เมนูลัด</p>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li>
                <a href="#rooms" className="hover:text-ink">
                  ห้องพักและอัตราค่าบริการ
                </a>
              </li>
              <li>
                <a href="#care-updates" className="hover:text-ink">
                  การดูแลและอัปเดตผ่าน LINE
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-ink">
                  ขั้นตอนการจองและการเตรียมตัว
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-ink">
                  คำถามที่พบบ่อย
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">เวลาทำการ &amp; ที่ตั้ง</p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua-deep" />
                <span>เปิดให้บริการทุกวัน 09:00 – 19:00 น. (รับ-ส่งน้อง 10:00 – 18:00 น.)</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                <span>เขตวัฒนา กรุงเทพมหานคร (มีที่จอดรถหน้าร้านสำหรับรับ–ส่งสัตว์เลี้ยง)</span>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">ติดต่อสอบถาม</p>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-aqua-deep" />
                <span>โทรศัพท์: 02-000-0000</span>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-line" />
                <span>LINE Official: @pawstay</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 py-5 text-center text-xs text-muted">
          © {new Date().getFullYear()} PawStay Pet Hotel • บริการรับฝากเลี้ยงสุนัขและแมว
        </div>
      </footer>

      {/* Interactive Glass Booking Modal */}
      <BookingModal
        room={selectedRoom}
        checkIn={checkIn}
        checkOut={checkOut}
        onDatesChange={handleDatesChange}
        onClose={() => setSelectedRoom(null)}
      />
    </div>
  )
}
