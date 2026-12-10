"""Authentication routes for student and employer registration & login."""

from __future__ import annotations

from typing import Tuple

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Employer, Student
from app.schemas import (
    AuthResponse,
    EmployerOut,
    EmployerRegisterRequest,
    LoginRequest,
    StudentRegisterRequest,
)
from app.services.helpers import serialize_student

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _email_exists(db: Session, email: str) -> bool:
    return (
        db.query(Student).filter(Student.email == email).first() is not None
        or db.query(Employer).filter(Employer.email == email).first() is not None
    )


@router.post(
    "/register/student",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_student(payload: StudentRegisterRequest, db: Session = Depends(get_db)) -> AuthResponse:
    """Register a new student account with securely hashed password."""
    if _email_exists(db, payload.email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    student = Student(
        full_name=payload.full_name.strip(),
        email=payload.email,
        password_hash=hash_password(payload.password),
        college=payload.college.strip(),
        education=payload.education.strip(),
        skills=payload.skills,
        interests=payload.interests,
        availability=payload.availability.strip(),
        experience_level=payload.experience_level.strip(),
        bio="",
        project_links=[],
    )
    try:
        created = store.create(student)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        ) from exc
    token = create_access_token(created.id, "student", created.email)
    return AuthResponse(
        access_token=token,
        role="student",
        user=serialize_student(created, db),
    )


@router.post(
    "/register/employer",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_employer(payload: EmployerRegisterRequest, db: Session = Depends(get_db)) -> AuthResponse:
    """Register a new employer/provider account with securely hashed password."""
    if _email_exists(db, payload.email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    employer = Employer(
        full_name=payload.full_name.strip(),
        email=payload.email,
        password_hash=hash_password(payload.password),
        company_name=payload.company_name.strip(),
        company_description=payload.company_description.strip(),
        industry=payload.industry.strip() or "Technology",
        website=payload.website.strip(),
        location=payload.location.strip() or "Remote",
        is_demo_verified=False,  # Real user signups never receive fake verification
    )
    try:
        created = store.create(employer)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        ) from exc
    token = create_access_token(created.id, "employer", created.email)
    return AuthResponse(
        access_token=token,
        role="employer",
        user=EmployerOut.model_validate(created),
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> AuthResponse:
    """Authenticate a student or employer and return a signed JWT token."""
    student = db.query(Student).filter(Student.email == payload.email).first()
    employer = db.query(Employer).filter(Employer.email == payload.email).first()

    if payload.role == "student" or (payload.role is None and student is not None):
        if not student and employer is not None and payload.role == "student":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="This email is registered as an Employer account. Switch to the Employer tab to sign in.",
            )
        if not student or not verify_password(payload.password, student.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )
        token = create_access_token(student.id, "student", student.email)
        return AuthResponse(
            access_token=token,
            role="student",
            user=serialize_student(student, db),
        )

    if payload.role == "employer" or (payload.role is None and employer is not None):
        if not employer and student is not None and payload.role == "employer":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="This email is registered as a Student account. Switch to the Student tab to sign in.",
            )
        if not employer or not verify_password(payload.password, employer.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )
        token = create_access_token(employer.id, "employer", employer.email)
        return AuthResponse(
            access_token=token,
            role="employer",
            user=EmployerOut.model_validate(employer),
        )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid email or password.",
    )


@router.get("/me")
def get_me(
    auth: Tuple[str, Student | Employer] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return currently authenticated account profile."""
    role, user = auth
    if role == "student" and isinstance(user, Student):
        return {"role": "student", "user": serialize_student(user, db)}
    return {"role": "employer", "user": EmployerOut.model_validate(user)}
