import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ROOM_TYPES } from '../data/rooms'
import { notifyBookingViaLine, notifyCareLogViaLine } from '../lib/api'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { PetLoaderCharacter } from '../components/PetLoadingScreen'
import {
  statusToStep,
  type BookingRecord,
  type BookingStatus,
  type CareLogEntry,
  type PaymentMethod,
  type PaymentRecord,
  type PetProfile,
  type RoomType,
  type UserRole,
} from '../types/petshop'
import { addDays, calcNights, formatThaiDate, getTodayString } from '../utils/dates'

const STORAGE_KEYS = {
  rooms: 'pawstay_rooms_v2',
  pets: 'pawstay_pets_v1',
  bookings: 'pawstay_bookings_v2',
  careLogs: 'pawstay_care_logs_v1',
  lineConnected: 'pawstay_line_connected_v1',
  role: 'pawstay_active_role_v1',
  receiptSeq: 'pawstay_receipt_seq_v1',
} as const

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function saveJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

function createInitialPets(todayStr: string): PetProfile[] {
  return [
    {
      id: 'pet-seed-1',
      name: 'น้องถุงเงิน',
      species: 'cat',
      breed: 'สกอตติชโฟลด์',
      weightKg: 4.2,
      vaccineExpireDate: addDays(todayStr, 210),
      foodNote: 'อาหารเม็ด 1/2 ถ้วย เช้า-เย็น + น้ำพุแมว',
      medNote: 'วิตามินบำรุงขน 1 เม็ดหลังมื้อเย็น',
      specialNote: 'ขี้อายช่วงชั่วโมงแรก ชอบเล่นไม้ตกแมว',
      emergencyPhone: '089-555-0192',
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ]
}

function createInitialBookings(todayStr: string): BookingRecord[] {
  const catRoom = ROOM_TYPES[0]
  const dogRoom = ROOM_TYPES[1]
  return [
    {
      id: 'bk-seed-1',
      code: 'PS-1042',
      roomId: catRoom.id,
      roomName: catRoom.name,
      roomImage: catRoom.image,
      roomSpecies: catRoom.species,
      petId: 'pet-seed-1',
      ownerName: 'คุณพลอย พัชรินทร์',
      ownerPhone: '089-555-0192',
      petName: 'น้องถุงเงิน',
      breedWeight: 'สกอตติชโฟลด์ / 4.2 กก.',
      petCount: 1,
      checkIn: todayStr,
      checkOut: addDays(todayStr, 2),
      nights: 2,
      addons: ['อาบน้ำ-เป่าขนก่อนรับกลับ'],
      foodNote: 'อาหารเม็ด 1/2 ถ้วย เช้า-เย็น',
      medNote: 'วิตามินบำรุงขนหลังมื้อเย็น',
      vaccineDate: addDays(todayStr, 210),
      roomSubtotal: catRoom.pricePerNight * 2,
      addonsSubtotal: 250,
      extraCharges: 0,
      totalPrice: catRoom.pricePerNight * 2 + 250,
      status: 'checked_in',
      statusStep: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'bk-seed-2',
      code: 'PS-1048',
      roomId: dogRoom.id,
      roomName: dogRoom.name,
      roomImage: dogRoom.image,
      roomSpecies: dogRoom.species,
      ownerName: 'คุณก้องเกียรติ วัฒนา',
      ownerPhone: '081-442-8890',
      petName: 'น้องไข่ต้ม',
      breedWeight: 'คอร์กี้ / 11 กก.',
      petCount: 1,
      checkIn: addDays(todayStr, 1),
      checkOut: addDays(todayStr, 4),
      nights: 3,
      addons: ['เพิ่มรอบพาเดินเล่นส่วนตัว'],
      foodNote: 'เม็ด 1 ถ้วย เช้า-เย็น (แพ้ไก่)',
      medNote: '',
      vaccineDate: addDays(todayStr, 160),
      roomSubtotal: dogRoom.pricePerNight * 3,
      addonsSubtotal: 360,
      extraCharges: 0,
      totalPrice: dogRoom.pricePerNight * 3 + 360,
      status: 'pending',
      statusStep: 1,
      createdAt: new Date().toISOString(),
    },
  ]
}

function createInitialCareLogs(): CareLogEntry[] {
  return [
    {
      id: 'log-seed-1',
      bookingId: 'bk-seed-1',
      petName: 'น้องถุงเงิน',
      slotLabel: '14:00 • รอบบ่าย',
      mealStatus: 'ทานหมดชาม',
      activityNote: 'น้องเล่นไม้ตกแมวร่าเริง ดื่มน้ำได้ดี ขับถ่ายปกติครับ',
      sentToLine: true,
      createdAt: new Date().toISOString(),
    },
  ]
}

export interface ActiveLoaderState {
  message: string
  submessage?: string
  pet?: PetLoaderCharacter
  progress?: number
}

interface PetShopContextValue {
  todayStr: string
  checkIn: string
  checkOut: string
  nights: number
  dateNotice: string
  handleDatesChange: (nextIn: string, nextOut: string) => void

  isInitialLoading: boolean
  isBootExiting: boolean
  bootProgress: number
  activeLoader: ActiveLoaderState | null
  startLoading: (loader: ActiveLoaderState) => void
  stopLoading: () => void
  withPetLoader: <T>(task: () => Promise<T>, loader: ActiveLoaderState) => Promise<T>

  connectedLineUser: boolean
  toggleLineConnection: () => Promise<void>
  userRole: UserRole
  setUserRole: (role: UserRole) => void
  isLiveBackend: boolean

  roomTypes: RoomType[]
  roomsWithAvailability: RoomType[]
  addRoomType: (room: Omit<RoomType, 'id'> & { id?: string }) => void
  updateRoomType: (roomId: string, patch: Partial<RoomType>) => void
  toggleRoomActive: (roomId: string) => void

  pets: PetProfile[]
  activePets: PetProfile[]
  addPet: (pet: Omit<PetProfile, 'id' | 'isActive' | 'createdAt'>) => PetProfile
  updatePet: (petId: string, patch: Partial<PetProfile>) => void
  softDeletePet: (petId: string) => void

  bookings: BookingRecord[]
  createBooking: (record: BookingRecord) => Promise<void>
  updateBookingStatus: (bookingId: string, status: BookingStatus, cancelReason?: string) => Promise<void>
  deleteBooking: (bookingId: string) => void
  recordPayment: (
    bookingId: string,
    method: PaymentMethod,
    extraChargeAmount: number,
    extraChargeNote: string,
  ) => PaymentRecord | null

  careLogs: CareLogEntry[]
  addCareLog: (entry: Omit<CareLogEntry, 'id' | 'createdAt' | 'sentToLine'>, sendToLine: boolean) => Promise<CareLogEntry>
}

const PetShopContext = createContext<PetShopContextValue | null>(null)

export function PetShopProvider({ children }: { children: ReactNode }) {
  const todayStr = useMemo(() => getTodayString(), [])
  const [checkIn, setCheckIn] = useState<string>(todayStr)
  const [checkOut, setCheckOut] = useState<string>(() => addDays(todayStr, 2))
  const [dateNotice, setDateNotice] = useState<string>('')

  const [connectedLineUser, setConnectedLineUser] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.lineConnected, false),
  )
  const [userRole, setUserRoleState] = useState<UserRole>(() =>
    loadJson<UserRole>(STORAGE_KEYS.role, 'customer'),
  )

  const [roomTypes, setRoomTypes] = useState<RoomType[]>(() =>
    loadJson<RoomType[]>(
      STORAGE_KEYS.rooms,
      ROOM_TYPES.map((r) => ({ ...r, isActive: true })),
    ),
  )

  const [pets, setPets] = useState<PetProfile[]>(() =>
    loadJson<PetProfile[]>(STORAGE_KEYS.pets, createInitialPets(todayStr)),
  )

  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    loadJson<BookingRecord[]>(STORAGE_KEYS.bookings, createInitialBookings(todayStr)),
  )

  const [careLogs, setCareLogs] = useState<CareLogEntry[]>(() =>
    loadJson<CareLogEntry[]>(STORAGE_KEYS.careLogs, createInitialCareLogs()),
  )

  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true)
  const [isBootExiting, setIsBootExiting] = useState<boolean>(false)
  const [bootProgress, setBootProgress] = useState<number>(6)
  const [activeLoader, setActiveLoader] = useState<ActiveLoaderState | null>(null)

  const startLoading = useCallback((loader: ActiveLoaderState) => {
    setActiveLoader(loader)
  }, [])

  const stopLoading = useCallback(() => {
    setActiveLoader(null)
  }, [])

  const withPetLoader = useCallback(
    async <T,>(task: () => Promise<T>, loader: ActiveLoaderState): Promise<T> => {
      setActiveLoader(loader)
      try {
        return await task()
      } finally {
        setActiveLoader(null)
      }
    },
    [],
  )

  useEffect(() => saveJson(STORAGE_KEYS.rooms, roomTypes), [roomTypes])
  useEffect(() => saveJson(STORAGE_KEYS.pets, pets), [pets])
  useEffect(() => saveJson(STORAGE_KEYS.bookings, bookings), [bookings])
  useEffect(() => saveJson(STORAGE_KEYS.careLogs, careLogs), [careLogs])
  useEffect(() => saveJson(STORAGE_KEYS.lineConnected, connectedLineUser), [connectedLineUser])
  useEffect(() => saveJson(STORAGE_KEYS.role, userRole), [userRole])

  // Initial app boot + Supabase session sync (holds cute pet splash for ~5s until ready)
  useEffect(() => {
    let active = true
    let waitTimer: number | undefined
    let finishTimer: number | undefined
    let sessionReady = !supabase
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const minDuration = 5000
    const startAt = performance.now()

    const progressInterval = window.setInterval(() => {
      if (!active) return
      const elapsed = performance.now() - startAt
      const ratio = Math.min(1, elapsed / minDuration)
      // Smooth ease-out progress up to 96% until both 5s and Supabase session complete
      const eased = 1 - Math.pow(1 - ratio, 2.2)
      const cap = sessionReady ? 100 : 94
      setBootProgress(Math.max(6, Math.min(cap, Math.round(eased * 100))))
    }, 60)

    const completeBoot = () => {
      sessionReady = true
      const elapsed = performance.now() - startAt
      const remaining = Math.max(0, minDuration - elapsed)
      waitTimer = window.setTimeout(() => {
        if (!active) return
        setBootProgress(100)
        window.clearInterval(progressInterval)
        setIsBootExiting(true)
        finishTimer = window.setTimeout(() => {
          if (!active) return
          setIsInitialLoading(false)
        }, reducedMotion ? 120 : 400)
      }, remaining)
    }

    if (!supabase) {
      completeBoot()
      return () => {
        active = false
        window.clearInterval(progressInterval)
        if (waitTimer) window.clearTimeout(waitTimer)
        if (finishTimer) window.clearTimeout(finishTimer)
      }
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active && data.session?.user) {
          setConnectedLineUser(true)
        }
      })
      .finally(completeBoot)

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setConnectedLineUser(Boolean(session?.user))
    })

    return () => {
      active = false
      window.clearInterval(progressInterval)
      if (waitTimer) window.clearTimeout(waitTimer)
      if (finishTimer) window.clearTimeout(finishTimer)
      sub.subscription.unsubscribe()
    }
  }, [])

  const nights = useMemo(() => Math.max(1, calcNights(checkIn, checkOut)), [checkIn, checkOut])

  const handleDatesChange = useCallback(
    (nextIn: string, nextOut: string) => {
      const safeIn = !nextIn || nextIn < todayStr ? todayStr : nextIn
      if (!nextOut || nextOut <= safeIn) {
        const autoOut = addDays(safeIn, 1)
        setCheckIn(safeIn)
        setCheckOut(autoOut)
        setDateNotice(
          `ปรับวันเช็กเอาท์เป็น ${formatThaiDate(autoOut)} อัตโนมัติ (ต้องเข้าพักอย่างน้อย 1 คืน)`,
        )
        return
      }
      setDateNotice('')
      setCheckIn(safeIn)
      setCheckOut(nextOut)
    },
    [todayStr],
  )

  const toggleLineConnection = useCallback(async () => {
    if (supabase) {
      if (connectedLineUser) {
        await supabase.auth.signOut()
        setConnectedLineUser(false)
      } else {
        await supabase.auth.signInWithOAuth({
          provider: 'custom:line' as never,
          options: { redirectTo: window.location.origin },
        })
      }
      return
    }
    setConnectedLineUser((prev) => !prev)
  }, [connectedLineUser])

  const setUserRole = useCallback((role: UserRole) => {
    setUserRoleState(role)
  }, [])

  // Calculate date-overlap aware room availability across active rooms
  const roomsWithAvailability = useMemo<RoomType[]>(() => {
    return roomTypes
      .filter((r) => r.isActive !== false)
      .map((room) => {
        const overlappingCount = bookings.filter(
          (b) =>
            b.roomId === room.id &&
            (b.status === 'pending' || b.status === 'approved' || b.status === 'checked_in') &&
            b.checkIn < checkOut &&
            b.checkOut > checkIn,
        ).length
        return {
          ...room,
          availableCount: Math.max(0, room.availableCount - overlappingCount),
        }
      })
  }, [roomTypes, bookings, checkIn, checkOut])

  const addRoomType = useCallback((room: Omit<RoomType, 'id'> & { id?: string }) => {
    const id = room.id?.trim() || `room-${Date.now()}`
    setRoomTypes((prev) => [...prev, { ...room, id, isActive: true }])
  }, [])

  const updateRoomType = useCallback((roomId: string, patch: Partial<RoomType>) => {
    setRoomTypes((prev) => prev.map((r) => (r.id === roomId ? { ...r, ...patch } : r)))
  }, [])

  const toggleRoomActive = useCallback((roomId: string) => {
    setRoomTypes((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, isActive: r.isActive === false } : r)),
    )
  }, [])

  const activePets = useMemo(() => pets.filter((p) => p.isActive), [pets])

  const addPet = useCallback((pet: Omit<PetProfile, 'id' | 'isActive' | 'createdAt'>) => {
    const created: PetProfile = {
      ...pet,
      id: `pet-${Date.now()}`,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
    setPets((prev) => [created, ...prev])
    return created
  }, [])

  const updatePet = useCallback((petId: string, patch: Partial<PetProfile>) => {
    setPets((prev) => prev.map((p) => (p.id === petId ? { ...p, ...patch } : p)))
  }, [])

  const softDeletePet = useCallback((petId: string) => {
    setPets((prev) => prev.map((p) => (p.id === petId ? { ...p, isActive: false } : p)))
  }, [])

  const createBooking = useCallback(async (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev])
    void notifyBookingViaLine({
      booking_code: record.code,
      event_type: 'created',
      pet_name: record.petName,
      room_name: record.roomName,
      date_range: `${formatThaiDate(record.checkIn)} – ${formatThaiDate(record.checkOut)}`,
      total_price: record.totalPrice,
      note: record.foodNote || '',
    })
  }, [])

  const updateBookingStatus = useCallback(
    async (bookingId: string, status: BookingStatus, cancelReason = '') => {
      let target: BookingRecord | undefined
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== bookingId) return item
          target = {
            ...item,
            status,
            statusStep: statusToStep(status),
            cancelReason: cancelReason || item.cancelReason,
          }
          return target
        }),
      )
      if (target && status !== 'no_show' && status !== 'pending') {
        void notifyBookingViaLine({
          booking_code: target.code,
          event_type: status,
          pet_name: target.petName,
          room_name: target.roomName,
          date_range: `${formatThaiDate(target.checkIn)} – ${formatThaiDate(target.checkOut)}`,
          total_price: target.totalPrice,
          note: cancelReason,
        })
      }
    },
    [],
  )

  const deleteBooking = useCallback((bookingId: string) => {
    setBookings((prev) => prev.filter((item) => item.id !== bookingId))
  }, [])

  const recordPayment = useCallback(
    (
      bookingId: string,
      method: PaymentMethod,
      extraChargeAmount: number,
      extraChargeNote: string,
    ): PaymentRecord | null => {
      const target = bookings.find((b) => b.id === bookingId)
      if (!target) return null

      const nextSeq = loadJson<number>(STORAGE_KEYS.receiptSeq, 100) + 1
      saveJson(STORAGE_KEYS.receiptSeq, nextSeq)
      const now = new Date()
      const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
      const receiptNo = `RC-${ym}-${String(nextSeq).padStart(4, '0')}`
      const safeExtra = Math.max(0, Math.round(extraChargeAmount))
      const baseAmount =
        (target.roomSubtotal ?? target.totalPrice - (target.extraCharges ?? 0)) +
        (target.addonsSubtotal ?? 0)
      const finalAmount =
        target.roomSubtotal !== undefined
          ? baseAmount + safeExtra
          : target.totalPrice - (target.extraCharges ?? 0) + safeExtra

      const payment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        receiptNo,
        bookingId,
        amount: finalAmount,
        extraChargeAmount: safeExtra,
        extraChargeNote: extraChargeNote.trim(),
        method,
        paidAt: now.toISOString(),
      }

      setBookings((prev) =>
        prev.map((item) =>
          item.id === bookingId
            ? {
                ...item,
                extraCharges: safeExtra,
                totalPrice: finalAmount,
                payment,
              }
            : item,
        ),
      )

      return payment
    },
    [bookings],
  )

  const addCareLog = useCallback(
    async (
      entry: Omit<CareLogEntry, 'id' | 'createdAt' | 'sentToLine'>,
      sendToLine: boolean,
    ): Promise<CareLogEntry> => {
      let sent = false
      if (sendToLine) {
        sent = await notifyCareLogViaLine({
          customer_line_user_id: '',
          pet_name: entry.petName,
          slot_label: entry.slotLabel,
          meal_status: entry.mealStatus,
          activity_note: entry.activityNote,
          photo_url: entry.photoUrl,
        })
      }
      const created: CareLogEntry = {
        ...entry,
        id: `log-${Date.now()}`,
        sentToLine: sent || sendToLine,
        createdAt: new Date().toISOString(),
      }
      setCareLogs((prev) => [created, ...prev])
      return created
    },
    [],
  )

  const value = useMemo<PetShopContextValue>(
    () => ({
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
      startLoading,
      stopLoading,
      withPetLoader,
      connectedLineUser,
      toggleLineConnection,
      userRole,
      setUserRole,
      isLiveBackend: isSupabaseConfigured,
      roomTypes,
      roomsWithAvailability,
      addRoomType,
      updateRoomType,
      toggleRoomActive,
      pets,
      activePets,
      addPet,
      updatePet,
      softDeletePet,
      bookings,
      createBooking,
      updateBookingStatus,
      deleteBooking,
      recordPayment,
      careLogs,
      addCareLog,
    }),
    [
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
      startLoading,
      stopLoading,
      withPetLoader,
      connectedLineUser,
      toggleLineConnection,
      userRole,
      setUserRole,
      roomTypes,
      roomsWithAvailability,
      addRoomType,
      updateRoomType,
      toggleRoomActive,
      pets,
      activePets,
      addPet,
      updatePet,
      softDeletePet,
      bookings,
      createBooking,
      updateBookingStatus,
      deleteBooking,
      recordPayment,
      careLogs,
      addCareLog,
    ],
  )

  return <PetShopContext.Provider value={value}>{children}</PetShopContext.Provider>
}

export function usePetShop(): PetShopContextValue {
  const ctx = useContext(PetShopContext)
  if (!ctx) {
    throw new Error('usePetShop must be used inside <PetShopProvider>')
  }
  return ctx
}

