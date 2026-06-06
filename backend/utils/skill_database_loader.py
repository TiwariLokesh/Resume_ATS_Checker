import json
import os
from pathlib import Path


_skills_cache = None


def load_skills_database() -> dict:
    """
    Load and cache the skills database from JSON file.
    """
    global _skills_cache
    if _skills_cache is not None:
        return _skills_cache

    skills_path = Path(__file__).parent.parent / "models" / "skills.json"

    if not skills_path.exists():
        return _get_fallback_skills()

    with open(skills_path, "r", encoding="utf-8") as f:
        _skills_cache = json.load(f)

    return _skills_cache


def get_all_skills_flat() -> list:
    """
    Returns a flat list of all skills across all categories.
    """
    db = load_skills_database()
    all_skills = []
    for category, skills in db.items():
        all_skills.extend(skills)
    return list(set(all_skills))


def get_skills_by_category(category: str) -> list:
    """
    Returns skills for a specific category.
    """
    db = load_skills_database()
    return db.get(category, [])


def get_category_for_skill(skill: str) -> str:
    """
    Returns the category for a given skill.
    """
    db = load_skills_database()
    skill_lower = skill.lower()

    for category, skills in db.items():
        if skill_lower in [s.lower() for s in skills]:
            return category

    return "general"


def get_skill_categories() -> list:
    """
    Returns all available skill categories.
    """
    db = load_skills_database()
    return list(db.keys())


def _get_fallback_skills() -> dict:
    """
    Fallback skills in case JSON file is not found.
    """
    return {
        "programming_languages": ["python", "java", "javascript", "typescript", "c++", "c#", "go", "rust"],
        "web_frameworks": ["react", "angular", "vue", "django", "fastapi", "flask", "express", "spring"],
        "databases": ["mysql", "postgresql", "mongodb", "redis", "elasticsearch"],
        "cloud_platforms": ["aws", "azure", "gcp", "docker", "kubernetes"],
        "machine_learning": ["machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn", "nlp"],
        "data_engineering": ["sql", "pandas", "numpy", "spark", "kafka", "airflow"],
        "devops": ["docker", "kubernetes", "jenkins", "github actions", "terraform", "ansible"],
        "soft_skills": ["leadership", "communication", "teamwork", "agile", "scrum"],
    }
