"""SQLAlchemy ORM models for FirstGig AI."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utc_now() -> datetime:
    """Return timezone-aware UTC timestamp."""
    return datetime.now(timezone.utc)


class Student(Base):
    """Student / beginner user account and skill profile."""

    __tablename__ = "students"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(180), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    college: Mapped[str] = mapped_column(String(180), default="", nullable=False)
    education: Mapped[str] = mapped_column(String(180), default="", nullable=False)
    skills: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    interests: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    availability: Mapped[str] = mapped_column(String(80), default="Part-time", nullable=False)
    experience_level: Mapped[str] = mapped_column(String(60), default="Beginner", nullable=False)
    bio: Mapped[str] = mapped_column(Text, default="", nullable=False)
    project_links: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )

    applications: Mapped[List["Application"]] = relationship(
        back_populates="student", cascade="all, delete-orphan"
    )
    portfolios: Mapped[List["Portfolio"]] = relationship(
        back_populates="student", cascade="all, delete-orphan"
    )


class Employer(Base):
    """Employer / startup / opportunity provider account."""

    __tablename__ = "employers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(180), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    company_name: Mapped[str] = mapped_column(String(180), nullable=False)
    company_description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    industry: Mapped[str] = mapped_column(String(100), default="Technology", nullable=False)
    website: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    location: Mapped[str] = mapped_column(String(120), default="Remote", nullable=False)
    # Only explicitly seeded demo providers carry True; real signups stay False
    is_demo_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    opportunities: Mapped[List["Opportunity"]] = relationship(
        back_populates="employer", cascade="all, delete-orphan"
    )


class Opportunity(Base):
    """Beginner-friendly task, freelance gig, internship, or mini-project."""

    __tablename__ = "opportunities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    employer_id: Mapped[int] = mapped_column(ForeignKey("employers.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    required_skills: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    experience_level: Mapped[str] = mapped_column(String(60), default="Beginner", nullable=False)
    duration: Mapped[str] = mapped_column(String(80), nullable=False)
    deadline: Mapped[str] = mapped_column(String(30), nullable=False)
    is_paid: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    payment_details: Mapped[str] = mapped_column(String(180), nullable=False)
    work_mode: Mapped[str] = mapped_column(String(40), default="Remote", nullable=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="Open", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )

    employer: Mapped["Employer"] = relationship(back_populates="opportunities")
    applications: Mapped[List["Application"]] = relationship(
        back_populates="opportunity", cascade="all, delete-orphan"
    )
    reports: Mapped[List["Report"]] = relationship(
        back_populates="opportunity", cascade="all, delete-orphan"
    )


class Application(Base):
    """Student application to an opportunity with tracked lifecycle status."""

    __tablename__ = "applications"
    __table_args__ = (
        UniqueConstraint("opportunity_id", "student_id", name="uq_opportunity_student"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    opportunity_id: Mapped[int] = mapped_column(
        ForeignKey("opportunities.id"), nullable=False, index=True
    )
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"), nullable=False, index=True)
    cover_note: Mapped[str] = mapped_column(Text, default="", nullable=False)
    status: Mapped[str] = mapped_column(String(40), default="Applied", nullable=False)
    applied_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )

    opportunity: Mapped["Opportunity"] = relationship(back_populates="applications")
    student: Mapped["Student"] = relationship(back_populates="applications")


class Portfolio(Base):
    """Student completed projects, certificates, and work samples."""

    __tablename__ = "portfolios"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    technologies: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    github_link: Mapped[Optional[str]] = mapped_column(String(300), default="", nullable=True)
    live_link: Mapped[Optional[str]] = mapped_column(String(300), default="", nullable=True)
    completion_date: Mapped[str] = mapped_column(String(40), default="", nullable=False)
    certificate_or_sample: Mapped[Optional[str]] = mapped_column(
        String(300), default="", nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    student: Mapped["Student"] = relationship(back_populates="portfolios")


class Report(Base):
    """Trust & safety report submitted against a suspicious listing."""

    __tablename__ = "reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    opportunity_id: Mapped[int] = mapped_column(
        ForeignKey("opportunities.id"), nullable=False, index=True
    )
    reporter_email: Mapped[str] = mapped_column(String(180), default="anonymous", nullable=False)
    reporter_role: Mapped[str] = mapped_column(String(30), default="guest", nullable=False)
    reason: Mapped[str] = mapped_column(String(120), nullable=False)
    details: Mapped[str] = mapped_column(Text, default="", nullable=False)
    status: Mapped[str] = mapped_column(String(40), default="Pending", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    opportunity: Mapped["Opportunity"] = relationship(back_populates="reports")


MODEL_REGISTRY = {
    "student": Student,
    "employer": Employer,
    "opportunity": Opportunity,
    "application": Application,
    "portfolio": Portfolio,
    "report": Report,
}
