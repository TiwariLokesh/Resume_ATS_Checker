from typing import Dict, List, Any
from services.skill_extractor import extract_skills, compare_skills
from services.keyword_extractor import (
    extract_keywords, compare_keywords, extract_ats_keywords, get_keyword_ranking
)
from services.experience_analyzer import analyze_experience
from services.education_analyzer import analyze_education
from services.match_engine import calculate_match_scores, get_tfidf_top_terms
from services.ats_engine import (
    calculate_ats_score, identify_strengths, identify_weaknesses,
    generate_skill_gap_analysis, generate_recommendations, generate_recruiter_insights
)


def generate_recommendations_report(
    resume_text: str,
    jd_text: str,
    resume_data: Dict,
) -> Dict:
    """
    Generate a complete, structured recommendation report.
    
    This is the main orchestrator that calls all analysis services
    and compiles a comprehensive result.
    
    Args:
        resume_text: Cleaned resume text
        jd_text: Job description text
        resume_data: Parsed resume data (sections, metadata, etc.)
        
    Returns:
        Complete analysis dictionary
    """
    # ── Step 1: Skill Extraction ──────────────────────────────────────────────
    resume_skills_data = extract_skills(resume_text)
    jd_skills_data = extract_skills(jd_text)

    resume_skills_flat = resume_skills_data.get("all_skills", [])
    jd_skills_flat = jd_skills_data.get("all_skills", [])

    skill_comparison = compare_skills(resume_skills_flat, jd_skills_flat)

    # ── Step 2: Keyword Extraction ────────────────────────────────────────────
    resume_keywords_data = extract_keywords(resume_text, top_n=40)
    jd_keywords_data = extract_keywords(jd_text, top_n=40)

    ats_keywords = extract_ats_keywords(jd_text)
    keyword_comparison = compare_keywords(
        resume_keywords_data.get("keywords", []),
        ats_keywords
    )
    keyword_ranking = get_keyword_ranking(jd_keywords_data.get("keyword_frequency", {}))

    # ── Step 3: Experience Analysis ───────────────────────────────────────────
    experience_analysis = analyze_experience(resume_text, jd_text)

    # ── Step 4: Education Analysis ────────────────────────────────────────────
    education_analysis = analyze_education(resume_text, jd_text)

    # ── Step 5: NLP Match Scores ──────────────────────────────────────────────
    match_scores = calculate_match_scores(resume_text, jd_text)
    top_terms = get_tfidf_top_terms(resume_text, jd_text)

    # ── Step 6: ATS Score Calculation ─────────────────────────────────────────
    ats_result = calculate_ats_score(
        keyword_analysis=keyword_comparison,
        skill_comparison=skill_comparison,
        experience_analysis=experience_analysis,
        education_analysis=education_analysis,
    )

    # ── Step 7: Strengths & Weaknesses ───────────────────────────────────────
    strengths = identify_strengths(
        skill_comparison=skill_comparison,
        experience_analysis=experience_analysis,
        education_analysis=education_analysis,
        keyword_analysis=keyword_comparison,
        match_scores=match_scores,
    )

    weaknesses = identify_weaknesses(
        skill_comparison=skill_comparison,
        experience_analysis=experience_analysis,
        education_analysis=education_analysis,
        keyword_analysis=keyword_comparison,
    )

    # ── Step 8: Skill Gap Analysis ────────────────────────────────────────────
    skill_gap = generate_skill_gap_analysis(
        skill_comparison=skill_comparison,
        experience_analysis=experience_analysis,
        jd_text=jd_text,
    )

    # ── Step 9: Recommendations ───────────────────────────────────────────────
    recommendations = generate_recommendations(
        skill_comparison=skill_comparison,
        keyword_analysis=keyword_comparison,
        experience_analysis=experience_analysis,
        education_analysis=education_analysis,
        ats_score=ats_result["ats_score"],
    )

    # ── Step 10: Recruiter Insights ───────────────────────────────────────────
    recruiter_insights = generate_recruiter_insights(
        ats_score=ats_result["ats_score"],
        match_scores=match_scores,
        strengths=strengths,
        weaknesses=weaknesses,
        experience_analysis=experience_analysis,
        skill_comparison=skill_comparison,
    )

    # ── Compile Final Report ──────────────────────────────────────────────────
    return {
        # Core Scores
        "ats_score": ats_result["ats_score"],
        "ats_grade": ats_result["grade"],
        "ats_recommendation": ats_result["recommendation"],
        "match_score": match_scores["overall_match_score"],
        "semantic_score": match_scores["semantic_score"],
        "keyword_score": keyword_comparison["keyword_match_score"],
        "tfidf_score": match_scores["tfidf_cosine_score"],

        # ATS Breakdown
        "ats_breakdown": ats_result["breakdown"],
        "ats_metrics": ats_result["metrics"],

        # Skills Analysis
        "matched_skills": skill_comparison["matched_skills"],
        "missing_skills": skill_comparison["missing_skills"],
        "extra_skills": skill_comparison["extra_skills"],
        "skill_match_percentage": skill_comparison["match_percentage"],
        "resume_skills_by_category": resume_skills_data["categorized"],
        "jd_skills_by_category": jd_skills_data["categorized"],

        # Keyword Analysis
        "matched_keywords": keyword_comparison["matched_keywords"],
        "missing_keywords": keyword_comparison["missing_keywords"],
        "keyword_match_score": keyword_comparison["keyword_match_score"],
        "keyword_coverage": keyword_comparison["keyword_coverage"],
        "keyword_ranking": keyword_ranking,
        "resume_keywords": resume_keywords_data["keywords"][:25],
        "jd_keywords": jd_keywords_data["keywords"][:25],
        "resume_keyword_density": resume_keywords_data["density"],
        "top_jd_terms": top_terms["jd_top_terms"][:10],

        # Experience
        "experience_analysis": {
            "years_found": experience_analysis["years_found"],
            "years_required": experience_analysis["years_required"],
            "meets_requirement": experience_analysis["meets_requirement"],
            "experience_level": experience_analysis["experience_level"],
            "match_score": experience_analysis["match_score"],
            "job_titles": experience_analysis["job_titles"],
        },

        # Education
        "education_analysis": {
            "highest_degree": education_analysis["highest_degree"],
            "meets_requirement": education_analysis["meets_requirement"],
            "match_score": education_analysis["match_score"],
            "certifications": education_analysis["certifications"],
        },

        # Insights
        "strengths": strengths,
        "weaknesses": weaknesses,
        "recommendations": recommendations,
        "skill_gap_analysis": skill_gap,
        "recruiter_insights": recruiter_insights,

        # Resume Metadata
        "resume_metadata": resume_data.get("metadata", {}),
        "word_count": resume_data.get("word_count", 0),
    }
