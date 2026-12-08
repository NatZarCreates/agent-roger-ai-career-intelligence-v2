import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileEdit,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  CAREER_STAGE_LABELS,
  CareerDiscoveryProfile,
  CareerStage,
} from '../../types/career';
import {
  QualFilter,
  deriveRogersInsight,
  getConciseOverviewSummary,
} from './discoveryHelpers';
import {
  BearingScoreMeter,
  CompassBearingIllustration,
  LayeredPaperFrame,
  RogerEditorialNote,
} from '../ui/EditorialMotifs';

interface CareerOverviewCardProps {
  discovery: CareerDiscoveryProfile;
  careerStage: CareerStage;
  interestedFields: string[];
  openToExploring: boolean;
  targetRoleFocus: string;
  highestFitScore: number | null;
  topMatchTitle: string;
  highAlignmentCount: number;
  strongFitCount: number;
  showResumeEditor: boolean;
  isSaving: boolean;
  justSaved: boolean;
  isSignedIn: boolean;
  onToggleResumeEditor: () => void;
  onOpenCustomizeProfile: () => void;
  onSaveDiscovery: () => void;
  onImproveResume: () => void;
  onMetricSelectMatches: (filter: QualFilter) => void;
  onMetricSelectPaths: () => void;
  onMetricSelectSkills: () => void;
}

export const CareerOverviewCard: React.FC<CareerOverviewCardProps> = ({
  discovery,
  careerStage,
  interestedFields,
  openToExploring,
  targetRoleFocus,
  highestFitScore,
  topMatchTitle,
  highAlignmentCount,
  strongFitCount,
  showResumeEditor,
  isSaving,
  justSaved,
  isSignedIn,
  onToggleResumeEditor,
  onOpenCustomizeProfile,
  onSaveDiscovery,
  onImproveResume,
  onMetricSelectMatches,
  onMetricSelectPaths,
  onMetricSelectSkills,
}) => {
  const [showFullSummary, setShowFullSummary] = useState(false);

  const { shortText, hasMore } = getConciseOverviewSummary(discovery.executiveOverview);
  const rogersInsight = deriveRogersInsight(discovery);

  const targetFieldsSummary = openToExploring
    ? 'Open to all matching fields'
    : interestedFields.length > 0
    ? interestedFields.join(', ')
    : 'Auto-matched from your resume';

  const safePaths = Array.isArray(discovery.careerPathComparisons)
    ? discovery.careerPathComparisons
    : [];
  const safeTopJobs = Array.isArray(discovery.topMatchedJobs)
    ? discovery.topMatchedJobs
    : [];
  const safeCoreSkills = Array.isArray(discovery.coreSkills) ? discovery.coreSkills : [];
  const safeSkillGaps = Array.isArray(discovery.skillGapsToClose)
    ? discovery.skillGapsToClose
    : [];

  const bestTrack = [...safePaths].sort(
    (a, b) => (b.readinessScore ?? 0) - (a.readinessScore ?? 0)
  )[0];

  return (
    <section aria-labelledby="career-matches-heading" className="space-y-6">
      {/* Top Editorial Bar directly on Warm Ivory: Headline + Action Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#D2CDC0]/80">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#255A92]">
            Career Intelligence Brief
          </div>
          <h1
            id="career-matches-heading"
            className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-medium text-[#1A2736] tracking-tight leading-[1.12]"
          >
            A clearer picture of{' '}
            <em className="italic font-normal text-[#255A92]">your possibilities.</em>
          </h1>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleResumeEditor}
            className="ar-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            <FileEdit className="w-4 h-4 text-[#255A92]" />
            <span>{showResumeEditor ? 'Hide Resume Box' : 'Update Resume'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomizeProfile}
            className="ar-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#255A92]" />
            <span>Customize Fields</span>
          </button>

          <button
            type="button"
            onClick={onSaveDiscovery}
            disabled={isSaving || justSaved}
            className="ar-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            {justSaved ? (
              <CheckCircle2 className="w-4 h-4 text-[#235342]" />
            ) : (
              <Bookmark className="w-4 h-4 text-[#255A92]" />
            )}
            <span>
              {justSaved
                ? 'Saved to Account'
                : isSaving
                ? 'Saving...'
                : isSignedIn
                ? 'Save Analysis'
                : 'Sign In to Save'}
            </span>
          </button>

          <button
            type="button"
            onClick={onImproveResume}
            className="ar-btn-primary px-4 py-2 text-xs sm:text-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Improve My Resume</span>
          </button>
        </div>
      </div>

      {/* Main White Layered Brief Sheet (Ivory/White dominant, Cartographic Compass Motif, Hairline Metric Ledger) */}
      <LayeredPaperFrame>
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left 7 cols: Narrative Brief + Subtle Compass Bearing + Soft Blue Roger's Insight */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-[2px] bg-[#C4A97C] shrink-0" />
                    <span className="text-[11px] font-mono tabular-nums text-[#52606D]">
                      Analyzed {new Date(discovery.generatedAt).toLocaleDateString()} ·{' '}
                      {discovery.experienceLevel} ({discovery.estimatedYearsExperience})
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#1A2736] tracking-tight leading-snug">
                    {discovery.headline}
                  </h2>
                </div>

                <CompassBearingIllustration
                  darkSurface={false}
                  className="hidden sm:block w-16 h-16 shrink-0"
                />
              </div>

              <p className="text-[15px] text-[#364454] leading-[1.68]">{shortText}</p>

              {hasMore && (
                <div>
                  <button
                    type="button"
                    aria-expanded={showFullSummary}
                    onClick={() => setShowFullSummary((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#255A92] hover:text-[#1A2736] transition-colors cursor-pointer py-0.5"
                  >
                    <span>
                      {showFullSummary
                        ? 'Hide full professional summary'
                        : 'Read full professional summary'}
                    </span>
                    {showFullSummary ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {showFullSummary && (
                    <div className="mt-3 pt-3.5 border-t border-[#E5E2D9] text-sm text-[#364454] leading-[1.7] space-y-1.5 animate-fade-in">
                      <div className="text-xs font-semibold text-[#1D4672]">
                        Full Professional Summary
                      </div>
                      <p>{discovery.executiveOverview}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <RogerEditorialNote tone="sage" label="Roger's insight">
              {rogersInsight}
            </RogerEditorialNote>
          </div>

          {/* Right 5 cols: Open Hairline-Divided Metric Ledger & Preference Comparison (No Nested Boxes) */}
          <div className="lg:col-span-5 lg:border-l lg:border-[#E5E2D9] lg:pl-7 pt-5 lg:pt-0 border-t lg:border-t-0 border-[#E5E2D9] flex flex-col justify-between gap-5">
            {/* Distinction between User Preferences and AI-Assessed Seniority */}
            <div className="space-y-1.5 pb-4 border-b border-[#E5E2D9] text-xs text-[#52606D]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span>
                  <strong className="font-semibold text-[#1A2736]">Your preference:</strong>{' '}
                  {CAREER_STAGE_LABELS[careerStage].label}
                </span>
                <span className="text-[#255A92] font-semibold">{targetFieldsSummary}</span>
              </div>
              <div>
                <strong className="font-semibold text-[#1A2736]">
                  Assessed from resume:
                </strong>{' '}
                {discovery.experienceLevel} ({discovery.estimatedYearsExperience})
                {targetRoleFocus ? ` · Focus: ${targetRoleFocus}` : ''}
              </div>
            </div>

            {/* 2x2 Hairline Ledger Metrics */}
            <div className="grid grid-cols-2 flex-1">
              <button
                type="button"
                onClick={() => onMetricSelectMatches('ALL')}
                className="text-left group cursor-pointer pr-4 pb-4 hover:bg-[#FAF8F4]/90 transition-colors space-y-2 border-b border-r border-[#E5E2D9]"
              >
                <div className="text-[11px] font-semibold text-[#52606D] group-hover:text-[#1A2736]">
                  Highest Career Fit
                </div>
                <div>
                  {highestFitScore !== null ? (
                    <BearingScoreMeter score={highestFitScore} size="sm" tone="evergreen" />
                  ) : (
                    <span className="text-xl font-extrabold font-mono text-[#1A2736]">—</span>
                  )}
                </div>
                <div className="text-xs font-medium text-[#1A2736] leading-snug line-clamp-2">
                  {topMatchTitle || 'Top matched role'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onMetricSelectMatches(
                    highAlignmentCount > 0 ? 'Automatically Qualified' : 'ALL'
                  )
                }
                className="text-left group cursor-pointer pl-4 pb-4 hover:bg-[#FAF8F4]/90 transition-colors flex flex-col justify-between border-b border-[#E5E2D9]"
              >
                <div className="text-[11px] font-semibold text-[#52606D] group-hover:text-[#1A2736]">
                  Total Career Matches
                </div>
                <div className="text-2xl sm:text-[28px] font-extrabold font-mono tabular-nums text-[#255A92] my-1 leading-none">
                  {safeTopJobs.length}
                </div>
                <div className="text-[11px] text-[#52606D] leading-snug">
                  {highAlignmentCount} high alignment · {strongFitCount} strong fit
                </div>
              </button>

              <button
                type="button"
                onClick={onMetricSelectPaths}
                className="text-left group cursor-pointer pr-4 pt-4 hover:bg-[#FAF8F4]/90 transition-colors flex flex-col justify-between border-r border-[#E5E2D9]"
              >
                <div className="text-[11px] font-semibold text-[#52606D] group-hover:text-[#1A2736]">
                  Career Paths Compared
                </div>
                <div className="text-2xl sm:text-[28px] font-extrabold font-mono tabular-nums text-[#1A2736] my-1 leading-none">
                  {safePaths.length}
                </div>
                <div className="text-[11px] text-[#52606D] leading-snug">
                  {bestTrack ? `Top: ${bestTrack.field}` : 'View comparison'}
                </div>
              </button>

              <button
                type="button"
                onClick={onMetricSelectSkills}
                className="text-left group cursor-pointer pl-4 pt-4 hover:bg-[#FAF8F4]/90 transition-colors flex flex-col justify-between"
              >
                <div className="text-[11px] font-semibold text-[#52606D] group-hover:text-[#1A2736]">
                  Resume-Supported Skills
                </div>
                <div className="text-2xl sm:text-[28px] font-extrabold font-mono tabular-nums text-[#255A92] my-1 leading-none">
                  {safeCoreSkills.length}
                </div>
                <div className="text-[11px] text-[#52606D] leading-snug">
                  {safeSkillGaps.length} growth{' '}
                  {safeSkillGaps.length === 1 ? 'area' : 'areas'} noted
                </div>
              </button>
            </div>
          </div>
        </div>
      </LayeredPaperFrame>
    </section>
  );
};
