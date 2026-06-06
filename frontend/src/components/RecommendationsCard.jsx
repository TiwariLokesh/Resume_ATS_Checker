import { Lightbulb, AlertTriangle, Code, Search, Briefcase, GraduationCap, Zap, Edit, Bot } from 'lucide-react'

const ICON_MAP = {
  code: Code,
  search: Search,
  briefcase: Briefcase,
  'graduation-cap': GraduationCap,
  zap: Zap,
  edit: Edit,
  robot: Bot,
  default: Lightbulb,
}

const PRIORITY_STYLES = {
  critical: {
    badge: 'bg-red-500/20 text-red-400 border-red-500/30',
    border: 'border-l-red-500',
    icon: 'bg-red-500/20 text-red-400',
    dot: 'bg-red-500',
  },
  high: {
    badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    border: 'border-l-amber-500',
    icon: 'bg-amber-500/20 text-amber-400',
    dot: 'bg-amber-500',
  },
  medium: {
    badge: 'bg-brand-500/20 text-brand-400 border-brand-500/30',
    border: 'border-l-brand-500',
    icon: 'bg-brand-500/20 text-brand-400',
    dot: 'bg-brand-500',
  },
  low: {
    badge: 'bg-slate-600/50 text-slate-400 border-slate-500/30',
    border: 'border-l-slate-500',
    icon: 'bg-slate-600/50 text-slate-400',
    dot: 'bg-slate-500',
  },
}

function RecommendationItem({ rec, index }) {
  const styles = PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES.medium
  const Icon = ICON_MAP[rec.icon] || ICON_MAP.default

  return (
    <div
      className={`flex gap-4 p-4 rounded-xl bg-slate-700/30 border border-l-4 border-slate-700/50 ${styles.border} 
                  hover:bg-slate-700/50 transition-all duration-200 animate-fade-in`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Icon */}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${styles.icon}`}>
        <Icon size={16} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h4 className="text-slate-100 font-semibold text-sm">{rec.title}</h4>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`badge text-[10px] border ${styles.badge}`}>
              {rec.priority.toUpperCase()}
            </span>
          </div>
        </div>
        <p className="text-slate-400 text-xs mt-1 leading-relaxed">{rec.description}</p>
        {rec.impact && (
          <div className="flex items-center gap-1.5 mt-2">
            <div className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
            <span className="text-[10px] text-slate-500 font-medium">{rec.impact}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default function RecommendationsCard({ recommendations }) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="card-glow p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
            <Lightbulb size={20} className="text-brand-400" />
          </div>
          <h3 className="text-slate-100 font-bold text-base">Recommendations</h3>
        </div>
        <div className="text-center py-8">
          <div className="text-4xl mb-3">✨</div>
          <p className="text-emerald-400 font-semibold">Excellent match!</p>
          <p className="text-slate-500 text-sm mt-1">No major improvements needed.</p>
        </div>
      </div>
    )
  }

  const criticalRecs = recommendations.filter((r) => r.priority === 'critical')
  const highRecs = recommendations.filter((r) => r.priority === 'high')
  const otherRecs = recommendations.filter((r) => !['critical', 'high'].includes(r.priority))

  return (
    <div className="card-glow p-6 space-y-5" id="recommendations-card">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
            <Lightbulb size={20} className="text-brand-400" />
          </div>
          <div>
            <h3 className="text-slate-100 font-bold text-base">Recommendations</h3>
            <p className="text-slate-500 text-xs">Actionable steps to improve your ATS score</p>
          </div>
        </div>
        <span className="badge-purple text-xs">{recommendations.length} items</span>
      </div>

      {/* Priority Summary */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Critical', count: criticalRecs.length, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
          { label: 'High', count: highRecs.length, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'Medium', count: otherRecs.length, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20' },
        ].map((item) => (
          <div key={item.label} className={`p-2.5 rounded-xl border text-center ${item.bg}`}>
            <div className={`text-xl font-black ${item.color}`}>{item.count}</div>
            <div className="text-slate-500 text-[10px]">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Recommendations List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
        {recommendations.map((rec, index) => (
          <RecommendationItem key={index} rec={rec} index={index} />
        ))}
      </div>

      {/* Quick Summary */}
      <div className="p-3 rounded-xl bg-brand-600/10 border border-brand-500/20">
        <p className="text-brand-300 text-xs leading-relaxed">
          <span className="font-semibold">💡 Pro Tip:</span> Focus on critical and high priority items first. Addressing these can significantly improve your ATS pass rate.
        </p>
      </div>
    </div>
  )
}
