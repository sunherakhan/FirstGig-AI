"""Pydantic v2 schemas for request validation and API responses."""

from __future__ import annotations

from datetime import datetime
from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

APPLICATION_STATUSES = ("Applied", "Under Review", "Shortlisted", "Accepted", "Rejected")


def clean_string_list(values: List[str]) -> List[str]:
    """Trim whitespace, deduplicate case-insensitively, and drop empty entries."""
    seen = set()
    cleaned: List[str] = []
    for item in values or []:
        text = str(item).strip()
        if text and text.lower() not in seen:
            seen.add(text.lower())
            cleaned.append(text)
    return cleaned


# ---------------------------------------------------------------------------
# Auth & User Schemas
# ---------------------------------------------------------------------------


class StudentRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=180)
    password: str = Field(..., min_length=6, max_length=128)
    college: str = Field(..., min_length=2, max_length=180)
    education: str = Field(..., min_length=2, max_length=180)
    skills: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    availability: str = Field(default="Part-time (10-15 hrs/wk)", max_length=80)
    experience_level: str = Field(default="Beginner", max_length=60)

    @field_validator("full_name", "college", "education", "availability", "experience_level")
    @classmethod
    def strip_text(cls, v: str) -> str:
        val = v.strip()
        if not val:
            raise ValueError("This field cannot be empty.")
        return val

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        val = v.strip().lower()
        if "@" not in val or "." not in val.split("@")[-1]:
            raise ValueError("Please enter a valid email address.")
        return val

    @field_validator("skills", "interests")
    @classmethod
    def normalize_tags(cls, v: List[str]) -> List[str]:
        return clean_string_list(v)


class EmployerRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=180)
    password: str = Field(..., min_length=6, max_length=128)
    company_name: str = Field(..., min_length=2, max_length=180)
    company_description: str = Field(..., min_length=10, max_length=2000)
    industry: str = Field(default="Technology", max_length=100)
    website: str = Field(default="", max_length=255)
    location: str = Field(default="Remote", max_length=120)

    @field_validator("full_name", "company_name", "company_description")
    @classmethod
    def strip_required_text(cls, v: str) -> str:
        val = v.strip()
        if not val:
            raise ValueError("This field cannot be empty.")
        return val

    @field_validator("industry", "website", "location")
    @classmethod
    def strip_optional_text(cls, v: str) -> str:
        return v.strip()

    @field_validator("email")
    @classmethod
    def validate_email_emp(cls, v: str) -> str:
        val = v.strip().lower()
        if "@" not in val or "." not in val.split("@")[-1]:
            raise ValueError("Please enter a valid email address.")
        return val


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=1)
    role: Optional[Literal["student", "employer"]] = None

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.strip().lower()


class StudentOut(BaseModel):
    id: int
    full_name: str
    email: str
    college: str
    education: str
    skills: List[str]
    interests: List[str]
    availability: str
    experience_level: str
    bio: str
    project_links: List[str]
    profile_completion: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}


class EmployerOut(BaseModel):
    id: int
    full_name: str
    email: str
    company_name: str
    company_description: str
    industry: str
    website: str
    location: str
    is_demo_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Literal["student", "employer"]
    user: StudentOut | EmployerOut


class StudentProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=120)
    college: Optional[str] = Field(None, max_length=180)
    education: Optional[str] = Field(None, max_length=180)
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    availability: Optional[str] = Field(None, max_length=80)
    experience_level: Optional[str] = Field(None, max_length=60)
    bio: Optional[str] = Field(None, max_length=2000)
    project_links: Optional[List[str]] = None

    @field_validator("full_name")
    @classmethod
    def strip_full_name(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        val = v.strip()
        if len(val) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return val

    @field_validator("college", "education", "availability", "experience_level", "bio")
    @classmethod
    def strip_optional_fields(cls, v: Optional[str]) -> Optional[str]:
        return v.strip() if v is not None else None

    @field_validator("skills", "interests", "project_links")
    @classmethod
    def normalize_lists(cls, v: Optional[List[str]]) -> Optional[List[str]]:
        if v is None:
            return None
        return clean_string_list(v)


class EmployerProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=120)
    company_name: Optional[str] = Field(None, min_length=2, max_length=180)
    company_description: Optional[str] = Field(None, max_length=2000)
    industry: Optional[str] = Field(None, max_length=100)
    website: Optional[str] = Field(None, max_length=255)
    location: Optional[str] = Field(None, max_length=120)

    @field_validator("full_name", "company_name")
    @classmethod
    def strip_nonempty_fields(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        val = v.strip()
        if len(val) < 2:
            raise ValueError("Field must be at least 2 characters.")
        return val

    @field_validator("company_description", "industry", "website", "location")
    @classmethod
    def strip_other_fields(cls, v: Optional[str]) -> Optional[str]:
        return v.strip() if v is not None else None


# ---------------------------------------------------------------------------
# Opportunity & Safety Schemas
# ---------------------------------------------------------------------------


class OpportunityBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=180)
    description: str = Field(..., min_length=15, max_length=4000)
    required_skills: List[str] = Field(..., min_length=1)
    category: str = Field(..., min_length=2, max_length=100)
    experience_level: str = Field(default="Beginner", max_length=60)
    duration: str = Field(..., min_length=2, max_length=80)
    deadline: str = Field(..., min_length=4, max_length=30)
    is_paid: bool = True
    payment_details: str = Field(..., min_length=2, max_length=180)
    work_mode: Literal["Remote", "Onsite", "Hybrid"] = "Remote"

    @field_validator("required_skills")
    @classmethod
    def normalize_skills(cls, v: List[str]) -> List[str]:
        cleaned = clean_string_list(v)
        if not cleaned:
            raise ValueError("At least one required skill is needed.")
        return cleaned


class OpportunityCreate(OpportunityBase):
    pass


class OpportunityUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=180)
    description: Optional[str] = Field(None, min_length=15, max_length=4000)
    required_skills: Optional[List[str]] = None
    category: Optional[str] = Field(None, min_length=2, max_length=100)
    experience_level: Optional[str] = Field(None, min_length=2, max_length=60)
    duration: Optional[str] = Field(None, min_length=2, max_length=80)
    deadline: Optional[str] = Field(None, min_length=4, max_length=30)
    is_paid: Optional[bool] = None
    payment_details: Optional[str] = Field(None, min_length=2, max_length=180)
    work_mode: Optional[Literal["Remote", "Onsite", "Hybrid"]] = None
    status: Optional[Literal["Open", "Closed"]] = None

    @field_validator(
        "title",
        "description",
        "category",
        "experience_level",
        "duration",
        "deadline",
        "payment_details",
    )
    @classmethod
    def strip_opp_text(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        val = v.strip()
        if not val:
            raise ValueError("This field cannot be empty.")
        return val

    @field_validator("required_skills")
    @classmethod
    def normalize_skills(cls, v: Optional[List[str]]) -> Optional[List[str]]:
        if v is None:
            return None
        cleaned = clean_string_list(v)
        if not cleaned:
            raise ValueError("At least one required skill is needed.")
        return cleaned


class EmployerSummary(BaseModel):
    id: int
    full_name: str
    company_name: str
    company_description: str
    industry: str
    location: str
    website: str
    is_demo_verified: bool

    model_config = {"from_attributes": True}


class SafetyInfo(BaseModel):
    is_flagged: bool
    report_count: int
    warnings: List[str]


class OpportunityOut(BaseModel):
    id: int
    employer_id: int
    title: str
    description: str
    required_skills: List[str]
    category: str
    experience_level: str
    duration: str
    deadline: str
    is_paid: bool
    payment_details: str
    work_mode: str
    is_demo: bool
    status: str
    created_at: datetime
    employer: EmployerSummary
    safety: SafetyInfo
    applicants_count: int = 0
    has_applied: bool = False
    application_status: Optional[str] = None


# ---------------------------------------------------------------------------
# AI Recommendation Schemas
# ---------------------------------------------------------------------------


class ScoreBreakdown(BaseModel):
    tfidf_similarity: float
    skill_match: float
    interest_match: float
    experience_match: float
    availability_match: float


class RecommendationOut(BaseModel):
    opportunity: OpportunityOut
    match_score: float
    score_breakdown: ScoreBreakdown
    matching_skills: List[str]
    missing_skills: List[str]
    recommendation_reasons: List[str]
    skill_suggestions: List[str]


# ---------------------------------------------------------------------------
# Application Schemas
# ---------------------------------------------------------------------------


class ApplicationCreate(BaseModel):
    opportunity_id: int
    cover_note: str = Field(default="", max_length=1500)


class ApplicationStatusUpdate(BaseModel):
    status: Literal["Applied", "Under Review", "Shortlisted", "Accepted", "Rejected"]


class ApplicationStudentInfo(BaseModel):
    id: int
    full_name: str
    email: str
    college: str
    education: str
    skills: List[str]
    interests: List[str]
    availability: str
    experience_level: str
    bio: str
    project_links: List[str]


class ApplicationOut(BaseModel):
    id: int
    opportunity_id: int
    student_id: int
    cover_note: str
    status: str
    applied_at: datetime
    updated_at: datetime
    opportunity_title: str
    company_name: str
    work_mode: str
    payment_details: str
    deadline: str
    is_demo: bool
    student: Optional[ApplicationStudentInfo] = None


# ---------------------------------------------------------------------------
# Portfolio Schemas
# ---------------------------------------------------------------------------


class PortfolioCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=180)
    description: str = Field(..., min_length=10, max_length=2000)
    technologies: List[str] = Field(default_factory=list)
    github_link: Optional[str] = Field(default="", max_length=300)
    live_link: Optional[str] = Field(default="", max_length=300)
    completion_date: str = Field(..., min_length=3, max_length=40)
    certificate_or_sample: Optional[str] = Field(default="", max_length=300)

    @field_validator("technologies")
    @classmethod
    def normalize_tech(cls, v: List[str]) -> List[str]:
        return clean_string_list(v)


class PortfolioUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=180)
    description: Optional[str] = Field(None, min_length=10, max_length=2000)
    technologies: Optional[List[str]] = None
    github_link: Optional[str] = Field(None, max_length=300)
    live_link: Optional[str] = Field(None, max_length=300)
    completion_date: Optional[str] = Field(None, max_length=40)
    certificate_or_sample: Optional[str] = Field(None, max_length=300)

    @field_validator("technologies")
    @classmethod
    def normalize_tech(cls, v: Optional[List[str]]) -> Optional[List[str]]:
        if v is None:
            return None
        return clean_string_list(v)


class PortfolioOut(BaseModel):
    id: int
    student_id: int
    title: str
    description: str
    technologies: List[str]
    github_link: Optional[str]
    live_link: Optional[str]
    completion_date: str
    certificate_or_sample: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Trust & Safety Report Schemas
# ---------------------------------------------------------------------------


class ReportCreate(BaseModel):
    opportunity_id: int
    reason: str = Field(..., min_length=3, max_length=120)
    details: str = Field(default="", max_length=1500)


class ReportOut(BaseModel):
    id: int
    opportunity_id: int
    reason: str
    details: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class StudentFullProfileForEmployer(BaseModel):
    student: ApplicationStudentInfo
    portfolio: List[PortfolioOut]
    profile_completion: int


class DashboardStats(BaseModel):
    metrics: Dict[str, int | float]
    charts: Dict[str, List[Dict[str, str | int | float]]]
