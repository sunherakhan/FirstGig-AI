"""Authentication, password hashing, and JWT helpers for FirstGig AI."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Any, Dict, Optional, Tuple

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from werkzeug.security import check_password_hash, generate_password_hash

from app.database import get_db
from app.models import Employer, Student

# Ephemeral fallback ensures local dev works out of the box without exposing a
# static production key; set FIRSTGIG_SECRET_KEY in .env for persistent tokens.
SECRET_KEY = os.getenv("FIRSTGIG_SECRET_KEY") or secrets.token_urlsafe(32)
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    """Hash a plain password using PBKDF2-HMAC-SHA256 with a random salt."""
    return generate_password_hash(password, method="pbkdf2:sha256:260000")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Constant-time verification of a password against its stored hash."""
    return check_password_hash(password_hash, plain_password)


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_access_token(user_id: int, role: str, email: str) -> str:
    """Create a signed HS256 JWT token."""
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": str(user_id),
        "role": role,
        "email": email,
        "iat": now,
        "exp": now + ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    }
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    signature = hmac.new(SECRET_KEY.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{header_b64}.{payload_b64}.{_b64url_encode(signature)}"


def decode_access_token(token: str) -> Dict[str, Any]:
    """Verify signature and expiration of a JWT token and return its payload."""
    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise ValueError("Malformed token")
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = hmac.new(
            SECRET_KEY.encode("utf-8"), signing_input, hashlib.sha256
        ).digest()
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, actual_sig):
            raise ValueError("Invalid token signature")
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            raise ValueError("Token expired")
        return payload
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Optional[Tuple[str, Student | Employer]]:
    """Return (role, user) if a valid Bearer token is present, else None."""
    if credentials is None or not credentials.credentials:
        return None
    payload = decode_access_token(credentials.credentials)
    role = payload.get("role")
    try:
        user_id = int(payload.get("sub", 0))
    except (TypeError, ValueError):
        return None
    if role == "student":
        student = db.get(Student, user_id)
        return ("student", student) if student else None
    if role == "employer":
        employer = db.get(Employer, user_id)
        return ("employer", employer) if employer else None
    return None


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Tuple[str, Student | Employer]:
    """Require an authenticated student or employer."""
    if credentials is None or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_access_token(credentials.credentials)
    role = payload.get("role")
    try:
        user_id = int(payload.get("sub", 0))
    except (TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject."
        ) from exc

    if role == "student":
        student = db.get(Student, user_id)
        if student:
            return ("student", student)
    elif role == "employer":
        employer = db.get(Employer, user_id)
        if employer:
            return ("employer", employer)

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="User account not found.",
    )


def get_current_student(
    auth: Tuple[str, Student | Employer] = Depends(get_current_user),
) -> Student:
    """Require the authenticated user to be a Student."""
    role, user = auth
    if role != "student" or not isinstance(user, Student):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student account access required.",
        )
    return user


def get_current_employer(
    auth: Tuple[str, Student | Employer] = Depends(get_current_user),
) -> Employer:
    """Require the authenticated user to be an Employer."""
    role, user = auth
    if role != "employer" or not isinstance(user, Employer):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Employer account access required.",
        )
    return user
