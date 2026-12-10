import type { AddonService, ResolvedAddonService, RoomType, Species } from '../types/petshop'

export const ADDON_SERVICES: AddonService[] = [
  {
    id: 'bath-groom',
    name: 'อาบน้ำ-เป่าขนก่อนรับกลับ',
    desc: 'อาบน้ำ ตัดเล็บ เช็ดหู ก่อนกลับบ้าน',
    price: 250,
    pricingType: 'perPetStay',
    unitLabel: 'ต่อตัว / ครั้ง',
  },
  {
    id: 'extra-play',
    name: 'เพิ่มรอบกิจกรรมส่วนตัว',
    nameBySpecies: {
      dog: 'เพิ่มรอบพาเดินเล่นส่วนตัว',
      cat: 'เพิ่มรอบเล่นไม้ตกแมวส่วนตัว',
    },
    desc: 'เพิ่มรอบเล่นกับพี่เลี้ยง + คลิป LINE',
    descBySpecies: {
      dog: 'เดินสนามเพิ่มรอบพิเศษ + คลิป LINE',
      cat: 'เล่นไม้ตกแมวและแปรงขน + คลิป LINE',
    },
    price: 120,
    pricingType: 'perNight',
    unitLabel: 'ต่อห้อง / คืน',
  },
  {
    id: 'wet-food',
    name: 'อาหารเปียกพรีเมียมเสริมมื้อ',
    desc: 'สูตรเนื้อไก่/แซลมอน เสิร์ฟคู่มื้อหลัก',
    price: 80,
    pricingType: 'perPetNight',
    unitLabel: 'ต่อตัว / คืน',
  },
  {
    id: 'late-checkout',
    name: 'เช็กเอาท์สายถึง 19:00 น.',
    desc: 'รับกลับช้าได้ถึง 19:00 น.',
    price: 150,
    pricingType: 'perStay',
    unitLabel: 'ต่อห้อง / ครั้ง',
  },
]

export function getAddonForSpecies(addon: AddonService, species: Species): ResolvedAddonService {
  return {
    ...addon,
    displayName: addon.nameBySpecies?.[species] ?? addon.name,
    displayDesc: addon.descBySpecies?.[species] ?? addon.desc,
  }
}

export function calcAddonCost(addon: AddonService, nights: number, petCount = 1): number {
  const safeNights = Math.max(1, nights)
  const safePets = Math.max(1, petCount)
  if (addon.pricingType === 'perPetNight') return addon.price * safeNights * safePets
  if (addon.pricingType === 'perPetStay') return addon.price * safePets
  if (addon.pricingType === 'perNight') return addon.price * safeNights
  return addon.price
}

export function calcAddonsTotal(selectedAddonIds: string[], nights: number, petCount = 1): number {
  return selectedAddonIds.reduce((sum, id) => {
    const addon = ADDON_SERVICES.find((a) => a.id === id)
    if (!addon) return sum
    return sum + calcAddonCost(addon, nights, petCount)
  }, 0)
}

export const ROOM_TYPES: RoomType[] = [
  {
    id: 'cat-condo-glass',
    name: 'คอนโดแมวกระจกใส 3 ชั้น',
    species: 'cat',
    speciesLabel: 'เฉพาะน้องแมว',
    pricePerNight: 450,
    maxPets: 2,
    weightLimit: 'เหมาะกับน้องแมวทุกสายพันธุ์',
    size: '120 × 150 ซม.',
    cooling: 'แอร์แยกโซน 24 ชม.',
    availableCount: 3,
    badge: 'โซนแมวเงียบสงบ',
    zoneNote: 'อาคารโซนแมวแยก 100% ไร้เสียงเห่าและกลิ่นสุนัข',
    image: '/images/rooms/cat-sky-condo.webp',
    imageAlt: 'ห้องคอนโดแมวกระจกใสพร้อมชั้นไม้ปีนป่ายและเบาะนอนนุ่ม',
    features: ['ชั้นปีนป่ายไม้โอ๊คแท้', 'กล้องดูน้องผ่านมือถือ', 'แยกอาคารห่างจากสุนัข'],
    description: 'ห้องกระจกโปร่ง 3 ชั้น แยกอาคารจากสุนัข พร้อมกระบะทรายส่วนตัว',
    fullDescription:
      'คอนโดแนวตั้ง 3 ระดับพร้อมชั้นไม้โอ๊คแท้และประตูกระจกนิรภัยโปร่งใส ในอาคารแยกเฉพาะโซนแมว คุมอุณหภูมิ 24–25°C ตลอด 24 ชม.',
    includedServices: [
      'ชั้นปีนป่ายไม้โอ๊ค 3 ระดับ พร้อมเบาะซักฆ่าเชื้อทุกวัน',
      'กระบะทรายส่วนตัว ตักทำความสะอาดวันละ 2–3 รอบ',
      'ปล่อยเล่นส่วนตัวในโถงแมว + กล้องดูน้อง 24 ชม.',
      'รายงานมื้ออาหารและการขับถ่ายพร้อมรูปทาง LINE วันละ 3 รอบ',
    ],
    dailySchedule: [
      { time: '08:30 น.', activity: 'มื้อเช้า เปลี่ยนน้ำสะอาด และตักกระบะทราย' },
      { time: '13:30 น.', activity: 'ปล่อยเล่นส่วนตัว + ส่งรูปอัปเดตทาง LINE' },
      { time: '17:30 น.', activity: 'มื้อเย็น เช็กอาการ และป้อนยา (ถ้ามี)' },
      { time: '21:00 น.', activity: 'เช็กอุณหภูมิและหรี่ไฟนอน' },
    ],
    preparationNotes: [
      'สมุดวัคซีนรวม–พิษสุนัขบ้า และกันเห็บหมัดไม่เกิน 30 วัน',
      'นำอาหารประจำตัวของน้องมาด้วยเพื่อลดอาการท้องเสีย',
      'รับ–ส่งน้องได้ทุกวัน 10:00–18:00 น.',
    ],
  },
  {
    id: 'dog-cozy-suite',
    name: 'ห้องแอร์ส่วนตัวสุนัขเล็ก–กลาง',
    species: 'dog',
    speciesLabel: 'สุนัข (ไม่เกิน 15 กก.)',
    pricePerNight: 550,
    maxPets: 1,
    weightLimit: 'น้ำหนักไม่เกิน 15 กก.',
    size: '150 × 200 ซม.',
    cooling: 'แอร์ + เครื่องฟอกอากาศ',
    availableCount: 4,
    badge: 'ยอดนิยม',
    zoneNote: 'โซนสุนัขพื้นกันลื่น ถนอมข้อสะโพก ไม่ขังกรง',
    image: '/images/rooms/dog-cozy-suite.webp',
    imageAlt: 'ห้องแอร์ส่วนตัวสำหรับสุนัขพร้อมประตูกระจกและเบาะนอนหนานุ่ม',
    features: ['พาเดินสนามหญ้า 2 รอบ/วัน', 'เบาะซักฆ่าเชื้อทุกวัน', 'แจ้งมื้ออาหารผ่าน LINE'],
    description: 'ห้องส่วนตัวไม่ขังกรง พื้นกันลื่น พร้อมพี่เลี้ยงพาเดินสนามเช้า–เย็น',
    fullDescription:
      'ห้องส่วนตัวไม่ขังกรงสำหรับสุนัขเล็ก–กลาง ประตูกระจกโปร่งไม่อึดอัด ปูพื้นกันลื่นถนอมข้อสะโพก พร้อมพี่เลี้ยงพาเดินสนามเช้า–เย็น',
    includedServices: [
      'ห้องส่วนตัวไม่ขังกรง พื้นกันลื่นเช็ดฆ่าเชื้อทุกวัน',
      'พาเดินเล่นและขับถ่ายสนามหญ้าวันละ 2 รอบ (เช้า–บ่าย)',
      'เบาะนอนและผ้าห่มซักอบฆ่าเชื้อเปลี่ยนสะอาดทุกวัน',
      'อุ่นอาหาร ป้อนยาตามตาราง และส่งรูปทาง LINE วันละ 3 รอบ',
    ],
    dailySchedule: [
      { time: '08:00 น.', activity: 'เดินสนามหญ้ารอบเช้าและเสิร์ฟมื้อเช้า' },
      { time: '11:00 น.', activity: 'ทำความสะอาดห้อง เช็ดอุ้งเท้า และพักผ่อน' },
      { time: '14:30 น.', activity: 'เดินเล่นรอบบ่าย + ส่งรูปอัปเดตทาง LINE' },
      { time: '17:30 น.', activity: 'มื้อเย็น ป้อนยา และเช็กความเรียบร้อยก่อนนอน' },
    ],
    preparationNotes: [
      'วัคซีนรวม 5 โรค–พิษสุนัขบ้าครบ และกันเห็บหมัดไม่เกิน 30 วัน',
      'นำสายจูงหรือสายรัดอกประจำตัวมาด้วย',
      'พกผ้าห่มหรือตุ๊กตาชิ้นโปรดมาวางในห้องได้',
    ],
  },
  {
    id: 'dog-family-villa',
    name: 'ห้องวิลล่าครอบครัวสุนัขใหญ่',
    species: 'dog',
    speciesLabel: 'สุนัขใหญ่ หรือ พักคู่ 2 ตัว',
    pricePerNight: 850,
    maxPets: 2,
    weightLimit: 'รองรับสุนัขใหญ่ทุกขนาด',
    size: '220 × 260 ซม.',
    cooling: 'แอร์คู่ + ระบายอากาศ',
    availableCount: 2,
    badge: 'สุนัขใหญ่ / พักคู่',
    zoneNote: 'ห้องใหญ่เชื่อมลานสนามหญ้าส่วนตัว สำหรับพันธุ์ใหญ่หรือพักคู่',
    image: '/images/rooms/dog-family-villa.webp',
    imageAlt: 'ห้องวิลล่ากว้างขวางสำหรับสุนัขพร้อมเบาะนอนคู่และทางเดินเชื่อมสนาม',
    features: ['พักรวมกันสำหรับพี่น้องบ้านเดียวกัน', 'พื้นที่วิ่งเล่นส่วนตัว', 'รายงานสุขภาพรายวัน'],
    description: 'ห้องกว้างพิเศษสำหรับพันธุ์ใหญ่ หรือพี่น้อง 2 ตัวที่อยากพักด้วยกัน',
    fullDescription:
      'ห้องวิลล่ากว้าง 220 × 260 ซม. สำหรับสุนัขพันธุ์ใหญ่หรือพี่น้อง 2 ตัวจากบ้านเดียวกัน พร้อมแอร์คู่และทางเชื่อมลานสนามหญ้าส่วนตัว',
    includedServices: [
      'รองรับสุนัขใหญ่ทุกขนาด หรือพี่น้องบ้านเดียวกันสูงสุด 2 ตัว',
      'เบาะนอนใหญ่พิเศษ พร้อมแยกชามอาหารเมื่อพักคู่',
      'ออกกำลังกายสนามหญ้าวันละ 2–3 รอบ + เช็ดอุ้งเท้าทุกครั้ง',
      'ส่งรูปและคลิปสั้นรายงานผ่าน LINE ทุกวัน',
    ],
    dailySchedule: [
      { time: '08:00 น.', activity: 'เดินสนามรอบเช้าและเสิร์ฟมื้อเช้าแยกชาม' },
      { time: '12:00 น.', activity: 'ทำความสะอาดห้อง เติมน้ำ และพักผ่อน' },
      { time: '15:00 น.', activity: 'วิ่งเล่นสนามรอบบ่าย + ส่งรูป/คลิปทาง LINE' },
      { time: '18:00 น.', activity: 'มื้อเย็น ป้อนยา และพาขับถ่ายรอบค่ำ' },
    ],
    preparationNotes: [
      'สมุดวัคซีนครบ และกันเห็บหมัดไม่เกิน 30 วัน',
      'ระบุนิสัยการกินหากพักคู่ 2 ตัว (ทานพร้อมกันหรือแยกชาม)',
      'นำอาหารประจำตัวและสายจูงที่เหมาะกับน้ำหนักน้องมาด้วย',
    ],
  },
  {
    id: 'cat-vip-lounge',
    name: 'ห้องสูทแมวส่วนตัว',
    species: 'cat',
    speciesLabel: 'เฉพาะน้องแมว (สูงสุด 3 ตัว)',
    pricePerNight: 750,
    maxPets: 3,
    weightLimit: 'เหมาะสำหรับแมว 1–3 ตัวจากบ้านเดียวกัน',
    size: '180 × 220 ซม.',
    cooling: 'แอร์ + เครื่องฟอกอากาศ',
    availableCount: 1,
    badge: 'ห้องสูทชมสวน',
    zoneNote: 'ห้องสูทมุมสงบ หน้าต่างชมสวนรับแดดเช้า พักได้สูงสุด 3 ตัว',
    image: '/images/rooms/cat-vip-lounge.webp',
    imageAlt: 'ห้องสูทแมวส่วนตัวพร้อมหน้าต่างบานใหญ่ชมสวนและคอนโดไม้ธรรมชาติ',
    features: ['หน้าต่างรับแสงแดดยามเช้า', 'น้ำพุแมวกรอง 3 ชั้น', 'ส่งคลิปอัปเดตทุกเย็นทาง LINE'],
    description: 'ห้องมุมสงบพร้อมหน้าต่างชมสวน น้ำพุแมว และคอนโดไม้หลายระดับ',
    fullDescription:
      'ห้องสูทกว้าง 180 × 220 ซม. ในมุมเงียบสงบ พร้อมหน้าต่างบานใหญ่ชมสวน คอนโดไม้ธรรมชาติ และน้ำพุแมวกรอง 3 ชั้น พักได้สูงสุด 3 ตัว',
    includedServices: [
      'หน้าต่างชมสวนรับแดดเช้า พร้อมแท่นนอนและคอนโดไม้หลายระดับ',
      'รองรับแมวบ้านเดียวกันได้สูงสุด 3 ตัว พร้อมกระบะทราย 2 จุด',
      'น้ำพุแมวกรอง 3 ชั้น + พี่เลี้ยงเข้าเล่นและแปรงขนวันละ 2 รอบ',
      'ส่งรูปกลางวันและคลิปสั้นทุกเย็นผ่าน LINE',
    ],
    dailySchedule: [
      { time: '08:30 น.', activity: 'เปิดม่านรับแดดเช้า เสิร์ฟมื้อเช้า และตักกระบะทราย' },
      { time: '13:30 น.', activity: 'เล่นและแปรงขนผ่อนคลาย + ส่งรูปทาง LINE' },
      { time: '17:30 น.', activity: 'มื้อเย็น เปลี่ยนน้ำพุแมว และส่งคลิปสั้นอัปเดต' },
      { time: '21:00 น.', activity: 'เช็กอุณหภูมิและหรี่ไฟนอน' },
    ],
    preparationNotes: [
      'วัคซีนรวม–พิษสุนัขบ้าครบ และกันเห็บหมัดไม่เกิน 30 วัน',
      'ระบุทรายแมวที่น้องคุ้นเคย หรือนำมาเองได้',
      'เหมาะกับแมวขี้อายที่ต้องการพื้นที่ส่วนตัวครบในห้อง',
    ],
  },
]
