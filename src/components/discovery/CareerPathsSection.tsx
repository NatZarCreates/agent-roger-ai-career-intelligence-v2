import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  FileEdit,
  HeartPulse,
  Layers,
  Megaphone,
  Palette,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  CareerDiscoveryProfile,
  TopMatchedJob,
} from '../../types/career';
import {
  CareerPathContext,
  PathCategoryKey,
  buildCareerPathContext,
  derivePathRecommendation,
} from './careerPathHelpers';
import { formatEstimatedSalary } from './discoveryHelpers';
import {
  BearingScoreMeter,
  CartographicAtlasIllustration,
  LayeredPaperFrame,
  RogerEditorialNote,
} from '../ui/EditorialMotifs';

interface CareerPathsSectionProps {
  discovery: CareerDiscoveryProfile;
  onOpenCustomizeProfile: () => void;
  onExploreLiveJobsForField: (field: string) => void;
  onExploreLiveJobsForRole: (job: TopMatchedJob) => void;
  onImproveResumeForRole: (roleTitle?: string) => void;
}

type PathCategoryFilter = 'ALL' | PathCategoryKey;

type RouteStationKind = 'strengths' | 'opportunities' | 'development' | 'horizons';

interface RouteStation {
  id: RouteStationKind;
  eyebrow: string;
  title: string;
  markerTone: 'evergreen' | 'forest' | 'gold' | 'ink';
}

function getFieldIcon(field: string): React.ComponentType<{ className?: string }> {
  const f = (field || '').toLowerCase();
  if (f.includes('software') || f.includes('ai') || f.includes('engineering')) return Code2;
  if (f.includes('data') || f.includes('analytics') || f.includes('finance')) return BarChart3;
  if (f.includes('security') || f.includes('cloud') || f.includes('devops')) return ShieldCheck;
  if (f.includes('design') || f.includes('ux') || f.includes('ui')) return Palette;
  if (f.includes('marketing') || f.includes('growth') || f.includes('sales')) return Megaphone;
  if (f.includes('health') || f.includes('life')) return HeartPulse;
  if (f.includes('hr') || f.includes('people') || f.includes('recruiting') || f.includes('customer')) {
    return Users;
  }
  if (f.includes('legal') || f.includes('compliance')) return Scale;
  if (f.includes('product') || f.includes('consulting') || f.includes('strategy')) return Compass;
  if (f.includes('operations') || f.includes('project')) return Layers;
  return Briefcase;
}

function getCategoryDotClasses(key: PathCategoryKey): string {
  if (key === 'direct') return 'bg-[#255A92]';
  if (key === 'transferable') return 'bg-[#1A2736]';
  return 'bg-[#A66B20]';
}

function getCategoryTextClasses(key: PathCategoryKey): string {
  if (key === 'direct') return 'text-[#1D4672]';
  if (key === 'transferable') return 'text-[#1A2736]';
  return 'text-[#A66B20]';
}

export const CareerPathsSection: React.FC<CareerPathsSectionProps> = ({
  discovery,
  onOpenCustomizeProfile,
  onExploreLiveJobsForField,
  onExploreLiveJobsForRole,
  onImproveResumeForRole,
}) => {
  const careerPathComparisons = discovery.careerPathComparisons || [];
  const coreSkills = discovery.coreSkills || [];
  const transferableStrengths = discovery.transferableStrengths || [];
  const topMatchedJobs = discovery.topMatchedJobs || [];
  const skillGapsToClose = discovery.skillGapsToClose || [];

  const pathContexts = useMemo(
    () => careerPathComparisons.map((path) => buildCareerPathContext(path, discovery)),
    [careerPathComparisons, discovery]
  );

  const [categoryFilter, setCategoryFilter] = useState<PathCategoryFilter>('ALL');
  const [selectedField, setSelectedField] = useState<string>(
    pathContexts[0]?.path.field || ''
  );

  useEffect(() => {
    if (pathContexts.length > 0) {
      const stillExists = pathContexts.some((ctx) => ctx.path.field === selectedField);
      if (!stillExists) {
        setSelectedField(pathContexts[0].path.field);
      }
    } else {
      setSelectedField('');
    }
  }, [pathContexts, selectedField]);

  const filteredContexts = useMemo(() => {
    if (categoryFilter === 'ALL') return pathContexts;
    return pathContexts.filter((ctx) => ctx.category.key === categoryFilter);
  }, [pathContexts, categoryFilter]);

  useEffect(() => {
    if (
      filteredContexts.length > 0 &&
      !filteredContexts.some((ctx) => ctx.path.field === selectedField)
    ) {
      setSelectedField(filteredContexts[0].path.field);
    }
  }, [filteredContexts, selectedField]);

  const selectedContext: CareerPathContext | null = useMemo(() => {
    if (pathContexts.length === 0) return null;
    return (
      pathContexts.find((ctx) => ctx.path.field === selectedField) || pathContexts[0]
    );
  }, [pathContexts, selectedField]);

  const directCount = pathContexts.filter((c) => c.category.key === 'direct').length;
  const transferableCount = pathContexts.filter(
    (c) => c.category.key === 'transferable'
  ).length;
  const transitionCount = pathContexts.filter(
    (c) => c.category.key === 'transition'
  ).length;

  const bestPath = useMemo(() => {
    if (pathContexts.length === 0) return null;
    return [...pathContexts].sort(
      (a, b) => b.path.readinessScore - a.path.readinessScore
    )[0];
  }, [pathContexts]);

  const transferableFieldCoverage = useMemo(() => {
    const fields = new Set(transferableStrengths.flatMap((t) => t.applicableFields || []));
    return fields.size;
  }, [transferableStrengths]);

  const recommendationText = useMemo(
    () => derivePathRecommendation(discovery),
    [discovery]
  );

  // Build route waypoints strictly from evidence present for the selected career track
  const routeStations: RouteStation[] = useMemo(() => {
    if (!selectedContext) return [];
    const stations: RouteStation[] = [];

    const hasStrengthsEvidence =
      Boolean(selectedContext.path.topAdvantage?.trim()) ||
      selectedContext.relevantTransferableStrengths.length > 0 ||
      selectedContext.relevantCoreSkills.length > 0;

    if (hasStrengthsEvidence) {
      stations.push({
        id: 'strengths',
        eyebrow: 'Existing Strengths',
        title: `Where Your Background Already Supports ${selectedContext.path.field}`,
        markerTone: 'evergreen',
      });
    }

    if (selectedContext.currentOpportunities.length > 0) {
      stations.push({
        id: 'opportunities',
        eyebrow: 'Potential Career Opportunities · Immediate Alignment',
        title: 'Roles Aligned With Your Present Resume',
        markerTone: 'forest',
      });
    }

    const hasDevelopmentEvidence =
      Boolean(selectedContext.path.primaryGap?.trim()) ||
      selectedContext.developmentActions.length > 0;

    if (hasDevelopmentEvidence) {
      stations.push({
        id: 'development',
        eyebrow: 'Development Areas',
        title: 'Skills & Experience to Strengthen',
        markerTone: 'gold',
      });
    }

    if (
      selectedContext.nextStepOpportunities.length > 0 ||
      selectedContext.longerTermOpportunities.length > 0
    ) {
      stations.push({
        id: 'horizons',
        eyebrow: 'Potential Career Opportunities · Next-Step & Pivot Horizons',
        title: 'Adjacent & Longer-Term Role Possibilities',
        markerTone: 'ink',
      });
    }

    return stations;
  }, [selectedContext]);

  if (pathContexts.length === 0) {
    return (
      <section aria-labelledby="career-paths-empty-heading" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-6 border-b border-[#D2CDC0]/80">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#255A92]">
              Career Atlas · Trajectory &amp; Mobility
            </div>
            <h2
              id="career-paths-empty-heading"
              className="font-editorial text-3xl sm:text-[38px] font-medium text-[#1A2736] tracking-tight leading-[1.13]"
            >
              A career doesn&apos;t have to follow{' '}
              <em className="italic font-normal text-[#255A92]">a straight line.</em>
            </h2>
            <p className="text-[15px] text-[#364454] leading-[1.65] max-w-xl">
              No career path comparisons were returned for this analysis yet. Select target fields or open cross-domain discovery to map direct, transferable, and pivot routes.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenCustomizeProfile}
                className="ar-btn-primary px-5 py-2.5 text-sm whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Compare Different Fields</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center">
            <CartographicAtlasIllustration className="w-full max-w-[330px] h-auto" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-9">
      {/* ====================================================================
          1. ASYMMETRICAL EDITORIAL ATLAS HEADER + WHITE BRIEF LEDGER
         ==================================================================== */}
      <section aria-labelledby="career-paths-heading" className="space-y-6">
        {/* Open Warm-Ivory Asymmetrical Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center pb-6 border-b border-[#D2CDC0]/80">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#255A92]">
              Career Atlas · Trajectory &amp; Mobility
            </div>
            <h2
              id="career-paths-heading"
              className="font-editorial text-3xl sm:text-4xl lg:text-[40px] font-medium text-[#1A2736] tracking-tight leading-[1.12]"
            >
              A career doesn&apos;t have to follow{' '}
              <em className="italic font-normal text-[#255A92]">a straight line.</em>
            </h2>
            <p className="text-[15px] text-[#364454] leading-[1.68] max-w-2xl">
              Drawing on your {(discovery.experienceLevel || 'resume').toLowerCase()} background
              {discovery.estimatedYearsExperience
                ? ` (${discovery.estimatedYearsExperience})`
                : ''}
              , {coreSkills.length} resume-supported skills and {transferableStrengths.length}{' '}
              transferable strengths align directly with core tracks while opening bridgeable adjacent routes.
            </p>
          </div>

          {/* Right Cartographic Atlas Illustration directly on Warm Ivory */}
          <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-3">
            <CartographicAtlasIllustration className="w-full max-w-[330px] h-auto lg:ml-auto" />
            <div className="w-full max-w-[330px] lg:ml-auto flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D2CDC0]/75 text-[11px] text-[#52606D]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#255A92]" />
                  <span>Direct</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#1A2736]" />
                  <span>Transferable</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#A66B20]" />
                  <span>Transition</span>
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenCustomizeProfile}
                className="ar-link inline-flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Compare Fields</span>
              </button>
            </div>
          </div>
        </div>

        {/* Elevated White Sheet: Hairline Metric Ledger + Pale-Blue Recommendation */}
        <LayeredPaperFrame>
          <div className="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4">
              <div className="pr-4 pb-4 sm:pb-0 border-b sm:border-b-0 border-r border-[#E5E2D9]">
                <div className="text-[11px] font-semibold text-[#52606D]">
                  Paths Evaluated
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[#1A2736] mt-1.5 leading-none">
                  {pathContexts.length}
                </div>
                <div className="text-[11px] text-[#52606D] mt-1.5 leading-snug">
                  {directCount} direct · {transferableCount} transfer · {transitionCount} pivot
                </div>
              </div>

              <div className="pl-4 sm:px-4 pb-4 sm:pb-0 border-b sm:border-b-0 sm:border-r border-[#E5E2D9]">
                <div className="text-[11px] font-semibold text-[#52606D]">
                  Top Readiness
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[#255A92] mt-1.5 leading-none">
                  {bestPath ? `${bestPath.path.readinessScore}%` : '—'}
                </div>
                <div className="text-[11px] text-[#52606D] mt-1.5 leading-snug line-clamp-2">
                  {bestPath?.path.field || 'Evaluated track'}
                </div>
              </div>

              <div className="pr-4 pt-4 sm:pt-0 sm:px-4 border-r border-[#E5E2D9]">
                <div className="text-[11px] font-semibold text-[#52606D]">
                  Transferable
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[#1A2736] mt-1.5 leading-none">
                  {transferableStrengths.length}
                </div>
                <div className="text-[11px] text-[#52606D] mt-1.5 leading-snug">
                  {transferableFieldCoverage > 0
                    ? `Across ${transferableFieldCoverage} fields`
                    : 'Cross-industry value'}
                </div>
              </div>

              <div className="pl-4 pt-4 sm:pt-0">
                <div className="text-[11px] font-semibold text-[#52606D]">
                  Matched Roles
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[#255A92] mt-1.5 leading-none">
                  {topMatchedJobs.length}
                </div>
                <div className="text-[11px] text-[#52606D] mt-1.5 leading-snug">
                  {skillGapsToClose.length}{' '}
                  {skillGapsToClose.length === 1 ? 'growth area' : 'growth areas'}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[#E5E2D9] lg:pl-6">
              <RogerEditorialNote tone="sage" label="Roger's recommendation">
                {recommendationText}
              </RogerEditorialNote>
            </div>
          </div>
        </LayeredPaperFrame>
      </section>

      {/* ====================================================================
          2. CAREER ATLAS INDEX (Numbered Editorial Directory)
         ==================================================================== */}
      <section aria-labelledby="explore-paths-heading">
        <LayeredPaperFrame>
          {/* Index Header + Restrained Underline Filter Controls */}
          <div className="px-6 pt-5 pb-0 border-b border-[#E5E2D9] bg-[#FAF8F4]/70">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#255A92]">
                  Career Atlas Index
                </div>
                <h3
                  id="explore-paths-heading"
                  className="text-lg sm:text-xl font-bold text-[#1A2736] tracking-tight mt-0.5"
                >
                  Explore Your Career Directions
                </h3>
                <p className="text-xs sm:text-sm text-[#52606D] mt-0.5">
                  Select a numbered track below to inspect its route waypoints, matched roles, and skills to strengthen.
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter career paths by alignment type"
              className="flex flex-wrap items-center gap-5 -mb-px"
            >
              {(
                [
                  { id: 'ALL' as const, label: `All (${pathContexts.length})` },
                  { id: 'direct' as const, label: `Direct Alignment (${directCount})` },
                  { id: 'transferable' as const, label: `Transferable (${transferableCount})` },
                  { id: 'transition' as const, label: `Career Transition (${transitionCount})` },
                ]
              ).map((f) => {
                const active = categoryFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCategoryFilter(f.id)}
                    aria-pressed={active}
                    className={`pb-3 text-xs sm:text-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#255A92] text-[#1A2736] font-bold'
                        : 'border-transparent text-[#52606D] hover:text-[#1A2736] font-medium'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredContexts.length === 0 ? (
            <div className="p-8 text-center space-y-3 bg-white">
              <p className="text-sm text-[#52606D]">
                No evaluated career paths match this alignment category.
              </p>
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className="ar-btn-primary px-4 py-2 text-xs whitespace-nowrap shrink-0"
              >
                Show All {pathContexts.length} Paths
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E2D9] bg-white">
              {filteredContexts.map((ctx, idx) => {
                const Icon = getFieldIcon(ctx.path.field);
                const isSelected = selectedContext?.path.field === ctx.path.field;
                const indexCode = String(idx + 1).padStart(2, '0');

                return (
                  <button
                    key={ctx.path.field}
                    type="button"
                    onClick={() => setSelectedField(ctx.path.field)}
                    aria-pressed={isSelected}
                    className={`relative w-full text-left px-6 py-4 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EAF1F8]/50'
                        : 'bg-white hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] bg-[#255A92]"
                      />
                    )}

                    {/* Left: Editorial Index Number + Icon + Track Info */}
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div className="flex items-center gap-3 shrink-0 pt-0.5">
                        <span
                          className={`font-mono tabular-nums text-xs font-bold tracking-wider ${
                            isSelected ? 'text-[#255A92]' : 'text-[#52606D]'
                          }`}
                        >
                          {indexCode}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#EAF1F8] text-[#1D4672]'
                              : 'bg-[#FAF8F4] text-[#52606D]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <h4 className="text-[15px] sm:text-base font-bold text-[#1A2736] leading-snug">
                            {ctx.path.field}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${getCategoryTextClasses(
                              ctx.category.key
                            )}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${getCategoryDotClasses(
                                ctx.category.key
                              )}`}
                            />
                            <span>{ctx.category.categoryLabel}</span>
                          </span>
                        </div>

                        {ctx.path.topAdvantage && (
                          <p className="text-xs sm:text-[13px] text-[#364454] leading-relaxed">
                            <span className="font-semibold text-[#1A2736]">Top edge:</span>{' '}
                            {ctx.path.topAdvantage}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right: Readiness Meter Bar + Role Count + Route Action Cue */}
                    <div className="flex items-center justify-between md:justify-end gap-5 pl-11 md:pl-0 shrink-0">
                      <div className="text-left md:text-right space-y-1">
                        <div className="flex items-baseline md:justify-end gap-2">
                          <span className="font-mono tabular-nums text-lg font-extrabold text-[#1A2736] leading-none">
                            {ctx.path.readinessScore}%
                          </span>
                          <span className="text-[11px] font-medium text-[#52606D]">
                            {ctx.path.readinessLabel}
                          </span>
                        </div>
                        <div
                          className="w-28 h-[3px] bg-[#ECE9E1] rounded-full overflow-hidden"
                          role="progressbar"
                          aria-valuenow={ctx.path.readinessScore}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${ctx.path.field} readiness ${ctx.path.readinessScore}%`}
                        >
                          <div
                            className={`h-full rounded-full ${ctx.category.barClass}`}
                            style={{ width: `${ctx.path.readinessScore}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-right min-w-[96px]">
                        <div className="text-[11px] text-[#52606D] font-mono tabular-nums">
                          {ctx.allMatchedRoles.length > 0
                            ? `${ctx.allMatchedRoles.length} matched ${
                                ctx.allMatchedRoles.length === 1 ? 'role' : 'roles'
                              }`
                            : 'Track overview'}
                        </div>
                        <div
                          className={`text-xs font-semibold mt-0.5 ${
                            isSelected ? 'text-[#1D4672]' : 'text-[#255A92]'
                          }`}
                        >
                          {isSelected ? 'Active route ↓' : 'Inspect route →'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </LayeredPaperFrame>
      </section>

      {/* ====================================================================
          3. CARTOGRAPHIC CAREER ROUTE VISUALIZATION (Light Ivory Brief + White Route Sheet)
         ==================================================================== */}
      {selectedContext && (
        <section
          aria-labelledby="selected-roadmap-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in"
        >
          {/* Left Sticky Warm-Ivory Track Coordinate Brief (Light dominant, restrained gold/blue accents) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-[#FAF8F4] border border-[#DDD8CC] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_2px_10px_rgba(26,39,54,0.03)]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E2D9]">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] ${getCategoryTextClasses(
                    selectedContext.category.key
                  )}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${getCategoryDotClasses(
                      selectedContext.category.key
                    )}`}
                  />
                  <span>{selectedContext.category.shortLabel}</span>
                </span>
                <span className="text-[11px] font-mono text-[#52606D]">
                  {selectedContext.path.readinessLabel}
                </span>
              </div>

              <h3
                id="selected-roadmap-heading"
                className="font-editorial text-2xl sm:text-[26px] font-medium text-[#1A2736] leading-snug"
              >
                {selectedContext.path.field}
              </h3>

              <div className="pt-1 flex items-center gap-4">
                <BearingScoreMeter
                  score={selectedContext.path.readinessScore}
                  label="Track Readiness"
                  size="md"
                  darkSurface={false}
                  tone={
                    selectedContext.category.key === 'transition'
                      ? 'caution'
                      : selectedContext.category.key === 'transferable'
                      ? 'forest'
                      : 'evergreen'
                  }
                />
              </div>

              {selectedContext.path.summary && (
                <p className="text-xs sm:text-[13.5px] text-[#364454] leading-[1.68] pt-3 border-t border-[#E5E2D9]">
                  {selectedContext.path.summary}
                </p>
              )}

              {selectedContext.compensationNote && (
                <div className="pt-3 border-t border-[#E5E2D9] space-y-0.5">
                  <div className="text-[11px] font-semibold text-[#52606D]">
                    Matched role compensation range
                  </div>
                  <div className="text-xs font-mono tabular-nums font-semibold text-[#1A2736]">
                    {selectedContext.compensationNote}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#D2CDC0] space-y-2.5">
              <button
                type="button"
                onClick={() => onExploreLiveJobsForField(selectedContext.path.field)}
                className="ar-btn-primary w-full px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  Browse Live {selectedContext.path.field} Openings
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onImproveResumeForRole(
                    selectedContext.allMatchedRoles[0]?.jobTitle ||
                      selectedContext.path.field
                  )
                }
                className="ar-btn-secondary w-full px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0"
              >
                <FileEdit className="w-4 h-4 text-[#255A92]" />
                <span>Tailor Resume</span>
              </button>
            </div>
          </aside>

          {/* Right Layered Paper Sheet: Cartographic Progression Route */}
          <div className="lg:col-span-8">
            <LayeredPaperFrame>
              <div className="p-6 sm:p-8 space-y-6">
                <div className="pb-4 border-b border-[#E5E2D9] flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#255A92]">
                      Cartographic Route Progression
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-[#1A2736] mt-0.5">
                      {selectedContext.path.field} Route Map
                    </h4>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#52606D] font-semibold">
                    {routeStations.length}{' '}
                    {routeStations.length === 1 ? 'waypoint' : 'waypoints'}
                  </span>
                </div>

                <ol className="space-y-0">
                  {routeStations.map((station, idx) => {
                    const stepCode = String(idx + 1).padStart(2, '0');
                    const isLast = idx === routeStations.length - 1;

                    const markerClasses =
                      station.markerTone === 'evergreen'
                        ? 'bg-[#EAF1F8] border-[#255A92] text-[#1D4672]'
                        : station.markerTone === 'forest'
                        ? 'bg-white border-[#255A92] text-[#255A92]'
                        : station.markerTone === 'gold'
                        ? 'bg-[#FBF5EB] border-[#C4A97C] text-[#A66B20]'
                        : 'bg-[#FAF8F4] border-[#1A2736] text-[#1A2736]';

                    const eyebrowClasses =
                      station.markerTone === 'evergreen'
                        ? 'text-[#1D4672]'
                        : station.markerTone === 'forest'
                        ? 'text-[#255A92]'
                        : station.markerTone === 'gold'
                        ? 'text-[#A66B20]'
                        : 'text-[#1A2736]';

                    return (
                      <li
                        key={station.id}
                        className={`relative flex gap-4 sm:gap-6 ${
                          isLast ? 'pb-1' : 'pb-8'
                        }`}
                      >
                        {/* Cartographic Waypoint Marker & Directional Spine */}
                        <div className="flex flex-col items-center shrink-0">
                          <div
                            className={`relative w-9 h-9 rounded-full border-[1.5px] font-mono tabular-nums text-xs font-bold flex items-center justify-center ${markerClasses}`}
                          >
                            {stepCode}
                          </div>
                          {!isLast && (
                            <div
                              className="flex flex-col items-center flex-1 mt-1.5"
                              aria-hidden="true"
                            >
                              <div className="w-px flex-1 border-l border-dashed border-[#C4A97C]" />
                              <svg
                                width="10"
                                height="8"
                                viewBox="0 0 10 8"
                                fill="none"
                                className="my-0.5 text-[#255A92]"
                              >
                                <path
                                  d="M1.5 2L5 5.5L8.5 2"
                                  stroke="currentColor"
                                  strokeWidth="1.25"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Waypoint Content */}
                        <div className="flex-1 min-w-0 space-y-3 pt-0.5">
                          <div>
                            <div className={`text-xs font-bold ${eyebrowClasses}`}>
                              {station.eyebrow}
                            </div>
                            <h5 className="text-base font-bold text-[#1A2736] mt-0.5">
                              {station.title}
                            </h5>
                          </div>

                          {/* STATION 1: EXISTING STRENGTHS */}
                          {station.id === 'strengths' && (
                            <div className="border-t border-b border-[#E5E2D9] divide-y divide-[#E5E2D9] bg-[#FAF8F4]/55">
                              {selectedContext.path.topAdvantage && (
                                <div className="py-3.5 px-4 flex items-start gap-2.5 text-sm text-[#1A2736]">
                                  <CheckCircle2 className="w-4 h-4 text-[#255A92] shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-semibold">Primary track advantage: </span>
                                    <span className="text-[#364454]">
                                      {selectedContext.path.topAdvantage}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {selectedContext.relevantTransferableStrengths.length > 0 && (
                                <div className="py-3.5 px-4 space-y-2">
                                  <div className="text-xs font-semibold text-[#52606D]">
                                    Transferable strengths applicable here
                                  </div>
                                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#364454]">
                                    {selectedContext.relevantTransferableStrengths.map(
                                      (item, sIdx) => (
                                        <li key={sIdx} className="leading-relaxed">
                                          <strong className="font-semibold text-[#1A2736]">
                                            {item.strength}:
                                          </strong>{' '}
                                          {item.explanation}
                                        </li>
                                      )
                                    )}
                                  </ul>
                                </div>
                              )}

                              {selectedContext.relevantCoreSkills.length > 0 && (
                                <div className="py-3.5 px-4 space-y-1">
                                  <div className="text-xs font-semibold text-[#52606D]">
                                    Resume-supported skills mapped to this track
                                  </div>
                                  <p className="text-xs sm:text-[13px] text-[#364454] leading-relaxed">
                                    {selectedContext.relevantCoreSkills
                                      .map((s) => `${s.name} (${s.proficiency})`)
                                      .join(' · ')}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* STATION 2: IMMEDIATE POTENTIAL CAREER OPPORTUNITIES */}
                          {station.id === 'opportunities' && (
                            <div className="border-t border-b border-[#C5DDD0] divide-y divide-[#C5DDD0]/70 bg-[#E5EFE8]/25">
                              {selectedContext.currentOpportunities.map((job) => (
                                <div
                                  key={job.rank}
                                  className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                      <span className="font-semibold text-[#235342]">
                                        High Alignment · Rank #{job.rank}
                                      </span>
                                      <span className="font-mono tabular-nums font-bold text-[#1A2736]">
                                        {job.matchScore}% fit
                                      </span>
                                      {job.estimatedSalaryRange && (
                                        <span className="font-mono tabular-nums text-[#364454]">
                                          {formatEstimatedSalary(job.estimatedSalaryRange)}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-sm font-bold text-[#1A2736] leading-snug">
                                      {job.jobTitle}
                                    </div>
                                    <p className="text-xs text-[#52606D] leading-relaxed">
                                      {job.whyYouQualify}
                                    </p>
                                  </div>

                                  <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => onExploreLiveJobsForRole(job)}
                                      className="ar-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
                                    >
                                      <span>Browse openings</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onImproveResumeForRole(job.jobTitle)}
                                      className="text-xs font-semibold text-[#52606D] hover:text-[#1A2736] cursor-pointer whitespace-nowrap"
                                    >
                                      Tailor resume
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* STATION 3: DEVELOPMENT AREAS */}
                          {station.id === 'development' && (
                            <div className="border-t border-b border-[#E9D6B6] divide-y divide-[#E9D6B6]/70 bg-[#FBF5EB]/45">
                              {selectedContext.path.primaryGap && (
                                <div className="py-3.5 px-4 flex items-start gap-2.5 text-sm text-[#1A2736]">
                                  <Target className="w-4 h-4 text-[#A66B20] shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-semibold">
                                      Primary skill or experience to develop:{' '}
                                    </span>
                                    <span className="text-[#364454]">
                                      {selectedContext.path.primaryGap}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {selectedContext.developmentActions.length > 0 && (
                                <div className="py-3.5 px-4 space-y-2">
                                  <div className="text-xs font-semibold text-[#A66B20]">
                                    Targeted development guidance from your analysis
                                  </div>
                                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#364454]">
                                    {selectedContext.developmentActions.map((act, aIdx) => (
                                      <li key={aIdx} className="leading-relaxed">
                                        <strong className="font-semibold text-[#1A2736]">
                                          {act.skill} ({act.priority} priority):
                                        </strong>{' '}
                                        {act.howToClose}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}

                          {/* STATION 4: NEXT-STEP & PIVOT OPPORTUNITIES */}
                          {station.id === 'horizons' && (
                            <div className="border-t border-b border-[#E5E2D9] divide-y divide-[#E5E2D9] bg-[#FAF8F4]/50">
                              {selectedContext.nextStepOpportunities.map((job) => (
                                <div
                                  key={`next-${job.rank}`}
                                  className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                      <span className="font-semibold text-[#1A2736]">
                                        Strong Fit Opportunity · Rank #{job.rank}
                                      </span>
                                      <span className="font-mono tabular-nums font-bold text-[#1A2736]">
                                        {job.matchScore}% fit
                                      </span>
                                      {job.estimatedSalaryRange && (
                                        <span className="font-mono tabular-nums text-[#364454]">
                                          {formatEstimatedSalary(job.estimatedSalaryRange)}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-sm font-bold text-[#1A2736] leading-snug">
                                      {job.jobTitle}
                                    </div>
                                    {job.gapsToWatch?.length > 0 && (
                                      <p className="text-xs text-[#52606D] leading-relaxed">
                                        Focus areas: {job.gapsToWatch.join(' · ')}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => onExploreLiveJobsForRole(job)}
                                      className="ar-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
                                    >
                                      <span>Browse openings</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onImproveResumeForRole(job.jobTitle)}
                                      className="text-xs font-semibold text-[#52606D] hover:text-[#1A2736] cursor-pointer whitespace-nowrap"
                                    >
                                      Tailor resume
                                    </button>
                                  </div>
                                </div>
                              ))}

                              {selectedContext.longerTermOpportunities.map((job) => (
                                <div
                                  key={`pivot-${job.rank}`}
                                  className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 bg-white"
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                      <span className="font-semibold text-[#A66B20]">
                                        Exploratory Pivot · Rank #{job.rank}
                                      </span>
                                      <span className="font-mono tabular-nums font-bold text-[#1A2736]">
                                        {job.matchScore}% fit
                                      </span>
                                      {job.estimatedSalaryRange && (
                                        <span className="font-mono tabular-nums text-[#364454]">
                                          {formatEstimatedSalary(job.estimatedSalaryRange)}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-sm font-bold text-[#1A2736] leading-snug">
                                      {job.jobTitle}
                                    </div>
                                    <p className="text-xs text-[#52606D] leading-relaxed">
                                      {job.whyYouQualify}
                                    </p>
                                  </div>

                                  <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => onExploreLiveJobsForRole(job)}
                                      className="ar-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
                                    >
                                      <span>Explore openings</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onImproveResumeForRole(job.jobTitle)}
                                      className="text-xs font-semibold text-[#52606D] hover:text-[#1A2736] cursor-pointer whitespace-nowrap"
                                    >
                                      Tailor resume
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>

                {selectedContext.allMatchedRoles.length === 0 && (
                  <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 text-xs sm:text-[13px] text-[#364454] leading-relaxed">
                    None of your Top 10 matched role titles mapped directly under{' '}
                    <strong>{selectedContext.path.field}</strong> in this analysis pass.{' '}
                    <button
                      type="button"
                      onClick={() => onExploreLiveJobsForField(selectedContext.path.field)}
                      className="ar-link underline underline-offset-2"
                    >
                      Browse live {selectedContext.path.field} openings
                    </button>{' '}
                    to inspect current roles in the market.
                  </div>
                )}

                <p className="text-[11px] text-[#52606D] pt-2 border-t border-[#E5E2D9]">
                  Note: Route waypoints organize only your analyzed resume evidence and matched career comparison data; they do not predict promotion timelines, compensation, or hiring outcomes.
                </p>
              </div>
            </LayeredPaperFrame>
          </div>
        </section>
      )}

      {/* ====================================================================
          4. SIDE-BY-SIDE CAREER PATH COMPARISON TABLE
         ==================================================================== */}
      <section aria-labelledby="path-comparison-heading">
        <LayeredPaperFrame>
          <div className="px-6 py-5 border-b border-[#E5E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3
                id="path-comparison-heading"
                className="text-lg font-bold text-[#1A2736] flex items-center gap-2"
              >
                <TrendingUp className="w-5 h-5 text-[#255A92]" />
                <span>Side-by-Side Career Path Comparison</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#52606D] mt-0.5">
                Compare readiness, resume advantages, and development needs across all evaluated directions. Compensation ranges are shown only where backed by matched roles.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCustomizeProfile}
              className="ar-link text-xs sm:text-sm self-start sm:self-auto whitespace-nowrap shrink-0"
            >
              Compare Different Fields →
            </button>
          </div>

          {/* Desktop & Tablet Structured Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F4] border-b border-[#E5E2D9] text-xs font-semibold text-[#52606D]">
                  <th className="py-3.5 px-6">Career Path</th>
                  <th className="py-3.5 px-4 w-36">Alignment</th>
                  <th className="py-3.5 px-4">Est. Compensation</th>
                  <th className="py-3.5 px-4">Top Edge &amp; Transferable Skills</th>
                  <th className="py-3.5 px-4">Development Need</th>
                  <th className="py-3.5 px-6 text-right">Live Search</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2D9] text-sm">
                {pathContexts.map((ctx) => {
                  const isSelected = selectedContext?.path.field === ctx.path.field;
                  return (
                    <tr
                      key={ctx.path.field}
                      className={`transition-colors ${
                        isSelected ? 'bg-[#EAF1F8]/50' : 'hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <td className="py-4 px-6 align-top">
                        <button
                          type="button"
                          onClick={() => setSelectedField(ctx.path.field)}
                          className="text-left group cursor-pointer space-y-1"
                        >
                          <div className="font-bold text-[#1A2736] group-hover:text-[#255A92] transition-colors leading-snug">
                            {ctx.path.field}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold ${getCategoryTextClasses(
                                ctx.category.key
                              )}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${getCategoryDotClasses(
                                  ctx.category.key
                                )}`}
                              />
                              <span>{ctx.category.shortLabel}</span>
                            </span>
                            <span className="text-[11px] text-[#52606D]">
                              {ctx.path.readinessLabel}
                            </span>
                          </div>
                        </button>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="space-y-1.5">
                          <span className="font-mono tabular-nums font-extrabold text-[#1A2736]">
                            {ctx.path.readinessScore}%
                          </span>
                          <div className="w-24 h-1.5 bg-[#ECE9E1] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${ctx.category.barClass}`}
                              style={{ width: `${ctx.path.readinessScore}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top text-xs">
                        {ctx.compensationNote ? (
                          <span className="font-mono tabular-nums text-[#1A2736] leading-relaxed block">
                            {ctx.compensationNote}
                          </span>
                        ) : (
                          <span className="text-[#52606D]">
                            Not included in path summary
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top text-xs text-[#364454] leading-relaxed">
                        <div>{ctx.path.topAdvantage}</div>
                        {ctx.relevantTransferableStrengths.length > 0 && (
                          <div className="text-[#235342] font-medium mt-1">
                            Transferable:{' '}
                            {ctx.relevantTransferableStrengths
                              .map((t) => t.strength)
                              .join(' · ')}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top text-xs leading-relaxed">
                        <span className="text-[#364454]">{ctx.path.primaryGap}</span>
                      </td>

                      <td className="py-4 px-6 align-top text-right">
                        <button
                          type="button"
                          onClick={() => onExploreLiveJobsForField(ctx.path.field)}
                          className="ar-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
                        >
                          <span>Browse openings</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Comparison Rows (< md) */}
          <div className="md:hidden divide-y divide-[#E5E2D9]">
            {pathContexts.map((ctx) => {
              const isSelected = selectedContext?.path.field === ctx.path.field;
              return (
                <div
                  key={ctx.path.field}
                  className={`p-5 space-y-3 ${isSelected ? 'bg-[#EAF1F8]/45' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setSelectedField(ctx.path.field)}
                        className="text-left font-bold text-[#1A2736] text-base leading-snug cursor-pointer"
                      >
                        {ctx.path.field}
                      </button>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold ${getCategoryTextClasses(
                            ctx.category.key
                          )}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getCategoryDotClasses(
                              ctx.category.key
                            )}`}
                          />
                          <span>{ctx.category.shortLabel}</span>
                        </span>
                        <span className="text-xs text-[#52606D]">
                          {ctx.path.readinessLabel}
                        </span>
                      </div>
                    </div>
                    <div className="font-mono tabular-nums text-lg font-extrabold text-[#1A2736] shrink-0">
                      {ctx.path.readinessScore}%
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {ctx.compensationNote && (
                      <div className="font-mono tabular-nums text-[#1A2736] font-semibold">
                        {ctx.compensationNote}
                      </div>
                    )}
                    <div className="text-[#364454]">
                      <strong className="text-[#235342]">Top edge:</strong>{' '}
                      {ctx.path.topAdvantage}
                    </div>
                    <div className="text-[#364454]">
                      <strong className="text-[#A66B20]">Skill to add:</strong>{' '}
                      {ctx.path.primaryGap}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedField(ctx.path.field)}
                      className="text-xs font-semibold text-[#52606D] hover:text-[#1A2736] cursor-pointer"
                    >
                      {isSelected ? 'Selected in route map' : 'View route map'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onExploreLiveJobsForField(ctx.path.field)}
                      className="ar-link inline-flex items-center gap-1 text-xs"
                    >
                      <span>Browse openings</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </LayeredPaperFrame>
      </section>
    </div>
  );
};
