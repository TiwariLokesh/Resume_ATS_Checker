# 🤖 AI Resume ATS Score Analyzer

A production-grade AI-powered resume screening and ATS (Applicant Tracking System) scoring tool built with **FastAPI** + **spaCy** + **scikit-learn** on the backend, and **React** + **Vite** + **TailwindCSS** + **Recharts** on the frontend.

---

## ✨ Features

| Feature | Description |
|---|---|
| **ATS Score** | Weighted 4-factor score (Keyword 35% + Skills 30% + Experience 20% + Education 15%) |
| **Match Score** | TF-IDF cosine similarity between resume and JD |
| **Semantic Analysis** | NLP-based semantic similarity scoring |
| **Skill Gap Analysis** | Matched vs missing skills with priority ranking |
| **Keyword Analysis** | ATS keyword extraction, frequency, and density |
| **Missing Keywords** | Identifies keywords in JD not present in resume |
| **Recommendations** | Actionable, priority-ranked improvement steps |
| **Recruiter Insights** | Hiring recommendation, risk factors, interview topics |
| **Experience Analysis** | Years of experience detection and JD comparison |
| **Education Analysis** | Degree level detection and certification extraction |

---

## 🗂️ Project Structure

```
resume-ats-analyzer/
├── backend/
│   ├── app.py                        # FastAPI main application
│   ├── requirements.txt              # Python dependencies
│   ├── services/
│   │   ├── resume_parser.py          # PDF text extraction (PyMuPDF)
│   │   ├── skill_extractor.py        # Skill detection from text
│   │   ├── keyword_extractor.py      # Keyword extraction & analysis
│   │   ├── match_engine.py           # TF-IDF cosine similarity
│   │   ├── ats_engine.py             # ATS score calculation
│   │   ├── recommendation_engine.py  # Main analysis orchestrator
│   │   ├── experience_analyzer.py    # Experience extraction
│   │   └── education_analyzer.py     # Education extraction
│   ├── utils/
│   │   ├── text_cleaner.py           # NLP text processing utilities
│   │   └── skill_database_loader.py  # Skills JSON loader
│   └── models/
│       └── skills.json               # Comprehensive skills database
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ATSScoreCard.jsx       # ATS score with animated gauge
    │   │   ├── MatchScoreCard.jsx     # Match score with pie chart
    │   │   ├── MissingSkillsCard.jsx  # Skills analysis
    │   │   ├── KeywordAnalysisCard.jsx # Keyword matching
    │   │   ├── RecommendationsCard.jsx # Actionable suggestions
    │   │   ├── SkillsRadarChart.jsx   # Skill gap radar chart
    │   │   ├── AnalyticsDashboard.jsx # Recruiter insights
    │   │   ├── ResumeUploader.jsx     # Drag & drop PDF uploader
    │   │   └── JobDescriptionInput.jsx # JD text input
    │   ├── pages/
    │   │   ├── Dashboard.jsx          # Landing/input page
    │   │   └── Results.jsx            # Full analysis results
    │   ├── App.jsx                    # React router
    │   └── index.css                  # TailwindCSS + custom styles
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Python 3.9+**
- **Node.js 18+**
- **pip** and **npm**

---

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Download spaCy English model
python -m spacy download en_core_web_sm

# Start the FastAPI server
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at: `http://localhost:8000`

API Documentation: `http://localhost:8000/api/docs`

---

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: `http://localhost:5173`

---

## 🧪 API Reference

### `POST /analyze`

Analyze a resume against a job description.

**Request (multipart/form-data):**
| Field | Type | Description |
|---|---|---|
| `resume` | File (PDF) | Resume PDF file (max 10MB) |
| `job_description` | String | Plain text job description |

**Response (JSON):**
```json
{
  "ats_score": 87.5,
  "ats_grade": "A",
  "ats_recommendation": "Excellent match!...",
  "match_score": 82.3,
  "semantic_score": 80.1,
  "keyword_score": 85.0,
  "tfidf_score": 80.1,
  "ats_breakdown": {
    "keyword_match": { "score": 85.0, "weighted": 29.75, "weight": "35%" },
    "skills_match":  { "score": 80.0, "weighted": 24.0,  "weight": "30%" },
    "experience_match": { "score": 90.0, "weighted": 18.0, "weight": "20%" },
    "education_match":  { "score": 85.0, "weighted": 12.75, "weight": "15%" }
  },
  "matched_skills": ["python", "react", "postgresql"],
  "missing_skills": ["kubernetes", "terraform"],
  "extra_skills": ["django", "celery"],
  "matched_keywords": ["python", "backend", "api"],
  "missing_keywords": ["microservices", "kafka"],
  "recommendations": [
    {
      "type": "skill",
      "priority": "high",
      "title": "Add 'kubernetes' to your skillset",
      "description": "...",
      "impact": "High ATS Score Improvement",
      "icon": "code"
    }
  ],
  "strengths": ["Excellent skill alignment", "Solid 5+ years of experience"],
  "weaknesses": ["Missing 2 required technical skills"],
  "skill_gap_analysis": {
    "gap_percentage": 15.0,
    "coverage_percentage": 85.0,
    "priority_missing": [...]
  },
  "experience_analysis": {
    "years_found": 5,
    "years_required": 4,
    "meets_requirement": true,
    "experience_level": "Senior"
  },
  "education_analysis": {
    "highest_degree": "Bachelor's Degree",
    "meets_requirement": true,
    "certifications": ["AWS Certified"]
  },
  "recruiter_insights": {
    "hiring_recommendation": "Strong Candidate — Recommend for Interview",
    "hire_probability": "High (75-90%)",
    "overall_fit": "Excellent Fit",
    "top_strengths": [...],
    "top_weaknesses": [...],
    "risk_factors": [...],
    "interview_topics": [...]
  },
  "processing_time_seconds": 2.14
}
```

### `GET /health`

Health check endpoint.

```json
{ "status": "ok", "timestamp": 1234567890.0 }
```

---

## 🛠️ Tech Stack

### Backend
| Package | Purpose |
|---|---|
| FastAPI | REST API framework |
| PyMuPDF (fitz) | PDF text extraction |
| scikit-learn | TF-IDF vectorization, cosine similarity |
| spaCy | NLP text processing |
| NLTK | Text processing utilities |
| pandas / numpy | Data manipulation |

### Frontend
| Package | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool & dev server |
| TailwindCSS 3 | Utility-first CSS |
| Recharts | Charts (Radar, Pie, Bar) |
| Axios | HTTP client |
| React Router | Client-side routing |
| Lucide React | Icons |
| Framer Motion | Animations |

---

## 📊 ATS Scoring Algorithm

```
ATS Score = (Keyword Match × 0.35) + (Skills Match × 0.30) + (Experience × 0.20) + (Education × 0.15)
```

| Component | Weight | Description |
|---|---|---|
| Keyword Match | 35% | Keyword overlap between resume and JD |
| Skills Match | 30% | Technical skill alignment |
| Experience | 20% | Years of experience vs requirement |
| Education | 15% | Degree level vs requirement |

**Grade Scale:**
- A+ (90-100) · A (85-89) · A- (80-84) · B+ (75-79) · B (70-74) · B- (65-69) · C (50-64) · D/F (<50)

---

## 🔍 Sample Test

### Test Resume (paste in JD):
```
Senior Python Developer — TechCorp

Requirements:
- 5+ years Python development experience
- Strong knowledge of FastAPI or Django
- PostgreSQL and MongoDB database experience  
- AWS cloud services (EC2, S3, Lambda)
- Docker and Kubernetes containerization
- CI/CD pipeline experience (GitHub Actions)
- React.js frontend development
- REST API design and microservices
- Bachelor's degree in Computer Science
- Experience with machine learning frameworks
```

**Expected Results:**
- ATS Score: 70–90 (depending on resume content)
- Skills Match: varies by resume skills
- Missing Skills: skills not present in resume
- Recommendations: prioritized action items

---

## 🧑‍💻 Development

### Running in development mode

**Backend** (with hot reload):
```bash
cd backend
uvicorn app:app --reload --port 8000
```

**Frontend** (with hot reload):
```bash
cd frontend
npm run dev
```

### Testing the API with curl
```bash
curl -X POST http://localhost:8000/analyze \
  -F "resume=@/path/to/resume.pdf" \
  -F "job_description=We are looking for a Python developer..."
```

---

## ⚠️ Limitations

1. **PDF Format**: Only text-based PDFs are supported. Scanned/image PDFs will not work.
2. **Language**: Currently optimized for English-language resumes and job descriptions.
3. **Skill Database**: Uses a curated skills JSON — some niche skills may not be detected.
4. **Accuracy**: NLP similarity is statistical, not semantic understanding. Results are indicative.

---

## 📄 License

MIT License — Free for educational and personal use.
