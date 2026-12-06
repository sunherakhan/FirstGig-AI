"""Shared domain helpers for profile completion, safety checks, and DTO mapping."""

from __future__ import annotations

from typing import Dict, List, Optional

from sqlalchemy.orm import Session

from app.models import Application, Employer, Opportunity, Portfolio, Report, Student
from app.schemas import (
    ApplicationOut,
    ApplicationStudentInfo,
    EmployerSummary,
    OpportunityOut,
    SafetyInfo,
    StudentOut,
)

SUSPICIOUS_PATTERNS = [
    ("registration fee", "Mentions a registration fee — legitimate beginner opportunities never charge applicants."),
    ("pay upfront", "Mentions upfront payment — be cautious of listings asking students to pay."),
    ("send money", "Contains 'send money' phrasing — verify terms before sharing personal details."),
    ("wire transfer", "Mentions wire transfer — avoid off-platform financial transfers."),
    ("whatsapp only", "Requests WhatsApp-only communication — prefer official email or platform channels."),
    ("telegram only", "Requests Telegram-only communication — verify the provider carefully."),
    ("guaranteed $", "Promises guaranteed high payouts — review scope and payment milestones carefully."),
    ("crypto deposit", "Mentions crypto deposit — flagged for suspicious payment language."),
]


def compute_profile_completion(student: Student, portfolio_count: int = 0) -> int:
    """Compute 0-100 profile completion percentage based on filled profile sections."""
    checks = [
        bool(student.full_name and student.full_name.strip()),
        bool(student.college and student.college.strip()),
        bool(student.education and student.education.strip()),
        len(student.skills or []) >= 2,
        len(student.interests or []) >= 1,
        bool(student.availability and student.availability.strip()),
        bool(student.experience_level and student.experience_level.strip()),
        bool(student.bio and len(student.bio.strip()) >= 20),
        len(student.project_links or []) >= 1 or portfolio_count >= 1,
    ]
    return int(round((sum(1 for ok in checks if ok) / len(checks)) * 100))


def serialize_student(student: Student, db: Session) -> StudentOut:
    """Convert Student ORM object into StudentOut schema with profile completion."""
    portfolio_count = db.query(Portfolio).filter(Portfolio.student_id == student.id).count()
    return StudentOut(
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
        profile_completion=compute_profile_completion(student, portfolio_count),
        created_at=student.created_at,
    )


def evaluate_opportunity_safety(opp: Opportunity, report_count: int) -> SafetyInfo:
    """Detect suspicious listing patterns and summarize community safety reports."""
    warnings: List[str] = []
    combined_text = f"{opp.title} {opp.description} {opp.payment_details}".lower()

    for phrase, message in SUSPICIOUS_PATTERNS:
        if phrase in combined_text:
            warnings.append(message)

    if opp.is_paid and (not opp.payment_details or len(opp.payment_details.strip()) < 4):
        warnings.append("Payment terms are vague — confirm compensation in writing before starting.")

    if report_count > 0:
        warnings.append(
            f"Reported {report_count} time(s) by community members for review."
        )

    return SafetyInfo(
        is_flagged=len(warnings) > 0,
        report_count=report_count,
        warnings=warnings,
    )


def serialize_opportunity(
    opp: Opportunity,
    db: Session,
    current_student_id: Optional[int] = None,
) -> OpportunityOut:
    """Convert Opportunity ORM object into OpportunityOut with safety & status metadata."""
    report_count = db.query(Report).filter(Report.opportunity_id == opp.id).count()
    applicants_count = db.query(Application).filter(Application.opportunity_id == opp.id).count()

    has_applied = False
    application_status = None
    if current_student_id is not None:
        existing_app = (
            db.query(Application)
            .filter(
                Application.opportunity_id == opp.id,
                Application.student_id == current_student_id,
            )
            .first()
        )
        if existing_app:
            has_applied = True
            application_status = existing_app.status

    employer: Employer = opp.employer
    return OpportunityOut(
        id=opp.id,
        employer_id=opp.employer_id,
        title=opp.title,
        description=opp.description,
        required_skills=list(opp.required_skills or []),
        category=opp.category,
        experience_level=opp.experience_level,
        duration=opp.duration,
        deadline=opp.deadline,
        is_paid=opp.is_paid,
        payment_details=opp.payment_details,
        work_mode=opp.work_mode,
        is_demo=opp.is_demo,
        status=opp.status,
        created_at=opp.created_at,
        employer=EmployerSummary.model_validate(employer),
        safety=evaluate_opportunity_safety(opp, report_count),
        applicants_count=applicants_count,
        has_applied=has_applied,
        application_status=application_status,
    )


def serialize_application(app: Application, include_student: bool = False) -> ApplicationOut:
    """Convert Application ORM object into ApplicationOut schema."""
    opp = app.opportunity
    student_info = None
    if include_student and app.student is not None:
        st = app.student
        student_info = ApplicationStudentInfo(
            id=st.id,
            full_name=st.full_name,
            email=st.email,
            college=st.college,
            education=st.education,
            skills=list(st.skills or []),
            interests=list(st.interests or []),
            availability=st.availability,
            experience_level=st.experience_level,
            bio=st.bio or "",
            project_links=list(st.project_links or []),
        )

    return ApplicationOut(
        id=app.id,
        opportunity_id=app.opportunity_id,
        student_id=app.student_id,
        cover_note=app.cover_note or "",
        status=app.status,
        applied_at=app.applied_at,
        updated_at=app.updated_at,
        opportunity_title=opp.title,
        company_name=opp.employer.company_name,
        work_mode=opp.work_mode,
        payment_details=opp.payment_details,
        deadline=opp.deadline,
        is_demo=opp.is_demo,
        student=student_info,
    )
