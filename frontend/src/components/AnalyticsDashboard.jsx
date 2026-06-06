import { CheckCircle, XCircle, AlertTriangle, Users, TrendingUp, Shield, MessageSquare } from 'lucide-react'

function StrengthWeaknessItem({ text, type, index }) {
  const styles = {
    strength: {
      icon: <CheckCircle size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />,
      container: 'bg-emerald-500/8 border-emerald-500/20 hover:bg-emerald-500/15',
      text: 'text-slate-300',
    },
    weakness: {
      icon: <XCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />,
      container: 'bg-red-500/8 border-red-500/20 hover:bg-red-500/15',
      text: 'text-slate-300',
    },
  }

  const s = styles[type]

  return (
    <div
      className={`flex items-start gap-2.5 p-3 rounded-xl border transition-all duration-200 animate-fade-in ${s.container}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {s.icon}
      <p className={`text-xs leading-relaxed ${s.text}`}>{text}</p>
    </div>
  )
}

function RiskFactor({ text, index }) {
  return (
    <div
      className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 animate-fade-in"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <AlertTriangle size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-amber-300/90 leading-relaxed">{text}</p>
    </div>
  )
}

function InterviewTopic({ topic, index }) {
  return (
    <div
      className="flex items-start gap-2 p-2.5 rounded-lg bg-brand-500/10 border border-brand-500/20 animate-fade-in"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <MessageSquare size={13} className="text-brand-400 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-slate-300 leading-relaxed">{topic}</p>
    </div>
  )
}

export default function AnalyticsDashboard({ strengths, weaknesses, recruiterInsights }) {
  const insights = recruiterInsights || {}

  const getRecommendationStyle = (color) => {
    const map = {
      green: {
        bg: 'bg-emerald-500/15 border-emerald-500/40',
        text: 'text-emerald-300',
        badge: 'bg-emerald-500/20 text-emerald-400',
        icon: 'text-emerald-400',
      },
      yellow: {
        bg: 'bg-amber-500/15 border-amber-500/40',
        text: 'text-amber-300',
        badge: 'bg-amber-500/20 text-amber-400',
        icon: 'text-amber-400',
      },
      orange: {
        bg: 'bg-orange-500/15 border-orange-500/40',
        text: 'text-orange-300',
        badge: 'bg-orange-500/20 text-orange-400',
        icon: 'text-orange-400',
      },
      red: {
        bg: 'bg-red-500/15 border-red-500/40',
        text: 'text-red-300',
        badge: 'bg-red-500/20 text-red-400',
        icon: 'text-red-400',
      },
    }
    return map[color] || map.yellow
  }

  const recStyle = getRecommendationStyle(insights.recommendation_color || 'yellow')

  return (
    <div className="space-y-5" id="analytics-dashboard">

      {/* Recruiter Verdict Card */}
      <div className={`card-glow p-5 border ${recStyle.bg}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-slate-800/50`}>
            <Users size={20} className={recStyle.icon} />
          </div>
          <div>
            <h3 className="text-slate-100 font-bold text-base">Recruiter Insights</h3>
            <p className="text-slate-500 text-xs">AI-powered hiring perspective</p>
          </div>
        </div>

        <div className={`p-4 rounded-xl border mb-4 ${recStyle.bg}`}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className={recStyle.icon} />
            <span className="text-xs font-semibold text-slate-400">Hiring Recommendation</span>
          </div>
          <p className={`text-base font-bold ${recStyle.text}`}>
            {insights.hiring_recommendation || 'Analysis in progress'}
          </p>
          <div className="flex items-center gap-3 mt-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${recStyle.badge}`}>
              {insights.overall_fit || 'N/A'}
            </span>
            <span className="text-slate-500 text-xs">
              Hire Probability: <span className={`font-semibold ${recStyle.text}`}>{insights.hire_probability || 'N/A'}</span>
            </span>
          </div>
        </div>

        {/* Risk Factors */}
        {insights.risk_factors && insights.risk_factors.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Shield size={13} className="text-amber-400" />
              <h4 className="text-slate-300 text-xs font-semibold">Risk Factors</h4>
            </div>
            {insights.risk_factors.map((risk, i) => (
              <RiskFactor key={i} text={risk} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="card-glow p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp size={16} className="text-emerald-400" />
            </div>
            <div>
              <h4 className="text-slate-100 font-semibold text-sm">Top Strengths</h4>
              <p className="text-slate-500 text-[10px]">{strengths?.length || 0} identified</p>
            </div>
          </div>
          <div className="space-y-2">
            {(strengths || []).slice(0, 6).map((s, i) => (
              <StrengthWeaknessItem key={i} text={s} type="strength" index={i} />
            ))}
            {(!strengths || strengths.length === 0) && (
              <p className="text-slate-500 text-xs text-center py-4">No specific strengths identified</p>
            )}
          </div>
        </div>

        {/* Weaknesses */}
        <div className="card-glow p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-red-500/20 flex items-center justify-center">
              <XCircle size={16} className="text-red-400" />
            </div>
            <div>
              <h4 className="text-slate-100 font-semibold text-sm">Areas to Improve</h4>
              <p className="text-slate-500 text-[10px]">{weaknesses?.length || 0} identified</p>
            </div>
          </div>
          <div className="space-y-2">
            {(weaknesses || []).slice(0, 6).map((w, i) => (
              <StrengthWeaknessItem key={i} text={w} type="weakness" index={i} />
            ))}
            {(!weaknesses || weaknesses.length === 0) && (
              <p className="text-slate-500 text-xs text-center py-4">No major weaknesses found</p>
            )}
          </div>
        </div>
      </div>

      {/* Interview Topics */}
      {insights.interview_topics && insights.interview_topics.length > 0 && (
        <div className="card-glow p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-600/20 flex items-center justify-center">
              <MessageSquare size={16} className="text-brand-400" />
            </div>
            <div>
              <h4 className="text-slate-100 font-semibold text-sm">Likely Interview Topics</h4>
              <p className="text-slate-500 text-[10px]">Based on your matched skills</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {insights.interview_topics.map((topic, i) => (
              <InterviewTopic key={i} topic={topic} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
