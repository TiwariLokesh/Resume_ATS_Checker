import { useState } from 'react'
import { FileSearch, ChevronDown, ChevronUp, Lightbulb, Sparkles } from 'lucide-react'

const SAMPLE_JD = `We are looking for a Senior Software Engineer with 4+ years of experience to join our growing team.

Requirements:
• 4+ years of software engineering experience
• Strong proficiency in Python and JavaScript/TypeScript
• Experience with React.js for frontend development
• Backend experience with FastAPI or Django
• Database knowledge: PostgreSQL, MongoDB, Redis
• Cloud platform experience (AWS or Azure)
• Understanding of Docker and Kubernetes
• Experience with CI/CD pipelines (GitHub Actions, Jenkins)
• Knowledge of REST APIs and microservices architecture
• Familiarity with machine learning concepts is a plus

Responsibilities:
• Design, develop and maintain scalable web applications
• Collaborate with cross-functional teams
• Write clean, maintainable code
• Participate in code reviews
• Deploy and monitor applications on cloud infrastructure

Preferred Qualifications:
• Bachelor's degree in Computer Science or related field
• Experience with AWS services (EC2, S3, Lambda)
• Knowledge of agile/scrum methodologies
• Strong problem-solving skills`

export default function JobDescriptionInput({ value, onChange, error }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [showTips, setShowTips] = useState(false)
  const charCount = value.length
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0

  const handleUseSample = () => {
    onChange(SAMPLE_JD)
  }

  const tips = [
    'Include the complete job posting for best results',
    'Add required skills, qualifications, and responsibilities',
    'Mention years of experience required',
    'Include technology stack and tools',
    'Add education requirements if specified',
  ]

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileSearch size={16} className="text-brand-400" />
          <span className="text-sm text-slate-400">
            {wordCount > 0 ? (
              <span className="text-slate-300">
                <span className="text-brand-400 font-semibold">{wordCount}</span> words ·{' '}
                <span className="text-brand-400 font-semibold">{charCount}</span> chars
              </span>
            ) : (
              'Paste job description below'
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTips(!showTips)}
            className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors"
          >
            <Lightbulb size={12} />
            Tips
          </button>
          <button
            type="button"
            onClick={handleUseSample}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium 
                       text-brand-400 bg-brand-600/15 hover:bg-brand-600/25 
                       border border-brand-500/30 rounded-lg transition-all duration-200"
          >
            <Sparkles size={11} />
            Use Sample JD
          </button>
        </div>
      </div>

      {/* Tips dropdown */}
      {showTips && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 animate-fade-in">
          <p className="text-amber-400 text-xs font-semibold mb-2">💡 For Best Results:</p>
          <ul className="space-y-1">
            {tips.map((tip) => (
              <li key={tip} className="text-xs text-slate-400 flex items-start gap-1.5">
                <span className="text-amber-400 mt-0.5">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Textarea */}
      <div className="relative">
        <textarea
          id="job-description-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste the full job description here...

Example:
We are looking for a Python Developer with 3+ years of experience...
Requirements:
• Python, Django, FastAPI
• PostgreSQL, Redis
• AWS, Docker
..."
          className={`input-field min-h-[220px] resize-y text-sm leading-relaxed
            ${error ? 'border-red-500 focus:ring-red-500' : ''}
            ${value.length > 5000 ? 'border-amber-500 focus:ring-amber-500' : ''}`}
          maxLength={10000}
        />

        {/* Character limit indicator */}
        {charCount > 8000 && (
          <div className="absolute bottom-3 right-3 text-xs text-amber-400">
            {10000 - charCount} chars remaining
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-red-400 text-sm flex items-center gap-1.5">
          <span>⚠</span> {error}
        </p>
      )}

      {/* Status indicators */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <span className={wordCount >= 50 ? 'text-emerald-500' : 'text-slate-600'}>
            {wordCount >= 50 ? '✓' : '○'} Minimum 50 words
          </span>
          <span className={value.toLowerCase().includes('experience') ? 'text-emerald-500' : 'text-slate-600'}>
            {value.toLowerCase().includes('experience') ? '✓' : '○'} Experience mentioned
          </span>
          <span className={value.toLowerCase().includes('skill') || value.toLowerCase().includes('requirement') ? 'text-emerald-500' : 'text-slate-600'}>
            {value.toLowerCase().includes('skill') || value.toLowerCase().includes('requirement') ? '✓' : '○'} Skills listed
          </span>
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-slate-600 hover:text-red-400 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  )
}
