import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  Sparkles, Brain, FileText, Search, Zap, Shield,
  ChevronRight, Loader2, AlertCircle, CheckCircle,
  BarChart3, Target, Star, ArrowRight
} from 'lucide-react'
import ResumeUploader from '../components/ResumeUploader'
import JobDescriptionInput from '../components/JobDescriptionInput'

// Feature highlights
const FEATURES = [
  { icon: Target, label: 'ATS Score', desc: 'Weighted 4-factor scoring', color: 'text-brand-400', bg: 'bg-brand-500/10' },
  { icon: Brain, label: 'NLP Analysis', desc: 'TF-IDF cosine similarity', color: 'text-pink-400', bg: 'bg-pink-500/10' },
  { icon: Search, label: 'Keyword Match', desc: 'ATS keyword detection', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { icon: Zap, label: 'Skill Gap', desc: 'Missing skills analysis', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { icon: BarChart3, label: 'Visual Reports', desc: 'Charts & dashboards', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { icon: Shield, label: 'Recruiter View', desc: 'Hiring insights & risks', color: 'text-purple-400', bg: 'bg-purple-500/10' },
]

const STEPS = [
  { num: '01', title: 'Upload Resume', desc: 'Upload your PDF resume' },
  { num: '02', title: 'Paste Job Description', desc: 'Copy the full JD text' },
  { num: '03', title: 'Instant Analysis', desc: 'AI generates full report' },
]

function LoadingOverlay({ progress, status }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm">
      <div className="glass rounded-3xl p-10 max-w-md w-full mx-4 text-center space-y-6 border border-brand-500/20">
        {/* Animated logo */}
        <div className="relative mx-auto w-20 h-20">
          <div className="absolute inset-0 rounded-full bg-brand-600/20 animate-ping" />
          <div className="relative w-20 h-20 rounded-full bg-brand-600/30 flex items-center justify-center">
            <Brain size={36} className="text-brand-400 animate-pulse" />
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-slate-100">Analyzing Resume</h3>
          <p className="text-slate-400 text-sm mt-1">{status}</p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>Processing...</span>
            <span>{progress}%</span>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-2 text-left">
          {[
            { label: 'Parsing PDF', done: progress >= 20 },
            { label: 'Extracting skills & keywords', done: progress >= 45 },
            { label: 'Running NLP analysis', done: progress >= 70 },
            { label: 'Generating insights', done: progress >= 90 },
          ].map((step) => (
            <div key={step.label} className="flex items-center gap-2 text-xs">
              {step.done ? (
                <CheckCircle size={12} className="text-emerald-400" />
              ) : (
                <div className="w-3 h-3 rounded-full border border-slate-600 animate-pulse" />
              )}
              <span className={step.done ? 'text-emerald-400' : 'text-slate-500'}>{step.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard({ onAnalysisComplete }) {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [jdError, setJdError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [loadingStatus, setLoadingStatus] = useState('')
  const [apiError, setApiError] = useState(null)

  const handleFileChange = useCallback((newFile, error) => {
    setFile(newFile)
    setFileError(error)
    setApiError(null)
  }, [])

  const handleJdChange = useCallback((value) => {
    setJobDescription(value)
    setJdError(null)
    setApiError(null)
  }, [])

  const simulateProgress = (setProgress, setStatus) => {
    const steps = [
      { progress: 15, status: 'Parsing PDF document...', delay: 300 },
      { progress: 30, status: 'Extracting text content...', delay: 700 },
      { progress: 50, status: 'Analyzing skills & keywords...', delay: 1200 },
      { progress: 65, status: 'Running NLP similarity analysis...', delay: 1800 },
      { progress: 80, status: 'Computing ATS score...', delay: 2400 },
      { progress: 90, status: 'Generating recommendations...', delay: 3000 },
      { progress: 95, status: 'Finalizing report...', delay: 3600 },
    ]

    steps.forEach(({ progress, status, delay }) => {
      setTimeout(() => {
        setProgress(progress)
        setStatus(status)
      }, delay)
    })
  }

  const handleAnalyze = async () => {
    // Validate inputs
    let hasError = false
    if (!file) {
      setFileError('Please upload a PDF resume.')
      hasError = true
    }
    if (!jobDescription.trim() || jobDescription.trim().length < 50) {
      setJdError('Please enter a job description with at least 50 characters.')
      hasError = true
    }
    if (hasError) return

    setIsLoading(true)
    setApiError(null)
    setLoadingProgress(0)
    setLoadingStatus('Preparing analysis...')

    // Start fake progress simulation
    simulateProgress(setLoadingProgress, setLoadingStatus)

    try {
      const formData = new FormData()
      formData.append('resume', file)
      formData.append('job_description', jobDescription)

      const response = await axios.post('/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000, // 2 minute timeout
      })

      setLoadingProgress(100)
      setLoadingStatus('Analysis complete!')

      await new Promise((resolve) => setTimeout(resolve, 600))

      onAnalysisComplete(response.data)
      navigate('/results')
    } catch (err) {
      setIsLoading(false)
      setLoadingProgress(0)

      if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK') {
        setApiError(
          'Cannot connect to the backend server. Please ensure the Python FastAPI server is running on http://localhost:8000'
        )
      } else if (err.response?.status === 422) {
        setApiError(err.response.data?.detail || 'Invalid file or job description.')
      } else if (err.response?.status === 413) {
        setApiError('File size too large. Please upload a PDF smaller than 10MB.')
      } else if (err.response?.data?.detail) {
        setApiError(err.response.data.detail)
      } else {
        setApiError('Analysis failed. Please try again or check the backend server.')
      }
    }
  }

  const isReady = file && jobDescription.trim().length >= 50

  return (
    <>
      {isLoading && (
        <LoadingOverlay progress={loadingProgress} status={loadingStatus} />
      )}

      <div className="min-h-screen bg-surface-900">
        {/* Background decorations */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/8 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/6 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-0 w-64 h-64 bg-cyan-600/5 rounded-full blur-3xl" />
        </div>

        {/* Header / Nav */}
        <header className="relative z-10 border-b border-slate-800/60 glass">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-900/50">
                <Brain size={18} className="text-white" />
              </div>
              <div>
                <span className="text-slate-100 font-bold text-lg">ResumeAI</span>
                <span className="text-brand-400 text-xs ml-1.5 font-medium">ATS Analyzer</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="badge-green text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                AI Powered
              </span>
              <span className="text-slate-500 text-xs hidden sm:block">v1.0.0</span>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-6 py-10">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-600/15 border border-brand-500/25 text-brand-300 text-xs font-medium mb-6">
              <Sparkles size={13} />
              AI-Powered Resume Analysis • Free to Use
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-100 leading-tight mb-4">
              Beat the{' '}
              <span className="gradient-text">ATS System</span>
              <br />
              Land Your Dream Job
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
              Upload your resume, paste the job description, and get an instant AI-powered
              analysis with ATS score, skill gaps, keyword optimization, and recruiter insights.
            </p>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-3 gap-4 mb-10 max-w-2xl mx-auto">
            {STEPS.map((step, i) => (
              <div key={step.num} className="text-center animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="w-10 h-10 rounded-xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center mx-auto mb-2">
                  <span className="text-brand-400 font-black text-xs">{step.num}</span>
                </div>
                <p className="text-slate-200 text-xs font-semibold">{step.title}</p>
                <p className="text-slate-500 text-[10px] mt-0.5">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Main Input Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Resume Upload */}
            <div className="card-glow p-6 space-y-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-3 pb-2 border-b border-slate-700/50">
                <div className="w-9 h-9 rounded-xl bg-brand-600/20 flex items-center justify-center">
                  <FileText size={17} className="text-brand-400" />
                </div>
                <div>
                  <h2 className="text-slate-100 font-bold">Upload Resume</h2>
                  <p className="text-slate-500 text-xs">PDF format only</p>
                </div>
              </div>
              <ResumeUploader
                onFileChange={handleFileChange}
                file={file}
                error={fileError}
              />
            </div>

            {/* Job Description */}
            <div className="card-glow p-6 space-y-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className="flex items-center gap-3 pb-2 border-b border-slate-700/50">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Search size={17} className="text-amber-400" />
                </div>
                <div>
                  <h2 className="text-slate-100 font-bold">Job Description</h2>
                  <p className="text-slate-500 text-xs">Paste full JD text</p>
                </div>
              </div>
              <JobDescriptionInput
                value={jobDescription}
                onChange={handleJdChange}
                error={jdError}
              />
            </div>
          </div>

          {/* API Error */}
          {apiError && (
            <div className="flex items-start gap-3 p-4 mb-6 rounded-xl bg-red-500/10 border border-red-500/30 animate-fade-in">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 font-semibold text-sm">Analysis Failed</p>
                <p className="text-red-400/80 text-xs mt-1">{apiError}</p>
              </div>
            </div>
          )}

          {/* Analyze Button */}
          <div className="text-center mb-12">
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              id="analyze-button"
              className={`
                relative px-10 py-4 rounded-2xl font-bold text-base
                transition-all duration-300 inline-flex items-center gap-3
                ${isReady && !isLoading
                  ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-2xl shadow-brand-900/50 hover:shadow-brand-600/40 hover:scale-105 active:scale-100'
                  : 'bg-slate-700/50 text-slate-500 cursor-not-allowed border border-slate-700'
                }
              `}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Brain size={20} />
                  <span>Analyze Resume</span>
                  <ArrowRight size={18} />
                </>
              )}
              {isReady && !isLoading && (
                <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 hover:opacity-100 transition-opacity" />
              )}
            </button>
            {!isReady && !isLoading && (
              <p className="text-slate-500 text-xs mt-3">
                {!file ? '← Upload your resume to get started' : '→ Add a job description to continue'}
              </p>
            )}
          </div>

          {/* Features Grid */}
          <div className="mb-10">
            <h2 className="text-center text-slate-400 text-sm font-semibold mb-6 uppercase tracking-wider">
              What You'll Get
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {FEATURES.map((f) => (
                <div
                  key={f.label}
                  className={`card p-4 text-center space-y-2 hover:scale-105 transition-transform duration-200 ${f.bg} border border-slate-700/30`}
                >
                  <div className="flex justify-center">
                    <f.icon size={22} className={f.color} />
                  </div>
                  <p className="text-slate-200 text-xs font-semibold">{f.label}</p>
                  <p className="text-slate-500 text-[10px] leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'ATS Factors', value: '4', suffix: '' },
              { label: 'Score Weight', value: '35', suffix: '% Keywords' },
              { label: 'NLP Methods', value: '3', suffix: '' },
              { label: 'Insights', value: '10+', suffix: ' sections' },
            ].map((stat) => (
              <div key={stat.label} className="card p-4 text-center border-slate-700/30">
                <div className="text-3xl font-black gradient-text-brand">
                  {stat.value}<span className="text-sm">{stat.suffix}</span>
                </div>
                <div className="text-slate-500 text-xs mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-slate-800/60 py-6 mt-10">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-slate-600 text-xs">
              ResumeAI ATS Analyzer • Built with FastAPI + spaCy + React • For educational use
            </p>
          </div>
        </footer>
      </div>
    </>
  )
}
