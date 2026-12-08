import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileEdit,
  FolderGit2,
  Layers,
  Search,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import {
  CandidateSkillItem,
  CareerDiscoveryProfile,
  TopMatchedJob,
} from '../../types/career';
import {
  SkillSourceContext,
  buildEnrichedGrowthOpportunities,
  buildEnrichedSkills,
  buildSkillsToCareerAlignment,
  deriveSkillsInsight,
} from './skillsGrowthHelpers';
import { GrowthRingsIllustration } from '../ui/EditorialMotifs';

interface SkillsGrowthSectionProps {
  discovery: CareerDiscoveryProfile;
  onOpenCustomizeProfile: () => void;
  onExploreLiveJobsForField: (field: string) => void;
  onExploreLiveJobsForRole: (job: TopMatchedJob) => void;
  onImproveResumeForRole: (roleTitle?: string) => void;
}

type CategoryFilter = 'ALL' | CandidateSkillItem['category'];

function getSourceIcon(context: SkillSourceContext): React.ComponentType<{ className?: string }> {
  switch (context) {
    case 'academic':
      return BookOpen;
    case 'project':
      return FolderGit2;
    case 'professional':
      return Briefcase;
    case 'transferable':
      return Compass;
    default:
      return Layers;
  }
}

export const SkillsGrowthSection: React.FC<SkillsGrowthSectionProps> = ({
  discovery,
  onOpenCustomizeProfile,
  onExploreLiveJobsForField,
  onExploreLiveJobsForRole,
  onImproveResumeForRole,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [expandedSkills, setExpandedSkills] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCategoryFilter('ALL');
    setExpandedSkills({});
  }, [discovery.id]);

  const enrichedSkills = useMemo(() => buildEnrichedSkills(discovery), [discovery]);
  const enrichedGaps = useMemo(
    () => buildEnrichedGrowthOpportunities(discovery),
    [discovery]
  );
  const alignment = useMemo(
    () => buildSkillsToCareerAlignment(discovery),
    [discovery]
  );
  const rogersInsight = useMemo(() => deriveSkillsInsight(discovery), [discovery]);

  const availableCategories = useMemo(() => {
    const counts = new Map<CandidateSkillItem['category'], number>();
    for (const item of enrichedSkills) {
      counts.set(item.skill.category, (counts.get(item.skill.category) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({
      category,
      count,
    }));
  }, [enrichedSkills]);

  useEffect(() => {
    if (
      categoryFilter !== 'ALL' &&
      !availableCategories.some((c) => c.category === categoryFilter)
    ) {
      setCategoryFilter('ALL');
    }
  }, [availableCategories, categoryFilter]);

  const filteredSkills = useMemo(() => {
    if (categoryFilter === 'ALL') return enrichedSkills;
    return enrichedSkills.filter((item) => item.skill.category === categoryFilter);
  }, [enrichedSkills, categoryFilter]);

  const transferableList = useMemo(
    () => (Array.isArray(discovery.transferableStrengths) ? discovery.transferableStrengths : []),
    [discovery.transferableStrengths]
  );

  const skillGapsList = useMemo(
    () => (Array.isArray(discovery.skillGapsToClose) ? discovery.skillGapsToClose : []),
    [discovery.skillGapsToClose]
  );

  const careerPathsList = useMemo(
    () => (Array.isArray(discovery.careerPathComparisons) ? discovery.careerPathComparisons : []),
    [discovery.careerPathComparisons]
  );

  const topMatchedJobsList = useMemo(
    () => (Array.isArray(discovery.topMatchedJobs) ? discovery.topMatchedJobs : []),
    [discovery.topMatchedJobs]
  );

  const highPriorityGapCount = useMemo(
    () => skillGapsList.filter((g) => g.priority === 'High').length,
    [skillGapsList]
  );

  const transferableFieldCount = useMemo(() => {
    const fields = new Set(
      transferableList.flatMap((t) => (Array.isArray(t.applicableFields) ? t.applicableFields : []))
    );
    return fields.size;
  }, [transferableList]);

  const professionalCount = useMemo(
    () =>
      enrichedSkills.filter((s) => s.classification.sourceContext === 'professional')
        .length,
    [enrichedSkills]
  );

  const academicOrProjectCount = useMemo(
    () =>
      enrichedSkills.filter(
        (s) =>
          s.classification.sourceContext === 'academic' ||
          s.classification.sourceContext === 'project'
      ).length,
    [enrichedSkills]
  );

  const handleToggleSkill = (key: string) => {
    setExpandedSkills((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const allVisibleExpanded =
    filteredSkills.length > 0 &&
    filteredSkills.every((item) => Boolean(expandedSkills[item.id]));

  const handleToggleAllVisible = () => {
    if (filteredSkills.length === 0) return;
    setExpandedSkills((prev) => {
      const next = { ...prev };
      const targetState = !allVisibleExpanded;
      filteredSkills.forEach((item) => {
        next[item.id] = targetState;
      });
      return next;
    });
  };

  return (
    <div className="space-y-9">
      {/* ====================================================================
          1. SKILLS OVERVIEW (Open Ivory Masthead + Pale-Sage Growth Balance)
         ==================================================================== */}
      <section
        aria-labelledby="skills-overview-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
      >
        {/* Left 7 cols: Open Ivory Editorial Header & Hairline Metrics */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-1">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#255A92]">
                Skills &amp; Growth Inventory
              </span>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onOpenCustomizeProfile}
                  className="ar-btn-secondary px-3.5 py-2 text-xs whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#255A92]" />
                  <span>Customize Fields</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onImproveResumeForRole(topMatchedJobsList[0]?.jobTitle)
                  }
                  className="ar-btn-primary px-4 py-2 text-xs whitespace-nowrap"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>Strengthen Resume</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-w-2xl">
              <h2
                id="skills-overview-heading"
                className="font-editorial text-3xl sm:text-[38px] font-medium text-[#1A2736] tracking-tight leading-[1.12]"
              >
                Build on what you know.{' '}
                <em className="italic font-normal text-[#255A92]">
                  Grow into what&apos;s next.
                </em>
              </h2>
              <p className="text-[15px] text-[#364454] leading-[1.65]">
                This inventory organizes the skills, transferable strengths, and growth opportunities drawn directly from your submitted resume—distinguishing demonstrated experience from introductory or academic familiarity.
              </p>
            </div>
          </div>

          {/* Hairline 4-Metric Strip directly on warm ivory */}
          <div className="pt-5 border-t border-[#D2CDC0] grid grid-cols-2 sm:grid-cols-4 gap-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52606D]">
                Supported Skills
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#1A2736] mt-1 leading-none">
                {enrichedSkills.length}
              </div>
              <div className="text-xs text-[#52606D] mt-1.5">
                Across {availableCategories.length}{' '}
                {availableCategories.length === 1 ? 'category' : 'categories'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52606D]">
                Transferable
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#255A92] mt-1 leading-none">
                {transferableList.length}
              </div>
              <div className="text-xs text-[#52606D] mt-1.5">
                {transferableFieldCount > 0
                  ? `${transferableFieldCount} fields`
                  : 'Cross-industry'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52606D]">
                Growth Areas
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#A66B20] mt-1 leading-none">
                {skillGapsList.length}
              </div>
              <div className="text-xs text-[#52606D] mt-1.5">
                {highPriorityGapCount > 0
                  ? `${highPriorityGapCount} high-priority`
                  : 'Actionable focus'}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52606D]">
                {professionalCount > 0 || academicOrProjectCount > 0
                  ? 'Explicit Context'
                  : 'Paths Compared'}
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#1A2736] mt-1 leading-none">
                {professionalCount > 0 || academicOrProjectCount > 0
                  ? `${professionalCount}/${academicOrProjectCount}`
                  : `${careerPathsList.length}`}
              </div>
              <div className="text-xs text-[#52606D] mt-1.5">
                {professionalCount > 0 || academicOrProjectCount > 0
                  ? `${professionalCount} work · ${academicOrProjectCount} acad/proj`
                  : 'Tracks evaluated'}
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Soft Blue Growth Rings + Roger's Insight */}
        <div className="lg:col-span-5 rounded-2xl bg-[#EAF1F8]/75 border border-[#C5D7EA] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-4 border-b border-[#C5D7EA]/80 pb-4">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#1D4672]">
                Capability Horizon
              </div>
              <p className="text-xs text-[#364454] leading-relaxed">
                Core demonstrated skills sit at the center; outer rings highlight emerging career leverage.
              </p>
            </div>
            <GrowthRingsIllustration className="w-20 h-20 shrink-0" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D4672]">
              <Compass className="w-4 h-4 text-[#255A92] shrink-0" />
              <span>Roger&apos;s insight</span>
            </div>
            <p className="text-sm text-[#1A2736] leading-relaxed">{rogersInsight}</p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. RESUME-SUPPORTED SKILLS LEDGER & FOREST TRANSFERABLE STRENGTHS FOLIO
         ==================================================================== */}
      <section
        aria-labelledby="resume-skills-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left Column (7 cols): Tactile Paper Resume-Supported Skills Ledger */}
        <div className="lg:col-span-7 ar-paper p-6 space-y-5">
          <div className="space-y-4 pb-4 border-b border-[#E5E2D9]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h3
                  id="resume-skills-heading"
                  className="text-lg font-bold text-[#1A2736] tracking-tight flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#255A92] shrink-0" />
                  <span>Resume-Supported Skills</span>
                </h3>
                <p className="text-xs sm:text-[13px] text-[#52606D] mt-1 leading-relaxed">
                  Supported by your submitted resume text (not independently certified). Select any skill to inspect supporting evidence and role alignment.
                </p>
              </div>

              {filteredSkills.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleAllVisible}
                  className="ar-link text-xs whitespace-nowrap shrink-0 self-start"
                >
                  {allVisibleExpanded ? 'Collapse all evidence' : 'Expand all evidence'}
                </button>
              )}
            </div>

            {/* Category Filter Bar */}
            {availableCategories.length > 0 && (
              <div
                role="group"
                aria-label="Filter skills by category"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl"
              >
                <button
                  type="button"
                  onClick={() => setCategoryFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === 'ALL'
                      ? 'bg-[#255A92] text-white'
                      : 'text-[#52606D] hover:text-[#1A2736] hover:bg-white'
                  }`}
                >
                  All ({enrichedSkills.length})
                </button>
                {availableCategories.map(({ category, count }) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setCategoryFilter(category)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      categoryFilter === category
                        ? 'bg-[#255A92] text-white'
                        : 'text-[#52606D] hover:text-[#1A2736] hover:bg-white'
                    }`}
                  >
                    {category} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredSkills.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[#52606D]">
                No resume-supported skills were extracted for this selection.
              </p>
              {categoryFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter('ALL')}
                  className="ar-btn-secondary px-3.5 py-1.5 text-xs"
                >
                  Show all skills
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#E5E2D9]">
              {filteredSkills.map((item) => {
                const key = item.id;
                const isExpanded = Boolean(expandedSkills[key]);
                const hasExplicitContext =
                  item.classification.sourceContext !== 'unspecified' &&
                  Boolean(item.classification.sourceLabel);
                const SourceIcon = getSourceIcon(item.classification.sourceContext);

                const depthBadgeText =
                  item.classification.sourceContext === 'academic'
                    ? 'Academic familiarity'
                    : item.classification.sourceContext === 'project'
                    ? `Project · ${item.skill.proficiency}`
                    : item.skill.proficiency;

                const depthTextColor =
                  item.classification.sourceContext === 'academic' ||
                  item.skill.proficiency === 'Familiar'
                    ? 'text-[#52606D]'
                    : item.skill.proficiency === 'Expert'
                    ? 'text-[#235342]'
                    : 'text-[#255A92]';

                return (
                  <div key={key} className="py-3.5 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => handleToggleSkill(key)}
                      className="w-full text-left flex items-start justify-between gap-4 py-1.5 rounded-lg hover:bg-[#FAF8F4]/90 px-2.5 -mx-2.5 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm sm:text-[15px] font-bold text-[#1A2736]">
                            {item.skill.name}
                          </span>
                          <span className="text-xs text-[#52606D]">
                            {item.skill.category}
                          </span>
                        </div>

                        {(hasExplicitContext ||
                          item.classification.isTransferableAligned ||
                          item.matchedRoles.length > 0) && (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#52606D]">
                            {hasExplicitContext && (
                              <span className="inline-flex items-center gap-1.5 text-[#364454]">
                                <SourceIcon className="w-3.5 h-3.5 text-[#255A92] shrink-0" />
                                <span>{item.classification.sourceLabel}</span>
                              </span>
                            )}
                            {item.classification.isTransferableAligned && (
                              <>
                                {hasExplicitContext && (
                                  <span aria-hidden="true" className="text-[#D2CDC0]">
                                    ·
                                  </span>
                                )}
                                <span className="text-[#235342] font-medium">
                                  Transferable strength link (inferred)
                                </span>
                              </>
                            )}
                            {item.matchedRoles.length > 0 && (
                              <>
                                {(hasExplicitContext ||
                                  item.classification.isTransferableAligned) && (
                                  <span aria-hidden="true" className="text-[#D2CDC0]">
                                    ·
                                  </span>
                                )}
                                <span className="font-mono tabular-nums">
                                  Inferred role fit: {item.matchedRoles.length}{' '}
                                  {item.matchedRoles.length === 1 ? 'match' : 'matches'}
                                </span>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0 pt-0.5">
                        <span className={`text-xs font-semibold ${depthTextColor}`}>
                          {depthBadgeText}
                        </span>
                        <span className="text-[#52606D]">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-2.5 bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-3 animate-fade-in">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#1D4672]">
                            Supporting Resume Evidence (from submitted resume)
                          </div>
                          <p className="text-xs sm:text-[13px] text-[#1A2736] leading-relaxed">
                            {item.skill.evidence || 'Listed in submitted resume without additional context.'}
                          </p>
                          <p className="text-[11px] text-[#52606D]">
                            {item.classification.proficiencyNote} · Based solely on submitted resume text.
                          </p>
                        </div>

                        {item.matchedRoles.length > 0 && (
                          <div className="pt-2.5 border-t border-[#E5E2D9] space-y-1.5">
                            <div className="text-xs font-semibold text-[#52606D]">
                              Associated Career Matches (inferred from role analysis)
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                              {item.matchedRoles.map((job) => (
                                <button
                                  key={job.rank}
                                  type="button"
                                  onClick={() => onExploreLiveJobsForRole(job)}
                                  className="ar-link inline-flex items-center gap-1 text-xs"
                                >
                                  <span>
                                    #{job.rank} {job.jobTitle}
                                  </span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Deep Forest Anchor — Transferable Strengths Folio */}
        <aside className="lg:col-span-5 ar-forest-anchor p-6 space-y-5">
          <div className="pb-4 border-b border-white/15 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C4A97C]">
              Cross-Field Leverage
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C4A97C] shrink-0" />
              <span>Transferable Strengths</span>
            </h3>
            <p className="text-xs sm:text-[13px] text-[#DCE7F3]/80 leading-relaxed">
              Broader capabilities from your background that carry value across multiple roles and industries.
            </p>
          </div>

          {transferableList.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#DCE7F3]/80 py-3">
              No cross-field transferable strengths were itemized in this analysis.
            </p>
          ) : (
            <div className="divide-y divide-white/12">
              {transferableList.map((item, idx) => {
                const fields = Array.isArray(item.applicableFields)
                  ? item.applicableFields
                  : [];
                return (
                  <div key={idx} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#C4A97C] shrink-0 mt-0.5" />
                      <div className="text-sm font-bold text-white leading-snug">
                        {item.strength}
                      </div>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#DCE7F3]/85 leading-relaxed pl-6">
                      {item.explanation}
                    </p>
                    {fields.length > 0 && (
                      <div className="text-xs text-[#C4A97C] font-medium pl-6">
                        Applicable fields (inferred): {fields.join(' · ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </section>

      {/* ====================================================================
          3. GROWTH OPPORTUNITIES ("Where to grow next")
         ==================================================================== */}
      <section aria-labelledby="growth-opportunities-heading" className="space-y-4">
        <div className="border-b border-[#D2CDC0]/80 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3
              id="growth-opportunities-heading"
              className="text-xl font-bold text-[#1A2736] tracking-tight flex items-center gap-2"
            >
              <Target className="w-5 h-5 text-[#A66B20] shrink-0" />
              <span>Where to grow next</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#52606D] mt-0.5">
              Constructive skill and experience areas to build next—pairing existing strengths with practical steps toward broader roles.
            </p>
          </div>
        </div>

        {enrichedGaps.length === 0 ? (
          <div className="ar-paper p-6 text-sm text-[#52606D]">
            No specific development gaps were flagged in this analysis. You can refine your target fields to evaluate skills for new career tracks.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {enrichedGaps.map(({ gap, relatedRoles, relatedPaths }, idx) => (
              <article
                key={idx}
                className="ar-paper p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#A66B20]">
                        <span>Development Focus</span>
                        <span aria-hidden="true" className="text-[#D2CDC0]">
                          ·
                        </span>
                        <span>{gap.priority} Priority</span>
                      </div>
                      <h4 className="text-base font-bold text-[#1A2736] leading-snug">
                        {gap.skill}
                      </h4>
                    </div>

                    <span className="ar-badge ar-badge-caution shrink-0">
                      Growth Area
                    </span>
                  </div>

                  {gap.impact && (
                    <p className="text-xs sm:text-[13px] text-[#364454] leading-relaxed">
                      <strong className="font-semibold text-[#1A2736]">
                        Why it helps:
                      </strong>{' '}
                      {gap.impact}
                    </p>
                  )}

                  <div className="bg-[#FBF5EB]/70 border border-[#E9D6B6] rounded-xl p-3.5 space-y-1">
                    <div className="text-xs font-semibold text-[#A66B20]">
                      Recommended next step
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#1A2736] leading-relaxed">
                      {gap.howToClose}
                    </p>
                  </div>
                </div>

                {/* Relevant Career Opportunities / Paths when available */}
                <div className="pt-3 border-t border-[#E5E2D9] space-y-2">
                  {(relatedRoles.length > 0 || relatedPaths.length > 0) ? (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#52606D]">
                        Potential role &amp; path alignment (inferred from analysis)
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        {relatedRoles.slice(0, 3).map((job) => (
                          <button
                            key={job.rank}
                            type="button"
                            onClick={() => onExploreLiveJobsForRole(job)}
                            className="ar-link inline-flex items-center gap-1 text-xs"
                          >
                            <span>{job.jobTitle}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ))}
                        {relatedPaths.slice(0, 2).map((path) => (
                          <button
                            key={path.field}
                            type="button"
                            onClick={() => onExploreLiveJobsForField(path.field)}
                            className="ar-link inline-flex items-center gap-1 text-xs"
                          >
                            <span>{path.field}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#52606D]">
                        General profile strengthening
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onImproveResumeForRole(
                            topMatchedJobsList[0]?.jobTitle
                          )
                        }
                        className="ar-link inline-flex items-center gap-1 text-xs"
                      >
                        <span>Tailor resume highlights</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ====================================================================
          4. SKILLS-TO-CAREER ALIGNMENT (Rendered only when mapping data exists)
         ==================================================================== */}
      {alignment.hasSufficientMapping && (
        <section
          aria-labelledby="skills-alignment-heading"
          className="ar-paper overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-[#E5E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3
                id="skills-alignment-heading"
                className="text-lg font-bold text-[#1A2736] tracking-tight"
              >
                How Your Skills Align With Evaluated Career Paths
              </h3>
              <p className="text-xs sm:text-sm text-[#52606D] mt-0.5">
                Inferred alignment between your resume-supported skills, transferable strengths, and evaluated career paths.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCustomizeProfile}
              className="ar-link text-xs sm:text-sm self-start sm:self-auto whitespace-nowrap"
            >
              Adjust target fields →
            </button>
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F4] border-b border-[#E5E2D9] text-xs font-semibold text-[#52606D]">
                  <th className="py-3.5 px-6 w-56">Career Path</th>
                  <th className="py-3.5 px-4">Directly Relevant Resume Skills</th>
                  <th className="py-3.5 px-4">Transferable Strengths</th>
                  <th className="py-3.5 px-6 text-right w-40">Explore</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2D9] text-xs sm:text-[13px]">
                {alignment.rows.map((row) => (
                  <tr key={row.path.field} className="hover:bg-[#FAF8F4]/70 transition-colors">
                    <td className="py-4 px-6 align-top">
                      <div className="font-bold text-[#1A2736] leading-snug">
                        {row.path.field}
                      </div>
                      <div className="text-xs text-[#52606D] mt-0.5 font-mono tabular-nums">
                        {row.path.readinessScore}% · {row.path.readinessLabel}
                      </div>
                    </td>

                    <td className="py-4 px-4 align-top space-y-1">
                      {row.directSkills.length > 0 ? (
                        <div className="text-[#1D4672] font-medium leading-relaxed">
                          {row.directSkills.map((s) => s.name).join(' · ')}
                        </div>
                      ) : (
                        <span className="text-[#52606D] block">
                          Not explicitly mapped from resume skills
                        </span>
                      )}
                      {row.additionalMatchedRoleSkills.length > 0 && (
                        <div className="text-xs text-[#52606D] leading-relaxed">
                          Inferred from matched roles:{' '}
                          {row.additionalMatchedRoleSkills.join(' · ')}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 align-top">
                      {row.transferableStrengths.length > 0 ? (
                        <div className="text-[#364454] leading-relaxed">
                          {row.transferableStrengths
                            .map((t) => t.strength)
                            .join(' · ')}
                        </div>
                      ) : (
                        <span className="text-[#52606D]">
                          No cross-field strength mapped directly
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onExploreLiveJobsForField(row.path.field)}
                        className="ar-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Browse openings</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Comparison Cards */}
          <div className="md:hidden divide-y divide-[#E5E2D9]">
            {alignment.rows.map((row) => (
              <div key={row.path.field} className="p-5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-sm text-[#1A2736]">
                    {row.path.field}
                  </div>
                  <div className="text-xs font-mono tabular-nums font-semibold text-[#255A92] shrink-0">
                    {row.path.readinessScore}%
                  </div>
                </div>

                <div className="text-xs space-y-1.5">
                  <div>
                    <span className="font-semibold text-[#1D4672]">
                      Direct resume skills:{' '}
                    </span>
                    <span className="text-[#364454]">
                      {row.directSkills.length > 0
                        ? row.directSkills.map((s) => s.name).join(' · ')
                        : 'Not explicitly mapped from resume skills'}
                    </span>
                  </div>
                  {row.additionalMatchedRoleSkills.length > 0 && (
                    <div>
                      <span className="font-semibold text-[#52606D]">
                        Inferred from matched roles:{' '}
                      </span>
                      <span className="text-[#364454]">
                        {row.additionalMatchedRoleSkills.join(' · ')}
                      </span>
                    </div>
                  )}
                  {row.transferableStrengths.length > 0 && (
                    <div>
                      <span className="font-semibold text-[#1A2736]">
                        Transferable:{' '}
                      </span>
                      <span className="text-[#364454]">
                        {row.transferableStrengths
                          .map((t) => t.strength)
                          .join(' · ')}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onExploreLiveJobsForField(row.path.field)}
                  className="ar-link inline-flex items-center gap-1 text-xs pt-1"
                >
                  <span>Browse {row.path.field} openings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
