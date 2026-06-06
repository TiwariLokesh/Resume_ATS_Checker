import re
from collections import Counter
from typing import List, Dict, Set, Tuple
from utils.text_cleaner import normalize_text, tokenize, remove_stopwords, get_default_stopwords


def extract_keywords(text: str, top_n: int = 30) -> Dict:
    """
    Extract important keywords from text using multiple strategies:
    1. Term Frequency analysis
    2. N-gram extraction
    3. Technical term identification
    4. Named entity patterns
    
    Args:
        text: Input text to analyze
        top_n: Number of top keywords to return
        
    Returns:
        Dictionary with keyword analysis results
    """
    if not text:
        return {"keywords": [], "keyword_frequency": {}, "ngrams": [], "density": {}}

    cleaned = normalize_text(text)
    tokens = tokenize(cleaned)
    tokens_no_stop = remove_stopwords(tokens)

    # Single keyword frequency
    freq = Counter(tokens_no_stop)
    top_keywords = freq.most_common(top_n)

    # Extract bigrams and trigrams
    bigrams = extract_ngrams(tokens_no_stop, 2)
    trigrams = extract_ngrams(tokens_no_stop, 3)

    # Technical phrases
    tech_phrases = extract_technical_phrases(text)

    # Keyword density
    total_words = len(tokens) if tokens else 1
    keyword_density = {
        kw: round((count / total_words) * 100, 2)
        for kw, count in top_keywords[:20]
    }

    return {
        "keywords": [kw for kw, _ in top_keywords],
        "keyword_frequency": dict(top_keywords),
        "bigrams": bigrams[:15],
        "trigrams": trigrams[:10],
        "technical_phrases": tech_phrases[:20],
        "density": keyword_density,
        "total_unique_keywords": len(freq),
    }


def extract_ngrams(tokens: List[str], n: int) -> List[str]:
    """
    Extract n-grams from token list.
    """
    if len(tokens) < n:
        return []

    ngrams = []
    for i in range(len(tokens) - n + 1):
        ngram = " ".join(tokens[i:i + n])
        # Filter out ngrams that are pure numbers
        if not all(t.isdigit() for t in tokens[i:i + n]):
            ngrams.append(ngram)

    freq = Counter(ngrams)
    # Return only ngrams appearing more than once
    return [ng for ng, count in freq.most_common(20) if count > 1]


def extract_technical_phrases(text: str) -> List[str]:
    """
    Extract technical phrases and compound terms.
    """
    tech_patterns = [
        # Tech stack combinations
        r"\b(?:full[- ]?stack|back[- ]?end|front[- ]?end|full[- ]?stack)\b",
        # Cloud services
        r"\b(?:AWS|Azure|GCP)\s+[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?\b",
        # Specific technologies
        r"\b(?:machine learning|deep learning|neural network|natural language processing|computer vision)\b",
        r"\b(?:continuous integration|continuous deployment|continuous delivery|CI/CD)\b",
        r"\b(?:test[- ]?driven development|TDD|behavior[- ]?driven development|BDD)\b",
        r"\b(?:microservices architecture|service[- ]?oriented architecture|SOA)\b",
        r"\b(?:object[- ]?oriented programming|OOP|functional programming)\b",
        r"\b(?:agile methodology|agile development|scrum methodology)\b",
        r"\b(?:data science|data engineering|data analytics|data analysis)\b",
        r"\b(?:version control|source control)\b",
        r"\b(?:REST(?:ful)? API|GraphQL API|API development|API design)\b",
        r"\b(?:database design|database management|database administration)\b",
        r"\b(?:cloud computing|cloud infrastructure|cloud architecture)\b",
        r"\b(?:software development|software engineering|software architecture)\b",
        r"\b(?:project management|team leadership|technical leadership)\b",
    ]

    phrases = []
    for pattern in tech_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        phrases.extend([m.strip().lower() for m in matches if m.strip()])

    return list(dict.fromkeys(phrases))  # Remove duplicates preserving order


def compare_keywords(resume_keywords: List[str], jd_keywords: List[str]) -> Dict:
    """
    Compare keywords between resume and job description.
    
    Args:
        resume_keywords: Keywords from resume
        jd_keywords: Keywords from job description
        
    Returns:
        Dictionary with matched, missing keywords and scores
    """
    resume_set = {kw.lower() for kw in resume_keywords}
    jd_set = {kw.lower() for kw in jd_keywords}

    matched = []
    missing = []

    for kw in jd_set:
        if kw in resume_set:
            matched.append(kw)
        else:
            # Check partial matches
            found = False
            for r_kw in resume_set:
                if (kw in r_kw or r_kw in kw) and min(len(kw), len(r_kw)) > 3:
                    matched.append(kw)
                    found = True
                    break
            if not found:
                missing.append(kw)

    match_score = (len(matched) / len(jd_set) * 100) if jd_set else 0

    return {
        "matched_keywords": sorted(matched),
        "missing_keywords": sorted(missing),
        "keyword_match_score": round(match_score, 2),
        "total_jd_keywords": len(jd_set),
        "total_matched": len(matched),
        "keyword_coverage": f"{len(matched)}/{len(jd_set)}",
    }


def extract_ats_keywords(jd_text: str) -> List[str]:
    """
    Extract ATS-critical keywords from job description.
    These are words that ATS systems typically scan for.
    """
    jd_lower = normalize_text(jd_text)
    tokens = tokenize(jd_lower)
    tokens_clean = remove_stopwords(tokens)

    # ATS keywords are typically:
    # 1. Nouns and noun phrases
    # 2. Technical terms
    # 3. Repeated terms

    freq = Counter(tokens_clean)

    # Keywords appearing more than once are likely important
    ats_keywords = [word for word, count in freq.items() if count >= 1 and len(word) > 3]

    # Sort by frequency
    ats_keywords.sort(key=lambda x: freq[x], reverse=True)

    return ats_keywords[:40]


def get_keyword_ranking(jd_keywords: Dict[str, int]) -> List[Dict]:
    """
    Rank keywords by importance (frequency-based).
    """
    sorted_kw = sorted(jd_keywords.items(), key=lambda x: x[1], reverse=True)
    
    rankings = []
    for rank, (kw, freq) in enumerate(sorted_kw[:20], 1):
        if freq >= 3:
            importance = "critical"
        elif freq >= 2:
            importance = "important"
        else:
            importance = "mentioned"
            
        rankings.append({
            "rank": rank,
            "keyword": kw,
            "frequency": freq,
            "importance": importance,
        })
    
    return rankings
