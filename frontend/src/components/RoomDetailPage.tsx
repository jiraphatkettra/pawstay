import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Cat,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dog,
  Expand,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Users,
  Wind,
  X,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import AnimatedNumber from './AnimatedNumber'
import DayNightToggle from './DayNightToggle'
import ThaiDateInput from './ThaiDateInput'
import {
  ADDON_SERVICES,
  calcAddonCost,
  calcAddonsTotal,
  getAddonForSpecies,
} from '../data/rooms'
import type { RoomType } from '../types/petshop'
import { addDays, calcNights, formatThaiDate } from '../utils/dates'

const ROOM_NIGHT_IMAGES: Record<string, string> = {
  'cat-condo-glass': '/images/rooms/cat-sky-condo-night.jpg',
  'dog-cozy-suite': '/images/rooms/dog-cozy-suite-night.jpg',
  'dog-family-villa': '/images/rooms/dog-family-villa-night.jpg',
  'cat-vip-lounge': '/images/rooms/cat-vip-lounge-night.jpg',
}

interface RoomHotspot {
  id: string
  x: number
  y: number
  title: string
  angleImage: string
  angleNightImage: string
  angleAlt: string
}

const ROOM_HOTSPOTS: Record<string, readonly RoomHotspot[]> = {
  'cat-condo-glass': [
    {
      id: 'glass-door',
      x: 28,
      y: 26,
      title: 'ประตูกระจก',
      angleImage: '/images/rooms/angles/cat-condo-door.jpg',
      angleNightImage: '/images/rooms/angles/cat-condo-door-night.jpg',
      angleAlt: 'มุมใกล้ประตูกระจกนิรภัยไร้ขอบ บานพับ และมือจับทองเหลืองของห้องคอนโดแมว',
    },
    {
      id: 'oak-steps',
      x: 34,
      y: 50,
      title: 'ชั้นปีนป่ายไม้โอ๊ค',
      angleImage: '/images/rooms/angles/cat-condo-steps.jpg',
      angleNightImage: '/images/rooms/angles/cat-condo-steps-night.jpg',
      angleAlt: 'มุมใกล้บันไดไม้โอ๊คแท้และบ้านกล่องซ่อนตัว 2 ช่องภายในคอนโดแมว',
    },
    {
      id: 'cat-bed',
      x: 45,
      y: 59,
      title: 'เบาะนอน',
      angleImage: '/images/rooms/angles/cat-condo-bed.jpg',
      angleNightImage: '/images/rooms/angles/cat-condo-bed-night.jpg',
      angleAlt: 'มุมใกล้เบาะนอนผ้าลินินนุ่มบนชั้นไม้โอ๊คพร้อมน้องแมวนอนพักสบาย',
    },
    {
      id: 'condo-interior',
      x: 56,
      y: 38,
      title: 'เสาฝนเล็บ',
      angleImage: '/images/rooms/angles/cat-condo-interior.jpg',
      angleNightImage: '/images/rooms/angles/cat-condo-interior-night.jpg',
      angleAlt: 'มุมมองภายในห้องคอนโดแมวพร้อมเสาฝนเล็บเชือกป่านสูงจรดเพดานและกล่องซ่อนตัว',
    },
    {
      id: 'window-light',
      x: 68,
      y: 44,
      title: 'หน้าต่างชมสวน',
      angleImage: '/images/rooms/angles/cat-condo-window.jpg',
      angleNightImage: '/images/rooms/angles/cat-condo-window-night.jpg',
      angleAlt: 'มุมมองจากภายในห้องคอนโดแมวมองออกไปเห็นวิวสวนต้นไม้เขียวรับแสงธรรมชาติ',
    },
  ],
  'dog-cozy-suite': [
    {
      id: 'suite-door',
      x: 20,
      y: 56,
      title: 'ประตูกระจกโปร่ง',
      angleImage: '/images/rooms/angles/dog-suite-door.jpg',
      angleNightImage: '/images/rooms/angles/dog-suite-door-night.jpg',
      angleAlt: 'มุมใกล้ประตูกระจกโปร่งพร้อมกลอนล็อกสเตนเลสและโถงทางเดินห้องแอร์สุนัข',
    },
    {
      id: 'suite-bowls',
      x: 43,
      y: 74,
      title: 'ชามอาหาร & สายจูง',
      angleImage: '/images/rooms/angles/dog-suite-bowls.jpg',
      angleNightImage: '/images/rooms/angles/dog-suite-bowls-night.jpg',
      angleAlt: 'มุมใกล้ชามอาหารและชามน้ำเซรามิกบนถาดรองพื้นพร้อมราวไม้แขวนสายจูง',
    },
    {
      id: 'suite-bed',
      x: 70,
      y: 72,
      title: 'เบาะนอน',
      angleImage: '/images/rooms/angles/dog-suite-bed.jpg',
      angleNightImage: '/images/rooms/angles/dog-suite-bed-night.jpg',
      angleAlt: 'มุมใกล้เบาะนอนหนานุ่มพร้อมผ้าห่มพับเรียบร้อยและตะกร้าของเล่นเชือกถัก',
    },
    {
      id: 'suite-window',
      x: 84,
      y: 34,
      title: 'หน้าต่างรับแสง',
      angleImage: '/images/rooms/angles/dog-suite-window.jpg',
      angleNightImage: '/images/rooms/angles/dog-suite-window-night.jpg',
      angleAlt: 'มุมมองตรงหน้าต่างบานเลื่อนกรอบขาวและชั้นไม้ต้นไม้พร้อมวิวสวนด้านนอก',
    },
  ],
  'dog-family-villa': [
    {
      id: 'garden-door',
      x: 18,
      y: 43,
      title: 'ทางเชื่อมสนามหญ้า',
      angleImage: '/images/rooms/angles/dog-villa-garden.jpg',
      angleNightImage: '/images/rooms/angles/dog-villa-garden-night.jpg',
      angleAlt: 'มุมมองจากห้องวิลล่าสุนัขมองออกไปเห็นทางเดินเชื่อมสนามหญ้าส่วนตัว',
    },
    {
      id: 'villa-beds',
      x: 56,
      y: 70,
      title: 'เบาะนอนคู่',
      angleImage: '/images/rooms/angles/dog-villa-beds.jpg',
      angleNightImage: '/images/rooms/angles/dog-villa-beds-night.jpg',
      angleAlt: 'มุมใกล้เบาะนอนคู่ขนาดใหญ่สีเขียวเซจและสีครีมบนพรมป่านถักพร้อมของเล่น',
    },
    {
      id: 'villa-ramp',
      x: 69,
      y: 59,
      title: 'ทางลาดไม้ & โพรงนอน',
      angleImage: '/images/rooms/angles/dog-villa-ramp.jpg',
      angleNightImage: '/images/rooms/angles/dog-villa-ramp-night.jpg',
      angleAlt: 'มุมใกล้ทางลาดไม้กันลื่น โพรงซ่อนตัว ม้านั่งไม้โอ๊ค และชามอาหารยกสูง',
    },
  ],
  'cat-vip-lounge': [
    {
      id: 'garden-window',
      x: 25,
      y: 40,
      title: 'หน้าต่างชมสวน',
      angleImage: '/images/rooms/angles/cat-lounge-garden.jpg',
      angleNightImage: '/images/rooms/angles/cat-lounge-garden-night.jpg',
      angleAlt: 'มุมมองริมหน้าต่างห้องสูทแมวมองออกไปเห็นสวนเขียวร่มรื่นและน้องแมวนอนอาบแดด',
    },
    {
      id: 'lounge-fountain',
      x: 34,
      y: 84,
      title: 'น้ำพุแมวเซรามิก',
      angleImage: '/images/rooms/angles/cat-lounge-fountain.jpg',
      angleNightImage: '/images/rooms/angles/cat-lounge-fountain-night.jpg',
      angleAlt: 'มุมใกล้น้ำพุแมวเซรามิกบนโต๊ะหินชนวนสีเข้มพร้อมชามอาหารขนาดเล็ก',
    },
    {
      id: 'lounge-tree',
      x: 76,
      y: 44,
      title: 'คอนโดไม้ธรรมชาติ',
      angleImage: '/images/rooms/angles/cat-lounge-tree.jpg',
      angleNightImage: '/images/rooms/angles/cat-lounge-tree-night.jpg',
      angleAlt: 'มุมกล้องตรงเข้าหาคอนโดกิ่งไม้ธรรมชาติพร้อมน้องแมวลายสลิดและสะพานไม้ติดผนัง',
    },
  ],
}

type SceneTransitionMode = 'sweep-ltr' | 'sweep-rtl' | 'zoom-in' | 'zoom-out'

interface OutgoingScene {
  src: string
  alt: string
  mode: SceneTransitionMode
  originX: number
  originY: number
  key: number
}

interface RoomDetailPageProps {
  room: RoomType
  allRooms: RoomType[]
  checkIn: string
  checkOut: string
  todayStr: string
  onDatesChange: (nextIn: string, nextOut: string) => void
  onBack: () => void
  onSelectOtherRoom: (roomId: string) => void
  onBookRoom: (room: RoomType, addons?: string[]) => void
  headingRef: RefObject<HTMLHeadingElement | null>
}

export default function RoomDetailPage({
  room,
  allRooms,
  checkIn,
  checkOut,
  todayStr,
  onDatesChange,
  onBack,
  onSelectOtherRoom,
  onBookRoom,
  headingRef,
}: RoomDetailPageProps) {
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [isNightMode, setIsNightMode] = useState(false)
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null)
  const [focusedSpotId, setFocusedSpotId] = useState<string | null>(null)
  const [enterMode, setEnterMode] = useState<SceneTransitionMode | null>(null)
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 })
  const [outgoingScene, setOutgoingScene] = useState<OutgoingScene | null>(null)
  const [sceneKey, setSceneKey] = useState<number>(0)
  const transitionSeqRef = useRef<number>(0)
  const clearTimerRef = useRef<number | undefined>(undefined)
  const lightboxRef = useRef<HTMLDialogElement | null>(null)

  const hotspots = ROOM_HOTSPOTS[room.id] ?? []
  const visibleHotspots = hotspots
  const nightImage = ROOM_NIGHT_IMAGES[room.id] ?? null
  const focusedSpotIndex = visibleHotspots.findIndex((s) => s.id === focusedSpotId)
  const focusedSpot = hotspots.find((s) => s.id === focusedSpotId) ?? null

  const getSpotDaySrc = (spot: RoomHotspot) => spot.angleImage
  const getSpotNightSrc = (spot: RoomHotspot) => spot.angleNightImage

  useEffect(() => {
    setSelectedAddons([])
    setLightboxOpen(false)
    setIsNightMode(false)
    setHoveredHotspotId(null)
    setFocusedSpotId(null)
    setOutgoingScene(null)
    setEnterMode(null)
    setZoomOrigin({ x: 50, y: 50 })
  }, [room.id])

  // Preload daytime & nighttime alternate-angle photos for instant, stutter-free transitions
  useEffect(() => {
    if (nightImage) {
      const preloadNightRoom = new Image()
      preloadNightRoom.src = nightImage
    }
    hotspots.forEach((spot) => {
      if (spot.angleImage) {
        const preloadDay = new Image()
        preloadDay.src = spot.angleImage
      }
      if (spot.angleNightImage) {
        const preloadNight = new Image()
        preloadNight.src = spot.angleNightImage
      }
    })
  }, [hotspots, nightImage])

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current)
    }
  }, [])

  const runSceneTransition = (
    nextSpot: RoomHotspot | null,
    mode: SceneTransitionMode,
    origin: { x: number; y: number } = { x: 50, y: 50 },
  ) => {
    const currentSrc = focusedSpot
      ? (isNightMode ? getSpotNightSrc(focusedSpot) : null) ?? getSpotDaySrc(focusedSpot)
      : isNightMode && nightImage
        ? nightImage
        : room.image
    const currentAlt = focusedSpot ? focusedSpot.angleAlt : room.imageAlt

    transitionSeqRef.current += 1
    const seq = transitionSeqRef.current

    setOutgoingScene({
      src: currentSrc,
      alt: currentAlt,
      mode,
      originX: origin.x,
      originY: origin.y,
      key: seq,
    })
    setEnterMode(mode)
    setZoomOrigin(origin)
    setSceneKey(seq)
    setHoveredHotspotId(null)
    setFocusedSpotId(nextSpot ? nextSpot.id : null)

    const cleanupMs = mode === 'zoom-in' || mode === 'zoom-out' ? 1160 : 1340
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current)
    clearTimerRef.current = window.setTimeout(() => {
      setOutgoingScene((curr) => (curr?.key === seq ? null : curr))
    }, cleanupMs)
  }

  // Click hotspot from overview: smooth optical blur-zoom into the exact hotspot coordinates
  const enterHotspotAngle = (spot: RoomHotspot) => {
    runSceneTransition(spot, 'zoom-in', { x: spot.x, y: spot.y })
  }

  // Sweep left or right between neighboring angles with smooth iPhone Duo progressive blur wave
  const panBetweenAngles = (step: -1 | 1) => {
    if (!focusedSpot || visibleHotspots.length < 2 || focusedSpotIndex < 0) return
    const nextIdx = (focusedSpotIndex + step + visibleHotspots.length) % visibleHotspots.length
    const nextSpot = visibleHotspots[nextIdx]
    if (!nextSpot) return
    runSceneTransition(nextSpot, step > 0 ? 'sweep-rtl' : 'sweep-ltr')
  }

  // Return smoothly from angle back to wide overview with reverse blur-zoom-out from current spot
  const exitHotspotAngle = () => {
    if (!focusedSpot) return
    runSceneTransition(null, 'zoom-out', { x: focusedSpot.x, y: focusedSpot.y })
  }

  // Keyboard support: Esc to return to overview, Left/Right arrows to pan around the room
  useEffect(() => {
    if (!focusedSpotId || lightboxOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitHotspotAngle()
      } else if (e.key === 'ArrowRight') {
        panBetweenAngles(1)
      } else if (e.key === 'ArrowLeft') {
        panBetweenAngles(-1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const handleToggleDayNight = () => {
    setIsNightMode((prev) => !prev)
  }

  useEffect(() => {
    const dialog = lightboxRef.current
    if (!dialog) return
    if (lightboxOpen && !dialog.open) {
      dialog.showModal()
    } else if (!lightboxOpen && dialog.open) {
      dialog.close()
    }
  }, [lightboxOpen])

  const nights = Math.max(1, calcNights(checkIn, checkOut))
  const roomSubtotal = room.pricePerNight * nights
  const addonsSubtotal = calcAddonsTotal(selectedAddons, nights, 1)
  const totalPrice = roomSubtotal + addonsSubtotal
  const isSoldOut = room.availableCount <= 0

  const otherRooms = useMemo(() => {
    return allRooms
      .filter((r) => r.id !== room.id)
      .sort((a, b) => {
        const aMatch = a.species === room.species ? 0 : 1
        const bMatch = b.species === room.species ? 0 : 1
        return aMatch - bMatch
      })
  }, [allRooms, room.id, room.species])

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:pt-8 lg:pb-20">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-sand bg-white/90 px-4 py-2 text-xs font-semibold text-ink shadow-xs transition hover:border-aqua hover:text-aqua-deep sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปดูห้องพักทั้งหมด
        </button>

        <nav aria-label="เส้นทางหน้า" className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
          <button type="button" onClick={onBack} className="transition hover:text-ink">
            หน้าหลัก
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={onBack} className="transition hover:text-ink">
            ห้องพัก
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">{room.name}</span>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <div
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-sand bg-slate-900 shadow-lg shadow-slate-900/5"
            style={{ viewTransitionName: 'room-hero' }}
          >
            {/* Active Scene Layer — blur-zoom from overview OR fixed-in-space iPhone Duo reveal between angles */}
            {focusedSpot ? (
              <div
                key={`scene-${focusedSpot.id}-${sceneKey}`}
                className={`relative h-full w-full overflow-hidden ${
                  enterMode === 'zoom-in'
                    ? 'animate-blur-zoom-in-angle'
                    : enterMode === 'sweep-rtl'
                      ? 'animate-duo-enter-rtl'
                      : 'animate-duo-enter-ltr'
                }`}
              >
                <img
                  src={getSpotDaySrc(focusedSpot)}
                  alt={focusedSpot.angleAlt}
                  width={1200}
                  height={900}
                  className="h-full w-full object-cover"
                />
                <img
                  src={getSpotNightSrc(focusedSpot)}
                  alt={`${focusedSpot.angleAlt} (โหมดหรี่ไฟนอน 21:00 น.)`}
                  width={1200}
                  height={900}
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-600 ease-out ${
                    isNightMode ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            ) : (
              <div
                key={`overview-${sceneKey}`}
                style={
                  enterMode === 'zoom-out'
                    ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                    : undefined
                }
                className={`relative h-full w-full ${
                  enterMode === 'zoom-out' ? 'animate-blur-zoom-in-overview' : ''
                }`}
              >
                {/* Daytime Room Photograph */}
                <img
                  src={room.image}
                  alt={room.imageAlt}
                  width={1200}
                  height={900}
                  className={`h-full w-full object-cover transition-[filter] duration-700 ease-out ${
                    isNightMode && !nightImage
                      ? 'brightness-[0.52] contrast-[1.08] saturate-[0.85] sepia-[0.22]'
                      : 'brightness-100'
                  }`}
                />

                {/* Pixel-aligned Nighttime Photograph */}
                {nightImage ? (
                  <img
                    src={nightImage}
                    alt={`${room.imageAlt} (บรรยากาศโหมดหรี่ไฟนอน 21:00 น.)`}
                    width={1200}
                    height={900}
                    className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-600 ease-out ${
                      isNightMode ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_24%,rgba(255,204,122,0.28)_0%,rgba(14,20,34,0.58)_74%)] transition-opacity duration-700 ease-out ${
                      isNightMode ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}
              </div>
            )}

            {/* Outgoing Scene Layer: Optical Blur-Zoom (Overview <-> Angle) OR iPhone Duo Blur-Wave Sweep (Angle <-> Angle) */}
            {outgoingScene && (
              <>
                <img
                  key={`out-${outgoingScene.key}`}
                  src={outgoingScene.src}
                  alt=""
                  aria-hidden="true"
                  width={1200}
                  height={900}
                  style={
                    outgoingScene.mode === 'zoom-in'
                      ? {
                          transformOrigin: `${outgoingScene.originX}% ${outgoingScene.originY}%`,
                        }
                      : undefined
                  }
                  className={`pointer-events-none absolute inset-0 z-10 h-full w-full object-cover ${
                    outgoingScene.mode === 'zoom-in'
                      ? 'animate-blur-zoom-out-to-spot'
                      : outgoingScene.mode === 'zoom-out'
                        ? 'animate-blur-zoom-out-angle'
                        : outgoingScene.mode === 'sweep-ltr'
                          ? 'duo-mask-ltr animate-duo-wipe-ltr'
                          : 'duo-mask-rtl animate-duo-wipe-rtl'
                  }`}
                />
                {(outgoingScene.mode === 'sweep-ltr' || outgoingScene.mode === 'sweep-rtl') && (
                  <div
                    key={`wave-${outgoingScene.key}`}
                    aria-hidden="true"
                    className={`duo-blur-curtain pointer-events-none absolute inset-y-0 left-0 z-20 w-[62%] ${
                      outgoingScene.mode === 'sweep-ltr'
                        ? 'animate-duo-wave-ltr'
                        : 'animate-duo-wave-rtl'
                    }`}
                  />
                )}
              </>
            )}

            {/* Left / Right Panoramic Pan Arrows when viewing an alternate angle */}
            {focusedSpot && visibleHotspots.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => panBetweenAngles(-1)}
                  aria-label="หมุนกล้องดูมุมทางซ้าย"
                  className="glass-panel-strong absolute top-1/2 left-2.5 z-30 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink transition hover:scale-105 hover:bg-white sm:left-3 sm:h-9 sm:w-9 focus-visible:outline-2 focus-visible:outline-aqua"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => panBetweenAngles(1)}
                  aria-label="หมุนกล้องดูมุมทางขวา"
                  className="glass-panel-strong absolute top-1/2 right-2.5 z-30 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink transition hover:scale-105 hover:bg-white sm:right-3 sm:h-9 sm:w-9 focus-visible:outline-2 focus-visible:outline-aqua"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Top-left HUD: Room Badge (Wide View) OR Back-to-Overview button (Angle View) */}
            <div className="absolute top-3.5 left-3.5 z-30 flex flex-wrap items-center gap-2">
              {focusedSpot ? (
                <button
                  type="button"
                  onClick={exitHotspotAngle}
                  className="animate-blur-in glass-panel-strong inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-ink transition hover:bg-white focus-visible:outline-2 focus-visible:outline-aqua"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-aqua-deep" />
                  กลับภาพรวมห้อง
                </button>
              ) : (
                <span className="glass-panel-strong pointer-events-none inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-ink">
                  {room.species === 'cat' ? (
                    <Cat className="h-3.5 w-3.5 text-aqua-deep" />
                  ) : (
                    <Dog className="h-3.5 w-3.5 text-coral" />
                  )}
                  {room.badge}
                </span>
              )}
            </div>

            {/* Top-right Floating Black & White Motion Day/Night Toggle */}
            <div className="absolute top-3.5 right-3.5 z-30">
              <DayNightToggle isNight={isNightMode} onToggle={handleToggleDayNight} />
            </div>

            {/* Interactive Room Viewpoint Dots (Daytime & Nighttime Wide View, shown after blur-zoom settles) */}
            {!focusedSpot &&
              !outgoingScene &&
              visibleHotspots.map((spot, idx) => {
                const isHovered = hoveredHotspotId === spot.id
                const horizAlign =
                  spot.x < 32
                    ? 'left-0 translate-x-0'
                    : spot.x > 68
                      ? 'right-0 translate-x-0'
                      : 'left-1/2 -translate-x-1/2'
                const vertPos = spot.y < 36 ? 'top-full mt-2.5' : 'bottom-full mb-2.5'

                return (
                  <div
                    key={spot.id}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                      isHovered ? 'z-30' : 'z-20'
                    }`}
                    onMouseEnter={() => setHoveredHotspotId(spot.id)}
                    onMouseLeave={() =>
                      setHoveredHotspotId((curr) => (curr === spot.id ? null : curr))
                    }
                  >
                    <button
                      type="button"
                      aria-label={`เดินเข้าไปดูมุม: ${spot.title}`}
                      onClick={() => enterHotspotAngle(spot)}
                      onFocus={() => setHoveredHotspotId(spot.id)}
                      onBlur={() =>
                        setHoveredHotspotId((curr) => (curr === spot.id ? null : curr))
                      }
                      style={
                        enterMode === 'zoom-out'
                          ? { animationDelay: `${idx * 55}ms` }
                          : undefined
                      }
                      className={`relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full sm:h-9 sm:w-9 focus-visible:outline-2 focus-visible:outline-white ${
                        enterMode === 'zoom-out' ? 'animate-hotspot-dot-in' : ''
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`animate-hotspot-ping absolute h-5 w-5 rounded-full ${
                          isNightMode ? 'bg-white/50' : 'bg-white/75'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className={`relative h-3 w-3 rounded-full border border-white/90 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.28)] ring-1 ring-ink/15 transition-transform duration-200 ${
                          isHovered ? 'scale-125 ring-ink/35' : 'hover:scale-110'
                        }`}
                      />
                    </button>

                    {isHovered && (
                      <div
                        role="tooltip"
                        className={`animate-blur-in pointer-events-none absolute inline-flex w-max max-w-[220px] items-center gap-1 whitespace-nowrap rounded-full border border-ink/10 bg-white/92 px-3 py-1.5 text-left text-ink shadow-[0_8px_20px_-6px_rgba(15,23,42,0.18)] backdrop-blur-md ${horizAlign} ${vertPos}`}
                      >
                        <span className="truncate whitespace-nowrap text-xs leading-none font-medium text-ink">
                          {spot.title}
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 text-ink/45"
                        />
                      </div>
                    )}
                  </div>
                )
              })}

            {/* Bottom-left Compact Viewpoint Label */}
            {focusedSpot && (
              <div
                key={`cap-${focusedSpot.id}`}
                className="animate-blur-in pointer-events-none absolute bottom-3 left-3 z-30 inline-flex max-w-[calc(100%-6.75rem)] items-center rounded-full border border-ink/10 bg-white/90 px-3 py-1.5 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.16)] backdrop-blur-md sm:bottom-3.5 sm:left-3.5 sm:max-w-[calc(100%-8.5rem)]"
              >
                <span className="truncate text-xs leading-none font-medium text-ink sm:text-[13px]">
                  {focusedSpot.title}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="ดูภาพขยาย"
              className="glass-panel-strong absolute right-3 bottom-3 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ink transition hover:scale-[1.03] sm:right-3.5 sm:bottom-3.5 focus-visible:outline-2 focus-visible:outline-aqua"
            >
              <Expand className="h-3.5 w-3.5 text-aqua-deep" />
              <span className="sm:hidden">ขยาย</span>
              <span className="hidden sm:inline">ดูภาพขยาย</span>
            </button>
          </div>

          {/* Quick Viewpoint Pill Bar: lets visitors jump straight to any zoom angle in Day or Night mode */}
          {visibleHotspots.length > 0 && (
            <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  if (focusedSpot) exitHotspotAngle()
                }}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  !focusedSpot
                    ? isNightMode
                      ? 'border-amber-400/60 bg-ink text-amber-200 shadow-xs'
                      : 'border-aqua bg-sky text-aqua-deep shadow-xs'
                    : 'border-sand bg-white/90 text-muted hover:border-aqua/50 hover:text-ink'
                }`}
              >
                ภาพรวมห้อง
              </button>
              {visibleHotspots.map((spot) => {
                const active = focusedSpotId === spot.id
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      if (active) {
                        exitHotspotAngle()
                      } else if (focusedSpot) {
                        const currIdx = visibleHotspots.findIndex((s) => s.id === focusedSpot.id)
                        const nextIdx = visibleHotspots.findIndex((s) => s.id === spot.id)
                        runSceneTransition(spot, nextIdx > currIdx ? 'sweep-rtl' : 'sweep-ltr')
                      } else {
                        enterHotspotAngle(spot)
                      }
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                      active
                        ? 'border-coral bg-coral text-white shadow-xs'
                        : 'border-sand bg-white/90 text-muted hover:border-aqua/60 hover:text-ink'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-white' : isNightMode ? 'bg-amber-400' : 'bg-aqua'
                      }`}
                    />
                    {spot.title}
                  </button>
                )
              })}
            </div>
          )}

          <div className="mt-6">
            <p className="text-xs font-bold tracking-wide text-aqua-deep sm:text-sm">
              {room.speciesLabel}
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="mt-1.5 text-2xl leading-snug font-bold text-ink outline-none sm:text-3xl lg:text-4xl"
            >
              {room.name}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {room.fullDescription}
            </p>

            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-aqua/20 bg-sky/70 px-3.5 py-2.5 text-xs font-medium text-ink sm:mt-5 sm:px-4 sm:py-3 sm:text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-aqua-deep sm:h-5 sm:w-5" />
              <span>{room.zoneNote}</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Maximize2 className="h-4 w-4 text-aqua-deep" />
                <div className="mt-2">
                  <p className="text-[11px] font-medium text-muted">ขนาดพื้นที่ห้อง</p>
                  <p className="mt-0.5 text-[13px] leading-snug font-bold text-ink">{room.size}</p>
                </div>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Users className="h-4 w-4 text-coral" />
                <div className="mt-2">
                  <p className="text-[11px] font-medium text-muted">รองรับสูงสุด</p>
                  <p className="mt-0.5 text-[13px] leading-snug font-bold text-ink">
                    {room.maxPets} ตัว / ห้อง
                  </p>
                </div>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Wind className="h-4 w-4 text-aqua-deep" />
                <div className="mt-2">
                  <p className="text-[11px] font-medium text-muted">ระบบปรับอากาศ</p>
                  <p className="mt-0.5 text-[13px] leading-snug font-bold text-ink">
                    {room.cooling}
                  </p>
                </div>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Sparkles className="h-4 w-4 text-amber-warm" />
                <div className="mt-2">
                  <p className="text-[11px] font-medium text-muted">เหมาะสำหรับ</p>
                  <p className="mt-0.5 text-[13px] leading-snug font-bold text-ink">
                    {room.weightLimit}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="glass-panel-strong rounded-3xl p-5 sm:p-6">
            <div className="flex items-end justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-muted">อัตราค่าบริการ (เหมาต่อห้อง)</p>
                <p className="mt-0.5 text-3xl font-bold tabular-nums text-coral">
                  ฿{room.pricePerNight.toLocaleString()}
                  <span className="ml-1 text-sm font-normal text-muted">/ ห้อง / คืน</span>
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isSoldOut ? 'bg-slate-200 text-slate-600' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {isSoldOut ? 'เต็มแล้ว' : `ว่าง ${room.availableCount} ห้อง`}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
              <label htmlFor="detail-checkin" className="block min-w-0">
                <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-muted">
                  <CalendarDays className="h-3.5 w-3.5 text-aqua" />
                  เช็กอิน
                </span>
                <ThaiDateInput
                  id="detail-checkin"
                  min={todayStr}
                  value={checkIn}
                  iconClassName="text-aqua-deep"
                  onChange={(nextIn) => onDatesChange(nextIn, checkOut)}
                />
              </label>

              <label htmlFor="detail-checkout" className="block min-w-0">
                <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-muted">
                  <CalendarDays className="h-3.5 w-3.5 text-coral" />
                  เช็กเอาท์
                </span>
                <ThaiDateInput
                  id="detail-checkout"
                  min={addDays(checkIn, 1)}
                  value={checkOut}
                  iconClassName="text-coral"
                  onChange={(nextOut) => onDatesChange(checkIn, nextOut)}
                />
              </label>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-ink">บริการเสริม (เลือกเพิ่มได้)</p>
                {selectedAddons.length > 0 && (
                  <span className="rounded-full bg-sky px-2 py-0.5 text-[11px] font-semibold text-aqua-deep">
                    เลือกแล้ว {selectedAddons.length} รายการ
                  </span>
                )}
              </div>

              <div className="mt-2 space-y-2">
                {ADDON_SERVICES.map((rawAddon) => {
                  const addon = getAddonForSpecies(rawAddon, room.species)
                  const checked = selectedAddons.includes(addon.id)
                  const addonCost = calcAddonCost(addon, nights, 1)
                  return (
                    <label
                      key={addon.id}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                        checked
                          ? 'border-aqua bg-sky/50 shadow-2xs'
                          : 'border-slate-200/80 bg-white/80 hover:border-sand hover:bg-cream/80'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="h-4 w-4 shrink-0 rounded accent-[#15bcd0]"
                        />
                        <span className="min-w-0 text-xs font-semibold text-ink">
                          {addon.displayName}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-xs font-bold tabular-nums text-coral">
                          +฿{addonCost.toLocaleString()}
                        </span>
                        <span className="block text-[10px] text-muted">{addon.unitLabel}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl border border-sand bg-cream p-4 text-sm">
              <div className="flex items-center justify-between text-muted">
                <span>
                  ค่าห้อง ฿{room.pricePerNight.toLocaleString()} × {nights} คืน
                </span>
                <AnimatedNumber value={roomSubtotal} prefix="฿" className="font-semibold text-ink" />
              </div>
              {addonsSubtotal > 0 && (
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>บริการเสริม ({selectedAddons.length} รายการ • คำนวณเริ่มต้น 1 ตัว)</span>
                  <AnimatedNumber
                    value={addonsSubtotal}
                    prefix="+฿"
                    className="font-semibold text-aqua-deep"
                  />
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-muted">
                <span>ช่วงวันเข้าพัก</span>
                <span className="font-medium text-ink">
                  {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-sand/80 pt-2.5 text-base font-bold text-ink">
                <span>ยอดรวมโดยประมาณ</span>
                <AnimatedNumber value={totalPrice} prefix="฿" className="text-coral" />
              </div>
            </div>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => onBookRoom(room, selectedAddons)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-coral px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-coral/25 transition hover:bg-coral-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            >
              {isSoldOut ? 'ห้องนี้ถูกจองเต็มแล้ว' : 'จองห้องพักนี้'}
              {!isSoldOut && <ArrowRight className="h-4 w-4" />}
            </button>

            <p className="mt-2.5 text-center text-xs text-muted">
              ยังไม่หักเงิน · ชำระที่ร้านวันรับฝาก
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ScrollReveal className="rounded-3xl border border-sand bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-lg font-bold text-ink sm:text-xl">สิ่งที่รวมอยู่ในห้องพักนี้</h2>
          <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
            {room.includedServices.map((service) => (
              <li
                key={service}
                className="flex items-start gap-2.5 py-3 text-xs leading-relaxed text-ink sm:text-sm"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e8f8ee] text-[#059640]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{service}</span>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        <ScrollReveal className="rounded-3xl border border-sand bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-aqua-deep" />
            <h2 className="text-lg font-bold text-ink sm:text-xl">ตารางดูแลประจำวัน</h2>
          </div>
          <ol className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
            {room.dailySchedule.map((slot) => (
              <li
                key={slot.time}
                className="flex items-start gap-3 py-3"
              >
                <span className="shrink-0 rounded-lg bg-sky px-2.5 py-1 text-xs font-bold tabular-nums text-aqua-deep">
                  {slot.time}
                </span>
                <p className="text-xs leading-relaxed text-ink sm:text-sm">{slot.activity}</p>
              </li>
            ))}
          </ol>
        </ScrollReveal>
      </div>

      <ScrollReveal className="mt-6 rounded-3xl border border-[#f2e4d0] bg-[#fffaf3] p-6">
        <h2 className="text-base font-bold text-ink sm:text-lg">ข้อแนะนำและการเตรียมตัวก่อนเข้าพัก</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {room.preparationNotes.map((note) => (
            <li key={note} className="flex items-start gap-2 text-xs leading-relaxed text-muted sm:text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#c77924]" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </ScrollReveal>

      <ScrollReveal className="mt-14">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-ink sm:text-2xl">ห้องพักอื่นที่น่าสนใจ</h2>
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold text-aqua-deep transition hover:underline sm:text-sm"
          >
            ดูทั้งหมด
          </button>
        </div>

        <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
          {otherRooms.map((item) => (
            <article
              key={item.id}
              className="group flex w-[76vw] max-w-[280px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-sand bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:w-auto sm:max-w-none"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    width={1200}
                    height={900}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="glass-panel-strong absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-ink">
                    {item.badge}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-aqua-deep">{item.speciesLabel}</p>
                  <h3 className="mt-0.5 text-sm font-bold text-ink">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                <span className="text-sm font-bold tabular-nums text-coral">
                  ฿{item.pricePerNight.toLocaleString()}
                  <span className="ml-0.5 text-[11px] font-normal text-muted">/ คืน</span>
                </span>
                <button
                  type="button"
                  onClick={() => onSelectOtherRoom(item.id)}
                  className="inline-flex items-center gap-1 rounded-xl bg-cream px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-white"
                >
                  อ่านเพิ่มเติม
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </ScrollReveal>

      <div className="safe-bottom-bar glass-panel-strong fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-sand px-4 pt-3 lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] text-muted">ยอดรวมโดยประมาณ ({nights} คืน)</p>
          <p className="text-lg font-bold text-coral">
            <AnimatedNumber value={totalPrice} prefix="฿" />
          </p>
        </div>
        <button
          type="button"
          disabled={isSoldOut}
          onClick={() => onBookRoom(room, selectedAddons)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-coral px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-coral/25 transition hover:bg-coral-hover disabled:opacity-50"
        >
          {isSoldOut ? 'เต็มแล้ว' : 'จองห้องพักนี้'}
          {!isSoldOut && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>

      <dialog
        ref={lightboxRef}
        onClose={() => setLightboxOpen(false)}
        onClick={(e) => {
          if (e.target === lightboxRef.current) setLightboxOpen(false)
        }}
        aria-label={`ภาพขยายของ${room.name}`}
        className="m-auto w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-3xl border border-white/25 bg-slate-950/95 p-0 text-white shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <img
            src={
              focusedSpot
                ? (isNightMode ? getSpotNightSrc(focusedSpot) : null) ?? getSpotDaySrc(focusedSpot)
                : isNightMode && nightImage
                  ? nightImage
                  : room.image
            }
            alt={
              focusedSpot
                ? isNightMode
                  ? `${focusedSpot.angleAlt} (โหมดกลางคืน 21:00 น.)`
                  : focusedSpot.angleAlt
                : isNightMode
                  ? `${room.imageAlt} (โหมดกลางคืน 21:00 น.)`
                  : room.imageAlt
            }
            width={1200}
            height={900}
            className="max-h-[78vh] w-full bg-slate-950 object-contain"
          />
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="ปิดภาพขยาย"
            className="absolute top-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3.5 text-xs sm:text-sm">
            <div>
              <p className="font-bold text-white">
                {focusedSpot ? `${room.name} — ${focusedSpot.title}` : room.name}
              </p>
              <p className="text-xs text-slate-300">
                {focusedSpot ? focusedSpot.angleAlt : room.imageAlt}
              </p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              ขนาด {room.size} • {room.cooling}
            </span>
          </div>
        </div>
      </dialog>
    </main>
  )
}
