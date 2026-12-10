# PawStay — แผนงานทำต่อวันพรุ่งนี้ (Handoff Report)

สร้างเมื่อ: 11 ธ.ค. 2569 (02:45 น.)  
โปรเจกต์: `d:\ProjectPetShop\frontend` (Vite + React 19 + TypeScript + Tailwind v4)  
Dev Server: `http://127.0.0.1:5173/`

---

## 1. สิ่งที่ทำเสร็จและใช้งานได้จริงแล้ว

### หน้าเว็บ & UI/UX
- **โครงดีไซน์เดิมของ PawStay คงไว้ครบ** (โทนสี Aqua `#15bcd0`, Coral `#ff6b3d`, Cream `#fbfaf7`, ฟอนต์ Fredoka / Anuphan / IBM Plex Sans Thai, Navbar แบบ Floating Pill)
- **Timeline จองห้องแบบ Scroll-Scrubbed** (`src/components/BookingTimeline.tsx`) — เส้นไล่ลงตามสกรอลล์ (ไม่มีจุดเรืองแสงสีฟ้าและไม่มีกล่อง eyebrow ตามคำขอ)
- **FAQ + น้องแมวเลียอุ้งเท้า** (`src/components/GroomingCatMascot.tsx`) — จัดหัวข้อชิดซ้าย ไม่มีกล่อง `?` หางแมวแกว่งสมูท
- **ตัวอย่างแชท LINE อัปเดต 3 รอบ/วัน** (`src/components/CareUpdatesPoster.tsx`) — สไลด์วนอัตโนมัติ เช้า/บ่าย/เย็น พร้อมภาพถ่ายสไตล์มือถือจริง (`public/images/care/care-morning.jpg`, `care-afternoon.jpg`)
- **Micro-interactions ครบชุด:**
  - `AnimatedNumber.tsx` — ตัวเลขราคาวิ่งนุ่มๆ เมื่อเปลี่ยนวัน/บริการเสริม
  - `BookingStamp.tsx` — ตราประทับ `PAWSTAY · BOOKED` หน้ายืนยันการจอง
  - `DayNightToggle.tsx` — สวิตช์ขาว-ดำ สปริงแบบ Motion.dev 12:7 พร้อมไอคอนพระอาทิตย์/พระจันทร์

### ระบบชมมุมห้องพัก & โหมดกลางคืน (`RoomDetailPage.tsx` + `index.css`)
- **ภาพห้องกลางคืน (Overview) ครบทั้ง 4 ห้องแล้ว:**
  - `public/images/rooms/cat-sky-condo-night.jpg`
  - `public/images/rooms/dog-cozy-suite-night.jpg`
  - `public/images/rooms/dog-family-villa-night.jpg`
  - `public/images/rooms/cat-vip-lounge-night.jpg`
- **ภาพมุมใกล้ (Angles) ที่มีแล้ว 7 ไฟล์:**
  - คอนโดแมว (กลางวันครบ 4 มุม): `cat-condo-door.jpg`, `cat-condo-steps.jpg`, `cat-condo-bed.jpg`, `cat-condo-window.jpg`
  - คอนโดแมว (กลางคืนได้แล้ว 1 มุม): `cat-condo-steps-night.jpg` ✅
  - วิลล่าสุนัขใหญ่ (กลางวัน 1 มุม): `dog-villa-garden.jpg`
  - ห้องสูทแมววิวสวน (กลางวัน 1 มุม): `cat-lounge-garden.jpg`
- **ทรานซิชั่นชมห้องสมบูรณ์แล้ว:**
  - กดจุดจากหน้าภาพรวม → **Optical Blur-Zoom-In (`1150ms`)** ล็อกจุดซูมตรงพิกัด `(x, y)` ของจุดที่กด
  - กด `← กลับภาพรวมห้อง` / `Esc` → **Reverse Blur-Zoom-Out (`1150ms`)** และรอจนภาพหยุดเบลอสนิทก่อนค่อยเด้งจุด hotspot ขึ้นมาทีละจุด
  - กดลูกศรซ้าย/ขวา `‹` `›` (หรือปุ่มคีย์บอร์ด `←` `→`) → **iPhone Duo Progressive Blur-Wave (`1300ms`, `cubic-bezier(0.42, 0, 0.22, 1)`)**
  - ป้ายชื่อมุมซ้ายล่าง & Tooltip กระชับ เหลือเฉพาะชื่อจุดไม่ขยายความ
  - รองรับ `angleNightImage` ใน `RoomDetailPage.tsx` แล้ว — สลับ Day/Night ในมุมซูมได้ทันทีและโชว์เฉพาะจุดที่มีภาพจริง

### Mobile Optimization & ตัดข้อความเยิ่นเย้อ
- ตรวจสอบและปรับให้ใช้งานง่ายบนมือถือ (375px–390px) + ตัดคำอธิบายยืดยาวออกครบทุกหน้า (หน้าหลัก, หน้ารายละเอียดห้อง, หน้าสัตว์เลี้ยงของฉัน, หน้าแอดมิน, Modal จองห้อง, Drawer การจองของฉัน, ใบยืนยันการจอง)

---

## 2. งานค้างสำหรับวันพรุ่งนี้: เจนภาพมุมใกล้ที่เหลืออีก 18 ภาพ

> **สาเหตุที่พักไว้:** โมเดล `image-generator` (Gemini Nano Banana 3) ติดโควต้า `HTTP 429 RESOURCE_EXHAUSTED` (รีเซ็ตประมาณ 03:55 น. วันที่ 11 ธ.ค. 2569)  
> **วิธีสั่งงานพรุ่งนี้:** เปิดแชทเดิมแล้วพิมพ์แค่ **"เจนต่อตามไฟล์ NEXT_STEPS_TOMORROW.md เลย"**  
> **ข้อควรระวังเวลาเจน:** สั่งทีละ 1 ภาพ (sequential) เพื่อไม่ให้ชน `HTTP 503` และบันทึกทุกไฟล์ลง `d:\ProjectPetShop\frontend\public\images\rooms\angles\`

### ชุด A — ห้องคอนโดแมวกระจกใส 3 ชั้น (`cat-condo-glass`) · เหลือกลางคืน 3 ภาพ

| # | ไฟล์เป้าหมาย (`public/images/rooms/angles/`) | ภาพต้นฉบับอ้างอิง | พิกัด `(x, y)` | ชื่อจุด |
|---|---|---|---|---|
| 1 | `cat-condo-door-night.jpg` | `angles/cat-condo-door.jpg` | `(28, 26)` | ประตูกระจกนิรภัย & มือจับทองเหลือง |
| 2 | `cat-condo-bed-night.jpg` | `angles/cat-condo-bed.jpg` | `(45, 59)` | เบาะนอนซักอบฆ่าเชื้อทุกวัน |
| 3 | `cat-condo-window-night.jpg` | `angles/cat-condo-window.jpg` | `(68, 44)` | วิวสวนรับแสงธรรมชาติ |

**แนวพรอมพ์ชุด A (Pixel-aligned 9:00 PM Relight):**
- คงองค์ประกอบ มุมกล้อง และสัดส่วนตรงพิกเซลเดียวกับภาพต้นฉบับ (`cat-sky-condo-night.jpg` mood)
- ตัดแสงกลางวันออก เปลี่ยนเป็นไฟหรี่อุ่น ~2700K เงานุ่มสงบ (สำหรับ `window-night` ให้ด้านนอกหน้าต่างเป็นสวนมืดยามค่ำคืนพร้อมไฟสวนอุ่นๆ จางๆ)

---

### ชุด B — ห้องแอร์ส่วนตัวสุนัขเล็ก–กลาง (`dog-cozy-suite`) · กลางวัน 3 + กลางคืน 3 = 6 ภาพ

อ้างอิงห้องเต็ม: `public/images/rooms/dog-cozy-suite.webp` (กลางวัน) และ `dog-cozy-suite-night.jpg` (กลางคืน)

| # | ไฟล์เป้าหมาย (`public/images/rooms/angles/`) | โหมด | พิกัด `(x, y)` | ชื่อจุด | แนวพรอมพ์โฟกัสเฉพาะจุด |
|---|---|---|---|---|---|
| 4 | `dog-suite-door.jpg` | กลางวัน | `(20, 56)` | ประตูกระจกโปร่ง & โถงทางเดิน | Close-up dedicated photo of the half-height clear glass swing gate with brushed silver latch, hinges, and sunlit warm corridor beyond from `dog-cozy-suite.webp`. |
| 5 | `dog-suite-door-night.jpg` | กลางคืน | `(20, 56)` | ประตูกระจกโปร่ง & โถงทางเดิน | Pixel-aligned 9:00 PM dimmed-lamp relight of `dog-suite-door.jpg` matching `dog-cozy-suite-night.jpg`. |
| 6 | `dog-suite-bowls.jpg` | กลางวัน | `(43, 74)` | ชามอาหารเซรามิก & มุมสายจูง | Dedicated close-up interior shot of the twin white/beige ceramic food & water bowls on the floor tray and woven dog leash hanging on the wooden wall peg rack from `dog-cozy-suite.webp`. |
| 7 | `dog-suite-bowls-night.jpg` | กลางคืน | `(43, 74)` | ชามอาหารเซรามิก & มุมสายจูง | Pixel-aligned 9:00 PM dimmed-lamp relight of `dog-suite-bowls.jpg` matching `dog-cozy-suite-night.jpg`. |
| 8 | `dog-suite-bed.jpg` | กลางวัน | `(70, 72)` | เบาะนอนหนานุ่ม & ตะกร้าของเล่น | Dedicated close-up shot of the golden retriever resting comfortably on the thick grey bolster dog bed with folded blanket and woven rope toy basket beside it from `dog-cozy-suite.webp`. |
| 9 | `dog-suite-bed-night.jpg` | กลางคืน | `(70, 72)` | เบาะนอนหนานุ่ม & ตะกร้าของเล่น | Pixel-aligned 9:00 PM dimmed-lamp relight of `dog-suite-bed.jpg` matching `dog-cozy-suite-night.jpg`. |

---

### ชุด C — ห้องวิลล่าครอบครัวสุนัขใหญ่ (`dog-family-villa`) · กลางวัน 2 + กลางคืน 3 = 5 ภาพ

อ้างอิงห้องเต็ม: `public/images/rooms/dog-family-villa.webp` (กลางวัน) และ `dog-family-villa-night.jpg` (กลางคืน)

| # | ไฟล์เป้าหมาย (`public/images/rooms/angles/`) | โหมด | พิกัด `(x, y)` | ชื่อจุด | แนวพรอมพ์โฟกัสเฉพาะจุด |
|---|---|---|---|---|---|
| 10 | `dog-villa-garden-night.jpg` | กลางคืน | `(18, 43)` | ทางเชื่อมลานสนามหญ้าส่วนตัว | Pixel-aligned 9:00 PM relight of existing `angles/dog-villa-garden.jpg` (dark tranquil garden path outside with soft warm garden bollard lights, warm dimmed room interior). |
| 11 | `dog-villa-beds.jpg` | กลางวัน | `(56, 70)` | เบาะนอนคู่ขนาดใหญ่ & พรมถัก | Dedicated close-up of the twin plush dog beds (sage green bolster bed + cream sherpa bed) on the woven jute rug with rope toys from `dog-family-villa.webp`. |
| 12 | `dog-villa-beds-night.jpg` | กลางคืน | `(56, 70)` | เบาะนอนคู่ขนาดใหญ่ & พรมถัก | Pixel-aligned 9:00 PM dimmed-lamp relight of `dog-villa-beds.jpg` matching `dog-family-villa-night.jpg`. |
| 13 | `dog-villa-ramp.jpg` | กลางวัน | `(62, 55)` | มุมบ้านไม้โอ๊ค & ทางลาดกันลื่น | Dedicated close-up of the built-in oak dog cubby bench with soft beige cushions, round hideaway entrance, and wooden ribbed ramp against the sage paneled wall from `dog-family-villa.webp`. |
| 14 | `dog-villa-ramp-night.jpg` | กลางคืน | `(62, 55)` | มุมบ้านไม้โอ๊ค & ทางลาดกันลื่น | Pixel-aligned 9:00 PM dimmed-lamp relight of `dog-villa-ramp.jpg` matching `dog-family-villa-night.jpg`. |

---

### ชุด D — ห้องสูทแมววิวสวน & คอนโดไม้ (`cat-vip-lounge`) · กลางวัน 2 + กลางคืน 3 = 5 ภาพ

อ้างอิงห้องเต็ม: `public/images/rooms/cat-vip-lounge.webp` (กลางวัน) และ `cat-vip-lounge-night.jpg` (กลางคืน)

| # | ไฟล์เป้าหมาย (`public/images/rooms/angles/`) | โหมด | พิกัด `(x, y)` | ชื่อจุด | แนวพรอมพ์โฟกัสเฉพาะจุด |
|---|---|---|---|---|---|
| 15 | `cat-lounge-garden-night.jpg` | กลางคืน | `(27, 38)` | หน้าต่างบานใหญ่ชมสวน | Pixel-aligned 9:00 PM relight of existing `angles/cat-lounge-garden.jpg` (night garden outside the large multi-pane window, cozy warm dimmed lamp glow on the linen window bench and sleeping cat). |
| 16 | `cat-lounge-fountain.jpg` | กลางวัน | `(34, 84)` | น้ำพุเซรามิกกรองน้ำสะอาด | Dedicated close-up of the stoneware ceramic cat water fountain with gently flowing clean water and small ceramic food dish on the dark slate coffee table from `cat-vip-lounge.webp`. |
| 17 | `cat-lounge-fountain-night.jpg` | กลางคืน | `(34, 84)` | น้ำพุเซรามิกกรองน้ำสะอาด | Pixel-aligned 9:00 PM dimmed-lamp relight of `cat-lounge-fountain.jpg` matching `cat-vip-lounge-night.jpg`. |
| 18 | `cat-lounge-tree.jpg` | กลางวัน | `(78, 46)` | คอนโดไม้ธรรมชาติ & สะพานแขวน | Dedicated close-up of the sculptural natural driftwood cat tree tower with sisal-wrapped posts, round padded perches, tabby cat relaxing on the middle branch, and curved wall bridges from `cat-vip-lounge.webp`. |
| 19 | `cat-lounge-tree-night.jpg` | กลางคืน | `(78, 46)` | คอนโดไม้ธรรมชาติ & สะพานแขวน | Pixel-aligned 9:00 PM dimmed-lamp relight of `cat-lounge-tree.jpg` matching `cat-vip-lounge-night.jpg`. |

---

## 3. ขั้นตอนหลังเจนครบ 18 ภาพ

1. อัปเดต `ROOM_HOTSPOTS` ใน `d:\ProjectPetShop\frontend\src\components\RoomDetailPage.tsx` เพิ่มครบทั้ง 4 ห้อง (ใส่ทั้ง `angleImage` และ `angleNightImage` ครบทุกจุด)
2. รัน `npm run build` ใน `d:\ProjectPetShop\frontend` ตรวจ TypeScript & Vite build ให้ผ่าน 0 errors
3. เปิดตรวจครบทั้ง 4 ห้องใน Chrome ทั้งโหมดกลางวัน & กลางคืน (ทดสอบ Blur-Zoom เข้าจุด, สลับ Day/Night คามุมซูม, และกวาดซ้ายขวาแบบ iPhone Duo)
