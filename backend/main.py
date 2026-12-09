import json
from typing import Optional
from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from auth import AuthenticatedUser, verify_supabase_user
from config import get_settings
from line_service import (
    build_booking_flex_message,
    build_care_log_flex_message,
    push_line_message,
    reply_line_text,
    verify_line_signature,
)
from r2_service import AllowedFolder, create_r2_presigned_upload

settings = get_settings()

app = FastAPI(
    title="PawStay Pet Hotel API",
    version="1.0.0",
    description="Micro-backend for Cloudflare R2 Presigned Uploads & LINE Messaging API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


class PresignRequest(BaseModel):
    folder: AllowedFolder
    content_type: str = Field(..., examples=["image/jpeg"])
    file_size: int = Field(..., gt=0)


class BookingNotifyRequest(BaseModel):
    booking_code: str
    event_type: str = Field(..., examples=["created", "approved", "checked_in", "checked_out", "cancelled"])
    pet_name: str
    room_name: str
    date_range: str
    total_price: int
    customer_line_user_id: Optional[str] = None
    note: str = ""


class CareLogNotifyRequest(BaseModel):
    customer_line_user_id: str
    pet_name: str
    slot_label: str
    meal_status: str
    activity_note: str
    photo_url: Optional[str] = None


EVENT_COPY: dict[str, tuple[str, str]] = {
    "created": ("มีคำขอจองห้องพักใหม่", "รอผู้ดูแลตรวจสอบ"),
    "approved": ("ยืนยันการจองห้องพักเรียบร้อย", "อนุมัติแล้ว"),
    "checked_in": ("น้องเช็กอินเข้าพักเรียบร้อยแล้ว", "กำลังเข้าพัก"),
    "checked_out": ("น้องพร้อมรับกลับบ้านแล้วครับ", "ส่งคืนเรียบร้อย"),
    "cancelled": ("แจ้งยกเลิกรายการจองห้องพัก", "ยกเลิกแล้ว"),
}


@app.get("/health")
async def health() -> dict[str, object]:
    cfg = get_settings()
    return {
        "status": "ok",
        "r2Configured": cfg.r2_configured,
        "lineConfigured": cfg.line_configured,
        "supabaseConfigured": cfg.supabase_configured,
    }


@app.post("/api/r2/presign")
async def presign_r2_upload(
    payload: PresignRequest,
    user: AuthenticatedUser = Depends(verify_supabase_user),
) -> dict[str, str]:
    cfg = get_settings()
    # Only admins may upload room showcase photos or daily care logs
    if payload.folder in ("rooms", "care-logs") and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="เฉพาะผู้ดูแลร้านเท่านั้นที่อัปโหลดรูปในหมวดนี้ได้",
        )

    owner_scope = "shop" if payload.folder in ("rooms", "care-logs") else user.user_id
    return create_r2_presigned_upload(
        settings=cfg,
        folder=payload.folder,
        content_type=payload.content_type,
        file_size=payload.file_size,
        owner_scope=owner_scope,
    )


@app.post("/api/line/notify/booking")
async def notify_booking(
    payload: BookingNotifyRequest,
    user: AuthenticatedUser = Depends(verify_supabase_user),
) -> dict[str, object]:
    cfg = get_settings()
    if payload.event_type != "created" and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="เฉพาะผู้ดูแลร้านเท่านั้นที่แจ้งเปลี่ยนสถานะการจองได้",
        )

    title, status_label = EVENT_COPY.get(
        payload.event_type,
        ("อัปเดตสถานะการจอง", payload.event_type),
    )
    flex = build_booking_flex_message(
        booking_code=payload.booking_code,
        title=title,
        status_label=status_label,
        pet_name=payload.pet_name,
        room_name=payload.room_name,
        date_range=payload.date_range,
        total_price=payload.total_price,
        note=payload.note,
    )

    results: dict[str, object] = {}
    if payload.event_type == "created" and cfg.line_admin_target_id:
        results["admin"] = await push_line_message(cfg, cfg.line_admin_target_id, [flex])

    if payload.customer_line_user_id:
        results["customer"] = await push_line_message(cfg, payload.customer_line_user_id, [flex])

    return {"ok": True, "results": results}


@app.post("/api/line/notify/care-log")
async def notify_care_log(
    payload: CareLogNotifyRequest,
    user: AuthenticatedUser = Depends(verify_supabase_user),
) -> dict[str, object]:
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="เฉพาะผู้ดูแลร้านเท่านั้นที่ส่งรายงานดูแลประจำวันได้",
        )

    cfg = get_settings()
    flex = build_care_log_flex_message(
        pet_name=payload.pet_name,
        slot_label=payload.slot_label,
        meal_status=payload.meal_status,
        activity_note=payload.activity_note,
        photo_url=payload.photo_url,
    )
    result = await push_line_message(cfg, payload.customer_line_user_id, [flex])
    return {"ok": True, "result": result}


@app.post("/webhook/line")
async def line_webhook(
    request: Request,
    x_line_signature: str = Header(default=""),
) -> dict[str, object]:
    cfg = get_settings()
    body = await request.body()

    if not verify_line_signature(body, x_line_signature, cfg.line_channel_secret):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid LINE webhook signature",
        )

    data = json.loads(body.decode("utf-8"))
    events = data.get("events", [])
    for ev in events:
        ev_type = ev.get("type")
        reply_token = ev.get("replyToken", "")
        source = ev.get("source", {})
        source_id = source.get("groupId") or source.get("userId") or ""

        if ev_type == "follow":
            await reply_line_text(
                cfg,
                reply_token,
                "สวัสดีครับ ยินดีต้อนรับสู่ PawStay Pet Hotel!\n"
                "คุณสามารถจองห้องพัก ดูประวัติวัคซีน และติดตามภาพถ่ายอัปเดตของน้องผ่านหน้าเว็บไซต์ของเราได้เลยครับ",
            )
        elif ev_type == "message" and ev.get("message", {}).get("type") == "text":
            text = str(ev["message"].get("text", "")).strip()
            if text.lower() == "/myid":
                await reply_line_text(
                    cfg,
                    reply_token,
                    f"LINE Source ID ของคุณคือ:\n{source_id}\n(นำไปใส่ใน LINE_ADMIN_TARGET_ID หากต้องการรับแจ้งเตือนแอดมิน)",
                )

    return {"ok": True, "received": len(events)}
