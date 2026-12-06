"""Student portfolio CRUD routes."""

from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_student
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Portfolio, Student
from app.schemas import PortfolioCreate, PortfolioOut, PortfolioUpdate

router = APIRouter(prefix="/api/portfolio", tags=["Portfolio"])


@router.get("", response_model=List[PortfolioOut])
def list_my_portfolio(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> List[PortfolioOut]:
    """Return all portfolio projects/certificates for the logged-in student."""
    items = (
        db.query(Portfolio)
        .filter(Portfolio.student_id == student.id)
        .order_by(Portfolio.created_at.desc())
        .all()
    )
    return [PortfolioOut.model_validate(item) for item in items]


@router.post("", response_model=PortfolioOut, status_code=status.HTTP_201_CREATED)
def create_portfolio_item(
    payload: PortfolioCreate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> PortfolioOut:
    """Add a new project or work sample to the student's portfolio."""
    store = get_datastore(db, MODEL_REGISTRY)
    item = Portfolio(
        student_id=student.id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        technologies=payload.technologies,
        github_link=(payload.github_link or "").strip(),
        live_link=(payload.live_link or "").strip(),
        completion_date=payload.completion_date.strip(),
        certificate_or_sample=(payload.certificate_or_sample or "").strip(),
    )
    created = store.create(item)
    return PortfolioOut.model_validate(created)


@router.put("/{item_id}", response_model=PortfolioOut)
def update_portfolio_item(
    item_id: int,
    payload: PortfolioUpdate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> PortfolioOut:
    """Update an existing portfolio item."""
    item = db.get(Portfolio, item_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Portfolio item not found."
        )
    if item.student_id != student.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only modify your own portfolio items.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    updated = store.update(item, payload.model_dump(exclude_unset=True))
    return PortfolioOut.model_validate(updated)


@router.delete("/{item_id}", status_code=status.HTTP_200_OK)
def delete_portfolio_item(
    item_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    """Delete a portfolio entry."""
    item = db.get(Portfolio, item_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Portfolio item not found."
        )
    if item.student_id != student.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own portfolio items.",
        )

    store = get_datastore(db, MODEL_REGISTRY)
    store.delete(item)
    return {"message": "Portfolio item deleted.", "id": item_id}
