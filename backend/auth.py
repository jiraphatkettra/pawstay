from dataclasses import dataclass
from typing import Optional
import httpx
from fastapi import Header, HTTPException, status
from config import get_settings


@dataclass(frozen=True)
class AuthenticatedUser:
    user_id: str
    email: str
    role: str  # "customer" | "admin"


async def verify_supabase_user(
    authorization: Optional[str] = Header(default=None),
) -> AuthenticatedUser:
    """
    Validates a Supabase access token from the React client and resolves the user's role.
    """
    settings = get_settings()
    if not settings.supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase is not configured on the backend (.env missing SUPABASE_URL / SUPABASE_ANON_KEY).",
        )

    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer access token.",
        )

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Empty access token.")

    async with httpx.AsyncClient(timeout=10.0) as client:
        user_resp = await client.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={
                "Authorization": f"Bearer {token}",
                "apikey": settings.supabase_anon_key,
            },
        )
        if user_resp.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired Supabase session token.",
            )
        user_data = user_resp.json()
        user_id = str(user_data.get("id", ""))
        email = str(user_data.get("email", ""))

        # Query role from public.profiles
        role = "customer"
        api_key = settings.supabase_service_role_key or settings.supabase_anon_key
        auth_header = f"Bearer {settings.supabase_service_role_key or token}"
        prof_resp = await client.get(
            f"{settings.supabase_url}/rest/v1/profiles",
            params={"id": f"eq.{user_id}", "select": "role"},
            headers={"Authorization": auth_header, "apikey": api_key},
        )
        if prof_resp.status_code == 200:
            rows = prof_resp.json()
            if isinstance(rows, list) and rows:
                role = str(rows[0].get("role", "customer"))

    return AuthenticatedUser(user_id=user_id, email=email, role=role)
