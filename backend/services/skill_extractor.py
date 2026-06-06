import re
from typing import List, Dict, Set
from utils.text_cleaner import normalize_text
from utils.skill_database_loader import load_skills_database, get_all_skills_flat


def extract_skills(text: str) -> Dict:
    """
    Extract skills from text using multi-strategy approach:
    1. Direct string matching against skills database
    2. Pattern-based extraction
    3. Context-aware extraction
    
    Returns:
        Dictionary with categorized skills and flat skill list
    """
    db = load_skills_database()
    text_lower = normalize_text(text)
    
    found_skills = {}
    all_found = set()

    for category, skills in db.items():
        category_found = []
        for skill in skills:
            skill_lower = skill.lower()
            # Match whole words/phrases
            pattern = r"\b" + re.escape(skill_lower) + r"\b"
            if re.search(pattern, text_lower):
                category_found.append(skill)
                all_found.add(skill_lower)

        if category_found:
            found_skills[category] = category_found

    # Additional pattern-based extraction for version-specific skills
    versioned_skills = extract_versioned_skills(text)
    if versioned_skills:
        found_skills["versioned_technologies"] = versioned_skills
        all_found.update([s.lower() for s in versioned_skills])

    return {
        "categorized": found_skills,
        "all_skills": sorted(list(all_found)),
        "count": len(all_found),
    }


def extract_versioned_skills(text: str) -> List[str]:
    """
    Extract versioned technologies like Python 3.x, Java 11, React 18, etc.
    """
    patterns = [
        r"\b(Python\s+[23]\.[0-9x]+)\b",
        r"\b(Java\s+(?:SE\s+)?[0-9]+)\b",
        r"\b(React\.?[jJ][sS]?\s+[0-9]+)\b",
        r"\b(Node\.?[jJ][sS]?\s+[0-9]+)\b",
        r"\b(Angular\s+[0-9]+)\b",
        r"\b(Vue\.?[jJ][sS]?\s+[0-9]+)\b",
        r"\b(Django\s+[0-9]+)\b",
        r"\b(Spring Boot\s+[0-9]+)\b",
        r"\b(\.NET\s+(?:Core\s+)?[0-9]+)\b",
        r"\b(TensorFlow\s+[0-9]+)\b",
        r"\b(PyTorch\s+[0-9]+)\b",
    ]

    found = []
    for pattern in patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        found.extend(matches)

    return list(set(found))


def compare_skills(resume_skills: List[str], jd_skills: List[str]) -> Dict:
    """
    Compare skills between resume and job description.
    
    Args:
        resume_skills: Skills found in resume
        jd_skills: Skills required by job description
        
    Returns:
        Dictionary with matched, missing, and extra skills
    """
    resume_set = {s.lower().strip() for s in resume_skills}
    jd_set = {s.lower().strip() for s in jd_skills}

    matched = []
    missing = []
    extra = []

    for skill in jd_set:
        # Check exact match or partial match
        if skill in resume_set:
            matched.append(skill)
        else:
            # Check for partial/synonym matches
            found_partial = False
            for r_skill in resume_set:
                if (skill in r_skill or r_skill in skill) and min(len(skill), len(r_skill)) > 3:
                    matched.append(skill)
                    found_partial = True
                    break
            if not found_partial:
                missing.append(skill)

    for skill in resume_set:
        is_extra = True
        for j_skill in jd_set:
            if skill == j_skill or skill in j_skill or j_skill in skill:
                is_extra = False
                break
        if is_extra:
            extra.append(skill)

    match_percentage = (len(matched) / len(jd_set) * 100) if jd_set else 0

    return {
        "matched_skills": sorted(matched),
        "missing_skills": sorted(missing),
        "extra_skills": sorted(extra),
        "match_percentage": round(match_percentage, 2),
        "total_required": len(jd_set),
        "total_found": len(matched),
    }


def categorize_skill(skill: str) -> str:
    """
    Categorize a skill into its domain.
    """
    db = load_skills_database()
    skill_lower = skill.lower()

    for category, skills in db.items():
        if skill_lower in [s.lower() for s in skills]:
            return category

    return "general"


def get_skill_priority(skill: str, jd_text: str) -> str:
    """
    Determine the priority of a skill based on its frequency in the job description.
    """
    text_lower = jd_text.lower()
    skill_lower = skill.lower()
    count = len(re.findall(r"\b" + re.escape(skill_lower) + r"\b", text_lower))

    if count >= 3:
        return "critical"
    elif count == 2:
        return "important"
    else:
        return "nice-to-have"
