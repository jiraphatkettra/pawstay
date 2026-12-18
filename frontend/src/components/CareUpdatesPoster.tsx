import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Moon,
  PawPrint,
  Sun,
  Sunrise,
  type LucideIcon,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import LineIcon from './LineIcon'

interface DailyLineUpdate {
  id: 'morning' | 'afternoon' | 'evening'
  time: string
  replyTime: string
  shortLabel: string
  roundTitle: string
  roundDesc: string
  icon: LucideIcon
  petHeader: string
  caregiver: string
  photo: string
  photoAlt: string
  message: string
  notes: ReadonlyArray<{ label: string; value: string }>
  customerReply: string
}

const SLIDE_INTERVAL_MS = 4800

const DAILY_LINE_UPDATES: ReadonlyArray<DailyLineUpdate> = [
  {
    id: 'morning',
    time: '08:30',
    replyTime: '08:34',
    shortLabel: '08:30 • เช้า',
    roundTitle: 'มื้อเช้า & เช็กสุขภาพ',
    roundDesc: 'ถ่ายรูปตอนทานอาหาร บันทึกปริมาณอาหาร การขับถ่าย และอุณหภูมิห้อง',
    icon: Sunrise,
    petHeader: 'น้องถุงเงิน · สกอตติชโฟลด์',
    caregiver: 'พี่มิน · โซนแมว',
    photo: '/images/care/care-morning.jpg',
    photoAlt: 'น้องถุงเงินแมวสกอตติชโฟลด์นั่งข้างชามอาหารที่ทานหมดแล้วในห้องคอนโดแมวไม้โอ๊ค',
    message:
      'อรุณสวัสดิ์ครับคุณพลอย เช้านี้น้องถุงเงินตื่นมารอหน้าประตูเลยครับ เสิร์ฟอาหารเม็ดตามที่เตรียมไว้ให้ ทานหมดเกลี้ยงชามแล้วครับ',
    notes: [
      { label: 'มื้อเช้า', value: 'ทานหมดชาม' },
      { label: 'ขับถ่าย', value: 'เป็นก้อนปกติ' },
      { label: 'ห้องพัก', value: 'แอร์ 24.5°C' },
    ],
    customerReply: 'โล่งใจเลยค่า ปกติอยู่บ้านไม่ค่อยยอมกินตอนเช้า ขอบคุณพี่มินมากนะคะ',
  },
  {
    id: 'afternoon',
    time: '14:00',
    replyTime: '14:05',
    shortLabel: '14:00 • กลางวัน',
    roundTitle: 'เดินสนาม & กิจกรรมบ่าย',
    roundDesc: 'พาเดินเล่นสนามหญ้าหรือเล่นไม้ตกแมว เช็กน้ำดื่มและอารมณ์ของน้อง',
    icon: Sun,
    petHeader: 'น้องไข่ต้ม · คอร์กี้',
    caregiver: 'พี่ก้อง · โซนสุนัข',
    photo: '/images/care/care-afternoon.jpg',
    photoAlt: 'น้องไข่ต้มคอร์กี้ยิ้มร่าเริงบนสนามหญ้าของโรงแรมสัตว์เลี้ยงช่วงบ่าย',
    message:
      'รอบกลางวันพาไข่ต้มลงเดินสนามหญ้า 20 นาทีครับ วิ่งร่าเริงมาก เช็ดตัวเช็ดอุ้งเท้ากลับเข้าห้องแอร์เรียบร้อยครับ',
    notes: [
      { label: 'เดินสนาม', value: '20 นาที (ขับถ่ายแล้ว)' },
      { label: 'น้ำดื่ม', value: 'ดื่มปกติ ไม่มีหอบ' },
      { label: 'ห้องพัก', value: 'แอร์ 24.0°C' },
    ],
    customerReply: 'ยิ้มแป้นเลยลูก ฝากพี่ก้องเช็ดหูให้ก่อนนอนด้วยนะครับ',
  },
  {
    id: 'evening',
    time: '18:00',
    replyTime: '18:08',
    shortLabel: '18:00 • เย็น',
    roundTitle: 'มื้อเย็น & เตรียมเข้านอน',
    roundDesc: 'เสิร์ฟมื้อเย็น ป้อนยาหรือวิตามินตามตาราง แปรงขน และเช็กความเรียบร้อยก่อนนอน',
    icon: Moon,
    petHeader: 'น้องส้มจี๊ด & น้องโอเลี้ยง',
    caregiver: 'พี่มิน · โซนแมว',
    photo: '/images/rooms/cat-vip-lounge.webp',
    photoAlt: 'น้องส้มจี๊ดและน้องโอเลี้ยงพักผ่อนสบายในห้องสูทแมวชมสวนช่วงเย็น',
    message:
      'มื้อเย็นเสิร์ฟอาหารเปียกกับวิตามินบำรุงขนครบทั้งสองตัวครับ แปรงขนให้ 10 นาที ตอนนี้นอนชมสวนสบายใจ เตรียมหรี่ไฟ 21:00 น. ครับ',
    notes: [
      { label: 'มื้อเย็น & ยา', value: 'ครบตามตาราง' },
      { label: 'ดูแลเสริม', value: 'แปรงขน 10 นาที' },
      { label: 'เข้านอน', value: 'หรี่ไฟ 21:00 น.' },
    ],
    customerReply: 'น่ารักมากกก ดูชิลกว่าอยู่บ้านอีกค่ะ พรุ่งนี้บ่ายสองไปรับน้องนะคะ',
  },
]

interface CareUpdatesPosterProps {
  checkIn: string
}

export default function CareUpdatesPoster({ checkIn: _checkIn }: CareUpdatesPosterProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [isPaused, setIsPaused] = useState<boolean>(false)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (isPaused || reducedMotion) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DAILY_LINE_UPDATES.length)
    }, SLIDE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [isPaused, reducedMotion, activeIndex])

  const activeUpdate = DAILY_LINE_UPDATES[activeIndex] ?? DAILY_LINE_UPDATES[0]

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + DAILY_LINE_UPDATES.length) % DAILY_LINE_UPDATES.length)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % DAILY_LINE_UPDATES.length)
  }

  return (
    <section
      id="care-updates"
      className="scroll-mt-24 relative overflow-hidden border-y border-[#e8dfd1] bg-[radial-gradient(circle_at_20%_35%,#ffffff_0%,#fcf9f2_56%,#f4ece0_100%)] sm:scroll-mt-28"
    >
      {/* Soft warm studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-10 h-72 w-72 rounded-full bg-[#f6c478]/20 blur-3xl sm:h-96 sm:w-96"
      />

      <ScrollReveal className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div
          className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsPaused(false)
            }
          }}
        >
          {/* Left column: Heading + Interactive 3-Round Schedule Switcher */}
          <div className="min-w-0 lg:col-span-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#b96b1b]">
              <LineIcon variant="app" className="h-4 w-4 shrink-0" />
              ส่งเข้าแชท LINE @pawstay วันละ 3 รอบ
            </p>
            <h2 className="mt-2 text-2xl leading-snug font-bold text-ink sm:text-3xl lg:text-[32px]">
              ตัวอย่างแชทอัปเดตรายวัน
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#464d57]">
              ส่งรูปจริงพร้อมบันทึกมื้ออาหารและกิจกรรม เช้า กลางวัน และเย็น
            </p>

            {/* Mobile compact horizontal 3-pill tab switcher (keeps LINE chat immediately visible on phones) */}
            <div
              role="tablist"
              aria-label="เลือกดูตัวอย่างแชทตามช่วงเวลา"
              className="mt-4 grid grid-cols-3 gap-2 lg:hidden"
            >
              {DAILY_LINE_UPDATES.map((slot, idx) => {
                const Icon = slot.icon
                const isActive = idx === activeIndex
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`relative flex flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border px-2 py-2.5 text-center transition focus-visible:outline-2 focus-visible:outline-[#c77924] ${
                      isActive
                        ? 'border-[#d9b68c] bg-white text-ink shadow-xs'
                        : 'border-[#e8dfd1] bg-white/60 text-muted'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums">
                      <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#b96b1b]' : 'text-[#7d7163]'}`} />
                      {slot.time}
                    </span>
                    <span className="text-[11px] font-medium">
                      {slot.id === 'morning' ? 'รอบเช้า' : slot.id === 'afternoon' ? 'กลางวัน' : 'รอบเย็น'}
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#f1e4d2]"
                      >
                        <span
                          key={`mob-${slot.id}-${activeIndex}`}
                          style={{
                            transformOrigin: 'left',
                            animation: reducedMotion
                              ? 'none'
                              : `line-tab-progress ${SLIDE_INTERVAL_MS}ms linear forwards`,
                            animationPlayState: isPaused ? 'paused' : 'running',
                          }}
                          className="block h-full w-full bg-[#c77924]"
                        />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Desktop 3 Vertical Interactive Schedule Rounds synchronized with the LINE Carousel */}
            <div
              role="tablist"
              aria-label="เลือกดูตัวอย่างแชทตามช่วงเวลา"
              className="mt-6 hidden space-y-2.5 lg:block"
            >
              {DAILY_LINE_UPDATES.map((slot, idx) => {
                const Icon = slot.icon
                const isActive = idx === activeIndex
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`relative block w-full overflow-hidden rounded-2xl border p-4 text-left transition-[background-color,border-color,box-shadow] duration-250 focus-visible:outline-2 focus-visible:outline-[#c77924] ${
                      isActive
                        ? 'border-[#d9b68c] bg-white shadow-sm'
                        : 'border-[#e8dfd1] bg-white/55 hover:border-[#dfc7a7] hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? 'bg-[#fdf1e2] text-[#b96b1b]'
                            : 'bg-[#f4ece0]/80 text-[#7d7163]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold transition-colors ${
                              isActive ? 'text-ink' : 'text-ink/75'
                            }`}
                          >
                            {slot.roundTitle}
                          </span>
                          <span
                            className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                              isActive
                                ? 'bg-[#fdf1e2] text-[#9f5a14]'
                                : 'bg-[#f4ece0]/80 text-[#7d7163]'
                            }`}
                          >
                            {slot.time} น.
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {slot.roundDesc}
                        </p>
                      </div>
                    </div>

                    {/* Subtle bottom progress bar on active round */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#f1e4d2]"
                      >
                        <span
                          key={`${slot.id}-${activeIndex}`}
                          style={{
                            transformOrigin: 'left',
                            animation: reducedMotion
                              ? 'none'
                              : `line-tab-progress ${SLIDE_INTERVAL_MS}ms linear forwards`,
                            animationPlayState: isPaused ? 'paused' : 'running',
                          }}
                          className="block h-full w-full bg-[#c77924]"
                        />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right column: Auto-sliding Authentic Thai LINE Chat */}
          <div className="min-w-0 lg:col-span-7">
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="ตัวอย่างแชท LINE รายงานดูแลสัตว์เลี้ยงประจำวัน"
              className="overflow-hidden rounded-3xl border border-[#dfd2be] bg-[#8EAEDB] shadow-[0_22px_50px_-24px_rgba(35,31,27,0.28)]"
            >
              {/* LINE Chat Top Header */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coral text-white shadow-2xs">
                    <PawPrint className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-ink">PawStay Pet Hotel</span>
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 fill-[#06c755] text-white"
                      />
                    </div>
                    <p className="truncate text-[11px] text-muted">
                      @pawstay · {activeUpdate.petHeader}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-[#e8f8ee] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#059640]">
                  รอบ {activeUpdate.time} น.
                </span>
              </div>

              {/* Sliding LINE Chat Track (Morning -> Afternoon -> Evening loop) */}
              <div className="overflow-hidden bg-gradient-to-b from-[#93B4DF] to-[#84A5D3]">
                <div
                  className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                  style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
                >
                  {DAILY_LINE_UPDATES.map((slot) => (
                    <div
                      key={slot.id}
                      className="w-full shrink-0 space-y-2.5 px-3.5 py-3.5 sm:px-5 sm:py-4"
                    >
                      {/* Date divider chip */}
                      <div className="flex justify-center">
                        <span className="rounded-full bg-slate-900/20 px-3 py-0.5 text-[11px] font-medium text-white">
                          วันนี้ · {slot.shortLabel}
                        </span>
                      </div>

                      {/* Caregiver Photo Bubble */}
                      <div className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-coral text-white shadow-xs"
                        >
                          <PawPrint className="h-3.5 w-3.5" />
                        </span>

                        <div className="min-w-0">
                          <p className="mb-1 text-[11px] font-medium text-white/95">
                            {slot.caregiver}
                          </p>
                          <div className="flex items-end gap-2">
                            <div className="w-[205px] overflow-hidden rounded-2xl border border-white/40 bg-white shadow-xs sm:w-[245px]">
                              <img
                                src={slot.photo}
                                alt={slot.photoAlt}
                                width={1200}
                                height={900}
                                className="aspect-[4/3] w-full object-cover"
                              />
                            </div>
                            <span className="shrink-0 text-[10px] tabular-nums text-white/90">
                              {slot.time}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Caregiver Text Message Bubble */}
                      <div className="flex items-end gap-2 pl-10.5">
                        <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-white px-3 py-2.5 text-left text-xs leading-relaxed text-ink shadow-xs sm:max-w-[86%] sm:px-3.5 sm:text-[13.5px]">
                          <p>{slot.message}</p>
                          <dl className="mt-2 grid grid-cols-3 gap-x-2 gap-y-1 border-t border-slate-100 pt-2 text-[11px] sm:gap-x-3 sm:text-xs">
                            {slot.notes.map((note) => (
                              <div key={note.label} className="min-w-0">
                                <dt className="text-[10px] text-muted sm:text-[10.5px]">{note.label}</dt>
                                <dd className="font-semibold text-ink">{note.value}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                        <span className="shrink-0 text-[10px] tabular-nums text-white/90">
                          {slot.time}
                        </span>
                      </div>

                      {/* Customer Reply Bubble (LINE Green) */}
                      <div className="flex items-end justify-end gap-2 pt-0.5">
                        <div className="shrink-0 text-right text-[10px] leading-tight tabular-nums text-white/90">
                          <p>อ่านแล้ว</p>
                          <p>{slot.replyTime}</p>
                        </div>
                        <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-[#9EE870] px-3.5 py-2 text-left text-xs leading-relaxed font-medium text-[#142911] shadow-xs sm:text-[13.5px]">
                          {slot.customerReply}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* LINE Chat Bottom Bar with Prev/Next Controls + Dots + LINE OA Link */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white/95 px-4 py-2.5 text-xs sm:px-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="ดูแชทรอบก่อนหน้า"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-cream text-ink transition hover:border-aqua hover:text-aqua-deep sm:h-8 sm:w-8 focus-visible:outline-2 focus-visible:outline-aqua"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="ดูแชทรอบถัดไป"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-cream text-ink transition hover:border-aqua hover:text-aqua-deep sm:h-8 sm:w-8 focus-visible:outline-2 focus-visible:outline-aqua"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <div className="ml-1 flex items-center gap-1.5" aria-hidden="true">
                    {DAILY_LINE_UPDATES.map((slot, idx) => (
                      <span
                        key={slot.id}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeIndex ? 'w-5 bg-[#c77924]' : 'w-1.5 bg-[#e4d7c4]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <a
                  href="https://line.me/R/ti/p/@pawstay"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#059640] transition hover:underline"
                >
                  <LineIcon variant="app" className="h-4 w-4 shrink-0" />
                  แอด LINE @pawstay
                </a>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  )
}
