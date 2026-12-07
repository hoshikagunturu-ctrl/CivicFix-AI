from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)
from app.core.auth_dependencies import get_current_user

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)


def is_citizen_email(email: str) -> bool:
    domain = email.rsplit("@", 1)[-1].lower()
    return domain == "gmail.com"


def is_government_email(email: str) -> bool:
    domain = email.rsplit("@", 1)[-1].lower()

    return (
        domain in ("gov.in", "nic.in")
        or domain.endswith(".gov.in")
        or domain.endswith(".nic.in")
    )


class CitizenRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
    portal: Literal["citizen", "government"]


DUMMY_HASH = hash_password("DummyPasswordForTimingProtection123!")


@router.post("/register", status_code=201)
def register_citizen(
    data: CitizenRegister,
    db: Session = Depends(get_db),
):
    full_name = data.full_name.strip()
    email = data.email.strip().lower()

    if not is_citizen_email(email):
        raise HTTPException(
            status_code=422,
            detail="Citizen registration requires a Gmail address.",
        )

    if len(full_name) < 2:
        raise HTTPException(
            status_code=422,
            detail="Enter a valid name.",
        )

    try:
        user = db.execute(
            text("""
                INSERT INTO users (
                    full_name,
                    email,
                    password_hash,
                    role
                )
                VALUES (
                    :full_name,
                    :email,
                    :password_hash,
                    'citizen'
                )
                RETURNING id, full_name, email, role
            """),
            {
                "full_name": full_name,
                "email": email,
                "password_hash": hash_password(data.password),
            },
        ).mappings().one()

        result = dict(user)
        db.commit()

        return result

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to register with this email.",
        )


@router.post("/login")
def login_user(
    data: UserLogin,
    db: Session = Depends(get_db),
):
    email = data.email.strip().lower()

    if data.portal == "citizen":
        if not is_citizen_email(email):
            raise HTTPException(
                status_code=403,
                detail="Citizen login requires a Gmail address.",
            )

        allowed_roles = ("citizen",)

    else:
        if not is_government_email(email):
            raise HTTPException(
                status_code=403,
                detail="Government login requires an official government email.",
            )

        allowed_roles = ("official", "employee")

    user = db.execute(
        text("""
            SELECT id, full_name, email, password_hash,
                   role, department_id, is_active
            FROM users
            WHERE email = :email
        """),
        {"email": email},
    ).mappings().first()

    stored_hash = (
        user["password_hash"] if user else DUMMY_HASH
    )

    valid_password = verify_password(
        data.password,
        stored_hash,
    )

    if not user or not valid_password or not user["is_active"]:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    if user["role"] not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to access this portal.",
        )

    return {
        "access_token": create_access_token(user["id"]),
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"],
            "department_id": user["department_id"],
        },
    }


@router.get("/me")
def read_current_user(
    user=Depends(get_current_user),
):
    return user
