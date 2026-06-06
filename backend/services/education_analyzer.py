import re
from typing import Dict, List, Optional
from utils.text_cleaner import normalize_text


def analyze_education(resume_text: str, jd_text: str) -> Dict:
    """
    Analyze education from resume and compare with JD requirements.
    
    Args:
        resume_text: Full resume text
        jd_text: Job description text
        
    Returns:
        Dictionary with education analysis
    """
    resume_education = extract_education_from_resume(resume_text)
    jd_education = extract_education_requirements(jd_text)

    match_score = calculate_education_match(resume_education, jd_education)

    return {
        "resume_education": resume_education,
        "jd_requirements": jd_education,
        "match_score": match_score,
        "highest_degree": resume_education.get("highest_degree", "Unknown"),
        "meets_requirement": matches_education_requirement(resume_education, jd_education),
        "certifications": resume_education.get("certifications", []),
    }


def extract_education_from_resume(text: str) -> Dict:
    """
    Extract education information from resume text.
    """
    result = {
        "degrees": [],
        "highest_degree": None,
        "institutions": [],
        "fields_of_study": [],
        "graduation_years": [],
        "certifications": [],
        "gpa": None,
    }

    # Degree patterns
    degree_hierarchy = {
        "phd": 5,
        "doctor": 5,
        "doctorate": 5,
        "master": 4,
        "msc": 4,
        "m.sc": 4,
        "m.tech": 4,
        "me": 4,
        "mba": 4,
        "bachelor": 3,
        "bsc": 3,
        "b.sc": 3,
        "b.tech": 3,
        "be": 3,
        "bca": 3,
        "bba": 3,
        "associate": 2,
        "diploma": 1,
        "certificate": 1,
        "high school": 0,
        "secondary": 0,
        "ssc": 0,
        "hsc": 0,
        "12th": 0,
        "10th": 0,
    }

    text_lower = text.lower()
    found_degrees = []

    for degree, level in degree_hierarchy.items():
        pattern = r"\b" + re.escape(degree) + r"\b"
        if re.search(pattern, text_lower):
            found_degrees.append((degree, level))

    result["degrees"] = [d[0] for d in found_degrees]

    if found_degrees:
        highest = max(found_degrees, key=lambda x: x[1])
        result["highest_degree"] = _normalize_degree(highest[0])

    # Extract fields of study
    field_patterns = [
        r"(?:in|of)\s+(computer science|information technology|software engineering|"
        r"data science|mathematics|statistics|electrical engineering|mechanical engineering|"
        r"electronics|physics|chemistry|biology|business administration|finance|economics|"
        r"civil engineering|chemical engineering|information systems|cybersecurity)",
    ]

    for pattern in field_patterns:
        matches = re.findall(pattern, text_lower)
        result["fields_of_study"].extend(matches)

    # Extract graduation years
    year_pattern = r"\b(19[89]\d|20[012]\d)\b"
    years = re.findall(year_pattern, text)
    result["graduation_years"] = sorted(list(set(years)))

    # Extract GPA
    gpa_pattern = r"(?:GPA|CGPA|Grade)[:\s]+([0-9]\.[0-9]{1,2})\s*(?:/\s*[0-9]\.[0-9]?)?"
    gpa_match = re.search(gpa_pattern, text, re.IGNORECASE)
    if gpa_match:
        result["gpa"] = float(gpa_match.group(1))

    # Extract certifications
    cert_patterns = [
        r"(AWS Certified\s+\w+(?:\s+\w+)?)",
        r"(Google Cloud\s+\w+(?:\s+\w+)?)",
        r"(Microsoft Certified\s+\w+(?:\s+\w+)*)",
        r"(Certified\s+\w+(?:\s+\w+)?(?:\s+Professional|Engineer|Associate|Analyst)?)",
        r"(PMP|CISSP|CISM|CEH|OSCP|CPA|CFA|AWS-SAA|GCP-ACE|AZ-\d+)",
    ]

    for pattern in cert_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        result["certifications"].extend([m.strip() for m in matches if len(m.strip()) > 3])

    result["certifications"] = list(set(result["certifications"]))

    return result


def extract_education_requirements(jd_text: str) -> Dict:
    """
    Extract education requirements from job description.
    """
    result = {
        "required_degree": None,
        "preferred_degree": None,
        "required_field": None,
        "min_degree_level": 0,
        "degree_mandatory": False,
    }

    jd_lower = jd_text.lower()

    # Check for required vs preferred
    required_section = ""
    preferred_section = ""

    if "required" in jd_lower:
        req_match = re.search(r"required[:\s]+(.*?)(?:preferred|nice to have|$)", jd_lower, re.DOTALL)
        if req_match:
            required_section = req_match.group(1)[:500]

    degree_map = {
        "phd": ("Ph.D.", 5),
        "doctorate": ("Ph.D.", 5),
        "master": ("Master's Degree", 4),
        "msc": ("Master's Degree", 4),
        "mba": ("MBA", 4),
        "bachelor": ("Bachelor's Degree", 3),
        "bsc": ("Bachelor's Degree", 3),
        "b.tech": ("B.Tech", 3),
        "undergraduate": ("Bachelor's Degree", 3),
        "associate": ("Associate Degree", 2),
        "diploma": ("Diploma", 1),
    }

    for degree_kw, (degree_name, level) in degree_map.items():
        if degree_kw in jd_lower:
            if required_section and degree_kw in required_section:
                result["required_degree"] = degree_name
                result["min_degree_level"] = level
                result["degree_mandatory"] = True
            else:
                result["preferred_degree"] = degree_name
                if not result["required_degree"]:
                    result["min_degree_level"] = level

    # Extract field requirements
    field_patterns = [
        r"(?:degree in|bachelor(?:'s)? in|master(?:'s)? in)\s+([a-zA-Z\s,]+?)(?:or|,|\.|$)",
    ]
    for pattern in field_patterns:
        match = re.search(pattern, jd_lower)
        if match:
            result["required_field"] = match.group(1).strip()
            break

    return result


def calculate_education_match(resume_edu: Dict, jd_edu: Dict) -> float:
    """
    Calculate education match score.
    """
    resume_level = _get_degree_level(resume_edu.get("highest_degree", ""))
    required_level = jd_edu.get("min_degree_level", 0)

    if required_level == 0:
        return 90.0  # No specific requirement

    if resume_level >= required_level:
        bonus = min((resume_level - required_level) * 5, 10)
        return min(90 + bonus, 100)
    elif resume_level == required_level - 1:
        return 70.0
    else:
        return 50.0


def matches_education_requirement(resume_edu: Dict, jd_edu: Dict) -> bool:
    """
    Check if resume education meets JD requirements.
    """
    resume_level = _get_degree_level(resume_edu.get("highest_degree", ""))
    required_level = jd_edu.get("min_degree_level", 0)
    return resume_level >= required_level


def _normalize_degree(degree: str) -> str:
    """
    Normalize degree name for display.
    """
    mappings = {
        "phd": "Ph.D.",
        "doctor": "Ph.D.",
        "doctorate": "Ph.D.",
        "master": "Master's Degree",
        "msc": "M.Sc.",
        "m.sc": "M.Sc.",
        "m.tech": "M.Tech",
        "mba": "MBA",
        "bachelor": "Bachelor's Degree",
        "bsc": "B.Sc.",
        "b.sc": "B.Sc.",
        "b.tech": "B.Tech",
        "be": "B.E.",
        "bca": "BCA",
        "bba": "BBA",
        "associate": "Associate Degree",
        "diploma": "Diploma",
        "certificate": "Certificate",
    }
    return mappings.get(degree.lower(), degree.title())


def _get_degree_level(degree: str) -> int:
    """
    Get numeric level for degree comparison.
    """
    levels = {
        "ph.d.": 5, "phd": 5, "doctorate": 5,
        "master's degree": 4, "m.sc.": 4, "m.tech": 4, "mba": 4,
        "bachelor's degree": 3, "b.sc.": 3, "b.tech": 3, "b.e.": 3, "bca": 3, "bba": 3,
        "associate degree": 2,
        "diploma": 1, "certificate": 1,
    }
    degree_lower = (degree or "").lower()
    for key, level in levels.items():
        if key in degree_lower:
            return level
    return 0
