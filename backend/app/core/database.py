from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import URL, make_url
from sqlalchemy.orm import sessionmaker
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BACKEND_DIR.parent


class DatabaseSettings(BaseSettings):
    database_url: str | None = None
    db_host: str = "127.0.0.1"
    db_port: int = 5432
    db_name: str = "civicfix_ai"
    db_user: str = "civicfix_app"
    db_password: str | None = None

    model_config = SettingsConfigDict(
        env_file=(
            PROJECT_DIR / ".env.local",
            BACKEND_DIR / ".env",
        ),
        env_file_encoding="utf-8-sig",
        extra="ignore",
    )


db_settings = DatabaseSettings()

if db_settings.database_url:
    database_url = make_url(
        db_settings.database_url
    ).set(drivername="postgresql+psycopg")
else:
    if not db_settings.db_password:
        raise RuntimeError("Database credentials are missing.")

    database_url = URL.create(
        drivername="postgresql+psycopg",
        username=db_settings.db_user,
        password=db_settings.db_password,
        host=db_settings.db_host,
        port=db_settings.db_port,
        database=db_settings.db_name,
    )

engine = create_engine(
    database_url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
    echo=False,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False,
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
