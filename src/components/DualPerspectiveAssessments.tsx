import React, { useState } from 'react';
import {
  UserCheck,
  Briefcase,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  Tag,
  DollarSign,
  Clock,
  MessageSquare,
  Compass,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { RecruiterScreening, HiringManagerAssessment } from '../types/career';

interface DualPerspectiveAssessmentsProps {
  recruiterScreening: RecruiterScreening;
  hiringManagerAssessment: HiringManagerAssessment;
}

export const DualPerspectiveAssessments: React.FC<DualPerspectiveAssessmentsProps> = ({
  recruiterScreening,
  hiringManagerAssessment,
}) => {
  const [activeTab, setActiveTab] = useState<'recruiter' | 'hiringManager'>('recruiter');

  const getRecruiterBadge = (rec: string) => {
    switch (rec) {
      case 'ADVANCE':
        return {
          label: 'Advance to Screen',
          classes: 'bg-emerald-950/80 text-emerald-400 border-emerald-700',
          icon: CheckCircle2,
        };
      case 'REVIEW':
        return {
          label: 'Requires Secondary Review',
          classes: 'bg-amber-950/80 text-amber-400 border-amber-700',
          icon: AlertCircle,
        };
      case 'REJECT':
      default:
        return {
          label: 'Decline / Reject',
          classes: 'bg-rose-950/80 text-rose-400 border-rose-700',
          icon: XCircle,
        };
    }
  };

  const getHMBadge = (rec: string) => {
    switch (rec) {
      case 'STRONG_HIRE':
        return {
          label: 'Strong Hire',
          classes: 'bg-emerald-950/80 text-emerald-300 border-emerald-600',
          icon: CheckCircle2,
        };
      case 'HIRE':
        return {
          label: 'Hire',
          classes: 'bg-teal-950/80 text-teal-300 border-teal-600',
          icon: CheckCircle2,
        };
      case 'LEANING_HIRE':
        return {
          label: 'Leaning Hire',
          classes: 'bg-cyan-950/80 text-cyan-300 border-cyan-600',
          icon: CheckCircle2,
        };
      case 'LEANING_NO':
        return {
          label: 'Leaning No Hire',
          classes: 'bg-amber-950/80 text-amber-300 border-amber-600',
          icon: AlertCircle,
        };
      case 'STRONG_NO':
      default:
        return {
          label: 'Strong No Hire',
          classes: 'bg-rose-950/80 text-rose-300 border-rose-600',
          icon: XCircle,
        };
    }
  };

  const recBadge = getRecruiterBadge(recruiterScreening.recommendation);
  const RecIcon = recBadge.icon;

  const hmBadge = getHMBadge(hiringManagerAssessment.recommendation);
  const HMIcon = hmBadge.icon;

  return (
    <div id="perspective-assessments" className="space-y-6">
      {/* Header with Perspective Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white tracking-tight">
                Dual-Perspective Career Assessments
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulating Recruiter gatekeeping vs Engineering Hiring Manager architectural rigor
            </p>
          </div>

          {/* Perspective Switcher */}
          <div className="flex items-center gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('recruiter')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'recruiter'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>1. Recruiter Screening</span>
            </button>

            <button
              onClick={() => setActiveTab('hiringManager')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'hiringManager'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>2. Hiring Manager Evaluation</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Recruiter Screening Assessment */}
        {activeTab === 'recruiter' && (
          <div className="mt-5 space-y-6">
            {/* Top Verdict Banner */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold border ${recBadge.classes}`}>
                    <RecIcon className="w-3.5 h-3.5" />
                    {recBadge.label}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Stage: Initial Resume Screen</span>
                </div>
                <p className="text-xs text-slate-300 pt-1">
                  {recruiterScreening.verdictSummary}
                </p>
              </div>

              {/* Experience and Compensation Viability */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 text-xs font-mono">
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
                  <div className="text-slate-400 text-[10px]">EXPERIENCE FOUND</div>
                  <div className="text-cyan-300 font-bold">{recruiterScreening.yearsExperienceFound}</div>
                  <div className="text-[10px] text-slate-500">Req: {recruiterScreening.yearsExperienceRequired}</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
                  <div className="text-slate-400 text-[10px]">COMPENSATION VIABILITY</div>
                  <div className="text-emerald-400 font-bold">{recruiterScreening.compensationAssessment}</div>
                </div>
              </div>
            </div>

            {/* Quick Disqualifiers Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Quick Disqualifier Checks (Recruiter Knock-Out Criteria)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recruiterScreening.quickDisqualifiers.map((chk, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-start gap-3 bg-slate-950/60 ${
                      chk.passed
                        ? 'border-emerald-900/50 text-slate-300'
                        : 'border-rose-900/60 text-slate-300'
                    }`}
                  >
                    <div className="mt-0.5">
                      {chk.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                    </div>
                    <div className="space-y-0.5 text-xs">
                      <div className="font-semibold text-white">{chk.check}</div>
                      <div className="text-slate-400 leading-snug">{chk.evidence}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword Alignment (Matched vs Missing) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Matched Keywords */}
              <div className="bg-slate-950/70 border border-emerald-900/40 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Keywords Matched in Resume
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                    {recruiterScreening.keywordsMatched.length} terms
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {recruiterScreening.keywordsMatched.map((kw, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-800/80 font-mono"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="bg-slate-950/70 border border-rose-900/40 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5" />
                    JD Keywords Missing / Unmatched
                  </span>
                  <span className="text-[10px] font-mono text-rose-400 bg-rose-950 px-2 py-0.5 rounded-full border border-rose-800">
                    {recruiterScreening.keywordsMissing.length} terms
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {recruiterScreening.keywordsMissing.map((kw, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-rose-950/60 text-rose-300 border border-rose-800/80 font-mono"
                    >
                      ✗ {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Screener Notes */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Recruiter Screening Notes
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {recruiterScreening.screenerNotes}
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Hiring Manager Evaluation */}
        {activeTab === 'hiringManager' && (
          <div className="mt-5 space-y-6">
            {/* Top Verdict Banner */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold border ${hmBadge.classes}`}>
                    <HMIcon className="w-3.5 h-3.5" />
                    {hmBadge.label}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Stage: Engineering Leadership Assessment</span>
                </div>
                <p className="text-xs text-slate-300 pt-1">
                  {hiringManagerAssessment.verdictSummary}
                </p>
              </div>

              {hiringManagerAssessment.growthPotential && (
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-xs font-mono max-w-xs">
                  <div className="text-indigo-400 text-[10px] font-bold uppercase">Growth Trajectory</div>
                  <div className="text-slate-300 text-[11px] leading-snug">{hiringManagerAssessment.growthPotential}</div>
                </div>
              )}
            </div>

            {/* Depth Dimensions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  Technical Competence & Production Depth
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {hiringManagerAssessment.technicalCompetenceDepth}
                </p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Architectural Scope & Systemic Impact
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {hiringManagerAssessment.architecturalScopeAndImpact}
                </p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  Autonomy & Engineering Leadership
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {hiringManagerAssessment.autonomyAndLeadership}
                </p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  Team Dynamics & Technical Culture Fit
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {hiringManagerAssessment.teamAndCultureFit}
                </p>
              </div>
            </div>

            {/* Technical Interview Probes */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Recommended Hiring Manager Technical Interview Probes
                </h4>
                <span className="text-[11px] text-slate-500 font-mono">
                  {hiringManagerAssessment.interviewProbes.length} tailored probes
                </span>
              </div>

              <div className="space-y-3">
                {hiringManagerAssessment.interviewProbes.map((probe, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 space-y-2 hover:border-slate-700 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                        Probe #{idx + 1}: {probe.topic}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-white pl-2 border-l-2 border-indigo-500">
                      "{probe.sampleQuestion}"
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                      <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                        <span className="text-emerald-400 font-bold block mb-0.5">Expected Senior Depth:</span>
                        <span className="text-slate-300">{probe.expectedDepth}</span>
                      </div>
                      <div className="bg-rose-950/20 p-2.5 rounded-lg border border-rose-900/30">
                        <span className="text-rose-400 font-bold block mb-0.5">Red Flags to Watch For:</span>
                        <span className="text-slate-300">{probe.redFlags}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
