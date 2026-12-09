import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Cat,
  Check,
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
import {
  ADDON_SERVICES,
  calcAddonCost,
  calcAddonsTotal,
  getAddonForSpecies,
} from '../data/rooms'
import type { RoomType } from '../types/petshop'
import { addDays, calcNights, formatThaiDate } from '../utils/dates'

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
  const lightboxRef = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    setSelectedAddons([])
    setLightboxOpen(false)
  }, [room.id])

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

        <nav aria-label="เส้นทางหน้า" className="flex items-center gap-1.5 text-xs text-muted">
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
            className="group relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-sand bg-slate-100 shadow-lg shadow-slate-900/5"
            style={{ viewTransitionName: 'room-hero' }}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`ขยายภาพห้อง${room.name}แบบเต็มจอ`}
              className="block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-aqua"
            >
              <img
                src={room.image}
                alt={room.imageAlt}
                width={1200}
                height={900}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            </button>

            <div className="pointer-events-none absolute top-4 left-4">
              <span className="glass-panel-strong inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-ink">
                {room.species === 'cat' ? (
                  <Cat className="h-3.5 w-3.5 text-aqua-deep" />
                ) : (
                  <Dog className="h-3.5 w-3.5 text-coral" />
                )}
                {room.badge}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="glass-panel-strong absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ink transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-aqua"
            >
              <Expand className="h-3.5 w-3.5 text-aqua-deep" />
              ดูภาพขยาย
            </button>
          </div>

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

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-aqua/20 bg-sky/70 p-4 text-xs leading-relaxed text-ink sm:text-sm">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-aqua-deep" />
              <span>{room.zoneNote}</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Maximize2 className="h-4 w-4 text-aqua-deep" />
                <p className="mt-2 text-[11px] font-medium text-muted">ขนาดพื้นที่ห้อง</p>
                <p className="mt-0.5 text-sm font-bold text-ink">{room.size}</p>
              </div>
              <div className="rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Users className="h-4 w-4 text-coral" />
                <p className="mt-2 text-[11px] font-medium text-muted">รองรับสูงสุด</p>
                <p className="mt-0.5 text-sm font-bold text-ink">{room.maxPets} ตัว / ห้อง</p>
              </div>
              <div className="rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Wind className="h-4 w-4 text-aqua-deep" />
                <p className="mt-2 text-[11px] font-medium text-muted">ระบบปรับอากาศ</p>
                <p className="mt-0.5 text-sm font-bold text-ink">{room.cooling}</p>
              </div>
              <div className="rounded-2xl border border-sand bg-white p-3.5 shadow-2xs">
                <Sparkles className="h-4 w-4 text-amber-warm" />
                <p className="mt-2 text-[11px] font-medium text-muted">เหมาะสำหรับ</p>
                <p className="mt-0.5 text-xs leading-snug font-bold text-ink">{room.weightLimit}</p>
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

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label htmlFor="detail-checkin" className="block">
                <span className="mb-1 flex items-center justify-between gap-1 text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5 text-aqua" />
                    วันเช็กอิน
                  </span>
                  <span className="font-normal text-aqua-deep">{formatThaiDate(checkIn)}</span>
                </span>
                <input
                  id="detail-checkin"
                  type="date"
                  min={todayStr}
                  value={checkIn}
                  onChange={(e) => onDatesChange(e.target.value, checkOut)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-aqua"
                />
              </label>

              <label htmlFor="detail-checkout" className="block">
                <span className="mb-1 flex items-center justify-between gap-1 text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5 text-coral" />
                    วันเช็กเอาท์
                  </span>
                  <span className="font-normal text-coral">{formatThaiDate(checkOut)}</span>
                </span>
                <input
                  id="detail-checkout"
                  type="date"
                  min={addDays(checkIn, 1)}
                  value={checkOut}
                  onChange={(e) => onDatesChange(checkIn, e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-aqua"
                />
              </label>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-ink">บริการเสริมพิเศษ (เลือกเพิ่มได้)</p>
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
                      className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                        checked
                          ? 'border-aqua bg-sky/50 shadow-2xs'
                          : 'border-slate-200/80 bg-white/80 hover:border-sand hover:bg-cream/80'
                      }`}
                    >
                      <span className="flex min-w-0 items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#15bcd0]"
                        />
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-ink">
                            {addon.displayName}
                          </span>
                          <span className="block text-[11px] leading-snug text-muted">
                            {addon.displayDesc}
                          </span>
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
                <span className="font-semibold tabular-nums text-ink">
                  ฿{roomSubtotal.toLocaleString()}
                </span>
              </div>
              {addonsSubtotal > 0 && (
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>บริการเสริม ({selectedAddons.length} รายการ • คำนวณเริ่มต้น 1 ตัว)</span>
                  <span className="font-semibold tabular-nums text-aqua-deep">
                    +฿{addonsSubtotal.toLocaleString()}
                  </span>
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
                <span className="tabular-nums text-coral">฿{totalPrice.toLocaleString()}</span>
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

            <p className="mt-3 text-center text-xs leading-relaxed text-muted">
              ยังไม่หักเงินล่วงหน้า • ชำระค่าบริการหน้าเคาน์เตอร์ในวันพาน้องมาส่ง
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ScrollReveal className="rounded-3xl border border-sand bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-lg font-bold text-ink sm:text-xl">สิ่งที่รวมอยู่ในห้องพักนี้</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {room.includedServices.map((service) => (
              <li
                key={service}
                className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-cream/60 p-3 text-xs leading-relaxed text-ink sm:text-sm"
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
          <ol className="mt-4 space-y-3">
            {room.dailySchedule.map((slot) => (
              <li
                key={slot.time}
                className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-cream/60 p-3"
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

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {otherRooms.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-sand bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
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

      <div className="glass-panel-strong fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-sand px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] text-muted">ยอดรวมโดยประมาณ ({nights} คืน)</p>
          <p className="text-lg font-bold tabular-nums text-coral">
            ฿{totalPrice.toLocaleString()}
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
            src={room.image}
            alt={room.imageAlt}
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
              <p className="font-bold text-white">{room.name}</p>
              <p className="text-xs text-slate-300">{room.imageAlt}</p>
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
