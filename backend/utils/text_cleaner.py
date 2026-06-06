import re
import string
import unicodedata


def clean_text(text: str) -> str:
    """
    Comprehensive text cleaning for NLP processing.
    Removes noise while preserving meaningful content.
    """
    if not text:
        return ""

    # Normalize unicode characters
    text = unicodedata.normalize("NFKD", text)

    # Replace various whitespace characters with space
    text = re.sub(r"[\t\r\f\v]+", " ", text)

    # Remove URLs
    text = re.sub(r"http[s]?://\S+|www\.\S+", "", text)

    # Remove email addresses
    text = re.sub(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", "", text)

    # Remove phone numbers
    text = re.sub(r"[\+\(]?[1-9][0-9 .\-\(\)]{8,}[0-9]", "", text)

    # Replace multiple spaces with single space
    text = re.sub(r" {2,}", " ", text)

    # Replace multiple newlines with double newline
    text = re.sub(r"\n{3,}", "\n\n", text)

    # Strip leading/trailing whitespace
    text = text.strip()

    return text


def normalize_text(text: str) -> str:
    """
    Normalize text for comparison purposes.
    Lowercases and removes punctuation.
    """
    if not text:
        return ""

    text = text.lower()
    text = re.sub(r"[^\w\s\+\#\.]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def tokenize(text: str) -> list:
    """
    Simple word tokenization.
    """
    text = normalize_text(text)
    return text.split()


def remove_stopwords(tokens: list, stopwords: set = None) -> list:
    """
    Remove common stopwords from token list.
    """
    if stopwords is None:
        stopwords = get_default_stopwords()
    return [t for t in tokens if t not in stopwords and len(t) > 2]


def get_default_stopwords() -> set:
    """
    Returns a curated set of stopwords for resume processing.
    """
    return {
        "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
        "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
        "being", "have", "has", "had", "do", "does", "did", "will", "would",
        "could", "should", "may", "might", "shall", "can", "need", "dare",
        "ought", "used", "it", "its", "this", "that", "these", "those",
        "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you",
        "your", "yours", "yourself", "he", "him", "his", "himself", "she",
        "her", "hers", "herself", "they", "them", "their", "theirs",
        "what", "which", "who", "whom", "when", "where", "why", "how",
        "all", "both", "each", "few", "more", "most", "other", "some", "such",
        "no", "nor", "not", "only", "same", "so", "than", "too", "very",
        "just", "as", "if", "then", "because", "while", "although", "however",
        "also", "about", "through", "during", "before", "after", "above",
        "below", "between", "into", "up", "down", "out", "off", "over",
        "under", "again", "further", "once", "here", "there", "own"
    }


def extract_sentences(text: str) -> list:
    """
    Split text into sentences.
    """
    text = clean_text(text)
    sentences = re.split(r"(?<=[.!?])\s+", text)
    return [s.strip() for s in sentences if s.strip()]


def extract_bullet_points(text: str) -> list:
    """
    Extract bullet points from resume text.
    """
    lines = text.split("\n")
    bullet_patterns = [
        r"^[\•\-\*\◦\▪\▸\►\→\✓\✔\✗\✘\‣\⁃]\s*(.+)$",
        r"^\d+[\.\)]\s+(.+)$",
        r"^[a-zA-Z][\.\)]\s+(.+)$",
    ]

    bullets = []
    for line in lines:
        line = line.strip()
        for pattern in bullet_patterns:
            match = re.match(pattern, line)
            if match:
                bullets.append(match.group(1).strip())
                break
        else:
            if line and len(line) > 20 and not line.endswith(":"):
                bullets.append(line)

    return bullets


def extract_sections(text: str) -> dict:
    """
    Extract common resume sections.
    """
    section_patterns = {
        "experience": r"(work experience|professional experience|employment|experience|work history)",
        "education": r"(education|academic background|qualifications|academic qualifications)",
        "skills": r"(skills|technical skills|core competencies|competencies|expertise|technologies)",
        "projects": r"(projects|personal projects|academic projects|key projects)",
        "certifications": r"(certifications|certificates|professional certifications|licenses)",
        "summary": r"(summary|professional summary|profile|objective|career objective|about me)",
        "achievements": r"(achievements|accomplishments|awards|honors|recognition)",
        "publications": r"(publications|research|papers|patents)",
        "languages": r"(languages|language proficiency)",
    }

    sections = {}
    text_lower = text.lower()
    lines = text.split("\n")

    current_section = "general"
    sections[current_section] = []

    for i, line in enumerate(lines):
        line_lower = line.strip().lower()
        section_found = False

        for section_name, pattern in section_patterns.items():
            if re.search(pattern, line_lower) and len(line.strip()) < 60:
                current_section = section_name
                if current_section not in sections:
                    sections[current_section] = []
                section_found = True
                break

        if not section_found and line.strip():
            sections[current_section].append(line.strip())

    # Join section content
    return {k: "\n".join(v) for k, v in sections.items() if v}


def calculate_text_similarity_simple(text1: str, text2: str) -> float:
    """
    Simple word overlap similarity between two texts.
    """
    if not text1 or not text2:
        return 0.0

    words1 = set(tokenize(normalize_text(text1)))
    words2 = set(tokenize(normalize_text(text2)))

    if not words1 or not words2:
        return 0.0

    intersection = words1.intersection(words2)
    union = words1.union(words2)

    return len(intersection) / len(union) if union else 0.0
