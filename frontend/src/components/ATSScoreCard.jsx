import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { TrendingUp, Award, Info } from 'lucide-react'

function CircularGauge({ score, size = 180 }) {
  const [animatedScore, setAnimatedScore] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0
      const increment = score / 60
      const interval = setInterval(() => {
        current += increment
        if (current >= score) {
          setAnimatedScore(score)
          clearInterval(interval)
        } else {
          setAnimatedScore(Math.round(current))
        }
      }, 16)
      return () => clearInterval(interval)
    }, 300)
    return () => clearTimeout(timer)
  }, [score])

  const getColor = (s) => {
    if (s >= 80) return '#10b981'
    if (s >= 65) return '#6366f1'
    if (s >= 50) return '#f59e0b'
    return '#ef4444'
  }

  const color = getColor(score)
  const radius = (size - 20) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (animatedScore / 100) * circumference

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1e293b"
          strokeWidth="12"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
        />
        {/* Glow effect */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          opacity="0.3"
          style={{
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            filter: 'blur(4px)',
          }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black" style={{ color }}>
          {animatedScore}
        </span>
        <span className="text-slate-500 text-xs font-medium">/ 100</span>
      </div>
    </div>
  )
}

function BreakdownBar({ label, score, weight, weighted, color }) {
  const [animated, setAnimated] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(score), 400)
    return () => clearTimeout(timer)
  }, [score])

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-slate-300 font-medium">{label}</span>
          <span className="badge-purple text-[10px] px-1.5 py-0.5">{weight}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[10px]">+{weighted}pts</span>
          <span className="font-bold" style={{ color }}>
            {score.toFixed(0)}%
          </span>
        </div>
      </div>
      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{
            width: `${animated}%`,
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}60`,
          }}
        />
      </div>
    </div>
  )
}

export default function ATSScoreCard({ atsScore, atsGrade, atsRecommendation, atsBreakdown, atsMetrics }) {
  const getGradeColor = (grade) => {
    if (['A+', 'A', 'A-'].includes(grade)) return 'text-emerald-400'
    if (['B+', 'B', 'B-'].includes(grade)) return 'text-brand-400'
    if (['C+', 'C', 'C-'].includes(grade)) return 'text-amber-400'
    return 'text-red-400'
  }

  const getStatusLabel = (score) => {
    if (score >= 80) return { label: 'Excellent', color: 'badge-green' }
    if (score >= 65) return { label: 'Good', color: 'badge-blue' }
    if (score >= 50) return { label: 'Average', color: 'badge-yellow' }
    return { label: 'Needs Work', color: 'badge-red' }
  }

  const status = getStatusLabel(atsScore)

  const breakdown = atsBreakdown || {}
  const breakdownItems = [
    {
      key: 'keyword_match',
      label: 'Keyword Match',
      weight: '35%',
      color: '#818ef9',
      score: breakdown.keyword_match?.score || 0,
      weighted: breakdown.keyword_match?.weighted || 0,
    },
    {
      key: 'skills_match',
      label: 'Skills Match',
      weight: '30%',
      color: '#34d399',
      score: breakdown.skills_match?.score || 0,
      weighted: breakdown.skills_match?.weighted || 0,
    },
    {
      key: 'experience_match',
      label: 'Experience Match',
      weight: '20%',
      color: '#fbbf24',
      score: breakdown.experience_match?.score || 0,
      weighted: breakdown.experience_match?.weighted || 0,
    },
    {
      key: 'education_match',
      label: 'Education Match',
      weight: '15%',
      color: '#f472b6',
      score: breakdown.education_match?.score || 0,
      weighted: breakdown.education_match?.weighted || 0,
    },
  ]

  return (
    <div className="card-glow p-6 space-y-6" id="ats-score-card">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
            <Award size={20} className="text-brand-400" />
          </div>
          <div>
            <h3 className="text-slate-100 font-bold text-base">ATS Score</h3>
            <p className="text-slate-500 text-xs">Applicant Tracking System Analysis</p>
          </div>
        </div>
        <span className={`badge ${status.color}`}>{status.label}</span>
      </div>

      {/* Gauge + Grade */}
      <div className="flex items-center justify-center gap-8">
        <CircularGauge score={atsScore} size={170} />
        <div className="space-y-3">
          <div className="text-center">
            <div className={`text-6xl font-black ${getGradeColor(atsGrade)}`}>
              {atsGrade}
            </div>
            <div className="text-slate-500 text-xs mt-1">ATS Grade</div>
          </div>

          {/* Quick metrics */}
          {atsMetrics && (
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center justify-between gap-4">
                <span>Keywords:</span>
                <span className="text-slate-200 font-semibold">
                  {atsMetrics.keywords_matched}/{atsMetrics.total_keywords}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Skills:</span>
                <span className="text-slate-200 font-semibold">
                  {atsMetrics.skills_matched}/{atsMetrics.total_skills}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Experience:</span>
                <span className="text-slate-200 font-semibold">
                  {atsMetrics.experience_years}yr / {atsMetrics.required_years > 0 ? `${atsMetrics.required_years}yr` : 'Any'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommendation */}
      <div className="p-3 rounded-xl bg-slate-700/40 border border-slate-600/50">
        <p className="text-slate-300 text-sm leading-relaxed">{atsRecommendation}</p>
      </div>

      {/* Score Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-slate-300 text-sm font-semibold">Score Breakdown</h4>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Info size={11} />
            <span>Weighted scoring</span>
          </div>
        </div>
        <div className="space-y-3">
          {breakdownItems.map((item) => (
            <BreakdownBar key={item.key} {...item} />
          ))}
        </div>
      </div>
    </div>
  )
}
