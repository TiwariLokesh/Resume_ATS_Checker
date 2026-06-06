import os
import time
import logging
from fastapi import FastAPI, File, Form, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional

from services.resume_parser import parse_resume
from services.recommendation_engine import generate_recommendations_report
from utils.text_cleaner import clean_text

# ── Logging Configuration ──────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("ats-analyzer")

# ── FastAPI Application ────────────────────────────────────────────────────
app = FastAPI(
    title="AI Resume ATS Analyzer API",
    description=(
        "Production-grade REST API for resume analysis, ATS scoring, "
        "skill gap detection, and recruiter insights."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# ── CORS Middleware ────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Constants ──────────────────────────────────────────────────────────────
MAX_FILE_SIZE_MB = 10
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024


# ── Health Check ──────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "healthy",
        "service": "AI Resume ATS Analyzer",
        "version": "1.0.0",
        "message": "API is running. POST /analyze to analyze a resume.",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "timestamp": time.time(),
        "service": "ATS Analyzer API",
    }


# ── Main Analysis Endpoint ─────────────────────────────────────────────────
@app.post("/analyze", tags=["Analysis"])
async def analyze_resume(
    resume: UploadFile = File(..., description="Resume PDF file (max 10MB)"),
    job_description: str = Form(..., description="Job description text"),
):
    """
    Analyze a resume against a job description.
    
    - **resume**: PDF file upload (max 10MB)
    - **job_description**: Plain text job description
    
    Returns a comprehensive analysis including ATS score, skill gaps,
    keyword analysis, recommendations, and recruiter insights.
    """
    start_time = time.time()

    # ── Input Validation ───────────────────────────────────────────────────
    if not resume.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")

    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported. Please upload a PDF resume.",
        )

    if not job_description or len(job_description.strip()) < 50:
        raise HTTPException(
            status_code=400,
            detail="Job description is too short. Please provide at least 50 characters.",
        )

    # ── Read File ──────────────────────────────────────────────────────────
    file_content = await resume.read()

    if len(file_content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds {MAX_FILE_SIZE_MB}MB limit.",
        )

    if len(file_content) < 1000:
        raise HTTPException(
            status_code=400,
            detail="File appears to be empty or too small. Please upload a valid PDF.",
        )

    logger.info(f"Processing resume: {resume.filename} ({len(file_content)/1024:.1f}KB)")

    # ── Parse Resume ──────────────────────────────────────────────────────
    try:
        resume_data = parse_resume(file_content, resume.filename)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Resume parsing error: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to parse the PDF. Ensure it is a text-based PDF, not an image scan.",
        )

    resume_text = resume_data.get("cleaned_text", "")
    if not resume_text or len(resume_text.strip()) < 100:
        raise HTTPException(
            status_code=422,
            detail="Could not extract sufficient text from the PDF. Please ensure it is not a scanned image.",
        )

    # ── Clean Job Description ──────────────────────────────────────────────
    jd_text = clean_text(job_description)

    # ── Run Full Analysis ──────────────────────────────────────────────────
    try:
        result = generate_recommendations_report(
            resume_text=resume_text,
            jd_text=jd_text,
            resume_data=resume_data,
        )
    except Exception as e:
        logger.error(f"Analysis error: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}",
        )

    # ── Add Processing Metadata ────────────────────────────────────────────
    processing_time = round(time.time() - start_time, 2)
    result["processing_time_seconds"] = processing_time
    result["filename"] = resume.filename

    logger.info(
        f"Analysis complete | ATS: {result.get('ats_score')} | "
        f"Match: {result.get('match_score')} | Time: {processing_time}s"
    )

    return JSONResponse(content=result)


# ── Error Handlers ──────────────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": str(exc),
        },
    )


# ── Run with Uvicorn ───────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )
