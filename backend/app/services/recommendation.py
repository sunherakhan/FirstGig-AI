"""Content-Based AI Recommendation Engine for FirstGig AI.

Uses Scikit-learn TfidfVectorizer + Cosine Similarity combined with
structured skill matching, interest alignment, experience-level compatibility,
and availability compatibility to rank opportunities deterministically.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Sequence, Tuple

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SKILL_ALIASES: Dict[str, str] = {
    "js": "javascript",
    "ts": "typescript",
    "py": "python",
    "python3": "python",
    "reactjs": "react",
    "react.js": "react",
    "vuejs": "vue",
    "vue.js": "vue",
    "nextjs": "next.js",
    "nodejs": "node.js",
    "node": "node.js",
    "expressjs": "express",
    "tailwindcss": "tailwind css",
    "tailwind": "tailwind css",
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "dl": "deep learning",
    "sklearn": "scikit-learn",
    "postgres": "postgresql",
    "html5": "html",
    "css3": "css",
    "rest api": "rest apis",
    "fastapi": "fastapi",
    "ui/ux": "ui ux",
    "ux": "ui ux",
    "ui": "ui ux",
}

SKILL_LEARNING_TIPS: Dict[str, str] = {
    "fastapi": "Build a small CRUD REST API with FastAPI and Pydantic to close this backend gap.",
    "react": "Create a 2-page interactive React app with hooks and component props.",
    "tailwind css": "Practice building responsive card layouts and utility classes with Tailwind CSS.",
    "python": "Complete beginner scripting exercises covering functions, dicts, and file handling.",
    "sql": "Practice SELECT, JOIN, GROUP BY, and basic schema design using SQLite.",
    "machine learning": "Train a basic classification or regression pipeline using Scikit-learn.",
    "scikit-learn": "Experiment with TfidfVectorizer, train_test_split, and linear models in Scikit-learn.",
    "pandas": "Load a CSV dataset in Pandas and practice filtering, groupby, and cleaning missing values.",
    "javascript": "Build interactive DOM events, fetch() calls, and async/await helpers in ES6 JavaScript.",
    "java": "Practice OOP classes, ArrayLists, and exception handling with a small Java CLI project.",
    "git": "Learn git init, branch, commit, and GitHub pull request workflows.",
    "figma": "Design a 3-screen mobile or web wireframe prototype using Figma components.",
    "canva": "Create a cohesive 5-slide social media carousel template in Canva.",
    "html": "Practice semantic HTML5 tags, forms, and accessible page structure.",
    "css": "Learn Flexbox, CSS Grid, and responsive media queries.",
    "testing": "Write a structured bug report with reproduction steps and browser screenshots.",
    "qa": "Practice exploratory testing checklists across desktop and mobile viewports.",
    "data visualization": "Plot bar, line, and scatter charts using Matplotlib, Seaborn, or Plotly.",
    "copywriting": "Draft short hooks, clear CTAs, and engaging captions tailored to student audiences.",
    "seo": "Learn keyword placement, meta descriptions, and readable heading hierarchy.",
    "spring boot": "Create a starter Spring Boot controller returning JSON from an H2 database.",
}

EXPERIENCE_RANKS: Dict[str, int] = {
    "no experience required": 0,
    "fresher": 1,
    "beginner": 1,
    "intermediate": 2,
    "advanced": 3,
}


def normalize_token(value: str) -> str:
    """Normalize a skill or interest string for reliable matching."""
    if value is None:
        return ""
    cleaned = re.sub(r"\s+", " ", str(value).strip().lower())
    return SKILL_ALIASES.get(cleaned, cleaned)


def _skills_match(req_norm: str, student_norm: str) -> bool:
    """Match normalized skills without substring false positives (e.g. 'java' vs 'javascript')."""
    if req_norm == student_norm:
        return True
    req_tokens = [t for t in re.split(r"[\s/,&.-]+", req_norm) if t]
    stu_tokens = [t for t in re.split(r"[\s/,&.-]+", student_norm) if t]
    if not req_tokens or not stu_tokens:
        return False
    # Multi-word phrase containment at whole-token boundaries (e.g., 'react' in 'react native')
    if len(req_tokens) == 1 and req_tokens[0] in stu_tokens:
        return True
    if len(stu_tokens) == 1 and stu_tokens[0] in req_tokens:
        return True
    return False


def _skill_set(items: Sequence[str]) -> Dict[str, str]:
    """Map normalized skill -> original display string."""
    mapping: Dict[str, str] = {}
    for item in items or []:
        norm = normalize_token(item)
        if norm and norm not in mapping:
            mapping[norm] = item.strip()
    return mapping


def _compute_experience_score(student_level: str, opp_level: str) -> Tuple[float, str]:
    s_rank = EXPERIENCE_RANKS.get(student_level.strip().lower(), 1)
    o_rank = EXPERIENCE_RANKS.get(opp_level.strip().lower(), 1)

    if o_rank == 0:
        return 1.0, f"Welcomes beginners ('{opp_level}')."
    if s_rank >= o_rank:
        return 1.0, f"Your {student_level} experience fits the '{opp_level}' requirement."
    if o_rank - s_rank == 1:
        return 0.6, f"Slight stretch: requires '{opp_level}' while you are '{student_level}'."
    return 0.25, f"Requires '{opp_level}' experience, higher than your current '{student_level}' level."


def _compute_availability_score(student_avail: str, duration: str, work_mode: str) -> Tuple[float, str]:
    s = (student_avail or "").lower()
    d = (duration or "").lower()
    w = (work_mode or "").lower()

    if "flexible" in s or "flexible" in d or w == "remote":
        score = 1.0 if ("flexible" in s or "flexible" in d) else 0.9
        return score, f"Your '{student_avail}' schedule aligns well with {work_mode} ({duration})."
    if "full-time" in s:
        return 1.0, f"Full-time availability easily covers {duration}."
    if "part-time" in s and ("hour" in d or "week" in d or "part" in d):
        return 0.95, f"Part-time availability matches the {duration} commitment."
    if "weekend" in s and ("mini" in d or "task" in d or "week" in d):
        return 0.85, f"Weekend availability works for a focused {duration} project."
    return 0.7, f"Check whether '{student_avail}' fits the {duration} timeline."


def _compute_interest_score(
    student_interests: Sequence[str],
    category: str,
    title: str,
    description: str,
) -> Tuple[float, List[str]]:
    if not student_interests:
        return 0.35, []

    opp_blob = f"{category} {title} {description}".lower()
    matched_interests: List[str] = []
    for interest in student_interests:
        norm = normalize_token(interest)
        words = [w for w in re.split(r"[\s/,&-]+", norm) if len(w) > 1]
        if norm in opp_blob or any(w in opp_blob for w in words):
            matched_interests.append(interest.strip())

    ratio = len(matched_interests) / len(student_interests)
    score = min(1.0, 0.2 + 0.8 * ratio) if matched_interests else 0.15
    return score, matched_interests


def _build_skill_suggestions(missing_skills: Sequence[str], title: str) -> List[str]:
    if not missing_skills:
        return [
            f"You already cover all listed skills for '{title}'. Highlight a relevant project in your application note!"
        ]
    suggestions: List[str] = []
    for skill in missing_skills[:4]:
        norm = normalize_token(skill)
        tip = SKILL_LEARNING_TIPS.get(
            norm,
            f"Complete a hands-on mini-project or tutorial using {skill} and add it to your portfolio.",
        )
        suggestions.append(f"{skill}: {tip}")
    return suggestions


def rank_opportunities_for_student(
    student: Any, opportunities: Sequence[Any]
) -> List[Dict[str, Any]]:
    """Rank opportunities from highest to lowest content-based match score (0-100)."""
    if not opportunities:
        return []

    student_skills = list(getattr(student, "skills", None) or [])
    student_interests = list(getattr(student, "interests", None) or [])
    student_bio = getattr(student, "bio", "") or ""
    student_education = getattr(student, "education", "") or ""
    student_avail = getattr(student, "availability", "Part-time") or "Part-time"
    student_exp = getattr(student, "experience_level", "Beginner") or "Beginner"

    # Weight key terms naturally in the student text corpus for TF-IDF
    student_doc = " ".join(
        [
            " ".join(student_skills * 2),
            " ".join(student_interests * 2),
            student_education,
            student_bio,
            student_exp,
        ]
    ).strip()

    opp_docs: List[str] = []
    for opp in opportunities:
        req_skills = list(getattr(opp, "required_skills", None) or [])
        doc = " ".join(
            [
                opp.title,
                opp.category,
                " ".join(req_skills * 2),
                opp.description,
                opp.experience_level,
                opp.work_mode,
            ]
        ).strip()
        opp_docs.append(doc)

    # Real TF-IDF + Cosine Similarity via Scikit-learn
    tfidf_scores: List[float] = [0.0] * len(opportunities)
    if student_doc:
        try:
            vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
            matrix = vectorizer.fit_transform([student_doc] + opp_docs)
            similarities = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
            tfidf_scores = [float(max(0.0, min(1.0, sim))) for sim in similarities]
        except ValueError:
            tfidf_scores = [0.0] * len(opportunities)

    student_skill_map = _skill_set(student_skills)
    results: List[Dict[str, Any]] = []

    for idx, opp in enumerate(opportunities):
        req_skills = list(getattr(opp, "required_skills", None) or [])
        req_skill_map = _skill_set(req_skills)

        matching_skills: List[str] = []
        missing_skills: List[str] = []

        opp_text_lower = f"{opp.title} {opp.description}".lower()
        for norm_req, display_req in req_skill_map.items():
            if norm_req in student_skill_map or any(
                _skills_match(norm_req, s_norm) for s_norm in student_skill_map
            ):
                matching_skills.append(display_req)
            else:
                missing_skills.append(display_req)

        if req_skill_map:
            skill_ratio = len(matching_skills) / len(req_skill_map)
        else:
            skill_ratio = 0.5

        # Bonus if student skills appear in opportunity description even beyond tag list
        extra_text_hits = sum(
            1
            for norm_s in student_skill_map
            if norm_s not in req_skill_map and norm_s in opp_text_lower
        )
        skill_score = min(1.0, skill_ratio + min(0.15, extra_text_hits * 0.05))

        tfidf_sim = tfidf_scores[idx]
        # Scale cosine similarity smoothly (raw TF-IDF cosine values on short texts often sit 0.1-0.6)
        calibrated_tfidf = min(1.0, tfidf_sim * 1.45)

        interest_score, matched_interests = _compute_interest_score(
            student_interests, opp.category, opp.title, opp.description
        )
        exp_score, exp_reason = _compute_experience_score(student_exp, opp.experience_level)
        avail_score, avail_reason = _compute_availability_score(
            student_avail, opp.duration, opp.work_mode
        )

        # Weighted aggregate score (0 to 100)
        weighted = (
            0.40 * skill_score
            + 0.30 * calibrated_tfidf
            + 0.15 * interest_score
            + 0.10 * exp_score
            + 0.05 * avail_score
        )
        match_score = round(max(0.0, min(100.0, weighted * 100.0)), 1)

        reasons: List[str] = []
        if matching_skills:
            reasons.append(
                f"Matches {len(matching_skills)} of {len(req_skills)} required skills ({', '.join(matching_skills)})."
            )
        else:
            reasons.append(
                "No direct skill tag overlap yet — great chance to expand into "
                + (", ".join(missing_skills[:3]) if missing_skills else opp.category)
                + "."
            )
        if matched_interests:
            reasons.append(
                f"Aligns with your interests in {', '.join(matched_interests)} ({opp.category})."
            )
        reasons.append(
            f"TF-IDF content similarity between your profile and listing: {round(tfidf_sim * 100, 1)}%."
        )
        reasons.append(exp_reason)
        reasons.append(avail_reason)

        suggestions = _build_skill_suggestions(missing_skills, opp.title)

        results.append(
            {
                "opportunity": opp,
                "match_score": match_score,
                "score_breakdown": {
                    "tfidf_similarity": round(tfidf_sim * 100.0, 1),
                    "skill_match": round(skill_score * 100.0, 1),
                    "interest_match": round(interest_score * 100.0, 1),
                    "experience_match": round(exp_score * 100.0, 1),
                    "availability_match": round(avail_score * 100.0, 1),
                },
                "matching_skills": matching_skills,
                "missing_skills": missing_skills,
                "recommendation_reasons": reasons,
                "skill_suggestions": suggestions,
            }
        )

    results.sort(key=lambda item: (item["match_score"], len(item["matching_skills"])), reverse=True)
    return results
