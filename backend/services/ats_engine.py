from typing import Dict, List, Any


def calculate_ats_score(
    keyword_analysis: Dict,
    skill_comparison: Dict,
    experience_analysis: Dict,
    education_analysis: Dict,
) -> Dict:
    """
    Calculate comprehensive ATS score with detailed breakdown.
    
    Scoring Formula:
    - Keyword Match: 35%
    - Skills Match:  30%
    - Experience Match: 20%
    - Education Match: 15%
    
    Args:
        keyword_analysis: Results from keyword comparison
        skill_comparison: Results from skill comparison
        experience_analysis: Results from experience analysis
        education_analysis: Results from education analysis
        
    Returns:
        Comprehensive ATS score dictionary
    """
    # Component scores (0-100)
    keyword_score = keyword_analysis.get("keyword_match_score", 0)
    skill_score = skill_comparison.get("match_percentage", 0)
    experience_score = experience_analysis.get("match_score", 0)
    education_score = education_analysis.get("match_score", 0)

    # Apply weights
    weights = {
        "keyword": 0.35,
        "skills": 0.30,
        "experience": 0.20,
        "education": 0.15,
    }

    weighted_score = (
        keyword_score * weights["keyword"] +
        skill_score * weights["skills"] +
        experience_score * weights["experience"] +
        education_score * weights["education"]
    )

    ats_score = round(min(weighted_score, 100), 1)

    return {
        "ats_score": ats_score,
        "grade": get_ats_grade(ats_score),
        "recommendation": get_ats_recommendation(ats_score),
        "breakdown": {
            "keyword_match": {
                "score": round(keyword_score, 1),
                "weighted": round(keyword_score * weights["keyword"], 1),
                "weight": "35%",
            },
            "skills_match": {
                "score": round(skill_score, 1),
                "weighted": round(skill_score * weights["skills"], 1),
                "weight": "30%",
            },
            "experience_match": {
                "score": round(experience_score, 1),
                "weighted": round(experience_score * weights["experience"], 1),
                "weight": "20%",
            },
            "education_match": {
                "score": round(education_score, 1),
                "weighted": round(education_score * weights["education"], 1),
                "weight": "15%",
            },
        },
        "metrics": {
            "keywords_matched": keyword_analysis.get("total_matched", 0),
            "total_keywords": keyword_analysis.get("total_jd_keywords", 0),
            "skills_matched": skill_comparison.get("total_found", 0),
            "total_skills": skill_comparison.get("total_required", 0),
            "experience_years": experience_analysis.get("years_found", 0),
            "required_years": experience_analysis.get("years_required", 0),
        },
    }


def get_ats_grade(score: float) -> str:
    """
    Convert ATS score to letter grade.
    """
    if score >= 90:
        return "A+"
    elif score >= 85:
        return "A"
    elif score >= 80:
        return "A-"
    elif score >= 75:
        return "B+"
    elif score >= 70:
        return "B"
    elif score >= 65:
        return "B-"
    elif score >= 60:
        return "C+"
    elif score >= 55:
        return "C"
    elif score >= 50:
        return "C-"
    elif score >= 40:
        return "D"
    else:
        return "F"


def get_ats_recommendation(score: float) -> str:
    """
    Get ATS recommendation based on score.
    """
    if score >= 85:
        return "Excellent match! Your resume is highly optimized for ATS systems."
    elif score >= 70:
        return "Good match. Minor improvements could boost your ATS score significantly."
    elif score >= 55:
        return "Average match. Consider adding more relevant keywords and skills."
    elif score >= 40:
        return "Below average. Significant improvements needed to pass ATS screening."
    else:
        return "Poor match. Major revision required. Tailor your resume to the job description."


def identify_strengths(
    skill_comparison: Dict,
    experience_analysis: Dict,
    education_analysis: Dict,
    keyword_analysis: Dict,
    match_scores: Dict,
) -> List[str]:
    """
    Identify resume strengths based on analysis results.
    """
    strengths = []

    # Skills strengths
    skill_match_pct = skill_comparison.get("match_percentage", 0)
    if skill_match_pct >= 80:
        strengths.append("Excellent skill alignment with job requirements")
    elif skill_match_pct >= 60:
        strengths.append("Good technical skill coverage for the role")

    extra_skills = skill_comparison.get("extra_skills", [])
    if len(extra_skills) >= 5:
        strengths.append(f"Strong technical breadth with {len(extra_skills)} additional skills")

    # Experience strengths
    exp = experience_analysis
    if exp.get("meets_requirement", False):
        strengths.append(f"Meets or exceeds experience requirements")
    if exp.get("years_found", 0) >= 5:
        strengths.append(f"Solid {exp.get('years_found')}+ years of professional experience")
    if exp.get("has_full_time", False) and exp.get("resume_experience", {}).get("total_years", 0) >= 3:
        strengths.append("Demonstrated full-time professional experience")

    # Education strengths
    edu = education_analysis
    if edu.get("meets_requirement", False):
        if edu.get("highest_degree"):
            strengths.append(f"{edu.get('highest_degree')} meets or exceeds education requirements")
    if edu.get("certifications") and len(edu["certifications"]) > 0:
        strengths.append(f"Holds {len(edu['certifications'])} professional certification(s)")

    # Keyword strengths
    kw_score = keyword_analysis.get("keyword_match_score", 0)
    if kw_score >= 70:
        strengths.append("Strong keyword density aligned with ATS requirements")

    # Match score strengths
    overall_match = match_scores.get("overall_match_score", 0)
    if overall_match >= 75:
        strengths.append("High semantic similarity with job description")

    if not strengths:
        strengths.append("Resume demonstrates relevant technical background")

    return strengths[:8]


def identify_weaknesses(
    skill_comparison: Dict,
    experience_analysis: Dict,
    education_analysis: Dict,
    keyword_analysis: Dict,
) -> List[str]:
    """
    Identify resume weaknesses based on analysis results.
    """
    weaknesses = []

    # Skills weaknesses
    missing_skills = skill_comparison.get("missing_skills", [])
    if len(missing_skills) >= 5:
        weaknesses.append(f"Missing {len(missing_skills)} required technical skills")
    elif len(missing_skills) >= 2:
        top_missing = ", ".join(missing_skills[:3])
        weaknesses.append(f"Missing key skills: {top_missing}")

    skill_match_pct = skill_comparison.get("match_percentage", 0)
    if skill_match_pct < 50:
        weaknesses.append("Low technical skill match with job requirements")

    # Experience weaknesses
    exp = experience_analysis
    if not exp.get("meets_requirement", True):
        years_found = exp.get("years_found", 0)
        years_required = exp.get("years_required", 0)
        if years_required > 0:
            weaknesses.append(f"Experience gap: {years_found} years found vs {years_required} years required")

    # Education weaknesses
    edu = education_analysis
    if not edu.get("meets_requirement", True):
        weaknesses.append("Education level may not meet job requirements")

    # Keyword weaknesses
    missing_kw = keyword_analysis.get("missing_keywords", [])
    if len(missing_kw) >= 10:
        weaknesses.append(f"{len(missing_kw)} important ATS keywords are missing from resume")
    elif len(missing_kw) >= 5:
        weaknesses.append(f"Several important keywords missing from resume")

    kw_score = keyword_analysis.get("keyword_match_score", 0)
    if kw_score < 40:
        weaknesses.append("Low keyword density may cause ATS rejection")

    if not weaknesses:
        weaknesses.append("Resume could benefit from more specific achievements and metrics")

    return weaknesses[:8]


def generate_skill_gap_analysis(
    skill_comparison: Dict,
    experience_analysis: Dict,
    jd_text: str,
) -> Dict:
    """
    Generate comprehensive skill gap analysis.
    """
    matched = skill_comparison.get("matched_skills", [])
    missing = skill_comparison.get("missing_skills", [])
    extra = skill_comparison.get("extra_skills", [])

    total_required = len(matched) + len(missing)
    gap_percentage = (len(missing) / total_required * 100) if total_required > 0 else 0

    # Prioritize missing skills
    priority_missing = []
    for skill in missing[:10]:
        priority_missing.append({
            "skill": skill,
            "priority": _get_skill_priority(skill, jd_text),
            "learning_time": _estimate_learning_time(skill),
            "category": _categorize_skill_domain(skill),
        })

    # Sort by priority
    priority_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    priority_missing.sort(key=lambda x: priority_order.get(x["priority"], 3))

    return {
        "current_skills": sorted(matched + extra),
        "required_skills": sorted(matched + missing),
        "matched_skills": sorted(matched),
        "missing_skills": sorted(missing),
        "gap_percentage": round(gap_percentage, 1),
        "coverage_percentage": round(100 - gap_percentage, 1),
        "priority_missing": priority_missing,
        "skill_recommendations": generate_skill_recommendations(missing[:8], jd_text),
        "total_required": total_required,
        "total_current": len(matched),
    }


def generate_recommendations(
    skill_comparison: Dict,
    keyword_analysis: Dict,
    experience_analysis: Dict,
    education_analysis: Dict,
    ats_score: float,
) -> List[Dict]:
    """
    Generate actionable improvement recommendations.
    """
    recommendations = []

    # Skill-based recommendations
    missing_skills = skill_comparison.get("missing_skills", [])
    for skill in missing_skills[:5]:
        recommendations.append({
            "type": "skill",
            "priority": "high",
            "title": f"Add '{skill}' to your skillset",
            "description": f"This skill is required by the job but missing from your resume. Consider learning it or explicitly mentioning any related experience.",
            "impact": "High ATS Score Improvement",
            "icon": "code",
        })

    # Keyword recommendations
    missing_keywords = keyword_analysis.get("missing_keywords", [])
    if missing_keywords:
        top_missing_kw = missing_keywords[:5]
        recommendations.append({
            "type": "keyword",
            "priority": "high",
            "title": "Add missing ATS keywords",
            "description": f"Include these keywords in your resume: {', '.join(top_missing_kw)}. Use them naturally in your experience section.",
            "impact": "35% Score Weight Improvement",
            "icon": "search",
        })

    # Experience recommendations
    if not experience_analysis.get("meets_requirement", True):
        years_required = experience_analysis.get("years_required", 0)
        recommendations.append({
            "type": "experience",
            "priority": "high",
            "title": "Highlight all relevant experience",
            "description": f"The role requires {years_required} years of experience. Include freelance projects, internships, open source contributions, and personal projects.",
            "impact": "20% Score Weight Improvement",
            "icon": "briefcase",
        })

    # ATS optimization recommendations
    if ats_score < 70:
        recommendations.append({
            "type": "ats",
            "priority": "critical",
            "title": "Improve ATS keyword optimization",
            "description": "Your resume needs significant optimization to pass ATS screening. Use exact keywords from the job description and avoid graphics-heavy formats.",
            "impact": "Critical for ATS Filtering",
            "icon": "robot",
        })

    # General quality recommendations
    recommendations.extend([
        {
            "type": "format",
            "priority": "medium",
            "title": "Use action verbs and quantify achievements",
            "description": "Start bullet points with strong action verbs (Developed, Implemented, Optimized). Add metrics: 'Reduced load time by 40%' instead of 'Improved performance'.",
            "impact": "Moderate Score Improvement",
            "icon": "zap",
        },
        {
            "type": "format",
            "priority": "medium",
            "title": "Tailor your professional summary",
            "description": "Customize your summary to mirror the job title and key requirements. Include the exact role name and 2-3 key skills from the JD.",
            "impact": "Moderate Score Improvement",
            "icon": "edit",
        },
    ])

    # Education recommendations
    if not education_analysis.get("meets_requirement", True):
        recommendations.append({
            "type": "education",
            "priority": "medium",
            "title": "Highlight relevant coursework and certifications",
            "description": "If formal education is lacking, add relevant online certifications (AWS, Google, Coursera) to demonstrate commitment to learning.",
            "impact": "15% Score Weight Improvement",
            "icon": "graduation-cap",
        })

    return recommendations[:10]


def generate_skill_recommendations(missing_skills: List[str], jd_text: str) -> List[str]:
    """
    Generate skill learning recommendations.
    """
    recs = []
    for skill in missing_skills[:6]:
        skill_lower = skill.lower()
        if any(kw in skill_lower for kw in ["python", "java", "javascript"]):
            recs.append(f"Learn {skill} through hands-on projects and add to GitHub portfolio")
        elif any(kw in skill_lower for kw in ["aws", "azure", "gcp", "cloud"]):
            recs.append(f"Get certified in {skill} — free tier available for practice")
        elif any(kw in skill_lower for kw in ["machine learning", "deep learning", "ml"]):
            recs.append(f"Build {skill} projects on Kaggle to demonstrate practical skills")
        elif any(kw in skill_lower for kw in ["sql", "database", "mysql", "postgresql"]):
            recs.append(f"Practice {skill} on HackerRank or Mode Analytics")
        else:
            recs.append(f"Study and add hands-on experience with {skill}")
    return recs


def generate_recruiter_insights(
    ats_score: float,
    match_scores: Dict,
    strengths: List[str],
    weaknesses: List[str],
    experience_analysis: Dict,
    skill_comparison: Dict,
) -> Dict:
    """
    Generate insights from a recruiter's perspective.
    """
    overall_match = match_scores.get("overall_match_score", 0)
    skill_match = skill_comparison.get("match_percentage", 0)

    # Hiring recommendation
    if ats_score >= 80 and overall_match >= 75:
        hiring_recommendation = "Strong Candidate — Recommend for Interview"
        recommendation_color = "green"
        hire_probability = "High (75-90%)"
    elif ats_score >= 65 and overall_match >= 60:
        hiring_recommendation = "Potential Candidate — Review Further"
        recommendation_color = "yellow"
        hire_probability = "Moderate (40-60%)"
    elif ats_score >= 50:
        hiring_recommendation = "Weak Match — Consider Other Candidates"
        recommendation_color = "orange"
        hire_probability = "Low (15-30%)"
    else:
        hiring_recommendation = "Poor Match — Not Recommended"
        recommendation_color = "red"
        hire_probability = "Very Low (<15%)"

    # Risk factors
    risk_factors = []
    if skill_comparison.get("match_percentage", 0) < 50:
        risk_factors.append("Significant skill gap may require extensive training")
    if not experience_analysis.get("meets_requirement", True):
        risk_factors.append("Experience level below job requirements")
    if ats_score < 60:
        risk_factors.append("Resume may not pass automated ATS screening")
    missing_count = len(skill_comparison.get("missing_skills", []))
    if missing_count >= 5:
        risk_factors.append(f"Missing {missing_count} critical technical skills")

    return {
        "hiring_recommendation": hiring_recommendation,
        "recommendation_color": recommendation_color,
        "hire_probability": hire_probability,
        "top_strengths": strengths[:5],
        "top_weaknesses": weaknesses[:5],
        "risk_factors": risk_factors,
        "interview_topics": generate_interview_topics(skill_comparison, experience_analysis),
        "overall_fit": classify_overall_fit(ats_score, overall_match),
    }


def generate_interview_topics(skill_comparison: Dict, experience_analysis: Dict) -> List[str]:
    """
    Suggest interview topics based on resume analysis.
    """
    topics = []
    matched_skills = skill_comparison.get("matched_skills", [])

    for skill in matched_skills[:5]:
        topics.append(f"Deep dive into {skill} experience and projects")

    if experience_analysis.get("years_found", 0) > 3:
        topics.append("Previous team leadership and collaboration experiences")
        topics.append("Most challenging technical problems solved")

    topics.append("System design and architecture decisions")
    topics.append("Approach to debugging and problem-solving")

    return topics[:6]


def classify_overall_fit(ats_score: float, match_score: float) -> str:
    """
    Classify the overall fit of the candidate.
    """
    avg = (ats_score + match_score) / 2
    if avg >= 80:
        return "Excellent Fit"
    elif avg >= 65:
        return "Good Fit"
    elif avg >= 50:
        return "Partial Fit"
    else:
        return "Poor Fit"


def _get_skill_priority(skill: str, jd_text: str) -> str:
    """
    Determine skill priority based on JD mention frequency.
    """
    import re
    count = len(re.findall(r"\b" + re.escape(skill.lower()) + r"\b", jd_text.lower()))
    if count >= 3:
        return "critical"
    elif count == 2:
        return "high"
    elif count == 1:
        return "medium"
    return "low"


def _estimate_learning_time(skill: str) -> str:
    """
    Estimate rough learning time for a skill.
    """
    skill_lower = skill.lower()

    quick_learn = ["git", "linux", "bash", "sql", "html", "css"]
    medium_learn = ["python", "javascript", "typescript", "react", "docker", "kubernetes", "aws", "azure"]
    hard_learn = ["machine learning", "deep learning", "system design", "algorithms", "rust", "c++"]

    if any(s in skill_lower for s in quick_learn):
        return "1-4 weeks"
    elif any(s in skill_lower for s in medium_learn):
        return "1-3 months"
    elif any(s in skill_lower for s in hard_learn):
        return "3-6 months"
    return "2-4 weeks"


def _categorize_skill_domain(skill: str) -> str:
    """
    Categorize skill into a domain.
    """
    skill_lower = skill.lower()
    domains = {
        "Programming": ["python", "java", "javascript", "typescript", "c++", "go", "rust"],
        "Cloud": ["aws", "azure", "gcp", "cloud", "kubernetes", "docker"],
        "Data": ["sql", "pandas", "spark", "hadoop", "kafka", "airflow"],
        "ML/AI": ["machine learning", "deep learning", "tensorflow", "pytorch", "nlp"],
        "Web": ["react", "angular", "vue", "html", "css", "node"],
        "DevOps": ["ci/cd", "jenkins", "terraform", "ansible", "gitlab"],
        "Security": ["security", "owasp", "encryption", "cissp"],
    }

    for domain, skills in domains.items():
        if any(s in skill_lower for s in skills):
            return domain

    return "Technical"
