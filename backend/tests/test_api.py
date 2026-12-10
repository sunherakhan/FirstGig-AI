"""Comprehensive API and persistence tests for FirstGig AI backend."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


@pytest.fixture()
def test_db_path(tmp_path: Path):
    db_file = tmp_path / "test_firstgig.db"
    os.environ["DATABASE_URL"] = f"sqlite:///{db_file.as_posix()}"
    os.environ["FIRSTGIG_SECRET_KEY"] = "test-secret-key-for-pytest-only"
    return db_file


def _load_fresh_app():
    # Reload database and main modules so DATABASE_URL env var takes effect
    for mod_name in list(sys.modules.keys()):
        if mod_name == "app" or mod_name.startswith("app."):
            del sys.modules[mod_name]
    from app.main import app  # noqa: E402
    return app


def test_full_platform_workflow_and_persistence(test_db_path: Path):
    app = _load_fresh_app()
    with TestClient(app) as client:
        # 1. Health & demo seed check
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        opps = client.get("/api/opportunities")
        assert opps.status_code == 200
        opp_list = opps.json()
        assert len(opp_list) == 10
        assert all(o["is_demo"] is True for o in opp_list)
        assert all(o["employer"]["is_demo_verified"] is True for o in opp_list)

        # 2. Student registration (password hashed, never exposed)
        stu_res = client.post(
            "/api/auth/register/student",
            json={
                "full_name": "Riya Patel",
                "email": "riya@college.edu",
                "password": "StrongPassword123",
                "college": "Tech University",
                "education": "B.Tech CS",
                "skills": ["Python", "Machine Learning", "SQL"],
                "interests": ["Data Science", "Backend APIs"],
                "availability": "Part-time (10-15 hrs/wk)",
                "experience_level": "Beginner",
            },
        )
        assert stu_res.status_code == 201
        stu_data = stu_res.json()
        assert stu_data["role"] == "student"
        assert "password" not in stu_data["user"]
        assert "password_hash" not in stu_data["user"]
        stu_token = stu_data["access_token"]
        stu_headers = {"Authorization": f"Bearer {stu_token}"}

        # 3. Employer registration (real signup must NOT have is_demo_verified=True)
        emp_res = client.post(
            "/api/auth/register/employer",
            json={
                "full_name": "Samir Rao",
                "email": "samir@acme.io",
                "password": "EmployerPass123",
                "company_name": "Acme Student Works",
                "company_description": "Building campus productivity software with beginner interns.",
            },
        )
        assert emp_res.status_code == 201
        emp_data = emp_res.json()
        assert emp_data["user"]["is_demo_verified"] is False
        emp_token = emp_data["access_token"]
        emp_headers = {"Authorization": f"Bearer {emp_token}"}

        # 4. Student profile update
        prof_res = client.put(
            "/api/students/profile",
            headers=stu_headers,
            json={
                "bio": "Aspiring Python & ML developer looking for my first real-world gig.",
                "project_links": ["https://github.com/riya/ml-starter"],
            },
        )
        assert prof_res.status_code == 200
        assert prof_res.json()["profile_completion"] == 100

        # 5. Employer creates an opportunity
        new_opp_res = client.post(
            "/api/opportunities",
            headers=emp_headers,
            json={
                "title": "Python FastAPI Microservice Helper",
                "description": "Help build Python REST endpoints with FastAPI and SQLite for our student calendar.",
                "required_skills": ["Python", "SQL", "FastAPI"],
                "category": "Software Development",
                "experience_level": "Beginner",
                "duration": "4 weeks",
                "deadline": "2027-03-01",
                "is_paid": True,
                "payment_details": "$300 stipend",
                "work_mode": "Remote",
            },
        )
        assert new_opp_res.status_code == 201
        created_opp = new_opp_res.json()
        assert created_opp["is_demo"] is False
        created_opp_id = created_opp["id"]

        # 6. AI Recommendations (TF-IDF + Cosine Similarity)
        rec_res = client.get("/api/recommendations", headers=stu_headers)
        assert rec_res.status_code == 200
        recs = rec_res.json()
        assert len(recs) >= 10
        scores = [r["match_score"] for r in recs]
        assert scores == sorted(scores, reverse=True)
        assert all(0 <= s <= 100 for s in scores)

        # Top matches for Python/ML/SQL student should include Python/Data/AI roles
        top_titles = [r["opportunity"]["title"] for r in recs[:4]]
        assert any("Python" in t or "AI/ML" in t or "Data" in t for t in top_titles)
        python_rec = next(
            r for r in recs if r["opportunity"]["id"] == created_opp_id
        )
        assert "Python" in python_rec["matching_skills"]
        assert "SQL" in python_rec["matching_skills"]
        assert "FastAPI" in python_rec["missing_skills"]
        assert len(python_rec["recommendation_reasons"]) >= 3
        assert len(python_rec["skill_suggestions"]) >= 1

        # 7. Student applies & duplicate application is prevented
        apply_res = client.post(
            "/api/applications",
            headers=stu_headers,
            json={
                "opportunity_id": created_opp_id,
                "cover_note": "Excited to contribute with Python and SQL!",
            },
        )
        assert apply_res.status_code == 201
        app_id = apply_res.json()["id"]

        dup_res = client.post(
            "/api/applications",
            headers=stu_headers,
            json={"opportunity_id": created_opp_id, "cover_note": "Duplicate"},
        )
        assert dup_res.status_code == 409

        # 8. Student portfolio CRUD
        port_res = client.post(
            "/api/portfolio",
            headers=stu_headers,
            json={
                "title": "FastAPI Student Notes API",
                "description": "A clean notes API built with Python and SQLite.",
                "technologies": ["Python", "SQLite"],
                "github_link": "https://github.com/riya/notes-api",
                "live_link": "",
                "completion_date": "2026-11-10",
                "certificate_or_sample": "Coursera Python Certificate",
            },
        )
        assert port_res.status_code == 201

        # 9. Employer views applications, student profile, and updates status
        emp_apps = client.get("/api/applications/employer", headers=emp_headers)
        assert emp_apps.status_code == 200
        assert len(emp_apps.json()) == 1
        applicant_id = emp_apps.json()[0]["student_id"]

        stu_public = client.get(
            f"/api/students/{applicant_id}/public-profile", headers=emp_headers
        )
        assert stu_public.status_code == 200
        assert len(stu_public.json()["portfolio"]) == 1

        status_res = client.patch(
            f"/api/applications/{app_id}/status",
            headers=emp_headers,
            json={"status": "Shortlisted"},
        )
        assert status_res.status_code == 200
        assert status_res.json()["status"] == "Shortlisted"

        # 10. Trust & Safety report flags opportunity
        rep_res = client.post(
            "/api/reports",
            headers=stu_headers,
            json={
                "opportunity_id": created_opp_id,
                "reason": "Testing report flag",
                "details": "Verifying safety warning triggers.",
            },
        )
        assert rep_res.status_code == 201
        flagged_opp = client.get(f"/api/opportunities/{created_opp_id}").json()
        assert flagged_opp["safety"]["is_flagged"] is True
        assert flagged_opp["safety"]["report_count"] == 1

    # 11. Simulate backend restart & verify data persistence in SQLite
    app_restarted = _load_fresh_app()
    with TestClient(app_restarted) as client2:
        login_res = client2.post(
            "/api/auth/login",
            json={"email": "riya@college.edu", "password": "StrongPassword123"},
        )
        assert login_res.status_code == 200
        token2 = login_res.json()["access_token"]
        headers2 = {"Authorization": f"Bearer {token2}"}

        my_apps = client2.get("/api/applications/mine", headers=headers2)
        assert my_apps.status_code == 200
        assert any(
            a["opportunity_id"] == created_opp_id and a["status"] == "Shortlisted"
            for a in my_apps.json()
        )
        my_port = client2.get("/api/portfolio", headers=headers2)
        assert my_port.status_code == 200
        assert len(my_port.json()) == 1


def test_cors_validation_ai_boundaries_and_crud(test_db_path: Path):
    app = _load_fresh_app()
    with TestClient(app) as client:
        # Root & CORS preflight for Render frontend origin
        root_res = client.get("/")
        assert root_res.status_code == 200
        assert root_res.json()["status"] == "ok"

        preflight = client.options(
            "/api/auth/register/student",
            headers={
                "Origin": "https://firstgig-ai-frontend.onrender.com",
                "Access-Control-Request-Method": "POST",
            },
        )
        assert preflight.status_code == 200
        assert (
            preflight.headers.get("access-control-allow-origin")
            == "https://firstgig-ai-frontend.onrender.com"
        )

        # Whitespace-only required fields should be rejected
        bad_reg = client.post(
            "/api/auth/register/student",
            json={
                "full_name": "   ",
                "email": "blank@college.edu",
                "password": "Password123",
                "college": "   ",
                "education": "B.Tech",
            },
        )
        assert bad_reg.status_code == 422

        # Wrong-role login guidance
        wrong_role = client.post(
            "/api/auth/login",
            json={
                "email": "elena@novatech.demo",
                "password": "Demo@1234",
                "role": "student",
            },
        )
        assert wrong_role.status_code == 401
        assert "Employer" in wrong_role.json()["detail"]

        # AI skill matching should NOT falsely match 'Java' with 'JavaScript'
        preview_res = client.post(
            "/api/recommendations/preview",
            json={
                "skills": ["JavaScript"],
                "interests": ["Web Development"],
                "availability": "Part-time (10-15 hrs/wk)",
                "experience_level": "Beginner",
            },
        )
        assert preview_res.status_code == 200
        # Ensure JavaScript does not match Junior Java Developer's 'Java' skill
        from app.services.recommendation import _skills_match

        assert _skills_match("java", "javascript") is False
        assert _skills_match("go", "mongodb") is False
        assert _skills_match("react", "react") is True
        assert _skills_match("react", "react native") is True

        # Employer opportunity edit & delete
        emp_login = client.post(
            "/api/auth/login",
            json={"email": "elena@novatech.demo", "password": "Demo@1234", "role": "employer"},
        )
        assert emp_login.status_code == 200
        emp_headers = {"Authorization": f"Bearer {emp_login.json()['access_token']}"}

        dash_res = client.get("/api/employers/dashboard", headers=emp_headers)
        assert dash_res.status_code == 200

        created = client.post(
            "/api/opportunities",
            headers=emp_headers,
            json={
                "title": "Temp Test Listing",
                "description": "Testing full create update and delete lifecycle for opportunities.",
                "required_skills": ["Python"],
                "category": "Software Development",
                "experience_level": "Beginner",
                "duration": "2 weeks",
                "deadline": "2027-04-01",
                "is_paid": True,
                "payment_details": "$150",
                "work_mode": "Remote",
            },
        ).json()
        opp_id = created["id"]

        updated = client.put(
            f"/api/opportunities/{opp_id}",
            headers=emp_headers,
            json={"status": "Closed", "title": "Updated Test Listing"},
        )
        assert updated.status_code == 200
        assert updated.json()["status"] == "Closed"

        deleted = client.delete(f"/api/opportunities/{opp_id}", headers=emp_headers)
        assert deleted.status_code == 200
