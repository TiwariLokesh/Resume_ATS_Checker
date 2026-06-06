import re
from typing import Dict, List, Optional, Tuple
from utils.text_cleaner import normalize_text


def analyze_experience(resume_text: str, jd_text: str) -> Dict:
    """
    Analyze and compare work experience between resume and job description.
    
    Args:
        resume_text: Full resume text
        jd_text: Job description text
        
    Returns:
        Dictionary with experience analysis
    """
    resume_exp = extract_experience_details(resume_text)
    jd_exp = extract_jd_experience_requirements(jd_text)

    match_score = calculate_experience_match(resume_exp, jd_exp)

    return {
        "resume_experience": resume_exp,
        "jd_requirements": jd_exp,
        "match_score": match_score,
        "years_found": resume_exp.get("total_years", 0),
        "years_required": jd_exp.get("min_years", 0),
        "meets_requirement": resume_exp.get("total_years", 0) >= jd_exp.get("min_years", 0),
        "experience_level": classify_experience_level(resume_exp.get("total_years", 0)),
        "job_titles": resume_exp.get("job_titles", []),
        "companies": resume_exp.get("companies", []),
    }


def extract_experience_details(text: str) -> Dict:
    """
    Extract experience details from resume text.
    """
    result = {
        "total_years": 0,
        "job_titles": [],
        "companies": [],
        "roles_found": [],
        "has_internship": False,
        "has_full_time": False,
    }

    # Extract years of experience
    year_patterns = [
        r"(\d+)\+?\s*years?\s*(?:of\s+)?(?:experience|exp\.?)",
        r"(?:experience|exp\.?)\s*:?\s*(\d+)\+?\s*years?",
        r"(\d+)\s*\+\s*years?",
    ]

    max_years = 0
    for pattern in year_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for match in matches:
            try:
                years = int(match)
                if 0 < years < 50:
                    max_years = max(max_years, years)
            except ValueError:
                pass

    # Try to calculate from date ranges
    date_years = estimate_years_from_dates(text)
    result["total_years"] = max(max_years, date_years)

    # Extract job titles
    title_patterns = [
        r"\b(Software Engineer|Senior Software Engineer|Junior Software Engineer)\b",
        r"\b(Data Scientist|Data Engineer|ML Engineer|AI Engineer)\b",
        r"\b(Full Stack Developer|Frontend Developer|Backend Developer)\b",
        r"\b(DevOps Engineer|Site Reliability Engineer|SRE|Platform Engineer)\b",
        r"\b(Product Manager|Project Manager|Engineering Manager|Tech Lead)\b",
        r"\b(Software Developer|Web Developer|Application Developer)\b",
        r"\b(System Architect|Solutions Architect|Cloud Architect)\b",
        r"\b(QA Engineer|Test Engineer|Quality Assurance Engineer)\b",
        r"\b(Database Administrator|DBA|System Administrator)\b",
        r"\b(Research Engineer|Research Scientist|Applied Scientist)\b",
        r"\b(Intern|Internship|Trainee|Graduate Engineer)\b",
    ]

    for pattern in title_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        result["job_titles"].extend([m.strip() for m in matches])
        if any(word in m.lower() for m in matches for word in ["intern", "trainee"]):
            result["has_internship"] = True
        else:
            result["has_full_time"] = True if matches else result["has_full_time"]

    result["job_titles"] = list(set(result["job_titles"]))

    return result


def estimate_years_from_dates(text: str) -> int:
    """
    Estimate total years of experience from date ranges in resume.
    """
    date_patterns = [
        r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*(\d{4})\s*[-–—to]+\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*(\d{4})|[Pp]resent|[Cc]urrent|[Nn]ow)",
        r"(\d{4})\s*[-–—to]+\s*(\d{4}|[Pp]resent|[Cc]urrent|[Nn]ow)",
    ]

    import datetime
    current_year = datetime.datetime.now().year
    total_months = 0

    for pattern in date_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for match in matches:
            try:
                start_year = int(match[0]) if match[0].isdigit() else int(match[-1])
                end_str = match[1] if len(match) > 1 else ""

                if not end_str or end_str.lower() in ["present", "current", "now", ""]:
                    end_year = current_year
                else:
                    end_year = int(end_str) if end_str.isdigit() else current_year

                if 1990 <= start_year <= current_year and start_year <= end_year <= current_year + 1:
                    total_months += (end_year - start_year) * 12
            except (ValueError, IndexError):
                pass

    return round(total_months / 12)


def extract_jd_experience_requirements(jd_text: str) -> Dict:
    """
    Extract experience requirements from job description.
    """
    result = {
        "min_years": 0,
        "max_years": None,
        "level": "mid",
        "required_roles": [],
    }

    # Extract years requirement
    patterns = [
        r"(\d+)\+?\s*[-–]?\s*(?:(\d+)\s*)?years?\s*(?:of\s+)?(?:experience|exp\.?|work experience)",
        r"minimum\s+(\d+)\s+years?",
        r"at\s+least\s+(\d+)\s+years?",
        r"(\d+)\s+to\s+(\d+)\s+years?\s*(?:of\s+)?(?:experience|exp\.?)",
    ]

    for pattern in patterns:
        match = re.search(pattern, jd_text, re.IGNORECASE)
        if match:
            groups = match.groups()
            try:
                result["min_years"] = int(groups[0])
                if len(groups) > 1 and groups[1] and groups[1].isdigit():
                    result["max_years"] = int(groups[1])
            except (ValueError, IndexError):
                pass
            break

    # Classify level
    jd_lower = jd_text.lower()
    if any(kw in jd_lower for kw in ["senior", "lead", "principal", "staff", "architect"]):
        result["level"] = "senior"
    elif any(kw in jd_lower for kw in ["junior", "entry", "associate", "graduate", "fresher"]):
        result["level"] = "junior"
    elif any(kw in jd_lower for kw in ["intern", "internship"]):
        result["level"] = "intern"
    elif result["min_years"] >= 5:
        result["level"] = "senior"
    elif result["min_years"] <= 1:
        result["level"] = "junior"

    return result


def calculate_experience_match(resume_exp: Dict, jd_exp: Dict) -> float:
    """
    Calculate experience match percentage.
    """
    resume_years = resume_exp.get("total_years", 0)
    required_years = jd_exp.get("min_years", 0)

    if required_years == 0:
        return 85.0  # Default good score if no requirement specified

    if resume_years >= required_years:
        # Bonus for exceeding requirements
        bonus = min((resume_years - required_years) * 5, 15)
        return min(85 + bonus, 100)
    else:
        # Penalize for shortfall
        ratio = resume_years / required_years
        return round(ratio * 70, 2)  # Max 70 if below required


def classify_experience_level(years: int) -> str:
    """
    Classify experience level based on years.
    """
    if years == 0:
        return "Entry Level / Fresher"
    elif years <= 1:
        return "Entry Level"
    elif years <= 3:
        return "Junior"
    elif years <= 5:
        return "Mid-Level"
    elif years <= 8:
        return "Senior"
    elif years <= 12:
        return "Lead / Principal"
    else:
        return "Staff / Distinguished"
