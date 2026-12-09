import { getAccessToken, isSupabaseConfigured } from './supabase'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(
  /\/$/,
  '',
)

export type UploadFolder = 'pets' | 'vaccines' | 'rooms' | 'care-logs'

export interface UploadResult {
  publicUrl: string
  objectKey: string
  uploadedToR2: boolean
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'))
    reader.readAsDataURL(file)
  })
}

/**
 * Uploads an image directly to Cloudflare R2 via a short-lived Presigned PUT URL
 * issued by the Python FastAPI backend. Falls back to local Data URL preview when
 * Supabase/R2 backend keys are not configured yet.
 */
export async function uploadImageToR2(file: File, folder: UploadFolder): Promise<UploadResult> {
  const token = await getAccessToken()

  if (isSupabaseConfigured && token) {
    const presignRes = await fetch(`${API_BASE_URL}/api/r2/presign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        folder,
        content_type: file.type || 'image/jpeg',
        file_size: file.size,
      }),
    })

    if (!presignRes.ok) {
      const err = await presignRes.json().catch(() => ({ detail: 'อัปโหลดรูปไม่สำเร็จ' }))
      throw new Error(String(err.detail ?? 'อัปโหลดรูปไม่สำเร็จ'))
    }

    const { uploadUrl, publicUrl, objectKey } = (await presignRes.json()) as {
      uploadUrl: string
      publicUrl: string
      objectKey: string
    }

    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'image/jpeg' },
      body: file,
    })

    if (!putRes.ok) {
      throw new Error('ส่งไฟล์ไปยัง Cloudflare R2 ไม่สำเร็จ (ตรวจสอบการตั้งค่า CORS บน R2)')
    }

    return { publicUrl, objectKey, uploadedToR2: true }
  }

  // Local fallback when running without live R2 backend credentials
  const localUrl = await fileToDataUrl(file)
  return {
    publicUrl: localUrl,
    objectKey: `local/${folder}/${file.name}`,
    uploadedToR2: false,
  }
}

export interface BookingLineNotifyPayload {
  booking_code: string
  event_type: 'created' | 'approved' | 'checked_in' | 'checked_out' | 'cancelled'
  pet_name: string
  room_name: string
  date_range: string
  total_price: number
  customer_line_user_id?: string
  note?: string
}

export async function notifyBookingViaLine(payload: BookingLineNotifyPayload): Promise<boolean> {
  const token = await getAccessToken()
  if (!isSupabaseConfigured || !token) return false

  try {
    const res = await fetch(`${API_BASE_URL}/api/line/notify/booking`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
    return res.ok
  } catch {
    return false
  }
}

export interface CareLogLineNotifyPayload {
  customer_line_user_id: string
  pet_name: string
  slot_label: string
  meal_status: string
  activity_note: string
  photo_url?: string
}

export async function notifyCareLogViaLine(payload: CareLogLineNotifyPayload): Promise<boolean> {
  const token = await getAccessToken()
  if (!isSupabaseConfigured || !token) return false

  try {
    const res = await fetch(`${API_BASE_URL}/api/line/notify/care-log`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
    return res.ok
  } catch {
    return false
  }
}

