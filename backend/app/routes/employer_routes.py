"""Employer profile and dashboard routes."""

from __future__ import annotations

from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_employer
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Application, Employer, Opportunity
from app.schemas import DashboardStats, EmployerOut, EmployerProfileUpdate

router = APIRouter(prefix="/api/employers", tags=["Employers"])


@router.get("/profile", response_model=EmployerOut)
def get_employer_profile(
    employer: Employer = Depends(get_current_employer),
) -> EmployerOut:
    """Get authenticated employer's profile."""
    return EmployerOut.model_validate(employer)


@router.put("/profile", response_model=EmployerOut)
def update_employer_profile(
    payload: EmployerProfileUpdate,
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> EmployerOut:
    """Update employer details."""
    store = get_datastore(db, MODEL_REGISTRY)
    updated = store.update(employer, payload.model_dump(exclude_unset=True))
    return EmployerOut.model_validate(updated)


@router.get("/dashboard", response_model=DashboardStats)
def get_employer_dashboard(
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> DashboardStats:
    """Return metrics and applicant funnel charts for the employer dashboard."""
    my_opps = db.query(Opportunity).filter(Opportunity.employer_id == employer.id).all()
    opp_ids = [o.id for o in my_opps]

    applications = (
        db.query(Application).filter(Application.opportunity_id.in_(opp_ids)).all()
        if opp_ids
        else []
    )

    status_counts = Counter(app.status for app in applications)
    statuses_order = ["Applied", "Under Review", "Shortlisted", "Accepted", "Rejected"]
    funnel_chart = [
        {"label": st, "value": status_counts.get(st, 0)} for st in statuses_order
    ]

    opp_app_counts = Counter(app.opportunity_id for app in applications)
    per_listing_chart = [
        {"label": opp.title[:22] + ("..." if len(opp.title) > 22 else ""), "value": opp_app_counts.get(opp.id, 0)}
        for opp in my_opps[:6]
    ]

    return DashboardStats(
        metrics={
            "total_opportunities": len(my_opps),
            "open_opportunities": sum(1 for o in my_opps if o.status == "Open"),
            "total_applications": len(applications),
            "pending_review": status_counts.get("Applied", 0)
            + status_counts.get("Under Review", 0),
            "shortlisted": status_counts.get("Shortlisted", 0),
            "accepted": status_counts.get("Accepted", 0),
        },
        charts={
            "applicant_funnel": funnel_chart,
            "applications_per_listing": per_listing_chart,
        },
    )
