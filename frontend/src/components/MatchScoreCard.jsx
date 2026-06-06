import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Target, TrendingUp, Zap } from 'lucide-react'

function ScoreMetric({ label, value, color, icon: Icon }) {
  const [animated, setAnimated] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0
      const increment = value / 50
      const interval = setInterval(() => {
        current += increment
        if (current >= value) {
          setAnimated(value)
          clearInterval(interval)
        } else {
          setAnimated(Math.round(current))
        }
      }, 20)
      return () => clearInterval(interval)
    }, 500)
    return () => clearTimeout(timer)
  }, [value])

  const getBgColor = (color) => {
    const map = {
      brand: 'bg-brand-600/20 border-brand-500/30',
      green: 'bg-emerald-500/20 border-emerald-500/30',
      yellow: 'bg-amber-500/20 border-amber-500/30',
    }
    return map[color] || 'bg-slate-700/50 border-slate-600/50'
  }

  const getTextColor = (color) => {
    const map = {
      brand: 'text-brand-400',
      green: 'text-emerald-400',
      yellow: 'text-amber-400',
    }
    return map[color] || 'text-slate-300'
  }

  return (
    <div className={`p-4 rounded-xl border ${getBgColor(color)} flex items-center gap-3`}>
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${getBgColor(color)}`}>
        <Icon size={18} className={getTextColor(color)} />
      </div>
      <div>
        <div className={`text-2xl font-black ${getTextColor(color)}`}>{animated}%</div>
        <div className="text-slate-400 text-xs mt-0.5">{label}</div>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-lg text-xs">
        <p className="text-slate-300 font-semibold">{payload[0].name}</p>
        <p className="text-slate-400">{payload[0].value.toFixed(1)}%</p>
      </div>
    )
  }
  return null
}

export default function MatchScoreCard({ matchScore, semanticScore, keywordScore, tfidfScore, skillMatchPercentage }) {
  const overallScore = matchScore || 0

  const pieData = [
    { name: 'Matched', value: overallScore, color: '#6366f1' },
    { name: 'Gap', value: Math.max(0, 100 - overallScore), color: '#1e293b' },
  ]

  const getMatchLabel = (score) => {
    if (score >= 80) return { text: 'Excellent Match', color: 'text-emerald-400' }
    if (score >= 65) return { text: 'Good Match', color: 'text-brand-400' }
    if (score >= 50) return { text: 'Partial Match', color: 'text-amber-400' }
    return { text: 'Low Match', color: 'text-red-400' }
  }

  const matchLabel = getMatchLabel(overallScore)

  return (
    <div className="card-glow p-6 space-y-5" id="match-score-card">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
          <Target size={20} className="text-emerald-400" />
        </div>
        <div>
          <h3 className="text-slate-100 font-bold text-base">Match Score</h3>
          <p className="text-slate-500 text-xs">NLP-powered resume-JD similarity</p>
        </div>
      </div>

      {/* Pie Chart + Score */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <ResponsiveContainer width={130} height={130}>
            <PieChart>
              <Pie
                data={pieData}
                cx={60}
                cy={60}
                innerRadius={42}
                outerRadius={60}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
                strokeWidth={0}
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-brand-400">{Math.round(overallScore)}</span>
            <span className="text-slate-500 text-[10px]">/ 100</span>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          <div>
            <div className={`text-xl font-bold ${matchLabel.color}`}>{matchLabel.text}</div>
            <p className="text-slate-500 text-xs mt-0.5">
              Overall resume-to-JD similarity
            </p>
          </div>

          <div className="space-y-1.5">
            {[
              { label: 'Semantic', value: semanticScore, color: '#6366f1' },
              { label: 'Keyword', value: keywordScore, color: '#34d399' },
              { label: 'TF-IDF', value: tfidfScore, color: '#f59e0b' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-slate-500 text-xs w-16">{item.label}</span>
                <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{ width: `${item.value || 0}%`, backgroundColor: item.color }}
                  />
                </div>
                <span className="text-xs font-semibold" style={{ color: item.color }}>
                  {Math.round(item.value || 0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-3 gap-3">
        <ScoreMetric label="Overall" value={Math.round(matchScore || 0)} color="brand" icon={Target} />
        <ScoreMetric label="Semantic" value={Math.round(semanticScore || 0)} color="green" icon={TrendingUp} />
        <ScoreMetric label="Keyword" value={Math.round(keywordScore || 0)} color="yellow" icon={Zap} />
      </div>

      {/* Interpretation */}
      <div className="p-3 rounded-xl bg-slate-700/40 border border-slate-600/50 text-xs text-slate-400 leading-relaxed">
        Match score measures how similar your resume is to the job description using TF-IDF vectors and cosine similarity. Higher is better.
      </div>
    </div>
  )
}
