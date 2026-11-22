import React, { useState } from 'react';
import {
  UserCheck,
  Briefcase,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  MessageSquare,
  Compass,
  Cpu,
  Layers,
  Sparkles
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
          classes: 'bg-emerald-50 text-[#059669] border-emerald-200',
          icon: CheckCircle2,
        };
      case 'REVIEW':
        return {
          label: 'Requires Secondary Review',
          classes: 'bg-amber-50 text-[#D97706] border-amber-200',
          icon: AlertCircle,
        };
      case 'REJECT':
      default:
        return {
          label: 'Decline / Reject',
          classes: 'bg-red-50 text-[#DC2626] border-red-200',
          icon: XCircle,
        };
    }
  };

  const getHMBadge = (rec: string) => {
    switch (rec) {
      case 'STRONG_HIRE':
        return {
          label: 'Strong Hire',
          classes: 'bg-emerald-50 text-[#059669] border-emerald-200',
          icon: CheckCircle2,
        };
      case 'HIRE':
        return {
          label: 'Hire',
          classes: 'bg-teal-50 text-[#0891B2] border-teal-200',
          icon: CheckCircle2,
        };
      case 'LEANING_HIRE':
        return {
          label: 'Leaning Hire',
          classes: 'bg-blue-50 text-[#155EEF] border-blue-200',
          icon: CheckCircle2,
        };
      case 'LEANING_NO':
        return {
          label: 'Leaning No Hire',
          classes: 'bg-amber-50 text-[#D97706] border-amber-200',
          icon: AlertCircle,
        };
      case 'STRONG_NO':
      default:
        return {
          label: 'Strong No Hire',
          classes: 'bg-red-50 text-[#DC2626] border-red-200',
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
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#155EEF]" />
              <h3 className="text-base font-bold text-[#102A43] tracking-tight">
                Dual-Perspective Career Assessments
              </h3>
            </div>
            <p className="text-xs text-[#475569] mt-0.5 font-normal">
              Simulating Recruiter gatekeeping vs Engineering Hiring Manager architectural rigor
            </p>
          </div>

          {/* Perspective Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F3F6FB] rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveTab('recruiter')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'recruiter'
                  ? 'bg-[#155EEF] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#102A43]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>1. Recruiter Screening</span>
            </button>

            <button
              onClick={() => setActiveTab('hiringManager')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'hiringManager'
                  ? 'bg-[#155EEF] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#102A43]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>2. Hiring Manager Evaluation</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Recruiter Screening Assessment */}
        {activeTab === 'recruiter' && (
          <div className="mt-5 space-y-6">
            {/* Top Verdict Banner */}
            <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold border ${recBadge.classes}`}>
                    <RecIcon className="w-3.5 h-3.5" />
                    {recBadge.label}
                  </span>
                  <span className="text-xs text-[#475569] font-mono">Stage: Initial Resume Screen</span>
                </div>
                <p className="text-xs text-[#102A43] pt-1 font-medium">
                  {recruiterScreening.verdictSummary}
                </p>
              </div>

              {/* Experience and Compensation Viability */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 text-xs font-mono">
                <div className="bg-white border border-slate-200 p-2.5 rounded-lg shadow-2xs">
                  <div className="text-[#475569] text-xs uppercase font-sans font-bold">EXPERIENCE FOUND</div>
                  <div className="text-[#155EEF] font-black text-sm">{recruiterScreening.yearsExperienceFound}</div>
                  <div className="text-xs text-[#475569]">Req: {recruiterScreening.yearsExperienceRequired}</div>
                </div>

                <div className="bg-white border border-slate-200 p-2.5 rounded-lg shadow-2xs">
                  <div className="text-[#475569] text-xs uppercase font-sans font-bold">COMPENSATION VIABILITY</div>
                  <div className="text-[#059669] font-black text-sm">{recruiterScreening.compensationAssessment}</div>
                </div>
              </div>
            </div>

            {/* Quick Disqualifiers Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#155EEF]" />
                Quick Disqualifier Checks (Recruiter Knock-Out Criteria)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recruiterScreening.quickDisqualifiers.map((chk, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-start gap-3 bg-white shadow-2xs ${
                      chk.passed
                        ? 'border-emerald-200 text-[#102A43]'
                        : 'border-red-200 text-[#102A43]'
                    }`}
                  >
                    <div className="mt-0.5">
                      {chk.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#DC2626]" />
                      )}
                    </div>
                    <div className="space-y-0.5 text-xs">
                      <div className="font-bold text-[#102A43]">{chk.check}</div>
                      <div className="text-[#475569] leading-snug">{chk.evidence}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword Alignment (Matched vs Missing) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Matched Keywords */}
              <div className="bg-emerald-50/40 border border-emerald-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#065F46] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                    Keywords Matched in Resume
                  </span>
                  <span className="text-xs font-mono text-[#065F46] bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
                    {recruiterScreening.keywordsMatched.length} terms
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {recruiterScreening.keywordsMatched.map((kw, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-white text-[#065F46] border border-emerald-200 font-mono shadow-2xs font-medium"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="bg-red-50/40 border border-red-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#991B1B] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                    JD Keywords Missing / Unmatched
                  </span>
                  <span className="text-xs font-mono text-[#991B1B] bg-red-100 px-2.5 py-0.5 rounded-full border border-red-200 font-bold">
                    {recruiterScreening.keywordsMissing.length} terms
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {recruiterScreening.keywordsMissing.map((kw, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-white text-[#991B1B] border border-red-200 font-mono shadow-2xs font-medium"
                    >
                      ✗ {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Screener Notes */}
            <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#155EEF] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Recruiter Screening Notes
              </div>
              <p className="text-xs text-[#102A43] leading-relaxed font-sans font-normal">
                {recruiterScreening.screenerNotes}
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Hiring Manager Evaluation */}
        {activeTab === 'hiringManager' && (
          <div className="mt-5 space-y-6">
            {/* Top Verdict Banner */}
            <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold border ${hmBadge.classes}`}>
                    <HMIcon className="w-3.5 h-3.5" />
                    {hmBadge.label}
                  </span>
                  <span className="text-xs text-[#475569] font-mono">Stage: Engineering Leadership Assessment</span>
                </div>
                <p className="text-xs text-[#102A43] pt-1 font-medium">
                  {hiringManagerAssessment.verdictSummary}
                </p>
              </div>

              {hiringManagerAssessment.growthPotential && (
                <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-xs font-mono max-w-xs shadow-2xs">
                  <div className="text-[#155EEF] text-xs font-bold uppercase font-sans">Growth Trajectory</div>
                  <div className="text-[#102A43] text-xs leading-snug font-medium mt-0.5">{hiringManagerAssessment.growthPotential}</div>
                </div>
              )}
            </div>

            {/* Depth Dimensions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#F3F6FB]/70 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#155EEF] uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  Technical Competence & Production Depth
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {hiringManagerAssessment.technicalCompetenceDepth}
                </p>
              </div>

              <div className="bg-[#F3F6FB]/70 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#0891B2] uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Architectural Scope & Systemic Impact
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {hiringManagerAssessment.architecturalScopeAndImpact}
                </p>
              </div>

              <div className="bg-[#F3F6FB]/70 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#059669] uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  Autonomy & Engineering Leadership
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {hiringManagerAssessment.autonomyAndLeadership}
                </p>
              </div>

              <div className="bg-[#F3F6FB]/70 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#6366F1] uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  Team Dynamics & Technical Culture Fit
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {hiringManagerAssessment.teamAndCultureFit}
                </p>
              </div>
            </div>

            {/* Technical Interview Probes */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#155EEF]" />
                  Recommended Hiring Manager Technical Interview Probes
                </h4>
                <span className="text-xs text-[#475569] font-mono font-semibold">
                  {hiringManagerAssessment.interviewProbes.length} tailored probes
                </span>
              </div>

              <div className="space-y-3">
                {hiringManagerAssessment.interviewProbes.map((probe, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 hover:border-[#155EEF]/50 transition-all shadow-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-[#155EEF] border border-blue-200">
                        Probe #{idx + 1}: {probe.topic}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-[#102A43] pl-2.5 border-l-4 border-l-[#155EEF]">
                      &quot;{probe.sampleQuestion}&quot;
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                      <div className="bg-[#F3F6FB] p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[#059669] font-bold block mb-0.5">Expected Senior Depth:</span>
                        <span className="text-[#475569] font-normal">{probe.expectedDepth}</span>
                      </div>
                      <div className="bg-red-50/50 p-2.5 rounded-lg border border-red-200">
                        <span className="text-[#DC2626] font-bold block mb-0.5">Red Flags to Watch For:</span>
                        <span className="text-[#475569] font-normal">{probe.redFlags}</span>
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
