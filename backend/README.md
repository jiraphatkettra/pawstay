# PawStay Backend (Python FastAPI — Cloudflare R2 + LINE Messaging API)

บริการหลังบ้านขนาดเบาสำหรับเก็บ Secret Keys ของ **Cloudflare R2** และ **LINE Official Account** อย่างปลอดภัย (ไม่เปิดเผยในฝั่ง React Frontend)

## วิธีติดตั้งและรันบนเครื่อง

```powershell
cd D:\ProjectPetShop\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# แก้ไขค่าใน .env ให้ครบ (Supabase, R2, LINE)
uvicorn main:app --reload --port 8000
```

## Endpoints หลัก
- `GET /health` — ตรวจสอบสถานะการเชื่อมต่อ R2 / LINE / Supabase
- `POST /api/r2/presign` — ตรวจ Supabase Bearer Token และออก Presigned PUT URL (อายุ 120 วินาที) ให้ React อัปโหลดรูปตรงขึ้น Cloudflare R2
- `POST /api/line/notify/booking` — ส่ง Flex Message แจ้งเตือนการจองและสถานะเข้า LINE ร้าน / ลูกค้า
- `POST /api/line/notify/care-log` — ส่งรายงานและภาพถ่ายดูแลประจำวันเข้า LINE ลูกค้า (เฉพาะแอดมิน)
- `POST /webhook/line` — รับ Webhook จาก LINE (พิมพ์ `/myid` ในแชท LINE OA เพื่อดู `userId`/`groupId` สำหรับตั้งค่า `LINE_ADMIN_TARGET_ID`)
