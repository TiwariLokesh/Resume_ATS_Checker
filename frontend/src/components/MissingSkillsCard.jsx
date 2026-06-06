import { useState } from 'react'
import { CheckCircle, XCircle, Plus, ChevronDown, ChevronUp, Code2, Database, Cloud, Brain, Globe } from 'lucide-react'

const CATEGORY_ICONS = {
  programming_languages: { icon: Code2, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  web_frameworks: { icon: Globe, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  databases: { icon: Database, color: 'text-amber-400', bg: 'bg-amber-500/20' },
  cloud_platforms: { icon: Cloud, color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
  machine_learning: { icon: Brain, color: 'text-pink-400', bg: 'bg-pink-500/20' },
  data_engineering: { icon: Database, color: 'text-orange-400', bg: 'bg-orange-500/20' },
  default: { icon: Code2, color: 'text-slate-400', bg: 'bg-slate-700/50' },
}

function SkillChip({ skill, type }) {
  const typeStyles = {
    matched: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    missing: 'bg-red-500/15 text-red-400 border border-red-500/30',
    extra: 'bg-brand-500/15 text-brand-400 border border-brand-500/30',
  }

  const typeIcons = {
    matched: <CheckCircle size={11} />,
    missing: <XCircle size={11} />,
    extra: <Plus size={11} />,
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-default ${typeStyles[type]}`}
    >
      {typeIcons[type]}
      {skill}
    </span>
  )
}

function SkillSection({ title, skills, type, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)

  if (!skills || skills.length === 0) return null

  const headerStyles = {
    matched: 'text-emerald-400',
    missing: 'text-red-400',
    extra: 'text-brand-400',
  }

  return (
    <div className="space-y-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full group"
      >
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${headerStyles[type]}`}>{title}</span>
          <span className="badge text-[10px] px-2 py-0.5 bg-slate-700 text-slate-300 border-slate-600">
            {skills.length}
          </span>
        </div>
        {open ? (
          <ChevronUp size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
        ) : (
          <ChevronDown size={14} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
        )}
      </button>

      {open && (
        <div className="flex flex-wrap gap-2 animate-fade-in">
          {skills.map((skill) => (
            <SkillChip key={skill} skill={skill} type={type} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function MissingSkillsCard({
  matchedSkills,
  missingSkills,
  extraSkills,
  skillMatchPercentage,
}) {
  const total = (matchedSkills?.length || 0) + (missingSkills?.length || 0)
  const matchPct = skillMatchPercentage || 0

  const getMatchColor = (pct) => {
    if (pct >= 70) return 'text-emerald-400'
    if (pct >= 50) return 'text-brand-400'
    if (pct >= 30) return 'text-amber-400'
    return 'text-red-400'
  }

  return (
    <div className="card-glow p-6 space-y-5" id="missing-skills-card">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
            <XCircle size={20} className="text-red-400" />
          </div>
          <div>
            <h3 className="text-slate-100 font-bold text-base">Skills Analysis</h3>
            <p className="text-slate-500 text-xs">Matched vs missing technical skills</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-black ${getMatchColor(matchPct)}`}>
            {matchPct.toFixed(0)}%
          </div>
          <div className="text-slate-500 text-xs">Skill Match</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-slate-500">
          <span>{matchedSkills?.length || 0} matched</span>
          <span>{missingSkills?.length || 0} missing</span>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000"
            style={{ width: `${matchPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span className="text-emerald-400 font-medium">{matchPct.toFixed(0)}% coverage</span>
          <span>{total} total required</span>
        </div>
      </div>

      {/* Skill Sections */}
      <div className="space-y-5 divide-y divide-slate-700/50">
        <SkillSection
          title="✓ Skills Found in Resume"
          skills={matchedSkills}
          type="matched"
          defaultOpen={true}
        />
        <div className="pt-4">
          <SkillSection
            title="✗ Missing Required Skills"
            skills={missingSkills}
            type="missing"
            defaultOpen={true}
          />
        </div>
        {extraSkills && extraSkills.length > 0 && (
          <div className="pt-4">
            <SkillSection
              title="+ Additional Skills (Bonus)"
              skills={extraSkills}
              type="extra"
              defaultOpen={false}
            />
          </div>
        )}
      </div>

      {/* Summary note */}
      {missingSkills && missingSkills.length > 0 && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <p className="text-red-300 text-xs leading-relaxed">
            <span className="font-semibold">⚠ Action Required:</span> Add{' '}
            {missingSkills.slice(0, 3).join(', ')}
            {missingSkills.length > 3 && ` and ${missingSkills.length - 3} more skills`} to your resume to improve your ATS score.
          </p>
        </div>
      )}
    </div>
  )
}
