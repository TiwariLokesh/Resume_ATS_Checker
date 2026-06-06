from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from typing import Dict, List, Tuple
from utils.text_cleaner import clean_text, normalize_text


def calculate_match_scores(resume_text: str, jd_text: str) -> Dict:
    """
    Calculate comprehensive match scores using multiple NLP methods:
    1. TF-IDF Cosine Similarity
    2. Keyword overlap score
    3. Section-weighted score
    
    Args:
        resume_text: Cleaned resume text
        jd_text: Job description text
        
    Returns:
        Dictionary with various match scores
    """
    if not resume_text or not jd_text:
        return {
            "overall_match_score": 0,
            "tfidf_cosine_score": 0,
            "keyword_overlap_score": 0,
            "semantic_score": 0,
        }

    # TF-IDF Cosine Similarity
    tfidf_score = calculate_tfidf_similarity(resume_text, jd_text)

    # Keyword overlap score
    keyword_score = calculate_keyword_overlap(resume_text, jd_text)

    # Bigram/phrase match score
    phrase_score = calculate_phrase_match(resume_text, jd_text)

    # Weighted overall score
    overall_score = (
        tfidf_score * 0.45 +
        keyword_score * 0.35 +
        phrase_score * 0.20
    )

    return {
        "overall_match_score": round(min(overall_score * 100, 100), 2),
        "tfidf_cosine_score": round(tfidf_score * 100, 2),
        "keyword_overlap_score": round(keyword_score * 100, 2),
        "phrase_match_score": round(phrase_score * 100, 2),
        "semantic_score": round(tfidf_score * 100, 2),
    }


def calculate_tfidf_similarity(text1: str, text2: str) -> float:
    """
    Calculate TF-IDF cosine similarity between two texts.
    """
    try:
        vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=5000,
            stop_words="english",
            min_df=1,
            sublinear_tf=True,
        )

        tfidf_matrix = vectorizer.fit_transform([text1, text2])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
        return float(similarity[0][0])

    except Exception:
        return 0.0


def calculate_keyword_overlap(text1: str, text2: str) -> float:
    """
    Calculate keyword overlap score between two texts.
    Jaccard similarity on cleaned word sets.
    """
    def get_word_set(text):
        normalized = normalize_text(text)
        words = set(normalized.split())
        # Filter short words and numbers
        return {w for w in words if len(w) > 3 and not w.isdigit()}

    set1 = get_word_set(text1)
    set2 = get_word_set(text2)

    if not set1 or not set2:
        return 0.0

    intersection = set1.intersection(set2)
    union = set1.union(set2)

    return len(intersection) / len(union) if union else 0.0


def calculate_phrase_match(text1: str, text2: str) -> float:
    """
    Calculate bigram/phrase match score.
    """
    def get_bigrams(text):
        words = normalize_text(text).split()
        words = [w for w in words if len(w) > 2 and not w.isdigit()]
        bigrams = set()
        for i in range(len(words) - 1):
            bigrams.add(f"{words[i]} {words[i+1]}")
        return bigrams

    bigrams1 = get_bigrams(text1)
    bigrams2 = get_bigrams(text2)

    if not bigrams1 or not bigrams2:
        return 0.0

    intersection = bigrams1.intersection(bigrams2)
    return len(intersection) / max(len(bigrams2), 1)


def calculate_section_match(resume_sections: Dict, jd_text: str) -> Dict:
    """
    Calculate match scores for individual resume sections against JD.
    """
    section_scores = {}
    important_sections = ["experience", "skills", "education", "projects", "summary"]

    for section in important_sections:
        section_text = resume_sections.get(section, "")
        if section_text:
            score = calculate_tfidf_similarity(section_text, jd_text)
            section_scores[section] = round(score * 100, 2)
        else:
            section_scores[section] = 0

    return section_scores


def get_tfidf_top_terms(text1: str, text2: str, top_n: int = 15) -> Dict:
    """
    Get top TF-IDF terms that contribute most to the similarity score.
    """
    try:
        vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=5000,
            stop_words="english",
            min_df=1,
        )

        tfidf_matrix = vectorizer.fit_transform([text1, text2])
        feature_names = vectorizer.get_feature_names_out()

        # JD top terms (text2)
        jd_vector = tfidf_matrix[1].toarray()[0]
        top_jd_indices = np.argsort(jd_vector)[::-1][:top_n]
        top_jd_terms = [(feature_names[i], round(float(jd_vector[i]), 4)) for i in top_jd_indices if jd_vector[i] > 0]

        # Resume top terms (text1)
        resume_vector = tfidf_matrix[0].toarray()[0]
        top_resume_indices = np.argsort(resume_vector)[::-1][:top_n]
        top_resume_terms = [(feature_names[i], round(float(resume_vector[i]), 4)) for i in top_resume_indices if resume_vector[i] > 0]

        return {
            "jd_top_terms": top_jd_terms,
            "resume_top_terms": top_resume_terms,
        }

    except Exception:
        return {"jd_top_terms": [], "resume_top_terms": []}
