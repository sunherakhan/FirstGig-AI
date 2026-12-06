"""Demo data seeder for FirstGig AI.

Populates sample demo employers, demo students, demo portfolio entries, and
10 clearly labeled demo opportunities on initial startup when the database is empty.
"""

from __future__ import annotations

from sqlalchemy.orm import Session

from app.auth import hash_password
from app.models import Application, Employer, Opportunity, Portfolio, Student


def seed_demo_data(db: Session) -> None:
    """Insert initial demo records only if the database has no opportunities yet."""
    if db.query(Opportunity).count() > 0:
        return

    # 1. Demo Employers (explicitly marked as Demo Verified Providers)
    employers_data = [
        {
            "full_name": "Elena Vance",
            "email": "elena@novatech.demo",
            "password_hash": hash_password("Demo@1234"),
            "company_name": "NovaTech Labs (Demo)",
            "company_description": "Early-stage developer tools startup offering beginner-friendly coding micro-gigs and mentorship.",
            "industry": "Software & SaaS",
            "website": "https://example.com/novatech-demo",
            "location": "Remote / Bengaluru",
            "is_demo_verified": True,
        },
        {
            "full_name": "Marcus Chen",
            "email": "marcus@insightpulse.demo",
            "password_hash": hash_password("Demo@1234"),
            "company_name": "InsightPulse Analytics (Demo)",
            "company_description": "Data science consultancy helping small businesses turn spreadsheets into interactive dashboards.",
            "industry": "Data & AI",
            "website": "https://example.com/insightpulse-demo",
            "location": "Remote / Austin",
            "is_demo_verified": True,
        },
        {
            "full_name": "Priya Nair",
            "email": "priya@brightspark.demo",
            "password_hash": hash_password("Demo@1234"),
            "company_name": "BrightSpark Studio (Demo)",
            "company_description": "Digital design and content studio partnering with college creators on social campaigns and UI kits.",
            "industry": "Design & Media",
            "website": "https://example.com/brightspark-demo",
            "location": "Hybrid / Mumbai",
            "is_demo_verified": True,
        },
    ]

    employers = []
    for emp_payload in employers_data:
        existing = db.query(Employer).filter(Employer.email == emp_payload["email"]).first()
        if existing:
            employers.append(existing)
        else:
            emp = Employer(**emp_payload)
            db.add(emp)
            db.flush()
            employers.append(emp)

    # 2. Demo Students
    students_data = [
        {
            "full_name": "Aarav Sharma",
            "email": "aarav@student.demo",
            "password_hash": hash_password("Demo@1234"),
            "college": "National Institute of Technology",
            "education": "B.Tech Computer Science (3rd Year)",
            "skills": ["Python", "Machine Learning", "SQL", "Git", "Pandas"],
            "interests": ["Artificial Intelligence", "Backend Development", "Data Science"],
            "availability": "Part-time (10-15 hrs/wk)",
            "experience_level": "Beginner",
            "bio": "CS undergraduate passionate about Python automation, SQL databases, and building practical AI tools for students.",
            "project_links": ["https://github.com/example/student-grade-predictor"],
        },
        {
            "full_name": "Maya Lin",
            "email": "maya@student.demo",
            "password_hash": hash_password("Demo@1234"),
            "college": "State Design & Tech University",
            "education": "B.Sc Information Technology (2nd Year)",
            "skills": ["React", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Figma"],
            "interests": ["Frontend Engineering", "UI/UX Design", "Web Accessibility"],
            "availability": "Flexible (15 hrs/wk)",
            "experience_level": "Beginner",
            "bio": "Front-end enthusiast building responsive React interfaces and clean Figma prototypes.",
            "project_links": ["https://github.com/example/campus-events-ui"],
        },
    ]

    students = []
    for stu_payload in students_data:
        existing = db.query(Student).filter(Student.email == stu_payload["email"]).first()
        if existing:
            students.append(existing)
        else:
            stu = Student(**stu_payload)
            db.add(stu)
            db.flush()
            students.append(stu)

    # 3. Demo Opportunities (clearly marked is_demo=True)
    opportunities_data = [
        {
            "employer_id": employers[0].id,
            "title": "Beginner Python Developer",
            "description": (
                "Assist our engineering team in writing clean Python automation scripts, "
                "building lightweight FastAPI endpoints, and querying SQLite/SQL tables. "
                "Ideal first project for students comfortable with Python basics."
            ),
            "required_skills": ["Python", "SQL", "FastAPI", "Git"],
            "category": "Software Development",
            "experience_level": "Beginner",
            "duration": "4 weeks (10 hrs/week)",
            "deadline": "2027-01-20",
            "is_paid": True,
            "payment_details": "$250 fixed stipend upon milestone completion",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[0].id,
            "title": "Frontend Development Intern",
            "description": (
                "Collaborate with product designers to build responsive landing sections and "
                "interactive dashboard components using React, Tailwind CSS, and modern JavaScript."
            ),
            "required_skills": ["React", "JavaScript", "Tailwind CSS", "HTML", "CSS"],
            "category": "Web & Frontend",
            "experience_level": "Beginner",
            "duration": "6 weeks (12 hrs/week)",
            "deadline": "2027-01-25",
            "is_paid": True,
            "payment_details": "$350 monthly stipend + completion certificate",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[1].id,
            "title": "Data Analysis Mini Project",
            "description": (
                "Clean and explore anonymized e-commerce CSV datasets using Python, Pandas, and SQL. "
                "Summarize customer churn trends into 4 clear charts and a short executive report."
            ),
            "required_skills": ["Python", "Pandas", "SQL", "Data Visualization"],
            "category": "Data & AI/ML",
            "experience_level": "Beginner",
            "duration": "3 weeks (8 hrs/week)",
            "deadline": "2027-01-15",
            "is_paid": True,
            "payment_details": "$180 project payout",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[1].id,
            "title": "AI/ML Research Assistant",
            "description": (
                "Support our applied ML engineer in evaluating TF-IDF and Scikit-learn text "
                "classification baselines, organizing experiment logs, and benchmarking precision/recall."
            ),
            "required_skills": ["Python", "Machine Learning", "Scikit-learn", "Pandas"],
            "category": "Data & AI/ML",
            "experience_level": "Beginner",
            "duration": "6 weeks (10 hrs/week)",
            "deadline": "2027-02-01",
            "is_paid": True,
            "payment_details": "$400 research stipend",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[2].id,
            "title": "Social Media Content Creator",
            "description": (
                "Create engaging weekly Instagram carousels, short LinkedIn posts, and campus "
                "campaign captions aimed at college tech communities."
            ),
            "required_skills": ["Copywriting", "Canva", "Social Media", "SEO"],
            "category": "Content & Marketing",
            "experience_level": "No Experience Required",
            "duration": "4 weeks (6 hrs/week)",
            "deadline": "2027-01-18",
            "is_paid": True,
            "payment_details": "$150 monthly retainer",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[2].id,
            "title": "Graphic Design Freelancer",
            "description": (
                "Design clean SaaS feature graphics, pitch deck icons, and event banners in Figma "
                "or Canva following our brand color palette."
            ),
            "required_skills": ["Figma", "Canva", "UI UX", "Graphic Design"],
            "category": "Design & Creative",
            "experience_level": "Beginner",
            "duration": "2 weeks (flexible)",
            "deadline": "2027-01-22",
            "is_paid": True,
            "payment_details": "$120 per design pack",
            "work_mode": "Hybrid",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[0].id,
            "title": "Website Testing Assistant",
            "description": (
                "Run structured usability and cross-browser QA tests across desktop and mobile "
                "screens. Document UI bugs with reproduction steps and screenshots."
            ),
            "required_skills": ["QA", "Testing", "HTML", "Attention to Detail"],
            "category": "QA & Testing",
            "experience_level": "No Experience Required",
            "duration": "2 weeks (5 hrs/week)",
            "deadline": "2027-01-14",
            "is_paid": False,
            "payment_details": "Unpaid (Verified Mentorship + Recommendation Letter)",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[0].id,
            "title": "Junior Java Developer",
            "description": (
                "Help refactor utility classes, write JUnit tests, and implement simple REST "
                "endpoints in an internal inventory microservice."
            ),
            "required_skills": ["Java", "Spring Boot", "SQL", "Git"],
            "category": "Software Development",
            "experience_level": "Intermediate",
            "duration": "8 weeks (15 hrs/week)",
            "deadline": "2027-02-10",
            "is_paid": True,
            "payment_details": "$450 stipend",
            "work_mode": "Onsite",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[2].id,
            "title": "UI/UX Wireframe Helper",
            "description": (
                "Translate product briefs into low-fidelity wireframes and clickable student "
                "onboarding flows in Figma with weekly design critiques."
            ),
            "required_skills": ["Figma", "UI UX", "Wireframing", "CSS"],
            "category": "Design & Creative",
            "experience_level": "No Experience Required",
            "duration": "3 weeks (8 hrs/week)",
            "deadline": "2027-01-28",
            "is_paid": False,
            "payment_details": "Unpaid (Portfolio Case Study + 1:1 Design Review)",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
        {
            "employer_id": employers[1].id,
            "title": "SQL Database Cleanup Mini-Task",
            "description": (
                "Audit duplicate student club records, write normalized SQL queries, and produce "
                "a clean SQLite migration script with documentation."
            ),
            "required_skills": ["SQL", "Python", "Git"],
            "category": "Data & AI/ML",
            "experience_level": "Beginner",
            "duration": "10 days (flexible)",
            "deadline": "2027-01-16",
            "is_paid": True,
            "payment_details": "$110 fixed task reward",
            "work_mode": "Remote",
            "is_demo": True,
            "status": "Open",
        },
    ]

    created_opps = []
    for opp_payload in opportunities_data:
        opp = Opportunity(**opp_payload)
        db.add(opp)
        db.flush()
        created_opps.append(opp)

    # 4. Demo Portfolio Items for Aarav and Maya
    portfolios_data = [
        {
            "student_id": students[0].id,
            "title": "Campus Study Buddy Recommender",
            "description": "Built a Python & Scikit-learn script that pairs classmates by shared courses and study schedules using cosine similarity.",
            "technologies": ["Python", "Scikit-learn", "Pandas", "SQLite"],
            "github_link": "https://github.com/example/study-buddy-ai",
            "live_link": "https://example.com/study-buddy-demo",
            "completion_date": "2026-10-15",
            "certificate_or_sample": "College Hackathon Finalist Certificate",
        },
        {
            "student_id": students[0].id,
            "title": "Expense Tracker SQL CLI",
            "description": "Command-line personal finance ledger storing monthly categories in SQLite with summary CSV exports.",
            "technologies": ["Python", "SQL", "Git"],
            "github_link": "https://github.com/example/expense-cli",
            "live_link": "",
            "completion_date": "2026-08-20",
            "certificate_or_sample": "Open-source mini project",
        },
        {
            "student_id": students[1].id,
            "title": "Responsive Campus Club Portal",
            "description": "Designed and implemented a mobile-first React + Tailwind web app showcasing 25 student clubs and event calendars.",
            "technologies": ["React", "Tailwind CSS", "JavaScript", "Figma"],
            "github_link": "https://github.com/example/campus-club-portal",
            "live_link": "https://example.com/club-portal-demo",
            "completion_date": "2026-11-02",
            "certificate_or_sample": "Design Guild Showcase Winner",
        },
    ]
    for port in portfolios_data:
        db.add(Portfolio(**port))

    # 5. Demo Applications so Employer & Student dashboards show realistic workflows immediately
    demo_apps = [
        {
            "opportunity_id": created_opps[0].id,  # Beginner Python Developer
            "student_id": students[0].id,
            "cover_note": "I built a Python + SQLite study recommender and would love to contribute to your backend scripts.",
            "status": "Shortlisted",
        },
        {
            "opportunity_id": created_opps[2].id,  # Data Analysis Mini Project
            "student_id": students[0].id,
            "cover_note": "Experienced with Pandas and SQL exploratory analysis from coursework.",
            "status": "Under Review",
        },
        {
            "opportunity_id": created_opps[1].id,  # Frontend Development Intern
            "student_id": students[1].id,
            "cover_note": "Sharing my React + Tailwind campus club portal as a sample of my responsive UI work.",
            "status": "Applied",
        },
    ]
    for app_payload in demo_apps:
        db.add(Application(**app_payload))

    db.commit()
