"""Opportunity discovery and employer CRUD routes."""

from __future__ import annotations

from typing import List, Optional, Tuple

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth import get_current_employer, get_optional_user
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Employer, Opportunity, Student
from app.schemas import OpportunityCreate, OpportunityOut, OpportunityUpdate
from app.services.helpers import serialize_opportunity

router = APIRouter(prefix="/api/opportunities", tags=["Opportunities"])


@router.get("", response_model=List[OpportunityOut])
def list_opportunities(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    skill: Optional[str] = Query(default=None),
    experience_level: Optional[str] = Query(default=None),
    work_mode: Optional[str] = Query(default=None),
    paid: Optional[str] = Query(default=None, description="'paid', 'unpaid', or 'all'"),
    include_closed: bool = Query(default=False),
    db: Session = Depends(get_db),
    auth: Optional[Tuple[str, Student | Employer]] = Depends(get_optional_user),
) -> List[OpportunityOut]:
    """List opportunities with optional search and multi-criteria filtering."""
    query = db.query(Opportunity).order_by(Opportunity.created_at.desc())
    if not include_closed:
        query = query.filter(Opportunity.status == "Open")

    if category and category.lower() != "all":
        query = query.filter(Opportunity.category.ilike(category.strip()))

    if experience_level and experience_level.lower() != "all":
        query = query.filter(Opportunity.experience_level.ilike(experience_level.strip()))

    if work_mode and work_mode.lower() != "all":
        query = query.filter(Opportunity.work_mode.ilike(work_mode.strip()))

    if paid and paid.lower() in {"paid", "true"}:
        query = query.filter(Opportunity.is_paid.is_(True))
    elif paid and paid.lower() in {"unpaid", "false"}:
        query = query.filter(Opportunity.is_paid.is_(False))

    opportunities = query.all()

    # Apply text search and skill filter cleanly across JSON arrays
    if search and search.strip():
        q = search.strip().lower()
        opportunities = [
            opp
            for opp in opportunities
            if q in opp.title.lower()
            or q in opp.description.lower()
            or q in opp.category.lower()
            or q in opp.employer.company_name.lower()
            or any(q in s.lower() for s in (opp.required_skills or []))
        ]

    if skill and skill.strip() and skill.strip().lower() != "all":
        sk = skill.strip().lower()
        opportunities = [
            opp
            for opp in opportunities
            if any(sk in s.lower() for s in (opp.required_skills or []))
        ]

    student_id = auth[1].id if (auth and auth[0] == "student") else None
    return [serialize_opportunity(opp, db, student_id) for opp in opportunities]


@router.get("/employer/mine", response_model=List[OpportunityOut])
def list_my_opportunities(
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> List[OpportunityOut]:
    """Return all opportunities posted by the authenticated employer."""
    opps = (
        db.query(Opportunity)
        .filter(Opportunity.employer_id == employer.id)
        .order_by(Opportunity.created_at.desc())
        .all()
    )
    return [serialize_opportunity(opp, db) for opp in opps]


@router.get("/{opportunity_id}", response_model=OpportunityOut)
def get_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_db),
    auth: Optional[Tuple[str, Student | Employer]] = Depends(get_optional_user),
) -> OpportunityOut:
    """Get full details for a single opportunity."""
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found."
        )
    student_id = auth[1].id if (auth and auth[0] == "student") else None
    return serialize_opportunity(opp, db, student_id)


@router.post("", response_model=OpportunityOut, status_code=status.HTTP_201_CREATED)
def create_opportunity(
    payload: OpportunityCreate,
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> OpportunityOut:
    """Create a new beginner-friendly opportunity as an authenticated employer."""
    store = get_datastore(db, MODEL_REGISTRY)
    opp = Opportunity(
        employer_id=employer.id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        required_skills=payload.required_skills,
        category=payload.category.strip(),
        experience_level=payload.experience_level.strip(),
        duration=payload.duration.strip(),
        deadline=payload.deadline.strip(),
        is_paid=payload.is_paid,
        payment_details=payload.payment_details.strip(),
        work_mode=payload.work_mode,
        is_demo=False,
        status="Open",
    )
    created = store.create(opp)
    return serialize_opportunity(created, db)


@router.put("/{opportunity_id}", response_model=OpportunityOut)
def update_opportunity(
    opportunity_id: int,
    payload: OpportunityUpdate,
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
) -> OpportunityOut:
    """Edit an opportunity owned by the authenticated employer."""
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found."
        )
    if opp.employer_id != employer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only edit your own opportunities.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    updated = store.update(opp, payload.model_dump(exclude_unset=True))
    return serialize_opportunity(updated, db)


@router.delete("/{opportunity_id}", status_code=status.HTTP_200_OK)
def delete_opportunity(
    opportunity_id: int,
    employer: Employer = Depends(get_current_employer),
    db: Session = Depends(get_db),
):
    """Delete an opportunity owned by the authenticated employer."""
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found."
        )
    if opp.employer_id != employer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own opportunities.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    store.delete(opp)
    return {"message": "Opportunity deleted successfully.", "id": opportunity_id}
