import { useState, useMemo, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  PawPrint,
  CalendarDays,
  Check,
  ShieldCheck,
  MessageCircle,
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
  ClipboardList,
  Sparkles,
  Users,
  AlertCircle,
  type LucideIcon,
} from 'lucide-react'
import { usePetShop } from './context/PetShopContext'
import type {
  BookingStatus,
  FaqCategory,
  FaqItem,
  RoomType,
  SpeciesFilter,
} from './types/petshop'
import BookingModal from './components/BookingModal'
import ScrollReveal from './components/ScrollReveal'
import CareUpdatesPoster from './components/CareUpdatesPoster'
import MyBookingsDrawer from './components/MyBookingsDrawer'
import PetLoadingScreen from './components/PetLoadingScreen'
import PetImage from './components/PetImage'
import { addDays, formatThaiDate } from './utils/dates'

const RoomDetailPage = lazy(() => import('./components/RoomDetailPage'))
const MyPetsPage = lazy(() => import('./pages/MyPetsPage'))
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage'))

const HERO_SUBTITLE =
  'เลือกห้องพักที่เหมาะกับนิสัยของน้อง ระบุอาหาร ยา และวัคซีนล่วงหน้า พร้อมรับภาพถ่ายอัปเดตผ่าน LINE ทุกวัน และชำระค่าบริการที่ร้านวันรับฝาก'

const FAQ_CATEGORIES: ReadonlyArray<{ id: FaqCategory; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'vaccine', label: 'วัคซีน & สุขภาพ' },
  { id: 'booking', label: 'การจอง & ชำระเงิน' },
  { id: 'care', label: 'อาหาร & การดูแล' },
]

const FAQ_ITEMS: ReadonlyArray<FaqItem> = [
  {
    category: 'vaccine',
    q: 'ก่อนเข้าพักต้องเตรียมเอกสารหรือฉีดวัคซีนอะไรบ้าง?',
    a: 'น้องสุนัขและน้องแมวต้องได้รับวัคซีนรวมและวัคซีนพิษสุนัขบ้าครบตามกำหนด (ยังไม่หมดอายุ) รวมถึงหยดยาป้องกันเห็บหมัดภายใน 30 วันก่อนเข้าพัก โดยนำสมุดวัคซีนตัวจริงหรือรูปถ่ายมายืนยันในวันรับฝากครับ',
  },
  {
    category: 'booking',
    q: 'ต้องโอนมัดจำก่อนไหม หรือชำระเงินอย่างไร?',
    a: 'สามารถกดจองวันเข้าพักผ่านหน้าเว็บไว้ก่อนได้โดยยังไม่หักเงิน และชำระค่าบริการหน้าเคาน์เตอร์ในวันพาสัตว์เลี้ยงมาส่ง (รับทั้งเงินสดและโอนสแกน QR)',
  },
  {
    category: 'care',
    q: 'น้องกินยากหรือแพ้อาหาร สามารถนำอาหารมาเองได้ไหม?',
    a: 'นำอาหารประจำ ขนม หรือยาบำรุงของน้องมาเองได้เลยครับ ทางร้านมีตู้เย็นแยกเก็บอาหารสดและตารางป้อนอาหาร-ป้อนยาตามเวลาที่เจ้าของระบุไว้ในใบจอง',
  },
  {
    category: 'vaccine',
    q: 'หากน้องป่วยหรือมีอาการผิดปกติระหว่างเข้าพัก ร้านดูแลอย่างไร?',
    a: 'พี่เลี้ยงจะสังเกตอาการและถ่ายอัปเดตส่งให้ดูทาง LINE ทุกวัน หากพบอาการผิดปกติจะรีบโทรแจ้งเจ้าของทันที และนำส่งคลินิกสัตวแพทย์คู่สัญญาใกล้ร้านซึ่งดูแลตลอด 24 ชั่วโมง',
  },
  {
    category: 'booking',
    q: 'สามารถเลื่อนวันเข้าพักหรือเพิ่มวันฝากระหว่างเข้าพักได้ไหม?',
    a: 'สามารถแจ้งเลื่อนวันเข้าพักล่วงหน้าอย่างน้อย 24 ชั่วโมง หรือแจ้งขยายวันพักเพิ่มเติมผ่านทาง LINE @pawstay ได้ทันทีโดยไม่มีค่าธรรมเนียมเปลี่ยนแปลงครับ',
  },
  {
    category: 'care',
    q: 'พี่เลี้ยงส่งรูปหรือคลิปอัปเดตให้ดูวันละกี่ครั้ง?',
    a: 'ส่งรายงานภาพถ่ายและบันทึกมื้ออาหาร-ขับถ่ายทุกวันผ่าน LINE ของร้าน พร้อมอัปเดตเพิ่มเติมหากน้องมีกิจกรรมพิเศษหรือช่วงป้อนยาตามตารางครับ',
  },
]

interface HeroThemeConfig {
  displayLine: string
  wordColor: string
  blobGradient: string
  ribbonBg: string
}

const HERO_THEMES: Record<SpeciesFilter, HeroThemeConfig> = {
  all: {
    displayLine: 'PAW STAY',
    wordColor: 'text-aqua/75',
    blobGradient: 'from-[#a5f3fc]/70 via-[#cffafe]/80 to-[#fde68a]/45',
    ribbonBg: 'bg-aqua/15 border-aqua/30 text-aqua-deep',
  },
  dog: {
    displayLine: 'WOOF CLUB',
    wordColor: 'text-coral/75',
    blobGradient: 'from-[#fed7aa]/75 via-[#ffedd5]/80 to-[#bae6fd]/45',
    ribbonBg: 'bg-coral/15 border-coral/30 text-[#c94118]',
  },
  cat: {
    displayLine: 'MEOW SUITE',
    wordColor: 'text-aqua-deep/75',
    blobGradient: 'from-[#99f6e4]/70 via-[#e0f2fe]/80 to-[#fde68a]/40',
    ribbonBg: 'bg-aqua-deep/15 border-aqua-deep/25 text-aqua-deep',
  },
}

const RIBBON_ITEMS: readonly string[] = [
  'แยกอาคารสุนัข–แมว 100%',
  'แอร์และเครื่องฟอกอากาศ 24 ชม.',
  'ส่งภาพถ่ายอัปเดตผ่าน LINE ทุกวัน',
  'ตรวจวัคซีนก่อนเข้าพักทุกตัว',
  'ชำระค่าบริการที่ร้านวันรับฝาก',
]

interface TimelineStep {
  step: string
  icon: LucideIcon
  dotClass: string
  connectorClass: string
  iconWrapClass: string
  labelClass: string
  title: string
  desc: string
}

const TIMELINE_STEPS: readonly TimelineStep[] = [
  {
    step: '01',
    icon: MessageCircle,
    dotClass: 'bg-line ring-[#e8f8ee]',
    connectorClass: 'from-line/70 to-aqua/70',
    iconWrapClass: 'bg-[#e8f8ee] text-[#059640]',
    labelClass: 'text-[#059640]',
    title: 'เชื่อมต่อบัญชี LINE เพื่อรับแจ้งเตือน',
    desc: 'ผูกบัญชี LINE เพียงครั้งเดียวเพื่อรับลิงก์ติดตามผล รูปถ่ายประจำวัน และแจ้งเตือนสถานะการจองอัตโนมัติ',
  },
  {
    step: '02',
    icon: PawPrint,
    dotClass: 'bg-aqua ring-sky',
    connectorClass: 'from-aqua/70 to-[#d98a32]/70',
    iconWrapClass: 'bg-sky text-aqua-deep',
    labelClass: 'text-aqua-deep',
    title: 'ระบุข้อมูลสัตว์เลี้ยง อาหาร และวัคซีน',
    desc: 'กรอกชื่อ สายพันธุ์ อาหารที่แพ้ ตารางป้อนยา และแนบภาพสมุดวัคซีนไว้ให้พี่เลี้ยงเตรียมห้องรอรับ',
  },
  {
    step: '03',
    icon: Clock,
    dotClass: 'bg-[#d98a32] ring-[#fdf1e2]',
    connectorClass: 'from-[#d98a32]/70 to-coral/70',
    iconWrapClass: 'bg-[#fdf1e2] text-[#c77924]',
    labelClass: 'text-[#c77924]',
    title: 'เลือกวันเข้าพักและรอการยืนยัน',
    desc: 'เลือกห้องพักตามช่วงวันที่ต้องการ พี่เลี้ยงตรวจสอบความพร้อมและส่งข้อความยืนยันกลับผ่าน LINE',
  },
  {
    step: '04',
    icon: Receipt,
    dotClass: 'bg-coral ring-[#fff0ea]',
    connectorClass: '',
    iconWrapClass: 'bg-[#fff0ea] text-coral',
    labelClass: 'text-coral',
    title: 'พาน้องมาเช็กอินและชำระเงินที่ร้าน',
    desc: 'ตรวจสุขภาพเบื้องต้นร่วมกันหน้าเคาน์เตอร์ ชำระค่าบริการพร้อมรับใบเสร็จรับเงินอย่างเป็นระบบ',
  },
]

function NotFoundView({ onGoRooms }: { onGoRooms: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky text-aqua-deep">
          <AlertCircle className="h-8 w-8" />
        </div>
        <p className="mt-4 text-xs font-bold tracking-wider text-coral uppercase">
          404 • ไม่พบหน้าที่ต้องการ
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">ไม่พบห้องพักที่คุณค้นหา</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          ไม่พบห้องพักตามลิงก์นี้ ห้องอาจถูกปิดปรับปรุงหรือเปลี่ยนชื่อไปแล้ว คุณสามารถกลับไปเลือกดูห้องพักทั้งหมดที่เปิดให้บริการได้เลยครับ
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onGoRooms}
            className="inline-flex items-center gap-2 rounded-2xl bg-coral px-6 py-3 text-sm font-semibold text-white shadow-md shadow-coral/25 transition hover:bg-coral-hover"
          >
            ดูห้องพักทั้งหมด
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to="/"
            className="rounded-2xl border border-sand bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-aqua hover:text-aqua-deep"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </main>
  )
}

function RoomDetailRoute({
  onBookRoom,
  onGoRooms,
}: {
  onBookRoom: (room: RoomType, addons?: string[]) => void
  onGoRooms: () => void
}) {
  const { roomId } = useParams<{ roomId: string }>()
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const { roomsWithAvailability, checkIn, checkOut, todayStr, handleDatesChange } = usePetShop()

  const room = roomsWithAvailability.find((r) => r.id === roomId) ?? null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    headingRef.current?.focus()
  }, [roomId])

  if (!room) {
    return <NotFoundView onGoRooms={onGoRooms} />
  }

  return (
    <RoomDetailPage
      room={room}
      allRooms={roomsWithAvailability}
      checkIn={checkIn}
      checkOut={checkOut}
      todayStr={todayStr}
      onDatesChange={handleDatesChange}
      onBack={onGoRooms}
      onSelectOtherRoom={(nextId) => navigate(`/rooms/${encodeURIComponent(nextId)}`)}
      onBookRoom={onBookRoom}
      headingRef={headingRef}
    />
  )
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()

  const {
    todayStr,
    checkIn,
    checkOut,
    nights,
    dateNotice,
    handleDatesChange,
    isInitialLoading,
    isBootExiting,
    bootProgress,
    activeLoader,
    connectedLineUser,
    toggleLineConnection,
    roomsWithAvailability,
    activePets,
    bookings,
    createBooking,
    updateBookingStatus,
    deleteBooking,
  } = usePetShop()

  const [speciesFilter, setSpeciesFilter] = useState<SpeciesFilter>('all')
  const [petCountFilter, setPetCountFilter] = useState<number>(0)
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('all')
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null)
  const [bookingAddons, setBookingAddons] = useState<string[]>([])

  const [myBookingsOpen, setMyBookingsOpen] = useState<boolean>(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const [showFloatingLine, setShowFloatingLine] = useState<boolean>(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false)
  const [linePopoverOpen, setLinePopoverOpen] = useState<boolean>(false)

  const linePopoverRef = useRef<HTMLDivElement | null>(null)
  const roomsHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const heroTheme = HERO_THEMES[speciesFilter]

  const isHome = location.pathname === '/'
  const isRoomDetail = location.pathname.startsWith('/rooms/')
  const isAdminRoute = location.pathname.startsWith('/admin')

  // Support legacy hash room links (#/room/...) by redirecting cleanly to /rooms/...
  useEffect(() => {
    const match = window.location.hash.match(/^#\/room\/([^/?#]+)$/)
    if (match) {
      navigate(`/rooms/${match[1]}`, { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingLine(window.scrollY > 360)
      if (isHome && window.scrollY < 260) {
        setActiveSection('')
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  useEffect(() => {
    if (!isHome) {
      setActiveSection(isRoomDetail ? 'rooms' : '')
      return
    }
    const sectionIds = ['rooms', 'care-updates', 'how-it-works', 'faq']
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) {
          setActiveSection('')
          return
        }
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-24% 0px -54% 0px', threshold: [0.1, 0.35, 0.6] },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [isHome, isRoomDetail])

  useEffect(() => {
    if (!linePopoverOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (linePopoverRef.current && !linePopoverRef.current.contains(e.target as Node)) {
        setLinePopoverOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLinePopoverOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [linePopoverOpen])

  const navigateToSection = useCallback(
    (sectionId: string) => {
      setMobileMenuOpen(false)
      if (location.pathname !== '/') {
        navigate('/')
        requestAnimationFrame(() => {
          setTimeout(() => {
            if (!sectionId) {
              window.scrollTo({ top: 0, behavior: 'smooth' })
            } else {
              document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
            }
          }, 50)
        })
        return
      }
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    },
    [location.pathname, navigate],
  )

  const openBookingForRoom = useCallback((room: RoomType, addons: string[] = []) => {
    setBookingAddons(addons)
    setSelectedRoom(room)
  }, [])

  const handleAdvanceBookingStatus = useCallback(
    (bookingId: string) => {
      const target = bookings.find((b) => b.id === bookingId)
      if (!target) return
      const order: BookingStatus[] = ['pending', 'approved', 'checked_in', 'checked_out']
      const idx = order.indexOf(target.status)
      const next = order[(idx + 1) % order.length]
      void updateBookingStatus(bookingId, next)
    },
    [bookings, updateBookingStatus],
  )

  const handleCreateDemoBooking = useCallback(() => {
    const sampleRoom = roomsWithAvailability[0]
    if (!sampleRoom) return
    const code = `PS-${Math.floor(1000 + Math.random() * 9000)}`
    void createBooking({
      id: `demo-${Date.now()}`,
      code,
      roomId: sampleRoom.id,
      roomName: sampleRoom.name,
      roomImage: sampleRoom.image,
      roomSpecies: sampleRoom.species,
      ownerName: 'คุณพลอย พัชรินทร์',
      ownerPhone: '089-555-0192',
      petName: 'น้องถุงเงิน',
      breedWeight: 'สกอตติชโฟลด์ / 4.2 กก.',
      petCount: 1,
      checkIn,
      checkOut,
      nights,
      addons: ['อาบน้ำ-เป่าขนก่อนรับกลับ'],
      roomSubtotal: sampleRoom.pricePerNight * nights,
      addonsSubtotal: 250,
      extraCharges: 0,
      totalPrice: sampleRoom.pricePerNight * nights + 250,
      status: 'approved',
      statusStep: 2,
      createdAt: new Date().toISOString(),
    })
  }, [checkIn, checkOut, nights, roomsWithAvailability, createBooking])

  const filteredRooms = useMemo(() => {
    if (speciesFilter === 'all') return roomsWithAvailability
    return roomsWithAvailability.filter((r) => r.species === speciesFilter)
  }, [speciesFilter, roomsWithAvailability])

  const tabCounts = useMemo(() => {
    const matchesCount = (room: RoomType) => petCountFilter === 0 || room.maxPets >= petCountFilter
    return {
      all: roomsWithAvailability.filter(matchesCount).length,
      dog: roomsWithAvailability.filter((r) => r.species === 'dog' && matchesCount(r)).length,
      cat: roomsWithAvailability.filter((r) => r.species === 'cat' && matchesCount(r)).length,
    }
  }, [roomsWithAvailability, petCountFilter])

  const noMatchingCapacity =
    petCountFilter > 0 && filteredRooms.every((room) => room.maxPets < petCountFilter)

  const filteredFaqItems = useMemo(() => {
    if (faqCategory === 'all') return FAQ_ITEMS
    return FAQ_ITEMS.filter((item) => item.category === faqCategory)
  }, [faqCategory])

  const handleNavbarBookClick = () => {
    setMobileMenuOpen(false)
    if (isRoomDetail) {
      const slug = decodeURIComponent(location.pathname.replace('/rooms/', ''))
      const matched = roomsWithAvailability.find((r) => r.id === slug)
      if (matched) {
        openBookingForRoom(matched)
        return
      }
    }
    if (isHome) {
      const roomsEl = document.getElementById('rooms')
      if (roomsEl) {
        const rect = roomsEl.getBoundingClientRect()
        const alreadyViewingRooms = rect.top < window.innerHeight * 0.65 && rect.bottom > 180
        if (alreadyViewingRooms) {
          const candidate =
            filteredRooms.find(
              (r) =>
                r.availableCount > 0 && (petCountFilter === 0 || r.maxPets >= petCountFilter),
            ) ??
            filteredRooms.find((r) => r.availableCount > 0) ??
            roomsWithAvailability[0]
          if (candidate) openBookingForRoom(candidate)
          return
        }
      }
    }
    navigateToSection('rooms')
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[radial-gradient(circle_at_15%_8%,#ddf3fa_0%,#fbfaf7_46%,#fff5ee_100%)] text-ink">
      {isInitialLoading && (
        <PetLoadingScreen
          pet="duo"
          variant="fullscreen"
          message={
            bootProgress < 38
              ? 'กำลังเปิดประตูต้อนรับน้อง...'
              : bootProgress < 76
                ? 'กำลังจัดเตรียมห้องพักและเช็กห้องว่าง...'
                : 'พร้อมต้อนรับเข้าสู่ PawStay แล้วครับ!'
          }
          submessage={
            bootProgress < 38
              ? 'เตรียมความพร้อมระบบโรงแรมสุนัขและแมว'
              : bootProgress < 76
                ? 'แยกโซนหมา–แมว คุมอุณหภูมิ และโหลดภาพห้องพัก'
                : 'น้อง ๆ รอเจอคุณอยู่ด้านในแล้ว'
          }
          progress={bootProgress}
          isExiting={isBootExiting}
        />
      )}

      {activeLoader && (
        <PetLoadingScreen
          pet={activeLoader.pet ?? 'duo'}
          variant="overlay"
          message={activeLoader.message}
          submessage={activeLoader.submessage}
          progress={activeLoader.progress}
        />
      )}

      <div
        aria-hidden="true"
        className="scroll-progress-bar pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-aqua via-[#d88224] to-coral"
      />

      {/* Floating Frosted Glass Navbar */}
      <header className="sticky top-3 z-50 mx-auto max-w-6xl px-3 sm:top-4 sm:px-4">
        <div ref={linePopoverRef} className="relative">
          <nav
            aria-label="เมนูหลัก"
            className="glass-panel-strong flex items-center justify-between gap-2 rounded-full px-3 py-2 sm:gap-3 sm:px-5 sm:py-2.5"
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

              <Link
                to="/"
                onClick={() => {
                  setMobileMenuOpen(false)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="flex min-w-0 items-center gap-2 whitespace-nowrap"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-coral text-white shadow-xs sm:h-9 sm:w-9">
                  <PawPrint className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <span className="font-display-chunky text-lg font-bold tracking-tight text-ink sm:text-xl">
                  Paw<span className="text-aqua">Stay</span>
                </span>
              </Link>
            </div>

            <div className="hidden items-center gap-1 text-sm font-medium text-muted md:flex lg:gap-2">
              <button
                type="button"
                onClick={() => navigateToSection('rooms')}
                className={`rounded-full px-3 py-1.5 whitespace-nowrap transition ${activeSection === 'rooms'
                  ? 'bg-sky/90 font-semibold text-aqua-deep'
                  : 'hover:bg-slate-100/70 hover:text-ink'
                  }`}
              >
                ห้องพัก &amp; ราคา
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('care-updates')}
                className={`rounded-full px-3 py-1.5 whitespace-nowrap transition ${activeSection === 'care-updates'
                  ? 'bg-sky/90 font-semibold text-aqua-deep'
                  : 'hover:bg-slate-100/70 hover:text-ink'
                  }`}
              >
                อัปเดตผ่าน LINE
              </button>
              <Link
                to="/my-pets"
                className={`rounded-full px-3 py-1.5 whitespace-nowrap transition ${location.pathname === '/my-pets'
                  ? 'bg-sky/90 font-semibold text-aqua-deep'
                  : 'hover:bg-slate-100/70 hover:text-ink'
                  }`}
              >
                สัตว์เลี้ยงของฉัน
              </Link>
              <button
                type="button"
                onClick={() => navigateToSection('faq')}
                className={`rounded-full px-3 py-1.5 whitespace-nowrap transition ${activeSection === 'faq'
                  ? 'bg-sky/90 font-semibold text-aqua-deep'
                  : 'hover:bg-slate-100/70 hover:text-ink'
                  }`}
              >
                คำถามที่พบบ่อย
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                aria-label={`เปิดรายการจองของฉัน (${bookings.length} รายการ)`}
                onClick={() => setMyBookingsOpen(true)}
                className="relative hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-sand bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-aqua hover:text-aqua-deep md:inline-flex lg:px-3.5 lg:py-2 focus-visible:outline-2 focus-visible:outline-aqua"
              >
                <ClipboardList className="h-4 w-4 shrink-0 text-aqua-deep" />
                <span className="hidden lg:inline">การจองของฉัน</span>
                {bookings.length > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-bold text-white">
                    {bookings.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-expanded={linePopoverOpen}
                aria-label="เข้าสู่ระบบด้วย LINE ของร้าน"
                onClick={() => setLinePopoverOpen((prev) => !prev)}
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-line px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-95 md:inline-flex lg:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>{connectedLineUser ? 'คุณพลอย (LINE)' : 'เข้าสู่ระบบ LINE'}</span>
              </button>

              <button
                type="button"
                onClick={handleNavbarBookClick}
                className="whitespace-nowrap rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                จองห้องพัก
              </button>
            </div>
          </nav>

          {mobileMenuOpen && (
            <div className="glass-panel-strong mt-2 rounded-2xl p-3 md:hidden">
              <div className="flex flex-col gap-1 text-sm font-medium text-ink">
                <button
                  type="button"
                  onClick={() => navigateToSection('rooms')}
                  className="rounded-xl px-3 py-2 text-left transition hover:bg-white/80"
                >
                  ห้องพัก &amp; ราคา
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('care-updates')}
                  className="rounded-xl px-3 py-2 text-left transition hover:bg-white/80"
                >
                  อัปเดตผ่าน LINE
                </button>
                <Link
                  to="/my-pets"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 transition hover:bg-white/80"
                >
                  สัตว์เลี้ยงของฉัน ({activePets.length})
                </Link>
                <button
                  type="button"
                  onClick={() => navigateToSection('faq')}
                  className="rounded-xl px-3 py-2 text-left transition hover:bg-white/80"
                >
                  คำถามที่พบบ่อย
                </button>

                <div className="my-1 border-t border-slate-200/70" />

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setMyBookingsOpen(true)
                  }}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-white/80"
                >
                  <span className="inline-flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-aqua-deep" />
                    การจองของฉัน
                  </span>
                  {bookings.length > 0 && (
                    <span className="rounded-full bg-coral px-2 py-0.5 text-xs font-bold text-white">
                      {bookings.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void toggleLineConnection()
                    setMobileMenuOpen(false)
                  }}
                  className="flex items-center justify-between rounded-xl bg-[#e8f8ee] px-3 py-2.5 text-left text-xs font-semibold text-[#059640] transition hover:bg-emerald-100"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    {connectedLineUser
                      ? 'คุณพลอย (ออกจากระบบ)'
                      : 'เข้าสู่ระบบด้วย LINE เพื่อรับแจ้งเตือน'}
                  </span>
                </button>

                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-white/80 hover:text-ink"
                >
                  <ShieldCheck className="h-4 w-4 text-aqua-deep" />
                  ระบบผู้ดูแลร้าน (Admin)
                </Link>
              </div>
            </div>
          )}

          {linePopoverOpen && (
            <div className="glass-panel-strong mt-2 ml-auto max-w-sm rounded-2xl p-4 text-sm text-ink">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">เข้าสู่ระบบด้วย LINE ของร้าน</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    เพื่อรับการแจ้งเตือนสถานะการจอง ภาพถ่ายน้องตอนทานอาหาร และเวลาพร้อมรับกลับส่งตรงเข้าแชท LINE ของคุณ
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
                <span className="text-xs text-muted">LINE ของร้าน: @pawstay</span>
                <button
                  type="button"
                  onClick={() => {
                    void toggleLineConnection()
                    setLinePopoverOpen(false)
                  }}
                  className="rounded-xl bg-line px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-95"
                >
                  {connectedLineUser ? 'ออกจากระบบ' : 'เข้าสู่ระบบด้วย LINE'}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <main>
              <section className="relative mx-auto max-w-6xl overflow-x-clip px-4 pt-6 pb-14 sm:pt-10 sm:pb-20">
                <p className="mb-2.5 text-center text-xs font-semibold tracking-wide text-aqua-deep sm:text-sm md:hidden">
                  โรงแรมรับฝากเลี้ยงสุนัขและแมว • แยกอาคารสุนัข–แมว
                </p>

                <div className="mb-5 text-center md:hidden">
                  <h1 className="text-2xl leading-snug font-bold text-ink sm:text-3xl">
                    ฝากน้องไว้ อุ่นใจเหมือนอยู่บ้าน
                  </h1>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                    {HERO_SUBTITLE}
                  </p>
                </div>

                <div className="relative mx-auto flex min-h-[290px] max-w-5xl flex-col items-center justify-end sm:min-h-[430px] md:min-h-[520px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-10 md:translate-x-10"
                  >
                    <div
                      className={`h-60 w-60 rounded-full bg-gradient-to-tr ${heroTheme.blobGradient} blur-2xl transition-colors duration-500 sm:h-96 sm:w-96`}
                    />
                  </div>

                  <div
                    key={speciesFilter}
                    aria-hidden="true"
                    className="animate-hero-word pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center select-none sm:top-2 md:translate-x-10"
                  >
                    <span
                      className={`font-display-chunky text-center text-[13vw] leading-none font-bold tracking-[0.06em] whitespace-nowrap transition-colors duration-300 sm:text-[92px] md:text-[116px] lg:text-[128px] ${heroTheme.wordColor}`}
                    >
                      {heroTheme.displayLine}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-20 z-[15] overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:bottom-28"
                  >
                    <div
                      className={`ribbon-container pointer-events-auto -mx-2 -rotate-2 overflow-hidden rounded-full border py-2 backdrop-blur-md transition-colors duration-300 ${heroTheme.ribbonBg}`}
                    >
                      <div className="animate-ribbon-track">
                        {[0, 1].map((dup) => (
                          <div
                            key={dup}
                            className="flex shrink-0 items-center gap-6 px-4 text-xs font-semibold sm:text-sm"
                          >
                            {RIBBON_ITEMS.map((label) => (
                              <span
                                key={`${dup}-${label}`}
                                className="inline-flex items-center gap-2 whitespace-nowrap"
                              >
                                <PawPrint className="h-3.5 w-3.5 shrink-0 opacity-75" />
                                {label}
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="z-20 hidden md:absolute md:top-24 md:left-0 md:block md:w-72 md:text-left">
                    <p className="text-xs font-bold tracking-wider text-aqua-deep uppercase">
                      โรงแรมสัตว์เลี้ยงสุดพิเศษ
                    </p>
                    <h1 className="mt-2 text-3xl leading-snug font-bold text-ink lg:text-4xl">
                      ฝากน้องไว้
                      <br />
                      อุ่นใจเหมือนอยู่บ้าน
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{HERO_SUBTITLE}</p>
                  </div>

                  <div className="relative z-20 mx-auto mt-10 w-[250px] sm:mt-14 sm:w-[355px] md:mt-16 md:w-[405px] md:translate-x-10">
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

                <div className="glass-panel-strong relative z-30 mx-auto -mt-8 max-w-4xl rounded-3xl p-4 sm:-mt-14 sm:p-6">
                  <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="min-w-0 lg:col-span-4">
                      <span className="mb-1.5 block text-xs font-semibold text-muted">
                        ประเภทสัตว์เลี้ยง
                      </span>
                      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/85 p-1">
                        {(
                          [
                            { id: 'all', label: 'ทั้งหมด', icon: PawPrint },
                            { id: 'dog', label: 'สุนัข', icon: Dog },
                            { id: 'cat', label: 'แมว', icon: Cat },
                          ] as const
                        ).map((opt) => {
                          const Icon = opt.icon
                          const active = speciesFilter === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSpeciesFilter(opt.id)}
                              className={`flex min-w-0 items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-aqua ${active ? 'bg-white text-coral shadow-xs' : 'text-muted hover:text-ink'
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
                      <span className="mb-1.5 flex items-center justify-between gap-1 text-xs font-semibold text-muted">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-aqua" />
                          วันเช็กอิน
                        </span>
                        <span className="font-normal text-aqua-deep">
                          {formatThaiDate(checkIn)}
                        </span>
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
                      <span className="mb-1.5 flex items-center justify-between gap-1 text-xs font-semibold text-muted">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-coral" />
                          วันเช็กเอาท์ ({nights} คืน)
                        </span>
                        <span className="font-normal text-coral">{formatThaiDate(checkOut)}</span>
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
                        onClick={() => navigateToSection('rooms')}
                        className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-coral px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-coral/25 transition hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
                      >
                        เช็กห้องว่าง
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    </div>
                  </div>

                  {dateNotice && (
                    <p
                      role="status"
                      className="mt-3 flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                      {dateNotice}
                    </p>
                  )}
                </div>
              </section>

              <section className="group relative mt-6 overflow-hidden border-y border-sand/70 bg-gradient-to-r from-[#e5f5fa]/85 via-[#fcfbf8] to-[#fff1e6]/85 sm:mt-10">
                {/* Soft atmospheric light & subtle depth watermark */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-white/80 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 right-12 h-72 w-72 rounded-full bg-[#fed7aa]/40 blur-3xl"
                />

                <ScrollReveal className="relative mx-auto max-w-6xl px-4 py-12 pb-52 sm:py-16 sm:pb-16 lg:py-20">
                  <span
                    aria-hidden="true"
                    className="font-display-chunky pointer-events-none absolute -bottom-3 left-4 hidden select-none text-[96px] leading-none font-bold tracking-tight text-aqua-deep/[0.045] lg:block"
                  >
                    SAFE STAY
                  </span>

                  <div className="relative z-10 grid grid-cols-1 items-center gap-10 sm:pr-48 md:pr-56 lg:grid-cols-12 lg:gap-10 lg:pr-60 xl:pr-56 2xl:pr-28">
                    {/* Left column: Open editorial headline, typographic metrics & actions */}
                    <div className="lg:col-span-6">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-aqua-deep">
                        <ShieldCheck className="h-4 w-4" />
                        มาตรฐานความปลอดภัยก่อนเข้าพัก
                      </p>
                      <h2 className="mt-3 text-2xl leading-snug font-bold text-ink sm:text-3xl lg:text-[32px]">
                        ดูแลน้องอย่างใส่ใจในพื้นที่ที่ออกแบบเพื่อความสบายใจของสัตว์เลี้ยง
                      </h2>
                      <p className="mt-3.5 text-sm leading-relaxed text-muted">
                        คัดกรองสุขภาพและวัคซีนก่อนเข้าพักทุกตัว พร้อมจัดโซนพักผ่อนให้เงียบสงบ ฆ่าเชื้อด้วยน้ำยาปลอดภัยต่อสัตว์ทุกวัน เพื่อให้น้องปรับตัวได้ไวตั้งแต่วันแรก
                      </p>

                      {/* Editorial metric strip — open typography with hairlines, no boxes */}
                      <dl className="mt-6 grid grid-cols-3 divide-x divide-ink/10 border-y border-ink/10 py-4">
                        <div className="pr-3">
                          <dt className="font-display-chunky text-lg font-bold text-ink sm:text-xl">
                            24–25°C
                          </dt>
                          <dd className="mt-0.5 text-[11px] leading-snug text-muted">
                            คุมอุณหภูมิห้องตลอดวัน
                          </dd>
                        </div>
                        <div className="px-3">
                          <dt className="font-display-chunky text-lg font-bold text-coral sm:text-xl">
                            100%
                          </dt>
                          <dd className="mt-0.5 text-[11px] leading-snug text-muted">
                            แยกอาคารสุนัข–แมว
                          </dd>
                        </div>
                        <div className="pl-3">
                          <dt className="font-display-chunky text-lg font-bold text-aqua-deep sm:text-xl">
                            24 ชม.
                          </dt>
                          <dd className="mt-0.5 text-[11px] leading-snug text-muted">
                            สัตวแพทย์คู่สัญญา
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSpeciesFilter('cat')
                            navigateToSection('rooms')
                          }}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-aqua px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-aqua/25 transition hover:bg-aqua-deep sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
                        >
                          ดูห้องเฉพาะน้องแมว
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <Link
                          to="/my-pets"
                          className="group/link inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition hover:text-aqua-deep hover:decoration-aqua-deep sm:text-sm focus-visible:outline-2 focus-visible:outline-aqua"
                        >
                          บันทึกประวัติวัคซีนล่วงหน้า
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5" />
                        </Link>
                      </div>
                    </div>

                    {/* Middle-right column: Open numbered editorial list — zero cards or icon boxes */}
                    <ol className="divide-y divide-ink/10 lg:col-span-6">
                      <li className="flex items-baseline gap-4 pb-5">
                        <span className="font-display-chunky shrink-0 text-2xl font-bold text-aqua/75">
                          01
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-ink sm:text-base">
                            ตรวจสมุดวัคซีนและป้องกันเห็บหมัดครบทุกตัว
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                            ตรวจสอบประวัติวัคซีนรวม พิษสุนัขบ้า และการหยดยาป้องกันเห็บหมัดก่อนเช็กอินทุกครั้ง เพื่อความปลอดภัยของน้องทุกห้อง
                          </p>
                        </div>
                      </li>

                      <li className="flex items-baseline gap-4 py-5">
                        <span className="font-display-chunky shrink-0 text-2xl font-bold text-coral/75">
                          02
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-ink sm:text-base">
                            แยกอาคารสุนัขและแมวออกจากกันเด็ดขาด
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                            แยกโซนพักผ่อนและระบบหมุนเวียนอากาศชัดเจน ลดเสียงเห่าและกลิ่นรบกวนให้น้องแมวและน้องหมาพักผ่อนได้เต็มที่
                          </p>
                        </div>
                      </li>

                      <li className="flex items-baseline gap-4 pt-5">
                        <span className="font-display-chunky shrink-0 text-2xl font-bold text-emerald-600/75">
                          03
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-ink sm:text-base">
                            คลินิกสัตวแพทย์คู่สัญญาพร้อมดูแล 24 ชม.
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                            พี่เลี้ยงสังเกตอาการใกล้ชิดทุกวัน และพร้อมประสานงานคลินิกใกล้ร้านทันทีหากน้องมีอาการผิดปกติ
                          </p>
                        </div>
                      </li>
                    </ol>
                  </div>
                </ScrollReveal>

                <div className="pointer-events-none absolute right-0 bottom-0 z-20 w-32 transition-transform duration-500 ease-out group-hover:-translate-x-2.5 group-hover:-rotate-2 sm:w-44 md:w-52 lg:w-56 xl:w-[276px]">
                  <img
                    src="/images/peeking-cat.png"
                    alt="น้องแมวบริติชชอร์ตแฮร์ชะโงกหน้าจากขอบฝั่งขวา"
                    width={761}
                    height={1400}
                    className="h-auto w-full drop-shadow-[-12px_10px_22px_rgba(15,23,42,0.16)]"
                  />
                </div>
              </section>

              <section
                id="rooms"
                className="scroll-mt-24 mx-auto max-w-6xl px-4 py-10 sm:scroll-mt-28 sm:py-16"
              >
                <ScrollReveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                  <div>
                    <h2
                      ref={roomsHeadingRef}
                      tabIndex={-1}
                      className="text-2xl leading-snug font-bold text-ink outline-none sm:text-3xl"
                    >
                      ห้องพักและอัตราค่าบริการ
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      ราคาประเมินสำหรับ{' '}
                      <strong className="text-ink">
                        {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ({nights} คืน)
                      </strong>{' '}
                      • อัตราเหมาต่อห้อง
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 md:items-end">
                    <div className="inline-flex items-center gap-5 border-b border-ink/10">
                      {(
                        [
                          { id: 'all', label: `ทั้งหมด (${tabCounts.all})` },
                          { id: 'dog', label: `โซนสุนัข (${tabCounts.dog})` },
                          { id: 'cat', label: `โซนแมว (${tabCounts.cat})` },
                        ] as const
                      ).map((tab) => {
                        const active = speciesFilter === tab.id
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSpeciesFilter(tab.id)}
                            className={`-mb-px border-b-2 pb-2 text-xs font-semibold whitespace-nowrap transition sm:text-sm focus-visible:outline-2 focus-visible:outline-aqua ${active
                              ? 'border-ink text-ink'
                              : 'border-transparent text-muted hover:text-ink'
                              }`}
                          >
                            {tab.label}
                          </button>
                        )
                      })}
                    </div>

                    <div className="no-scrollbar inline-flex max-w-full items-center gap-1.5 overflow-x-auto">
                      <span className="inline-flex items-center gap-1 pr-1 text-xs font-medium whitespace-nowrap text-muted">
                        <Users className="h-3.5 w-3.5 text-aqua-deep" />
                        จำนวน:
                      </span>
                      {[
                        { count: 0, label: 'ไม่จำกัด' },
                        { count: 1, label: '1 ตัว' },
                        { count: 2, label: '2 ตัว' },
                        { count: 3, label: '3 ตัว' },
                      ].map((opt) => {
                        const active = petCountFilter === opt.count
                        return (
                          <button
                            key={opt.count}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setPetCountFilter(opt.count)}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-aqua ${active
                              ? 'bg-sky text-aqua-deep'
                              : 'text-muted hover:bg-ink/5 hover:text-ink'
                              }`}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </ScrollReveal>

                {noMatchingCapacity && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 sm:text-sm">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <span>
                        ห้องพักในโซนนี้รองรับได้สูงสุด{' '}
                        <strong>
                          {Math.max(...filteredRooms.map((r) => r.maxPets))} ตัว/ห้อง
                        </strong>{' '}
                        — สำหรับ {petCountFilter} ตัว แนะนำจอง 2 ห้องติดกัน หรือทัก LINE ให้พี่เลี้ยงช่วยจัดห้องให้ได้เลยครับ
                      </span>
                    </div>
                    <a
                      href="https://line.me/R/ti/p/@pawstay"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-line px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-95"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      ปรึกษาผ่าน LINE @pawstay
                    </a>
                  </div>
                )}

                <div
                  className={`mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 ${filteredRooms.length <= 2
                    ? 'mx-auto max-w-4xl lg:grid-cols-2'
                    : 'lg:grid-cols-4'
                    }`}
                >
                  {filteredRooms.map((room, index) => {
                    const estimated = room.pricePerNight * nights
                    const helperActive = petCountFilter > 0
                    const isRecommended = helperActive && room.maxPets >= petCountFilter
                    const isTooSmall = helperActive && room.maxPets < petCountFilter
                    const isSoldOut = room.availableCount <= 0

                    return (
                      <ScrollReveal key={room.id} delay={index * 45} className="flex min-w-0">
                        <article
                          className={`group flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg ${isRecommended
                            ? 'border-aqua ring-2 ring-aqua/25'
                            : isTooSmall
                              ? 'border-sand opacity-60 hover:opacity-90'
                              : 'border-sand'
                            }`}
                        >
                          <div>
                            <Link
                              to={`/rooms/${encodeURIComponent(room.id)}`}
                              aria-label={`ดูรายละเอียดเพิ่มเติมของ${room.name}`}
                              className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-aqua"
                            >
                              <PetImage
                                src={room.image}
                                alt={room.imageAlt}
                                species={room.species}
                                width={1200}
                                height={900}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                              />
                              <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                                <span className="glass-panel-strong inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-ink">
                                  {room.species === 'cat' ? (
                                    <Cat className="h-3 w-3 text-aqua-deep" />
                                  ) : (
                                    <Dog className="h-3 w-3 text-coral" />
                                  )}
                                  {room.badge}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${isSoldOut
                                    ? 'bg-slate-700 text-white'
                                    : 'bg-emerald-600/95 text-white'
                                    }`}
                                >
                                  {isSoldOut ? 'เต็มแล้ว' : `ว่าง ${room.availableCount}`}
                                </span>
                              </div>
                            </Link>

                            <div className="p-4 pb-3">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <p className="text-[11px] font-semibold text-aqua-deep">
                                  {room.speciesLabel}
                                </p>
                                {isRecommended && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 text-[10px] font-bold text-aqua-deep">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    เหมาะกับ {petCountFilter} ตัว
                                  </span>
                                )}
                                {isTooSmall && (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                    รองรับไม่เกิน {room.maxPets} ตัว
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-1 text-base leading-snug font-bold text-ink">
                                <Link
                                  to={`/rooms/${encodeURIComponent(room.id)}`}
                                  className="transition hover:text-aqua-deep focus-visible:outline-2 focus-visible:outline-aqua"
                                >
                                  {room.name}
                                </Link>
                              </h3>
                              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                                {room.description}
                              </p>

                              <p className="mt-3 text-[11px] font-medium text-muted">
                                {room.size} · สูงสุด {room.maxPets} ตัว/ห้อง
                              </p>
                            </div>
                          </div>

                          <div className="mx-4 mb-4 flex items-end justify-between gap-2 border-t border-slate-100 pt-3">
                            <div className="min-w-0">
                              <p className="text-[11px] text-muted">
                                ฿{room.pricePerNight.toLocaleString()} / ห้อง / คืน
                              </p>
                              <p className="text-base font-bold tabular-nums text-coral">
                                ฿{estimated.toLocaleString()}
                                <span className="ml-1 text-[11px] font-normal text-muted">
                                  / {nights} คืน
                                </span>
                              </p>
                            </div>

                            <Link
                              to={`/rooms/${encodeURIComponent(room.id)}`}
                              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-xs font-semibold text-white transition hover:bg-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
                            >
                              อ่านเพิ่มเติม
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </article>
                      </ScrollReveal>
                    )
                  })}
                </div>
              </section>

              <CareUpdatesPoster checkIn={checkIn} />

              <section
                id="how-it-works"
                className="scroll-mt-24 mx-auto max-w-6xl px-4 py-10 sm:scroll-mt-28 sm:py-16"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                  <ScrollReveal className="lg:col-span-5">
                    <h2 className="text-2xl leading-snug font-bold text-ink sm:text-3xl">
                      ขั้นตอนการจองและเตรียมตัวก่อนเข้าพัก
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      เราออกแบบขั้นตอนให้ไม่ยุ่งยาก เพื่อให้น้องปรับตัวเข้ากับห้องพักใหม่ได้อย่างราบรื่นตั้งแต่วันแรก
                    </p>

                    <div className="mt-8 border-t border-ink/10 pt-6">
                      <p className="text-sm font-bold text-ink">สิ่งที่ต้องเตรียมมาในวันส่งน้อง</p>
                      <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted sm:text-sm">
                        <li className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-aqua-deep" />
                          <span>สมุดวัคซีนตัวจริง หรือภาพถ่ายหน้าประวัติวัคซีนล่าสุด</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-aqua-deep" />
                          <span>อาหารประจำตัวของน้อง (ช่วยลดอาการท้องเสียจากการเปลี่ยนอาหาร)</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-aqua-deep" />
                          <span>เวลารับ–ส่งน้อง (เช็กอิน / เช็กเอาท์): 10:00–18:00 น. ทุกวัน</span>
                        </li>
                      </ul>
                    </div>
                  </ScrollReveal>

                  <div className="relative lg:col-span-7">
                    <ol className="relative">
                      {TIMELINE_STEPS.map((item, idx, arr) => {
                        const Icon = item.icon
                        const isLast = idx === arr.length - 1
                        return (
                          <ScrollReveal
                            as="li"
                            key={item.step}
                            delay={idx * 45}
                            className={`group relative pl-10 sm:pl-12 ${isLast ? 'pb-0' : 'pb-7 sm:pb-8'}`}
                          >
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute top-[24px] -bottom-[24px] left-[11px] w-[2px] bg-gradient-to-b ${item.connectorClass}`}
                              />
                            )}

                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 left-0 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-cream"
                            >
                              <span
                                className={`h-3 w-3 rounded-full ring-4 transition-transform duration-300 group-hover:scale-125 ${item.dotClass}`}
                              />
                            </span>

                            <div
                              className={isLast ? '' : 'border-b border-ink/10 pb-7 sm:pb-8'}
                            >
                              <span
                                className={`font-display-chunky inline-flex items-center gap-1.5 text-xs font-bold tracking-wider ${item.labelClass}`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                ขั้นตอนที่ {item.step}
                              </span>
                              <h3 className="mt-1 text-base font-bold text-ink sm:text-lg">
                                {item.title}
                              </h3>
                              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                                {item.desc}
                              </p>
                            </div>
                          </ScrollReveal>
                        )
                      })}
                    </ol>
                  </div>
                </div>
              </section>

              <section
                id="faq"
                aria-labelledby="faq-heading"
                className="scroll-mt-24 mx-auto max-w-4xl px-4 py-10 pb-20 sm:scroll-mt-28"
              >
                <ScrollReveal className="text-center">
                  <h2 id="faq-heading" className="text-2xl font-bold text-ink sm:text-3xl">
                    คำถามที่พบบ่อย
                  </h2>
                  <div className="mt-5 flex justify-center">
                    <div
                      role="tablist"
                      aria-label="หมวดหมู่คำถามที่พบบ่อย"
                      className="no-scrollbar inline-flex max-w-full items-center gap-6 overflow-x-auto border-b border-ink/10 px-1"
                    >
                      {FAQ_CATEGORIES.map((cat) => {
                        const active = faqCategory === cat.id
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setFaqCategory(cat.id)}
                            className={`-mb-px border-b-2 pb-2.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm focus-visible:outline-2 focus-visible:outline-aqua ${active
                              ? 'border-ink text-ink'
                              : 'border-transparent text-muted hover:text-ink'
                              }`}
                          >
                            {cat.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </ScrollReveal>

                <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
                  {filteredFaqItems.map((item, idx) => (
                    <ScrollReveal key={item.q} delay={idx * 35}>
                      <details className="faq-details group py-5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-ink transition hover:text-aqua-deep sm:text-base">
                          <span>{item.q}</span>
                          <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-open:rotate-180 group-open:text-aqua-deep" />
                        </summary>
                        <p className="mt-3 max-w-2xl pr-6 text-sm leading-relaxed text-muted">
                          {item.a}
                        </p>
                      </details>
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            </main>
          }
        />

        <Route
          path="/rooms/:roomId"
          element={
            <Suspense
              fallback={
                <PetLoadingScreen
                  pet="duo"
                  variant="section"
                  message="กำลังเปิดรายละเอียดห้องพัก..."
                  submessage="กำลังโหลดภาพห้องพักและอัตราค่าบริการ"
                />
              }
            >
              <RoomDetailRoute
                onBookRoom={openBookingForRoom}
                onGoRooms={() => navigateToSection('rooms')}
              />
            </Suspense>
          }
        />

        <Route
          path="/my-pets"
          element={
            <Suspense
              fallback={
                <PetLoadingScreen
                  pet="cat"
                  variant="section"
                  message="กำลังโหลดข้อมูลสัตว์เลี้ยงของคุณ..."
                  submessage="ดึงประวัติวัคซีนและโปรไฟล์น้องจากระบบ"
                />
              }
            >
              <MyPetsPage />
            </Suspense>
          }
        />

        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <PetLoadingScreen
                  pet="dog"
                  variant="section"
                  message="กำลังเปิดระบบจัดการหลังบ้าน..."
                  submessage="กำลังโหลดรายการจองและตารางดูแลประจำวัน"
                />
              }
            >
              <AdminPortalPage />
            </Suspense>
          }
        />

        <Route path="*" element={<NotFoundView onGoRooms={() => navigateToSection('rooms')} />} />
      </Routes>

      {/* Complete Brand Footer */}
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
                <button type="button" onClick={() => navigateToSection('rooms')} className="hover:text-ink">
                  ห้องพักและอัตราค่าบริการ
                </button>
              </li>
              <li>
                <Link to="/my-pets" className="hover:text-ink">
                  โปรไฟล์สัตว์เลี้ยงของฉัน
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateToSection('how-it-works')}
                  className="hover:text-ink"
                >
                  ขั้นตอนการจองและการเตรียมตัว
                </button>
              </li>
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1 font-medium text-aqua-deep hover:underline">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  เข้าสู่ระบบผู้ดูแลร้าน (Admin)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">เวลาทำการ &amp; ที่ตั้ง</p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua-deep" />
                <span>เปิดให้บริการทุกวัน 09:00–19:00 น. (รับ–ส่งน้อง 10:00–18:00 น.)</span>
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
              <li>
                <a
                  href="tel:020000000"
                  className="inline-flex items-center gap-2 transition hover:text-ink"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-aqua-deep" />
                  <span>โทรศัพท์: 02-000-0000</span>
                </a>
              </li>
              <li>
                <a
                  href="https://line.me/R/ti/p/@pawstay"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-ink"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-line" />
                  <span>LINE ของร้าน: @pawstay</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 px-4 pt-5 pb-24 text-center text-xs text-muted sm:pb-6">
          © {new Date().getFullYear()} PawStay Pet Hotel • บริการรับฝากเลี้ยงสุนัขและแมว
        </div>
      </footer>

      {!isAdminRoute && (
        <div
          className={`no-print fixed right-4 bottom-5 z-40 transition-all duration-300 sm:right-6 sm:bottom-6 ${isRoomDetail ? 'hidden lg:block' : ''
            } ${showFloatingLine
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-4 opacity-0'
            }`}
        >
          <a
            href="https://line.me/R/ti/p/@pawstay"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="เปิดแชทสอบถามทาง LINE ของร้าน @pawstay"
            className="group inline-flex items-center gap-2 rounded-full bg-line px-4 py-3 text-xs font-semibold text-white shadow-xl shadow-emerald-600/30 transition hover:-translate-y-0.5 hover:brightness-95 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
          >
            <MessageCircle className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:h-5 sm:w-5" />
            <span className="hidden sm:inline">สอบถาม LINE</span>
          </a>
        </div>
      )}

      <BookingModal
        room={selectedRoom}
        initialAddons={bookingAddons}
        savedPets={activePets}
        checkIn={checkIn}
        checkOut={checkOut}
        connectedLineUser={connectedLineUser}
        onDatesChange={handleDatesChange}
        onBookingCreated={(record) => void createBooking(record)}
        onOpenBookings={() => setMyBookingsOpen(true)}
        onClose={() => setSelectedRoom(null)}
      />

      <MyBookingsDrawer
        open={myBookingsOpen}
        bookings={bookings}
        onClose={() => setMyBookingsOpen(false)}
        onAdvanceStatus={handleAdvanceBookingStatus}
        onDeleteBooking={deleteBooking}
        onCreateDemoBooking={handleCreateDemoBooking}
        onExploreRooms={() => navigateToSection('rooms')}
      />
    </div>
  )
}
