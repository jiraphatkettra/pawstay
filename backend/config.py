import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    frontend_origins: list[str]
    supabase_url: str
    supabase_anon_key: str
    supabase_service_role_key: str
    r2_account_id: str
    r2_access_key_id: str
    r2_secret_access_key: str
    r2_bucket_name: str
    r2_public_base_url: str
    line_channel_access_token: str
    line_channel_secret: str
    line_admin_target_id: str

    @property
    def r2_configured(self) -> bool:
        return all([
            self.r2_account_id,
            self.r2_access_key_id,
            self.r2_secret_access_key,
            self.r2_bucket_name,
        ])

    @property
    def line_configured(self) -> bool:
        return bool(self.line_channel_access_token and self.line_channel_secret)

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_anon_key)


def get_settings() -> Settings:
    raw_origins = os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:5173,http://localhost:5173")
    origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    return Settings(
        frontend_origins=origins,
        supabase_url=os.getenv("SUPABASE_URL", "").rstrip("/"),
        supabase_anon_key=os.getenv("SUPABASE_ANON_KEY", ""),
        supabase_service_role_key=os.getenv("SUPABASE_SERVICE_ROLE_KEY", ""),
        r2_account_id=os.getenv("R2_ACCOUNT_ID", ""),
        r2_access_key_id=os.getenv("R2_ACCESS_KEY_ID", ""),
        r2_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY", ""),
        r2_bucket_name=os.getenv("R2_BUCKET_NAME", "pawstay-media"),
        r2_public_base_url=os.getenv("R2_PUBLIC_BASE_URL", "").rstrip("/"),
        line_channel_access_token=os.getenv("LINE_CHANNEL_ACCESS_TOKEN", ""),
        line_channel_secret=os.getenv("LINE_CHANNEL_SECRET", ""),
        line_admin_target_id=os.getenv("LINE_ADMIN_TARGET_ID", ""),
    )
