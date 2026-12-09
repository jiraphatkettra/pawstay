export type Species = 'dog' | 'cat'
export type SpeciesFilter = 'all' | Species
export type UserRole = 'customer' | 'admin'

export type PricingType = 'perStay' | 'perNight' | 'perPetStay' | 'perPetNight'

export interface AddonService {
  id: string
  name: string
  nameBySpecies?: Partial<Record<Species, string>>
  desc: string
  descBySpecies?: Partial<Record<Species, string>>
  price: number
  pricingType: PricingType
  unitLabel: string
}

export interface ResolvedAddonService extends AddonService {
  displayName: string
  displayDesc: string
}

export interface DailyScheduleItem {
  time: string
  activity: string
}

export interface RoomType {
  id: string
  name: string
  species: Species
  speciesLabel: string
  pricePerNight: number
  maxPets: number
  weightLimit: string
  size: string
  cooling: string
  availableCount: number
  isActive?: boolean
  badge: string
  zoneNote: string
  image: string
  imageAlt: string
  features: string[]
  description: string
  fullDescription: string
  includedServices: string[]
  dailySchedule: DailyScheduleItem[]
  preparationNotes: string[]
}

export interface PetProfile {
  id: string
  name: string
  species: Species
  breed: string
  weightKg: number
  vaccineExpireDate: string
  foodNote: string
  medNote: string
  specialNote: string
  emergencyPhone: string
  photoUrl?: string
  vaccineDocUrl?: string
  isActive: boolean
  createdAt: string
}

export type BookingStatusStep = 1 | 2 | 3 | 4

export type BookingStatus =
  | 'pending'
  | 'approved'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'no_show'

export type PaymentMethod = 'cash' | 'transfer_qr'

export interface PaymentRecord {
  id: string
  receiptNo: string
  bookingId: string
  amount: number
  extraChargeAmount: number
  extraChargeNote: string
  method: PaymentMethod
  paidAt: string
}

export interface CareLogEntry {
  id: string
  bookingId: string
  petName: string
  slotLabel: string
  mealStatus: string
  activityNote: string
  photoUrl?: string
  sentToLine: boolean
  createdAt: string
}

export interface BookingRecord {
  id: string
  code: string
  roomId: string
  roomName: string
  roomImage: string
  roomSpecies?: Species
  petId?: string
  ownerName: string
  ownerPhone: string
  petName: string
  breedWeight: string
  petCount: number
  checkIn: string
  checkOut: string
  nights: number
  addons: string[]
  foodNote?: string
  medNote?: string
  vaccineDate?: string
  vaccineDocUrl?: string
  roomSubtotal?: number
  addonsSubtotal?: number
  extraCharges?: number
  totalPrice: number
  status: BookingStatus
  statusStep: BookingStatusStep
  cancelReason?: string
  payment?: PaymentRecord
  createdAt: string
}

export type FaqCategory = 'all' | 'vaccine' | 'booking' | 'care'

export interface FaqItem {
  category: Exclude<FaqCategory, 'all'>
  q: string
  a: string
}

export function statusToStep(status: BookingStatus): BookingStatusStep {
  if (status === 'pending') return 1
  if (status === 'approved') return 2
  if (status === 'checked_in') return 3
  return 4
}
