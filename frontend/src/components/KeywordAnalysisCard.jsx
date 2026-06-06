import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { Hash, TrendingDown, TrendingUp, Search } from 'lucide-react'

const COLORS = ['#6366f1', '#818ef9', '#a5b8fc', '#c7d5fe', '#e0e9ff']

function KeywordBadge({ keyword, found, frequency }) {
  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs border transition-all hover:scale-[1.02] ${
        found
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          : 'bg-red-500/10 border-red-500/30 text-red-400'
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="font-medium">{keyword}</span>
        {frequency && frequency > 1 && (
          <span className="text-[10px] opacity-70">×{frequency}</span>
        )}
      </div>
      {found ? (
        <span className="text-[10px] text-emerald-500">✓ found</span>
      ) : (
        <span className="text-[10px] text-red-500">✗ missing</span>
      )}
    </div>
  )
}

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-lg text-xs">
        <p className="text-slate-200 font-bold">{label}</p>
        <p className="text-brand-400">Frequency: {payload[0].value}</p>
      </div>
    )
  }
  return null
}

export default function KeywordAnalysisCard({
  matchedKeywords,
  missingKeywords,
  keywordMatchScore,
  keywordCoverage,
  keywordRanking,
  resumeKeywords,
  jdKeywords,
}) {
  const [activeTab, setActiveTab] = useState('overview')

  const chartData = (keywordRanking || []).slice(0, 12).map((item) => ({
    name: item.keyword?.length > 12 ? item.keyword.slice(0, 12) + '…' : item.keyword,
    fullName: item.keyword,
    value: item.frequency || 1,
    importance: item.importance,
  }))

  const getBarColor = (importance) => {
    if (importance === 'critical') return '#6366f1'
    if (importance === 'important') return '#818ef9'
    return '#a5b8fc'
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'missing', label: `Missing (${missingKeywords?.length || 0})` },
    { id: 'chart', label: 'Frequency Chart' },
  ]

  return (
    <div className="card-glow p-6 space-y-5" id="keyword-analysis-card">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <Hash size={20} className="text-amber-400" />
          </div>
          <div>
            <h3 className="text-slate-100 font-bold text-base">Keyword Analysis</h3>
            <p className="text-slate-500 text-xs">ATS keyword matching & density</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-amber-400">
            {keywordMatchScore?.toFixed(0)}%
          </div>
          <div className="text-slate-500 text-xs">Keyword Match</div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: 'Coverage',
            value: keywordCoverage || '0/0',
            icon: <Search size={14} className="text-brand-400" />,
            color: 'text-brand-400',
          },
          {
            label: 'Matched',
            value: matchedKeywords?.length || 0,
            icon: <TrendingUp size={14} className="text-emerald-400" />,
            color: 'text-emerald-400',
          },
          {
            label: 'Missing',
            value: missingKeywords?.length || 0,
            icon: <TrendingDown size={14} className="text-red-400" />,
            color: 'text-red-400',
          },
        ].map((stat) => (
          <div key={stat.label} className="p-3 rounded-xl bg-slate-700/40 border border-slate-600/50 text-center">
            <div className="flex justify-center mb-1">{stat.icon}</div>
            <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-slate-500 text-[10px]">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-800/50 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1 custom-scroll">
          <p className="text-xs text-slate-500 font-medium mb-2">All JD Keywords (matched + missing)</p>
          <div className="grid grid-cols-1 gap-1.5">
            {(matchedKeywords || []).slice(0, 8).map((kw) => (
              <KeywordBadge key={kw} keyword={kw} found={true} />
            ))}
            {(missingKeywords || []).slice(0, 8).map((kw) => (
              <KeywordBadge key={kw} keyword={kw} found={false} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'missing' && (
        <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
          {(missingKeywords || []).length === 0 ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-2">🎉</div>
              <p className="text-emerald-400 font-semibold text-sm">No missing keywords!</p>
              <p className="text-slate-500 text-xs mt-1">Your resume covers all JD keywords.</p>
            </div>
          ) : (
            (missingKeywords || []).map((kw) => (
              <KeywordBadge key={kw} keyword={kw} found={false} />
            ))
          )}
        </div>
      )}

      {activeTab === 'chart' && (
        <div>
          <p className="text-xs text-slate-500 mb-3">Top keywords by JD frequency</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 20, left: -20 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9, fill: '#64748b' }}
                angle={-35}
                textAnchor="end"
              />
              <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(99,102,241,0.1)' }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={getBarColor(entry.importance)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 justify-center mt-1 text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-brand-500 inline-block" /> Critical
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-brand-400 inline-block" /> Important
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-brand-300 inline-block" /> Mentioned
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
