import fitz  # PyMuPDF
import re
from typing import Optional
from utils.text_cleaner import clean_text, extract_sections


def parse_resume(file_content: bytes, filename: str) -> dict:
    """
    Parse a resume PDF and extract structured information.
    
    Args:
        file_content: Raw bytes of the PDF file
        filename: Original filename for validation
        
    Returns:
        Dictionary with extracted resume data
    """
    if not filename.lower().endswith(".pdf"):
        raise ValueError("Only PDF files are supported.")

    raw_text = extract_text_from_pdf(file_content)
    
    if not raw_text or len(raw_text.strip()) < 50:
        raise ValueError("Could not extract meaningful text from the PDF. Ensure it is not an image-only PDF.")

    cleaned_text = clean_text(raw_text)
    sections = extract_sections(cleaned_text)

    return {
        "raw_text": raw_text,
        "cleaned_text": cleaned_text,
        "sections": sections,
        "metadata": extract_resume_metadata(cleaned_text),
        "word_count": len(cleaned_text.split()),
        "char_count": len(cleaned_text),
    }


def extract_text_from_pdf(file_content: bytes) -> str:
    """
    Extract text from PDF bytes using PyMuPDF.
    """
    try:
        doc = fitz.open(stream=file_content, filetype="pdf")
        text_parts = []

        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            # Get text with layout preservation
            text = page.get_text("text", sort=True)
            text_parts.append(text)

        doc.close()
        return "\n".join(text_parts)

    except Exception as e:
        raise ValueError(f"Failed to parse PDF: {str(e)}")


def extract_resume_metadata(text: str) -> dict:
    """
    Extract key metadata from resume text.
    """
    return {
        "email": extract_email(text),
        "phone": extract_phone(text),
        "linkedin": extract_linkedin(text),
        "github": extract_github(text),
        "name": extract_name(text),
    }


def extract_email(text: str) -> Optional[str]:
    pattern = r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b"
    match = re.search(pattern, text)
    return match.group(0) if match else None


def extract_phone(text: str) -> Optional[str]:
    patterns = [
        r"\+?1?\s*[\(\-\.]?\d{3}[\)\-\.\s]\s*\d{3}[\-\.\s]\d{4}",
        r"\b\d{10}\b",
        r"\+\d{1,3}[\s\-]?\d{5,12}",
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return match.group(0).strip()
    return None


def extract_linkedin(text: str) -> Optional[str]:
    pattern = r"linkedin\.com/in/[\w\-]+"
    match = re.search(pattern, text, re.IGNORECASE)
    return match.group(0) if match else None


def extract_github(text: str) -> Optional[str]:
    pattern = r"github\.com/[\w\-]+"
    match = re.search(pattern, text, re.IGNORECASE)
    return match.group(0) if match else None


def extract_name(text: str) -> Optional[str]:
    """
    Attempt to extract candidate name from the first few lines.
    """
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    
    # Usually the name is in the first 3 lines and is capitalized
    for line in lines[:5]:
        # Skip lines with email, phone, or URLs
        if "@" in line or "http" in line or re.search(r"\d{5,}", line):
            continue
        # Name-like: 2-4 words, mostly alphabetical, proper case
        words = line.split()
        if 1 <= len(words) <= 5:
            if all(re.match(r"^[A-Za-z\.\-\']+$", w) for w in words):
                if any(w[0].isupper() for w in words if w):
                    return line
    
    return None
