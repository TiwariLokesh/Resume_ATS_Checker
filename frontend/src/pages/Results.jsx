import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Brain, ArrowLeft, Award, Target, Hash, Zap,
  Lightbulb, Activity, BarChart3, Users, FileText,
  ChevronRight, Download, RefreshCw, Clock, Star
} from 'lucide-react'
import ATSScoreCard from '../components/ATSScoreCard'
import MatchScoreCard from '../components/MatchScoreCard'
import MissingSkillsCard from '../components/MissingSkillsCard'
import KeywordAnalysisCard from '../components/KeywordAnalysisCard'
import RecommendationsCard from '../components/RecommendationsCard'
import SkillsRadarChart from '../components/SkillsRadarChart'
import AnalyticsDashboard from '../components/AnalyticsDashboard'

// Sidebar navigation items
const NAV_ITEMS = [
  { id: 'ats', label: 'ATS Score', icon: Award, section: 'ats-score-card' },
  { id: 'match', label: 'Match Score', icon: Target, section: 'match-score-card' },
  { id: 'skills', label: 'Skills Analysis', icon: Zap, section: 'missing-skills-card' },
  { id: 'keywords', label: 'Keywords', icon: Hash, section: 'keyword-analysis-card' },
  { id: 'radar', label: 'Skill Gap', icon: Activity, section: 'skills-radar-chart' },
  { id: 'recs', label: 'Recommendations', icon: Lightbulb, section: 'recommendations-card' },
  { id: 'insights', label: 'Recruiter Insights', icon: Users, section: 'analytics-dashboard' },
]

function ScoreSummaryBadge({ label, value, color }) {
  const colorMap = {
    brand: 'text-brand-400 bg-brand-500/15 border-brand-500/30',
    green: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    amber: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    pink: 'text-pink-400 bg-pink-500/15 border-pink-500/30',
  }
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${colorMap[color]}`}>
      <span className="text-slate-400">{label}:</span>
      <span className="font-bold">{value}%</span>
    </div>
  )
}

export default function Results({ result, onBack }) {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('ats')

  const handleBack = () => {
    onBack()
    navigate('/')
  }

  const scrollTo = (id, sectionId) => {
    setActiveSection(id)
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400'
    if (score >= 65) return 'text-brand-400'
    if (score >= 50) return 'text-amber-400'
    return 'text-red-400'
  }

  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-emerald-500 to-emerald-400'
    if (score >= 65) return 'from-brand-600 to-brand-400'
    if (score >= 50) return 'from-amber-500 to-amber-400'
    return 'from-red-500 to-red-400'
  }

  if (!result) {
    navigate('/')
    return null
  }

  return (
    <div className="min-h-screen bg-surface-900 flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 glass border-r border-slate-800/60 z-20 flex flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <div>
              <span className="text-slate-100 font-bold">ResumeAI</span>
              <span className="text-brand-400 text-[10px] ml-1">ATS</span>
            </div>
          </div>
        </div>

        {/* Score Overview */}
        <div className="p-4 border-b border-slate-800/50">
          <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider mb-3">Score Overview</p>
          <div className="space-y-2.5">
            {[
              { label: 'ATS Score', value: result.ats_score, grade: result.ats_grade },
              { label: 'Match Score', value: result.match_score },
              { label: 'Keyword Match', value: result.keyword_score },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-slate-400 text-xs">{item.label}</span>
                <div className="flex items-center gap-1.5">
                  {item.grade && (
                    <span className={`text-xs font-bold ${getScoreColor(item.value)}`}>
                      {item.grade}
                    </span>
                  )}
                  <span className={`text-sm font-black ${getScoreColor(item.value)}`}>
                    {Math.round(item.value)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Mini score bar */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${getScoreGradient(result.ats_score)}`}
                  style={{ width: `${result.ats_score}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 w-6 text-right">{Math.round(result.ats_score)}</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider px-2 mb-2">Sections</p>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id, item.section)}
              className={`sidebar-item w-full text-left ${activeSection === item.id ? 'active' : ''}`}
            >
              <item.icon size={16} />
              <span className="text-sm">{item.label}</span>
              {activeSection === item.id && (
                <ChevronRight size={12} className="ml-auto text-brand-400" />
              )}
            </button>
          ))}
        </nav>

        {/* Resume Info */}
        {result.resume_metadata && (
          <div className="p-4 border-t border-slate-800/50">
            <div className="flex items-center gap-2 mb-2">
              <FileText size={13} className="text-slate-500" />
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Resume Info</span>
            </div>
            {result.resume_metadata.name && (
              <p className="text-slate-300 text-xs font-medium truncate">{result.resume_metadata.name}</p>
            )}
            <p className="text-slate-500 text-[10px] mt-0.5 truncate">{result.filename}</p>
            <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-600">
              <span className="flex items-center gap-1">
                <Clock size={9} /> {result.processing_time_seconds}s
              </span>
              <span>{result.word_count} words</span>
            </div>
          </div>
        )}

        {/* Back Button */}
        <div className="p-4 border-t border-slate-800/50">
          <button onClick={handleBack} className="btn-secondary w-full justify-center text-sm">
            <ArrowLeft size={15} />
            New Analysis
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-6 overflow-y-auto">
        {/* Top Header */}
        <div className="mb-6 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-black text-slate-100">Analysis Report</h1>
                <span className={`badge text-xs ${
                  result.ats_score >= 80 ? 'badge-green' :
                  result.ats_score >= 65 ? 'badge-blue' :
                  result.ats_score >= 50 ? 'badge-yellow' : 'badge-red'
                }`}>
                  {result.recruiter_insights?.overall_fit || 'Analyzed'}
                </span>
              </div>
              <p className="text-slate-400 text-sm">{result.filename} • Analyzed in {result.processing_time_seconds}s</p>
            </div>

            {/* Score Pills */}
            <div className="flex flex-wrap gap-2">
              <ScoreSummaryBadge label="ATS" value={Math.round(result.ats_score)} color="brand" />
              <ScoreSummaryBadge label="Match" value={Math.round(result.match_score)} color="green" />
              <ScoreSummaryBadge label="Keywords" value={Math.round(result.keyword_score)} color="amber" />
              <ScoreSummaryBadge label="Semantic" value={Math.round(result.semantic_score)} color="pink" />
            </div>
          </div>

          {/* Recruiter Verdict Banner */}
          {result.recruiter_insights && (
            <div className={`mt-4 p-3 rounded-xl border flex items-center gap-3 ${
              result.recruiter_insights.recommendation_color === 'green'
                ? 'bg-emerald-500/10 border-emerald-500/25'
                : result.recruiter_insights.recommendation_color === 'yellow'
                ? 'bg-amber-500/10 border-amber-500/25'
                : 'bg-red-500/10 border-red-500/25'
            }`}>
              <Star size={16} className="text-amber-400" />
              <span className="text-slate-200 text-sm font-medium">
                {result.recruiter_insights.hiring_recommendation}
              </span>
              <span className="text-slate-500 text-xs ml-auto">
                Hire Probability: {result.recruiter_insights.hire_probability}
              </span>
            </div>
          )}
        </div>

        {/* Grid Layout */}
        <div className="space-y-6">
          {/* Row 1: ATS + Match */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-slide-up">
            <ATSScoreCard
              atsScore={result.ats_score || 0}
              atsGrade={result.ats_grade || 'N/A'}
              atsRecommendation={result.ats_recommendation || ''}
              atsBreakdown={result.ats_breakdown || {}}
              atsMetrics={result.ats_metrics || {}}
            />
            <MatchScoreCard
              matchScore={result.match_score || 0}
              semanticScore={result.semantic_score || 0}
              keywordScore={result.keyword_score || 0}
              tfidfScore={result.tfidf_score || 0}
              skillMatchPercentage={result.skill_match_percentage || 0}
            />
          </div>

          {/* Row 2: Skills + Keywords */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <MissingSkillsCard
              matchedSkills={result.matched_skills || []}
              missingSkills={result.missing_skills || []}
              extraSkills={result.extra_skills || []}
              skillMatchPercentage={result.skill_match_percentage || 0}
            />
            <KeywordAnalysisCard
              matchedKeywords={result.matched_keywords || []}
              missingKeywords={result.missing_keywords || []}
              keywordMatchScore={result.keyword_match_score || 0}
              keywordCoverage={result.keyword_coverage || '0/0'}
              keywordRanking={result.keyword_ranking || []}
              resumeKeywords={result.resume_keywords || []}
              jdKeywords={result.jd_keywords || []}
            />
          </div>

          {/* Row 3: Radar + Recommendations */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <SkillsRadarChart
              skillGapAnalysis={result.skill_gap_analysis || {}}
              resumeSkillsByCategory={result.resume_skills_by_category || {}}
            />
            <RecommendationsCard
              recommendations={result.recommendations || []}
            />
          </div>

          {/* Row 4: Full-width Analytics */}
          <div className="animate-slide-up" style={{ animationDelay: '300ms' }}>
            <AnalyticsDashboard
              strengths={result.strengths || []}
              weaknesses={result.weaknesses || []}
              recruiterInsights={result.recruiter_insights || {}}
            />
          </div>

          {/* Experience + Education Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
            {/* Experience */}
            <div className="card-glow p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <BarChart3 size={17} className="text-blue-400" />
                </div>
                <div>
                  <h3 className="text-slate-100 font-bold text-sm">Experience Analysis</h3>
                  <p className="text-slate-500 text-xs">Work history evaluation</p>
                </div>
                <span className={`ml-auto text-2xl font-black ${getScoreColor(result.experience_analysis?.match_score || 0)}`}>
                  {Math.round(result.experience_analysis?.match_score || 0)}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Your Experience', value: `${result.experience_analysis?.years_found || 0} yrs`, color: 'text-blue-400' },
                  { label: 'Required', value: result.experience_analysis?.years_required > 0 ? `${result.experience_analysis?.years_required} yrs` : 'Not Specified', color: 'text-slate-300' },
                  { label: 'Level', value: result.experience_analysis?.experience_level || 'Unknown', color: 'text-brand-400' },
                  { label: 'Requirement', value: result.experience_analysis?.meets_requirement ? '✓ Met' : '✗ Not Met', color: result.experience_analysis?.meets_requirement ? 'text-emerald-400' : 'text-red-400' },
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-xl bg-slate-700/40 border border-slate-600/50">
                    <div className={`text-sm font-bold ${item.color}`}>{item.value}</div>
                    <div className="text-slate-500 text-[10px] mt-0.5">{item.label}</div>
                  </div>
                ))}
              </div>

              {result.experience_analysis?.job_titles?.length > 0 && (
                <div>
                  <p className="text-slate-500 text-xs font-medium mb-2">Detected Roles</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.experience_analysis.job_titles.slice(0, 4).map((title) => (
                      <span key={title} className="badge-blue text-[10px]">{title}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Education */}
            <div className="card-glow p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Award size={17} className="text-purple-400" />
                </div>
                <div>
                  <h3 className="text-slate-100 font-bold text-sm">Education Analysis</h3>
                  <p className="text-slate-500 text-xs">Degree & certification check</p>
                </div>
                <span className={`ml-auto text-2xl font-black ${getScoreColor(result.education_analysis?.match_score || 0)}`}>
                  {Math.round(result.education_analysis?.match_score || 0)}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Highest Degree', value: result.education_analysis?.highest_degree || 'Not Detected', color: 'text-purple-400' },
                  { label: 'Requirement', value: result.education_analysis?.meets_requirement ? '✓ Met' : '✗ Review', color: result.education_analysis?.meets_requirement ? 'text-emerald-400' : 'text-amber-400' },
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-xl bg-slate-700/40 border border-slate-600/50">
                    <div className={`text-sm font-bold ${item.color}`}>{item.value}</div>
                    <div className="text-slate-500 text-[10px] mt-0.5">{item.label}</div>
                  </div>
                ))}
              </div>

              {result.education_analysis?.certifications?.length > 0 && (
                <div>
                  <p className="text-slate-500 text-xs font-medium mb-2">Certifications Found</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.education_analysis.certifications.slice(0, 4).map((cert) => (
                      <span key={cert} className="badge-purple text-[10px]">{cert}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top JD Terms */}
          {result.top_jd_terms && result.top_jd_terms.length > 0 && (
            <div className="card-glow p-6 animate-slide-up" style={{ animationDelay: '500ms' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <Star size={17} className="text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-slate-100 font-bold text-sm">Top JD Terms (TF-IDF)</h3>
                  <p className="text-slate-500 text-xs">Most important terms from job description</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.top_jd_terms.map(([term, score], i) => (
                  <div
                    key={term}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20"
                  >
                    <span className="text-[10px] text-slate-500 font-mono">#{i + 1}</span>
                    <span className="text-cyan-400 text-xs font-medium">{term}</span>
                    <span className="text-slate-600 text-[10px]">{(score * 100).toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Bottom CTA */}
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-brand-950/50 to-slate-900/50 border border-brand-500/20 text-center animate-fade-in">
          <h3 className="text-slate-100 font-bold text-lg mb-2">Want to analyze another resume?</h3>
          <p className="text-slate-400 text-sm mb-4">Upload a different resume or job description to run a new analysis.</p>
          <button onClick={handleBack} className="btn-primary mx-auto">
            <RefreshCw size={16} />
            Start New Analysis
          </button>
        </div>
      </main>
    </div>
  )
}
