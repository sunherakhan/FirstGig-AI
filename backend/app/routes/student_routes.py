"""Student profile and dashboard routes."""

from __future__ import annotations

from collections import Counter

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_employer, get_current_student
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Application, Employer, Opportunity, Portfolio, Student
from app.schemas import (
    ApplicationStudentInfo,
    DashboardStats,
    PortfolioOut,
    StudentFullProfileForEmployer,
    StudentOut,
    StudentProfileUpdate,
)
from app.services.helpers import compute_profile_completion, serialize_student

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("/profile", response_model=StudentOut)
def get_my_profile(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> StudentOut:
    """Get the authenticated student's full profile."""
    return serialize_student(student, db)


@router.put("/profile", response_model=StudentOut)
def update_my_profile(
    payload: StudentProfileUpdate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> StudentOut:
    """Update student skills, interests, education, availability, bio, and links."""
    store = get_datastore(db, MODEL_REGISTRY)
    updates = payload.model_dump(exclude_unset=True)
    updated = store.update(student, updates)
    return serialize_student(updated, db)


@router.get("/dashboard", response_model=DashboardStats)
def get_student_dashboard(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> DashboardStats:
    """Return metrics and chart series for the student dashboard."""
    applications = db.query(Application).filter(Application.student_id == student.id).all()
    portfolio_count = db.query(Portfolio).filter(Portfolio.student_id == student.id).count()
    open_opps_count = db.query(Opportunity).filter(Opportunity.status == "Open").count()

    status_counts = Counter(app.status for app in applications)
    statuses_order = ["Applied", "Under Review", "Shortlisted", "Accepted", "Rejected"]
    status_chart = [
        {"label": st, "value": status_counts.get(st, 0)} for st in statuses_order
    ]

    # Category availability breakdown for available opportunities
    open_opps = db.query(Opportunity).filter(Opportunity.status == "Open").all()
    cat_counts = Counter(opp.category for opp in open_opps)
    category_chart = [
        {"label": cat, "value": count} for cat, count in cat_counts.most_common(6)
    ]

    return DashboardStats(
        metrics={
            "profile_completion": compute_profile_completion(student, portfolio_count),
            "skills_count": len(student.skills or []),
            "applications_count": len(applications),
            "shortlisted_or_accepted": status_counts.get("Shortlisted", 0)
            + status_counts.get("Accepted", 0),
            "portfolio_count": portfolio_count,
            "open_opportunities": open_opps_count,
        },
        charts={
            "application_statuses": status_chart,
            "opportunity_categories": category_chart,
        },
    )


@router.get("/{student_id}/public-profile", response_model=StudentFullProfileForEmployer)
def get_student_profile_for_employer(
    student_id: int,
    _employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> StudentFullProfileForEmployer:
    """Allow employers to inspect an applicant's profile, skills, and portfolio."""
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Student not found."
        )
    portfolios = (
        db.query(Portfolio)
        .filter(Portfolio.student_id == student.id)
        .order_by(Portfolio.created_at.desc())
        .all()
    )
    info = ApplicationStudentInfo(
        id=student.id,
        full_name=student.full_name,
        email=student.email,
        college=student.college,
        education=student.education,
        skills=list(student.skills or []),
        interests=list(student.interests or []),
        availability=student.availability,
        experience_level=student.experience_level,
        bio=student.bio or "",
        project_links=list(student.project_links or []),
    )
    return StudentFullProfileForEmployer(
        student=info,
        portfolio=[PortfolioOut.model_validate(p) for p in portfolios],
        profile_completion=compute_profile_completion(student, len(portfolios)),
    )
