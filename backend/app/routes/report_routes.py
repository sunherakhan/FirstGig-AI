"""Trust & Safety report routes and public demo metrics."""

from __future__ import annotations

from typing import Optional, Tuple

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_optional_user
from app.database import get_datastore, get_db
from app.models import MODEL_REGISTRY, Employer, Opportunity, Report, Student
from app.schemas import ReportCreate, ReportOut

router = APIRouter(prefix="/api/reports", tags=["Trust & Safety"])


@router.post("", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def submit_report(
    payload: ReportCreate,
    db: Session = Depends(get_db),
    auth: Optional[Tuple[str, Student | Employer]] = Depends(get_optional_user),
) -> ReportOut:
    """Report a suspicious or misleading opportunity listing."""
    opp = db.get(Opportunity, payload.opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found."
        )

    reporter_role = auth[0] if auth else "guest"
    reporter_email = auth[1].email if auth else "anonymous"

    store = get_datastore(db, MODEL_REGISTRY)
    report = Report(
        opportunity_id=opp.id,
        reporter_email=reporter_email,
        reporter_role=reporter_role,
        reason=payload.reason.strip(),
        details=payload.details.strip(),
        status="Pending",
    )
    created = store.create(report)
    return ReportOut.model_validate(created)
