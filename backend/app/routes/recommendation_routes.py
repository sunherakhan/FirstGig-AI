"""AI content-based recommendation routes."""

from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import get_current_student
from app.database import get_db
from app.models import Opportunity, Student
from app.schemas import RecommendationOut, ScoreBreakdown
from app.services.helpers import serialize_opportunity
from app.services.recommendation import rank_opportunities_for_student

router = APIRouter(prefix="/api/recommendations", tags=["AI Recommendations"])


class PreviewMatchRequest(BaseModel):
    skills: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    availability: str = "Part-time"
    experience_level: str = "Beginner"
    bio: str = ""
    education: str = ""


@router.get("", response_model=List[RecommendationOut])
def get_student_recommendations(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> List[RecommendationOut]:
    """Rank all open opportunities for the logged-in student using TF-IDF & Cosine Similarity."""
    open_opps = db.query(Opportunity).filter(Opportunity.status == "Open").all()
    ranked = rank_opportunities_for_student(student, open_opps)

    return [
        RecommendationOut(
            opportunity=serialize_opportunity(item["opportunity"], db, student.id),
            match_score=item["match_score"],
            score_breakdown=ScoreBreakdown(**item["score_breakdown"]),
            matching_skills=item["matching_skills"],
            missing_skills=item["missing_skills"],
            recommendation_reasons=item["recommendation_reasons"],
            skill_suggestions=item["skill_suggestions"],
        )
        for item in ranked
    ]


@router.post("/preview", response_model=List[RecommendationOut])
def preview_recommendations(
    payload: PreviewMatchRequest,
    db: Session = Depends(get_db),
) -> List[RecommendationOut]:
    """Public AI matching preview for interactive demonstration on the landing page."""

    class VirtualStudent:
        skills = payload.skills
        interests = payload.interests
        availability = payload.availability
        experience_level = payload.experience_level
        bio = payload.bio
        education = payload.education

    open_opps = db.query(Opportunity).filter(Opportunity.status == "Open").all()
    ranked = rank_opportunities_for_student(VirtualStudent(), open_opps)[:4]

    return [
        RecommendationOut(
            opportunity=serialize_opportunity(item["opportunity"], db),
            match_score=item["match_score"],
            score_breakdown=ScoreBreakdown(**item["score_breakdown"]),
            matching_skills=item["matching_skills"],
            missing_skills=item["missing_skills"],
            recommendation_reasons=item["recommendation_reasons"],
            skill_suggestions=item["skill_suggestions"],
        )
        for item in ranked
    ]
