"""Application submission, tracking, and employer status review routes."""

from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth import get_current_employer, get_current_student
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Application, Employer, Opportunity, Student
from app.schemas import ApplicationCreate, ApplicationOut, ApplicationStatusUpdate
from app.services.helpers import serialize_application

router = APIRouter(prefix="/api/applications", tags=["Applications"])


@router.post("", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
def apply_to_opportunity(
    payload: ApplicationCreate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> ApplicationOut:
    """Allow a student to apply once to an open opportunity."""
    opp = db.get(Opportunity, payload.opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found."
        )
    if opp.status != "Open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This opportunity is no longer accepting applications.",
        )

    existing = (
        db.query(Application)
        .filter(
            Application.opportunity_id == opp.id,
            Application.student_id == student.id,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already applied to this opportunity.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    app = Application(
        opportunity_id=opp.id,
        student_id=student.id,
        cover_note=payload.cover_note.strip(),
        status="Applied",
    )
    try:
        created = store.create(app)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already applied to this opportunity.",
        ) from exc
    return serialize_application(created, include_student=False)


@router.get("/mine", response_model=List[ApplicationOut])
def list_my_applications(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> List[ApplicationOut]:
    """List all applications submitted by the logged-in student."""
    apps = (
        db.query(Application)
        .filter(Application.student_id == student.id)
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [serialize_application(a, include_student=False) for a in apps]


@router.get("/employer", response_model=List[ApplicationOut])
def list_employer_applications(
    opportunity_id: int | None = None,
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> List[ApplicationOut]:
    """List applications across the employer's opportunities (optionally filtered by opportunity)."""
    opp_query = db.query(Opportunity).filter(Opportunity.employer_id == employer.id)
    if opportunity_id is not None:
        opp_query = opp_query.filter(Opportunity.id == opportunity_id)
    opps = opp_query.all()
    opp_ids = [o.id for o in opps]
    if not opp_ids:
        return []

    apps = (
        db.query(Application)
        .filter(Application.opportunity_id.in_(opp_ids))
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [serialize_application(a, include_student=True) for a in apps]


@router.patch("/{application_id}/status", response_model=ApplicationOut)
def update_application_status(
    application_id: int,
    payload: ApplicationStatusUpdate,
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> ApplicationOut:
    """Allow an employer to advance or update an applicant's status."""
    app = db.get(Application, application_id)
    if not app:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Application not found."
        )
    if app.opportunity.employer_id != employer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update applications for your own opportunities.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    updated = store.update(app, {"status": payload.status})
    return serialize_application(updated, include_student=True)
