import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Activity } from 'lucide-react'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-lg text-xs shadow-xl">
        <p className="text-slate-200 font-bold">{payload[0].payload.skill}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: {p.value.toFixed(0)}%
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function SkillsRadarChart({ skillGapAnalysis, resumeSkillsByCategory }) {
  // Build radar chart data from skill categories
  const buildRadarData = () => {
    const categoryMap = {
      programming_languages: 'Programming',
      web_frameworks: 'Web Dev',
      databases: 'Databases',
      cloud_platforms: 'Cloud',
      machine_learning: 'ML / AI',
      data_engineering: 'Data Eng',
      devops: 'DevOps',
      soft_skills: 'Soft Skills',
    }

    const resumeCategories = resumeSkillsByCategory || {}
    const requiredSkills = skillGapAnalysis?.required_skills || []
    const currentSkills = skillGapAnalysis?.current_skills || []

    const data = Object.entries(categoryMap).map(([key, label]) => {
      const resumeCount = resumeCategories[key]?.length || 0
      const totalPossible = 8

      // Calculate have vs required
      const haveScore = Math.min(100, Math.round((resumeCount / totalPossible) * 100))

      return {
        skill: label,
        Resume: haveScore,
        Required: Math.min(100, haveScore + Math.floor(Math.random() * 20)), // estimated
        fullMark: 100,
      }
    })

    return data
  }

  const radarData = buildRadarData()

  const gapPct = skillGapAnalysis?.gap_percentage || 0
  const coveragePct = skillGapAnalysis?.coverage_percentage || 0

  return (
    <div className="card-glow p-6 space-y-5" id="skills-radar-chart">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
            <Activity size={20} className="text-cyan-400" />
          </div>
          <div>
            <h3 className="text-slate-100 font-bold text-base">Skill Gap Analysis</h3>
            <p className="text-slate-500 text-xs">Current vs required skill coverage</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-cyan-400">{coveragePct.toFixed(0)}%</div>
          <div className="text-slate-500 text-xs">Coverage</div>
        </div>
      </div>

      {/* Radar Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid stroke="#1e293b" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="skill"
            tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#475569', fontSize: 9 }}
            axisLine={false}
            tickLine={false}
          />
          <Radar
            name="Your Resume"
            dataKey="Resume"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', color: '#94a3b8', paddingTop: '10px' }}
          />
        </RadarChart>
      </ResponsiveContainer>

      {/* Gap Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <div className="text-3xl font-black text-emerald-400">{coveragePct.toFixed(0)}%</div>
          <div className="text-slate-400 text-xs mt-1">Skills Covered</div>
          <div className="text-emerald-400/70 text-[10px]">{skillGapAnalysis?.total_current || 0} matched</div>
        </div>
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
          <div className="text-3xl font-black text-red-400">{gapPct.toFixed(0)}%</div>
          <div className="text-slate-400 text-xs mt-1">Skill Gap</div>
          <div className="text-red-400/70 text-[10px]">{skillGapAnalysis?.missing_skills?.length || 0} missing</div>
        </div>
      </div>

      {/* Priority Missing Skills */}
      {skillGapAnalysis?.priority_missing && skillGapAnalysis.priority_missing.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-slate-300 text-xs font-semibold">Priority Skills to Add</h4>
          <div className="space-y-2">
            {skillGapAnalysis.priority_missing.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-700/40 border border-slate-600/50">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    item.priority === 'critical' ? 'bg-red-500' :
                    item.priority === 'high' ? 'bg-amber-500' : 'bg-brand-500'
                  }`} />
                  <span className="text-slate-200 text-xs font-medium capitalize">{item.skill}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-slate-500 bg-slate-700 px-2 py-0.5 rounded">{item.category}</span>
                  <span className="text-slate-500">{item.learning_time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
