import base64
import hashlib
import hmac
from typing import Any, Optional
import httpx
from config import Settings

LINE_PUSH_URL = "https://api.line.me/v2/bot/message/push"
LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply"


def verify_line_signature(body: bytes, signature: str, channel_secret: str) -> bool:
    if not signature or not channel_secret:
        return False
    digest = hmac.new(channel_secret.encode("utf-8"), body, hashlib.sha256).digest()
    expected = base64.b64encode(digest).decode("utf-8")
    return hmac.compare_digest(expected, signature)


def build_booking_flex_message(
    booking_code: str,
    title: str,
    status_label: str,
    pet_name: str,
    room_name: str,
    date_range: str,
    total_price: int,
    note: str = "",
) -> dict[str, Any]:
    body_contents: list[dict[str, Any]] = [
        {
            "type": "text",
            "text": "PAWSTAY PET HOTEL",
            "weight": "bold",
            "color": "#0b8fa0",
            "size": "xs",
        },
        {
            "type": "text",
            "text": title,
            "weight": "bold",
            "size": "lg",
            "margin": "sm",
            "wrap": True,
        },
        {
            "type": "text",
            "text": f"รหัสการจอง: {booking_code} • {status_label}",
            "size": "xs",
            "color": "#ff6b3d",
            "weight": "bold",
            "margin": "xs",
            "wrap": True,
        },
        {"type": "separator", "margin": "md"},
        {
            "type": "box",
            "layout": "vertical",
            "margin": "md",
            "spacing": "sm",
            "contents": [
                {"type": "text", "text": f"สัตว์เลี้ยง: {pet_name}", "size": "sm", "wrap": True},
                {"type": "text", "text": f"ห้องพัก: {room_name}", "size": "sm", "wrap": True},
                {"type": "text", "text": f"วันเข้า–ออก: {date_range}", "size": "sm", "wrap": True},
                {
                    "type": "text",
                    "text": f"ยอดชำระที่ร้าน: ฿{total_price:,}",
                    "size": "sm",
                    "weight": "bold",
                    "color": "#1b2430",
                },
            ],
        },
    ]

    if note:
        body_contents.append(
            {
                "type": "text",
                "text": f"หมายเหตุ: {note}",
                "size": "xs",
                "color": "#526273",
                "margin": "md",
                "wrap": True,
            }
        )

    return {
        "type": "flex",
        "altText": f"{title} ({booking_code}) - {pet_name}",
        "contents": {
            "type": "bubble",
            "body": {"type": "box", "layout": "vertical", "contents": body_contents},
        },
    }


def build_care_log_flex_message(
    pet_name: str,
    slot_label: str,
    meal_status: str,
    activity_note: str,
    photo_url: Optional[str] = None,
) -> dict[str, Any]:
    bubble: dict[str, Any] = {
        "type": "bubble",
        "body": {
            "type": "box",
            "layout": "vertical",
            "contents": [
                {
                    "type": "text",
                    "text": f"อัปเดตดูแลประจำวัน • {slot_label}",
                    "weight": "bold",
                    "color": "#059640",
                    "size": "xs",
                },
                {
                    "type": "text",
                    "text": f"น้อง{pet_name}",
                    "weight": "bold",
                    "size": "lg",
                    "margin": "sm",
                },
                {
                    "type": "text",
                    "text": f"การทานอาหาร: {meal_status}",
                    "size": "sm",
                    "color": "#0b8fa0",
                    "margin": "sm",
                },
                {
                    "type": "text",
                    "text": activity_note,
                    "size": "sm",
                    "color": "#1b2430",
                    "margin": "sm",
                    "wrap": True,
                },
            ],
        },
    }

    if photo_url and photo_url.startswith("https://"):
        bubble["hero"] = {
            "type": "image",
            "url": photo_url,
            "size": "full",
            "aspectRatio": "4:3",
            "aspectMode": "cover",
        }

    return {
        "type": "flex",
        "altText": f"อัปเดตน้อง{pet_name} ({slot_label}): {meal_status}",
        "contents": bubble,
    }


async def push_line_message(
    settings: Settings,
    target_id: str,
    messages: list[dict[str, Any]],
) -> dict[str, Any]:
    if not settings.line_configured:
        return {"sent": False, "reason": "LINE credentials not configured (.env)"}
    if not target_id:
        return {"sent": False, "reason": "Missing target LINE userId / groupId"}

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.post(
            LINE_PUSH_URL,
            headers={
                "Authorization": f"Bearer {settings.line_channel_access_token}",
                "Content-Type": "application/json",
            },
            json={"to": target_id, "messages": messages},
        )
        if resp.status_code >= 400:
            return {"sent": False, "status": resp.status_code, "detail": resp.text}
        return {"sent": True, "status": resp.status_code}


async def reply_line_text(settings: Settings, reply_token: str, text: str) -> None:
    if not settings.line_configured or not reply_token:
        return
    async with httpx.AsyncClient(timeout=10.0) as client:
        await client.post(
            LINE_REPLY_URL,
            headers={
                "Authorization": f"Bearer {settings.line_channel_access_token}",
                "Content-Type": "application/json",
            },
            json={
                "replyToken": reply_token,
                "messages": [{"type": "text", "text": text}],
            },
        )
