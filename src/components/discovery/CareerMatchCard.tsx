import React from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileEdit,
  Search,
  Target,
} from 'lucide-react';
import {
  CandidateSkillItem,
  SkillGapRecommendation,
  TopMatchedJob,
} from '../../types/career';
import {
  MatchViewMode,
  findGapRecommendation,
  findSkillEvidence,
  formatEstimatedSalary,
  getQualificationPresentation,
} from './discoveryHelpers';
import { BearingScoreMeter } from '../ui/EditorialMotifs';

interface CareerMatchCardProps {
  job: TopMatchedJob;
  viewMode: MatchViewMode;
  isExpanded: boolean;
  coreSkills: CandidateSkillItem[];
  skillGapsToClose: SkillGapRecommendation[];
  onToggleExpand: (rank: number) => void;
  onExploreLiveJobsForRole: (job: TopMatchedJob) => void;
  onImproveResumeForRole: (roleTitle: string) => void;
}

export const CareerMatchCard: React.FC<CareerMatchCardProps> = ({
  job,
  viewMode,
  isExpanded,
  coreSkills,
  skillGapsToClose,
  onToggleExpand,
  onExploreLiveJobsForRole,
  onImproveResumeForRole,
}) => {
  const qual = getQualificationPresentation(job.qualificationStatus);
  const clampedScore = Math.max(0, Math.min(100, job.matchScore ?? 0));
  const salaryLabel = formatEstimatedSalary(job.estimatedSalaryRange);
  const rankValue = job.rank ?? 0;
  const rankFormatted = String(rankValue).padStart(2, '0');
  const isTopRanked = rankValue === 1;
  const safeMatchingSkills = Array.isArray(job.matchingSkills) ? job.matchingSkills : [];
  const safeGapsToWatch = Array.isArray(job.gapsToWatch) ? job.gapsToWatch : [];

  const meterTone =
    job.qualificationStatus === 'High-Potential Pivot'
      ? 'caution'
      : job.qualificationStatus === 'Strong Fit'
      ? 'forest'
      : 'evergreen';

  const expandedPanelId = `match-details-rank-${rankValue}`;

  const renderExpandedDetails = () => (
    <div
      id={expandedPanelId}
      className="pt-4 mt-4 border-t border-[#E5E2D9] space-y-5 animate-fade-in"
    >
      {/* Why this career matches */}
      <div className="space-y-1.5">
        <h4 className="text-xs font-bold text-[#52606D]">
          Why This Career Matches Your Background
        </h4>
        <p className="text-sm text-[#364454] leading-[1.65]">{job.whyYouQualify}</p>
      </div>

      {/* Resume-Supported Skills + Skill Gaps & Recommendations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#E5E2D9]/80">
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-[#1A2736]">
            Resume-Supported Skills &amp; Experience
          </h4>
          {safeMatchingSkills.length > 0 ? (
            <ul className="space-y-2 text-[13px] text-[#364454]">
              {safeMatchingSkills.map((skill, idx) => {
                const evidence = findSkillEvidence(skill, coreSkills);
                return (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#255A92] shrink-0 mt-0.5" />
                    <div className="space-y-0.5 leading-snug">
                      <span className="font-medium text-[#1A2736]">{skill}</span>
                      {evidence && (
                        <p className="text-xs text-[#52606D] leading-relaxed">
                          {evidence}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[#52606D]">
              Transferable experience from your resume supports this career path.
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-[#1A2736]">
            Skill Gaps &amp; Development Tips
          </h4>
          {safeGapsToWatch.length > 0 ? (
            <ul className="space-y-2 text-[13px] text-[#364454]">
              {safeGapsToWatch.map((gap, idx) => {
                const tip = findGapRecommendation(gap, skillGapsToClose);
                return (
                  <li key={idx} className="flex items-start gap-2">
                    <Target className="w-4 h-4 text-[#A66B20] shrink-0 mt-0.5" />
                    <div className="space-y-0.5 leading-snug">
                      <span className="text-[#1A2736]">{gap}</span>
                      {tip && (
                        <p className="text-xs text-[#52606D] leading-relaxed">
                          Next step: {tip}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex items-start gap-2 text-[13px] text-[#235342]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Your resume already reflects the primary skills for this role.</span>
            </div>
          )}
        </div>
      </div>

      {/* Role Actions */}
      <div className="pt-3 border-t border-[#E5E2D9]/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onExploreLiveJobsForRole(job)}
            className="ar-btn-primary px-4 py-2 text-xs sm:text-sm"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Browse Live Openings</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </button>

          <button
            type="button"
            onClick={() => onImproveResumeForRole(job.jobTitle)}
            className="ar-btn-secondary px-4 py-2 text-xs sm:text-sm"
          >
            <FileEdit className="w-3.5 h-3.5 text-[#255A92]" />
            <span>Tailor My Resume</span>
          </button>
        </div>

        <span className="text-[11px] text-[#52606D]">
          Career direction guide — click Browse Live Openings for current listings
        </span>
      </div>
    </div>
  );

  if (viewMode === 'list') {
    return (
      <article
        className={`ar-paper rounded-xl p-4 sm:p-5 transition-colors ${
          isExpanded ? 'border-[#255A92]/50' : 'hover:border-[#D2CDC0]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Rank, Title, Category, Salary, Skills */}
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono tabular-nums text-xs font-bold text-[#255A92]">
                Rank {rankFormatted}
              </span>
              <span className={`ar-badge ${qual.badgeClass}`}>{qual.label}</span>
              <span className="text-xs font-medium text-[#52606D]">{job.field}</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#1A2736] leading-snug">
              {job.jobTitle}
            </h3>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-[#364454]">
              <span className="font-mono tabular-nums font-semibold text-[#1A2736]">
                {salaryLabel}
              </span>
              {safeMatchingSkills.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#D2CDC0]">
                    ·
                  </span>
                  <span className="text-[#52606D]">
                    <strong className="font-semibold text-[#364454]">
                      Resume skills:
                    </strong>{' '}
                    {safeMatchingSkills.join(' · ')}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: Bearing Score Dial + Independent Expand Toggle */}
          <div className="flex items-center justify-between lg:justify-end gap-5 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E5E2D9]">
            <BearingScoreMeter score={clampedScore} label="Fit" size="sm" tone={meterTone} />

            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={expandedPanelId}
              onClick={() => onToggleExpand(job.rank)}
              className="ar-btn-secondary px-3.5 py-2 text-xs"
            >
              <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#52606D]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#52606D]" />
              )}
            </button>
          </div>
        </div>

        {isExpanded && renderExpandedDetails()}
      </article>
    );
  }

  // Default: Editorial 2-column responsive desktop card grid
  return (
    <article
      className={`ar-paper rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors ${
        isExpanded
          ? 'border-[#255A92]/60'
          : isTopRanked
          ? 'border-[#C4A97C] bg-[#FFFFFF]'
          : 'hover:border-[#D2CDC0]'
      }`}
    >
      <div className="space-y-4">
        {/* Top Row: Ranking Folio + Alignment Status + Bearing Score Dial */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`font-mono tabular-nums text-xs font-bold ${
                  isTopRanked ? 'text-[#A66B20]' : 'text-[#52606D]'
                }`}
              >
                Rank {rankFormatted}
              </span>
              <span className={`ar-badge ${qual.badgeClass}`}>{qual.label}</span>
            </div>
            <div className="text-xs font-medium text-[#52606D]">{job.field}</div>
          </div>

          <BearingScoreMeter score={clampedScore} size="md" tone={meterTone} />
        </div>

        {/* Career Title & Estimated Compensation Range */}
        <div className="space-y-1.5">
          <h3 className="text-lg sm:text-[19px] font-bold text-[#1A2736] leading-snug">
            {job.jobTitle}
          </h3>
          <div className="text-xs sm:text-[13px] font-mono tabular-nums font-semibold text-[#255A92]">
            {salaryLabel}
          </div>
        </div>

        {/* Relevant Resume-Supported Skills */}
        <div className="pt-3 border-t border-[#E5E2D9] space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52606D]">
            Resume-supported skills
          </div>
          {safeMatchingSkills.length > 0 ? (
            <p className="text-xs sm:text-[13px] text-[#364454] leading-relaxed">
              {safeMatchingSkills.join(' · ')}
            </p>
          ) : (
            <p className="text-xs text-[#52606D]">
              Transferable foundation aligned with this role
            </p>
          )}
        </div>
      </div>

      {/* Expand / Collapse Footer Control */}
      <div className="pt-4 mt-4 border-t border-[#E5E2D9] flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={expandedPanelId}
          onClick={() => onToggleExpand(job.rank)}
          className="ar-link inline-flex items-center gap-1.5 text-xs sm:text-sm"
        >
          <span>{isExpanded ? 'Hide match details' : 'View match details'}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {!isExpanded && (
          <button
            type="button"
            onClick={() => onExploreLiveJobsForRole(job)}
            className="text-xs font-semibold text-[#52606D] hover:text-[#255A92] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Live openings</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>

      {isExpanded && renderExpandedDetails()}
    </article>
  );
};
