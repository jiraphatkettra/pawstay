import uuid
from typing import Literal
import boto3
from botocore.config import Config
from fastapi import HTTPException, status
from config import Settings

AllowedFolder = Literal["pets", "vaccines", "rooms", "care-logs"]

ALLOWED_MIME_TO_EXT: dict[str, str] = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB


def create_r2_presigned_upload(
    settings: Settings,
    folder: AllowedFolder,
    content_type: str,
    file_size: int,
    owner_scope: str,
) -> dict[str, str]:
    """
    Generates a short-lived S3-compatible Presigned PUT URL for Cloudflare R2.
    Secret keys stay strictly on the Python server; React uploads directly to R2.
    """
    if not settings.r2_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Cloudflare R2 is not configured yet (.env missing R2_* credentials).",
        )

    ext = ALLOWED_MIME_TO_EXT.get(content_type.lower())
    if not ext:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="รองรับเฉพาะไฟล์รูปภาพ JPEG, PNG หรือ WebP เท่านั้น",
        )

    if file_size <= 0 or file_size > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="ขนาดไฟล์ต้องไม่เกิน 5 MB",
        )

    object_key = f"{folder}/{owner_scope}/{uuid.uuid4().hex}.{ext}"

    s3 = boto3.client(
        "s3",
        endpoint_url=f"https://{settings.r2_account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=settings.r2_access_key_id,
        aws_secret_access_key=settings.r2_secret_access_key,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )

    upload_url = s3.generate_presigned_url(
        ClientMethod="put_object",
        Params={
            "Bucket": settings.r2_bucket_name,
            "Key": object_key,
            "ContentType": content_type,
        },
        ExpiresIn=120,  # 2-minute window
    )

    public_url = (
        f"{settings.r2_public_base_url}/{object_key}"
        if settings.r2_public_base_url
        else object_key
    )

    return {
        "uploadUrl": upload_url,
        "publicUrl": public_url,
        "objectKey": object_key,
    }
