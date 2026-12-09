import { useState } from 'react'
import { Camera, Heart, MessageCircle, ShieldCheck, Utensils } from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import { formatThaiDate } from '../utils/dates'

interface DailyLineUpdate {
  id: 'morning' | 'afternoon' | 'evening'
  time: string
  shortLabel: string
  statusTag: string
  photoTitle: string
  message: string
  careTitle: string
  careDesc: string
}

const DAILY_LINE_UPDATES: DailyLineUpdate[] = [
  {
    id: 'morning',
    time: '08:30 น.',
    shortLabel: '08:30 • มื้อเช้า',
    statusTag: 'ทานหมดชาม 100%',
    photoTitle: 'อัปเดตมื้อเช้า • 08:30 น.',
    message:
      '“น้องถุงเงินตื่นมาอ้อนพี่เลี้ยงแต่เช้า ทานอาหารเม็ดหมดชาม ดื่มน้ำปกติ และตักกระบะทรายสะอาดเรียบร้อยครับ”',
    careTitle: 'ตรวจสุขภาพ & ขับถ่ายรอบเช้า',
    careDesc: 'ขับถ่ายเป็นก้อนปกติ • ดื่มน้ำได้ดีปกติ • ห้องเย็นสบาย 24.5°C',
  },
  {
    id: 'afternoon',
    time: '14:00 น.',
    shortLabel: '14:00 • เล่นบ่าย',
    statusTag: 'อารมณ์ดี ร่าเริง',
    photoTitle: 'ส่งภาพถ่ายจริงทุกวัน • 14:00 น.',
    message:
      '“น้องถุงเงินทานขนมเสริมรอบบ่ายหมดเรียบร้อย ขับถ่ายปกติ และเล่นไม้ตกแมวอย่างร่าเริงครับ”',
    careTitle: 'บันทึกมื้ออาหาร & การป้อนยา',
    careDesc: 'เช็กปริมาณอาหารที่ทาน น้ำดื่ม การขับถ่าย และเวลาป้อนยาครบทุกรอบตามที่เจ้าของระบุ',
  },
  {
    id: 'evening',
    time: '18:00 น.',
    shortLabel: '18:00 • มื้อเย็น',
    statusTag: 'พร้อมเข้านอน',
    photoTitle: 'ส่งคลิปสั้นมื้อเย็น • 18:00 น.',
    message:
      '“เสิร์ฟอาหารเปียกมื้อเย็นพร้อมวิตามินบำรุงขนแล้วครับ น้องแปรงขนเสร็จกำลังนอนชมวิวสบายใจเลยครับ”',
    careTitle: 'สรุปอาการก่อนเข้านอน',
    careDesc: 'ป้อนวิตามินครบ • แปรงขนผ่อนคลาย 10 นาที • เปิดไฟสลัวเตรียมพักผ่อน 21:00 น.',
  },
]

interface GoldenHeart3DProps {
  id: string
  className?: string
}

function GoldenHeart3D({ id, className = '' }: GoldenHeart3DProps) {
  return (
    <svg viewBox="0 0 120 112" aria-hidden="true" className={className} fill="none">
      <defs>
        <radialGradient id={`heart-body-${id}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#f9dfad" />
          <stop offset="32%" stopColor="#d99a4e" />
          <stop offset="72%" stopColor="#9f6224" />
          <stop offset="100%" stopColor="#6c3c11" />
        </radialGradient>
        <radialGradient id={`heart-spec-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7e6" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#fff7e6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M60 103C56.8 103 53.6 101.6 50.8 99.1C24.4 76.2 8 60.8 8 38.4C8 20.6 21.8 7 39.2 7C49.4 7 56.8 12.1 60 18.6C63.2 12.1 70.6 7 80.8 7C98.2 7 112 20.6 112 38.4C112 60.8 95.6 76.2 69.2 99.1C66.4 101.6 63.2 103 60 103Z"
        fill={`url(#heart-body-${id})`}
      />
      <ellipse
        cx="38"
        cy="32"
        rx="14"
        ry="9"
        transform="rotate(-28 38 32)"
        fill={`url(#heart-spec-${id})`}
      />
      <ellipse
        cx="83"
        cy="31"
        rx="9"
        ry="5.5"
        transform="rotate(24 83 31)"
        fill={`url(#heart-spec-${id})`}
        opacity="0.65"
      />
    </svg>
  )
}

interface CareUpdatesPosterProps {
  checkIn: string
}

export default function CareUpdatesPoster({ checkIn }: CareUpdatesPosterProps) {
  const [activeSlotId, setActiveSlotId] = useState<DailyLineUpdate['id']>('afternoon')
  const activeUpdate =
    DAILY_LINE_UPDATES.find((slot) => slot.id === activeSlotId) ?? DAILY_LINE_UPDATES[1]

  return (
    <section
      id="care-updates"
      className="scroll-mt-24 relative overflow-x-clip border-y border-[#e8dfd1] bg-[radial-gradient(circle_at_70%_35%,#ffffff_0%,#fcf9f2_56%,#f4ece0_100%)] sm:scroll-mt-28"
    >
      {/* Soft warm studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-16 h-72 w-72 rounded-full bg-[#f6c478]/20 blur-3xl sm:h-96 sm:w-96"
      />

      <ScrollReveal className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <span
          aria-hidden="true"
          className="font-display-chunky pointer-events-none absolute top-10 right-4 hidden select-none text-[104px] leading-none font-bold tracking-tight text-[#b96b1b]/[0.05] lg:block"
        >
          DAILY CARE
        </span>

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10">
          <div className="text-center md:col-span-6 md:text-left">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#b96b1b]">
              <MessageCircle className="h-4 w-4" />
              อัปเดตดูแลรายวันผ่าน LINE
            </p>
            <h2 className="mt-3 text-2xl leading-snug font-bold text-ink sm:text-3xl lg:text-[32px]">
              ส่งภาพถ่าย มื้ออาหาร และรายงานสุขภาพถึงมือคุณทุกวัน
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#464d57]">
              พี่เลี้ยงส่งภาพตอนทานอาหาร เดินเล่น และแจ้งอาการตรงเข้า LINE ตลอดการเข้าพัก
              เลือกดูตัวอย่างรายงานในแต่ละช่วงเวลาด้านล่างได้เลยครับ
            </p>

            <div className="mt-6 flex flex-col items-center md:items-start">
              <div
                role="tablist"
                aria-label="เลือกดูตัวอย่างเวลาส่งรายงานผ่าน LINE"
                className="no-scrollbar inline-flex max-w-full items-center gap-5 overflow-x-auto border-b border-[#e4d7c4]"
              >
                {DAILY_LINE_UPDATES.map((slot) => {
                  const isActive = slot.id === activeSlotId
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveSlotId(slot.id)}
                      className={`-mb-px border-b-2 pb-2.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm focus-visible:outline-2 focus-visible:outline-[#c77924] ${
                        isActive
                          ? 'border-[#c77924] text-[#9f5a14]'
                          : 'border-transparent text-[#6f6559] hover:text-ink'
                      }`}
                    >
                      {slot.shortLabel}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-[260px] sm:w-[330px] md:col-span-6 md:w-[380px]">
            <div className="pointer-events-none absolute top-4 left-[22%] z-30 w-9 drop-shadow-[0_10px_14px_rgba(124,75,26,0.25)] sm:w-10">
              <GoldenHeart3D id="back" className="animate-heart-back h-auto w-full" />
            </div>

            <img
              src="/images/cats-topdown.png"
              alt="แมวดำ แมวส้ม และแมววิเชียรมาศมองกล้องจากมุมบน"
              width={1400}
              height={1267}
              className="relative z-20 h-auto w-full drop-shadow-[0_20px_28px_rgba(62,42,20,0.14)] select-none"
            />

            <div className="pointer-events-none absolute right-[6%] bottom-[22%] z-30 w-14 blur-[1.5px] drop-shadow-[0_14px_18px_rgba(124,75,26,0.24)] sm:w-16">
              <GoldenHeart3D id="front" className="animate-heart-front h-auto w-full" />
            </div>
          </div>
        </div>

        <div className="relative z-20 mt-10 border-t border-[#e4d7c4] pt-7">
          <div
            key={activeUpdate.id}
            className="animate-blur-in grid grid-cols-1 gap-6 text-left sm:grid-cols-3 sm:gap-8"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink">
                  <Camera className="h-4 w-4 text-[#c77924]" />
                  {activeUpdate.photoTitle}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059640]">
                  <Heart className="h-3 w-3 fill-current" />
                  {activeUpdate.statusTag}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                {activeUpdate.message}
              </p>
            </div>

            <div className="min-w-0 sm:border-l sm:border-[#e4d7c4] sm:pl-8">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink">
                <Utensils className="h-4 w-4 text-[#c77924]" />
                {activeUpdate.careTitle}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                {activeUpdate.careDesc}
              </p>
            </div>

            <div className="min-w-0 sm:border-l sm:border-[#e4d7c4] sm:pl-8">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink">
                <ShieldCheck className="h-4 w-4 text-[#059640]" />
                แจ้งเตือนสถานะผ่าน LINE ของร้าน
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                ยืนยันรอบเข้าพัก{' '}
                <span className="font-semibold whitespace-nowrap text-ink">
                  {formatThaiDate(checkIn)}
                </span>{' '}
                • รับ–ส่งน้อง 10:00–18:00 น. (@pawstay)
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  )
}
