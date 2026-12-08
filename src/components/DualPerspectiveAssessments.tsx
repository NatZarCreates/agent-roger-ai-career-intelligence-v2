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
          classes: 'bg-[#E5EFE8] text-[#235342] border-[#C5DDD0]',
          icon: CheckCircle2,
        };
      case 'REVIEW':
        return {
          label: 'Requires Secondary Review',
          classes: 'bg-[#FBF5EB] text-[#A66B20] border-[#E9D6B6]',
          icon: AlertCircle,
        };
      case 'REJECT':
      default:
        return {
          label: 'Decline / Reject',
          classes: 'bg-[#FDF3F3] text-[#B43C3C] border-[#EFCACA]',
          icon: XCircle,
        };
    }
  };

  const getHMBadge = (rec: string) => {
    switch (rec) {
      case 'STRONG_HIRE':
        return {
          label: 'Strong Hire',
          classes: 'bg-[#E5EFE8] text-[#235342] border-[#C5DDD0]',
          icon: CheckCircle2,
        };
      case 'HIRE':
        return {
          label: 'Hire',
          classes: 'bg-[#E5EFE8]/80 text-[#235342] border-[#C5DDD0]',
          icon: CheckCircle2,
        };
      case 'LEANING_HIRE':
        return {
          label: 'Leaning Hire',
          classes: 'bg-[#FAF8F4] text-[#255A92] border-[#C5D7EA]',
          icon: CheckCircle2,
        };
      case 'LEANING_NO':
        return {
          label: 'Leaning No Hire',
          classes: 'bg-[#FBF5EB] text-[#A66B20] border-[#E9D6B6]',
          icon: AlertCircle,
        };
      case 'STRONG_NO':
      default:
        return {
          label: 'Strong No Hire',
          classes: 'bg-[#FDF3F3] text-[#B43C3C] border-[#EFCACA]',
          icon: XCircle,
        };
    }
  };

  const safeRecruiter = recruiterScreening || ({} as RecruiterScreening);
  const safeHM = hiringManagerAssessment || ({} as HiringManagerAssessment);
  const quickDisqualifiers = Array.isArray(safeRecruiter.quickDisqualifiers)
    ? safeRecruiter.quickDisqualifiers
    : [];
  const keywordsMatched = Array.isArray(safeRecruiter.keywordsMatched)
    ? safeRecruiter.keywordsMatched
    : [];
  const keywordsMissing = Array.isArray(safeRecruiter.keywordsMissing)
    ? safeRecruiter.keywordsMissing
    : [];
  const interviewProbes = Array.isArray(safeHM.interviewProbes)
    ? safeHM.interviewProbes
    : [];

  const recBadge = getRecruiterBadge(safeRecruiter.recommendation);
  const RecIcon = recBadge.icon;

  const hmBadge = getHMBadge(safeHM.recommendation);
  const HMIcon = hmBadge.icon;

  return (
    <div id="perspective-assessments" className="space-y-6">
      {/* Header with Perspective Tabs */}
      <div className="ar-card rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E2D9]">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#255A92]" />
              <h3 className="text-base font-bold text-[#1A2736] tracking-tight">
                How Employers Will View Your Application
              </h3>
            </div>
            <p className="text-xs text-[#52606D] mt-0.5 font-normal">
              See what a recruiter checks first vs. what a hiring manager looks for in interviews
            </p>
          </div>

          {/* Perspective Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-[#ECE9E1] rounded-lg border border-[#E5E2D9]">
            <button
              onClick={() => setActiveTab('recruiter')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'recruiter'
                  ? 'bg-[#255A92] text-white'
                  : 'text-[#52606D] hover:text-[#1A2736]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>1. Recruiter First Look</span>
            </button>

            <button
              onClick={() => setActiveTab('hiringManager')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'hiringManager'
                  ? 'bg-[#255A92] text-white'
                  : 'text-[#52606D] hover:text-[#1A2736]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>2. Hiring Manager View</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Recruiter Screening Assessment */}
        {activeTab === 'recruiter' && (
          <div className="mt-5 space-y-6">
            {/* Top Verdict Banner */}
            <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold border ${recBadge.classes}`}>
                    <RecIcon className="w-3.5 h-3.5" />
                    {recBadge.label}
                  </span>
                  <span className="text-xs text-[#52606D] font-mono">Stage: Initial Resume Review</span>
                </div>
                <p className="text-xs text-[#1A2736] pt-1 font-medium">
                  {safeRecruiter.verdictSummary}
                </p>
              </div>

              {/* Experience and Compensation Viability */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 text-xs font-mono">
                <div className="bg-white border border-[#E5E2D9] p-2.5 rounded-lg">
                  <div className="text-[#52606D] text-xs uppercase font-sans font-bold">EXPERIENCE FOUND</div>
                  <div className="text-[#255A92] font-black text-sm">{safeRecruiter.yearsExperienceFound}</div>
                  <div className="text-xs text-[#52606D]">Req: {safeRecruiter.yearsExperienceRequired}</div>
                </div>

                <div className="bg-white border border-[#E5E2D9] p-2.5 rounded-lg">
                  <div className="text-[#52606D] text-xs uppercase font-sans font-bold">PAY ALIGNMENT</div>
                  <div className="text-[#235342] font-black text-sm">{safeRecruiter.compensationAssessment}</div>
                </div>
              </div>
            </div>

            {/* Quick Checks Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#1A2736] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#255A92]" />
                Must-Have Basics Check
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {quickDisqualifiers.map((chk, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-start gap-3 bg-white ${
                      chk.passed
                        ? 'border-[#C5DDD0] text-[#1A2736]'
                        : 'border-[#EFCACA] text-[#1A2736]'
                    }`}
                  >
                    <div className="mt-0.5">
                      {chk.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#235342]" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#B43C3C]" />
                      )}
                    </div>
                    <div className="space-y-0.5 text-xs">
                      <div className="font-bold text-[#1A2736]">{chk.check}</div>
                      <div className="text-[#52606D] leading-snug">{chk.evidence}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword Alignment (Matched vs Missing) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Matched Keywords */}
              <div className="bg-[#E5EFE8]/50 border border-[#C5DDD0] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#235342] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#235342]" />
                    Keywords Matched in Resume
                  </span>
                  <span className="ar-badge ar-badge-positive font-mono">
                    {keywordsMatched.length} terms
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {keywordsMatched.map((kw, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-white text-[#235342] border border-[#C5DDD0] font-mono font-medium"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="bg-[#FDF3F3]/60 border border-[#EFCACA] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B43C3C] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <XCircle className="w-3.5 h-3.5 text-[#B43C3C]" />
                    JD Keywords Missing / Unmatched
                  </span>
                  <span className="ar-badge ar-badge-danger font-mono">
                    {keywordsMissing.length} terms
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {keywordsMissing.map((kw, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-white text-[#B43C3C] border border-[#EFCACA] font-mono font-medium"
                    >
                      ✗ {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Screener Notes */}
            <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#255A92] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Recruiter Screening Notes
              </div>
              <p className="text-xs text-[#1A2736] leading-relaxed font-sans font-normal">
                {safeRecruiter.screenerNotes}
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Hiring Manager Evaluation */}
        {activeTab === 'hiringManager' && (
          <div className="mt-5 space-y-6">
            {/* Top Verdict Banner */}
            <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-bold border ${hmBadge.classes}`}>
                    <HMIcon className="w-3.5 h-3.5" />
                    {hmBadge.label}
                  </span>
                  <span className="text-xs text-[#52606D] font-mono">Stage: Team &amp; Manager Interview</span>
                </div>
                <p className="text-xs text-[#1A2736] pt-1 font-medium">
                  {safeHM.verdictSummary}
                </p>
              </div>

              {safeHM.growthPotential && (
                <div className="bg-white border border-[#E5E2D9] p-2.5 rounded-lg text-xs font-mono max-w-xs">
                  <div className="text-[#255A92] text-xs font-bold uppercase font-sans">Growth Potential</div>
                  <div className="text-[#1A2736] text-xs leading-snug font-medium mt-0.5">{safeHM.growthPotential}</div>
                </div>
              )}
            </div>

            {/* Depth Dimensions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#255A92] flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  Hands-On Skills &amp; Experience
                </div>
                <p className="text-xs text-[#52606D] leading-relaxed">
                  {safeHM.technicalCompetenceDepth}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#1A2736] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Project Scope &amp; Impact
                </div>
                <p className="text-xs text-[#52606D] leading-relaxed">
                  {safeHM.architecturalScopeAndImpact}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#235342] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  Ownership &amp; Leadership
                </div>
                <p className="text-xs text-[#52606D] leading-relaxed">
                  {safeHM.autonomyAndLeadership}
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-bold text-[#7A633E] flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  Team &amp; Collaboration Fit
                </div>
                <p className="text-xs text-[#52606D] leading-relaxed">
                  {safeHM.teamAndCultureFit}
                </p>
              </div>
            </div>

            {/* Interview Prep Questions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#1A2736] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#255A92]" />
                  Likely Interview Questions &amp; How to Answer
                </h4>
                <span className="text-xs text-[#52606D] font-mono font-semibold">
                  {interviewProbes.length} prep questions
                </span>
              </div>

              <div className="space-y-3">
                {interviewProbes.map((probe, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#E5E2D9] rounded-xl p-4 space-y-2.5 hover:border-[#255A92]/50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#EAF1F8] text-[#1D4672] border border-[#C5D7EA]">
                        Question #{idx + 1}: {probe.topic}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-[#1A2736] bg-[#FAF8F4] border border-[#E5E2D9] rounded-lg p-3">
                      &quot;{probe.sampleQuestion}&quot;
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-0.5">
                      <div className="bg-[#FAF8F4] p-2.5 rounded-lg border border-[#E5E2D9]">
                        <span className="text-[#235342] font-bold block mb-0.5">What Great Answers Cover:</span>
                        <span className="text-[#52606D] font-normal">{probe.expectedDepth}</span>
                      </div>
                      <div className="bg-[#FDF3F3]/60 p-2.5 rounded-lg border border-[#EFCACA]">
                        <span className="text-[#B43C3C] font-bold block mb-0.5">Common Pitfalls to Avoid:</span>
                        <span className="text-[#52606D] font-normal">{probe.redFlags}</span>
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
