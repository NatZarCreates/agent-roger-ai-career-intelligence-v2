import React, { useState } from 'react';
import {
  Search,
  MapPin,
  ArrowRight,
  Compass,
  FileEdit,
  SlidersHorizontal,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  ShieldCheck,
} from 'lucide-react';
import {
  CAREER_FIELD_OPTIONS,
  CAREER_STAGE_LABELS,
  CareerDiscoveryProfile,
  CareerIntelligenceReport,
  CareerStage,
  FitTier,
  TopMatchedJob,
} from '../types/career';
import {
  SavedDiscoveryItem,
  SavedJobAuditItem,
  SavedResumeDraftItem,
} from '../contexts/AuthContext';
import { SamplePreset } from '../data/sampleData';
import { NavView } from './Sidebar';

import heroCareerImg from '../assets/images/hero_career_discovery_1795104454809.jpg';
import editorialPathsImg from '../assets/images/editorial_career_paths_1795104456269.jpg';
import editorialResumeImg from '../assets/images/editorial_resume_studio_1795104457801.jpg';

const HERO_IMG = heroCareerImg;
const PATHS_IMG = editorialPathsImg;
const RESUME_IMG = editorialResumeImg;

interface DashboardOverviewProps {
  discovery: CareerDiscoveryProfile | null;
  report: CareerIntelligenceReport | null;
  interestedFields: string[];
  openToExploring: boolean;
  careerStage: CareerStage;
  targetRoleFocus: string;
  isSignedIn: boolean;
  userDisplayName?: string;
  authBusy: boolean;
  savedDiscoveries: SavedDiscoveryItem[];
  savedResumes: SavedResumeDraftItem[];
  savedAudits: SavedJobAuditItem[];
  onNavigate: (view: NavView) => void;
  onSelectPreset: (preset: SamplePreset) => void;
  onOpenCareerProfile: () => void;
  onSignIn: () => void;
  onOpenExport: () => void;
  onHeroJobSearch: (query: string, location: string) => void;
  onExploreLiveJobsForRole: (job: TopMatchedJob) => void;
  onExploreLiveJobsForField: (field: string) => void;
  onOpenResumeStudio: (mode: 'improve' | 'build', targetRole?: string) => void;
  onLoadSavedDiscovery: (item: SavedDiscoveryItem) => void;
  onLoadSavedResume: (item: SavedResumeDraftItem) => void;
  onLoadSavedAudit: (item: SavedJobAuditItem) => void;
  activePresetId?: string;
}

const EditorialImage: React.FC<{
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}> = ({ src, alt, fallbackTitle, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full bg-[#EAF1F8] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <ShieldCheck className="w-8 h-8 text-[#255A92] mb-2" />
        <p className="text-sm font-semibold text-[#1A2736]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  discovery,
  report,
  interestedFields,
  openToExploring,
  careerStage,
  targetRoleFocus,
  isSignedIn,
  userDisplayName,
  savedDiscoveries,
  savedResumes,
  savedAudits,
  onNavigate,
  onSelectPreset,
  onOpenCareerProfile,
  onSignIn,
  onHeroJobSearch,
  onExploreLiveJobsForRole,
  onExploreLiveJobsForField,
  onOpenResumeStudio,
  onLoadSavedDiscovery,
  onLoadSavedResume,
  onLoadSavedAudit,
}) => {
  const [heroRoleQuery, setHeroRoleQuery] = useState('');
  const [heroLocation, setHeroLocation] = useState('United States');

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroRoleQuery.trim();
    if (!q) {
      onNavigate('jobs');
      return;
    }
    onHeroJobSearch(q, heroLocation.trim() || 'United States');
  };

  const getTierLabel = (tier: FitTier) => {
    switch (tier) {
      case 'STRONG_MATCH':
        return { label: 'Strong Match', textClass: 'text-[#235342]' };
      case 'COMPETITIVE_MATCH':
        return { label: 'Competitive Match', textClass: 'text-[#255A92]' };
      case 'DEVELOPING_MATCH':
        return { label: 'Developing Match', textClass: 'text-[#A66B20]' };
      case 'SIGNIFICANT_GAPS':
      default:
        return { label: 'Significant Gaps', textClass: 'text-[#B43C3C]' };
    }
  };

  const hasSavedItems =
    isSignedIn && (savedDiscoveries.length > 0 || savedResumes.length > 0 || savedAudits.length > 0);
  const firstName = userDisplayName?.trim().split(/\s+/)[0];

  const featuredFields = CAREER_FIELD_OPTIONS.slice(0, 10);

  return (
    <div className="space-y-12">
      {/* 1. Human-Centered Editorial Split Hero */}
      <section className="bg-white border border-[#E5E2D9] rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Focal Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-6">
            <div className="space-y-3.5">
              <p className="text-xs sm:text-sm font-semibold text-[#255A92] tracking-tight">
                {isSignedIn && firstName
                  ? `Welcome back, ${firstName} · AI Career Intelligence`
                  : 'AI Career Intelligence · Built for Job Seekers & Recruiters'}
              </p>

              <h1 className="font-editorial text-4xl sm:text-[46px] lg:text-[52px] font-medium text-[#1A2736] tracking-tight leading-[1.08]">
                Discover jobs you{' '}
                <em className="italic font-normal text-[#255A92]">already qualify for.</em>
              </h1>

              <p className="text-base text-[#364454] leading-relaxed max-w-xl">
                Upload your resume to see your key strengths, spot skill gaps, and get a ranked Top 10 list of jobs you qualify for — with real openings you can apply to today.
              </p>
            </div>

            {/* Unified Consumer Job Search Bar */}
            <form
              onSubmit={handleHeroSearchSubmit}
              className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-[#255A92] focus-within:bg-white transition-colors"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search className="w-4 h-4 text-[#52606D] shrink-0" />
                <input
                  type="text"
                  value={heroRoleQuery}
                  onChange={(e) => setHeroRoleQuery(e.target.value)}
                  placeholder="Job title, field, or skill (e.g. Product Analyst)"
                  aria-label="Search job title, field, or skill"
                  className="w-full bg-transparent text-sm text-[#1A2736] placeholder:text-[#52606D]/75 focus:outline-none"
                />
              </div>

              <div className="hidden sm:block w-px h-7 bg-[#E5E2D9] shrink-0" />

              <div className="sm:w-44 flex items-center gap-2 px-3 py-2 border-t sm:border-t-0 border-[#E5E2D9]">
                <MapPin className="w-4 h-4 text-[#52606D] shrink-0" />
                <input
                  type="text"
                  value={heroLocation}
                  onChange={(e) => setHeroLocation(e.target.value)}
                  placeholder="Location or Remote"
                  aria-label="Location"
                  className="w-full bg-transparent text-sm text-[#1A2736] placeholder:text-[#52606D]/75 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="ar-btn-primary px-5 py-3 text-sm shrink-0"
              >
                Search Jobs
              </button>
            </form>

            {/* Primary Resume Action & Quick Paths */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1A2736] hover:bg-[#131E2A] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4 text-[#C4A97C]" />
                <span>Upload Resume — Get Top 10 Jobs</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenResumeStudio('build')}
                className="ar-link inline-flex items-center gap-1.5 text-sm whitespace-nowrap"
              >
                <FileEdit className="w-4 h-4" />
                <span>Build a resume from scratch</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quiet Unboxed Reassurance Line */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52606D] pt-1">
              <span>Free to try right away</span>
              <span aria-hidden="true" className="text-[#C4A97C]">·</span>
              <span>Private by default</span>
              <span aria-hidden="true" className="text-[#C4A97C]">·</span>
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={onOpenCareerProfile}
                  className="text-[#1A2736] font-semibold hover:text-[#255A92] transition-colors cursor-pointer"
                >
                  Customize your career fields
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-[#1A2736] font-semibold hover:text-[#255A92] transition-colors cursor-pointer"
                >
                  Create a free account to save progress
                </button>
              )}
            </div>
          </div>

          {/* Right Sunlit Editorial Visual Column */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#EAF1F8]">
            <EditorialImage
              src={HERO_IMG}
              alt="Young professional exploring matched career opportunities on a laptop in a bright modern workspace"
              fallbackTitle="AI Career Discovery"
              className="lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* 2. Interactive Career Field Explorer */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1A2736] tracking-tight">
              Browse careers by field — or keep every door open
            </h2>
            <p className="text-sm text-[#52606D] mt-1">
              <span className="font-medium text-[#1A2736]">
                {CAREER_STAGE_LABELS[careerStage].label}
              </span>
              <span aria-hidden="true" className="mx-2 text-[#D2CDC0]">
                ·
              </span>
              {interestedFields.length > 0 ? (
                <span>
                  Tracking {interestedFields.slice(0, 3).join(', ')}
                  {interestedFields.length > 3 ? ` +${interestedFields.length - 3} more` : ''}
                  {openToExploring ? ' (open to cross-domain roles)' : ''}
                </span>
              ) : openToExploring ? (
                <span>Open to exploring all matching career paths</span>
              ) : (
                <span>Choose fields to personalize your Top 10 matches</span>
              )}
              {targetRoleFocus && (
                <>
                  <span aria-hidden="true" className="mx-2 text-[#D2CDC0]">
                    ·
                  </span>
                  <span>Focus: {targetRoleFocus}</span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCareerProfile}
            className="ar-btn-secondary px-4 py-2 text-sm shrink-0 self-start sm:self-auto"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#255A92]" />
            <span>Customize My Fields</span>
          </button>
        </div>

        {/* Interactive Field Selection Grid (Functional Buttons -> Live Search) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {featuredFields.map((field) => {
            const isSelected =
              interestedFields.includes(field.label) || interestedFields.includes(field.id);
            return (
              <button
                key={field.id}
                type="button"
                onClick={() => onExploreLiveJobsForField(field.label)}
                className={`group text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'bg-[#EAF1F8] border-[#255A92]/40'
                    : 'bg-white border-[#E5E2D9] hover:border-[#255A92]/50 hover:bg-[#FAF8F4]'
                }`}
              >
                <span className="text-sm font-bold text-[#1A2736] group-hover:text-[#255A92] transition-colors leading-snug">
                  {field.label}
                </span>
                <span className="text-xs text-[#52606D] inline-flex items-center gap-1">
                  <span>{isSelected ? 'In your fields · View jobs' : 'Explore openings'}</span>
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Explorer reassurance bar for undecided / career switchers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-sm text-[#52606D]">
          <span>
            Not sure which field fits your background best? Let Agent Roger analyze your skills across all domains.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="ar-link inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            <span>Compare career paths from my resume</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Dynamic Active Career Discovery Snapshot (when user has analyzed their resume) */}
      {discovery && (
        <section className="ar-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#52606D]">
                <span className="font-semibold text-[#255A92]">Your Top 10 Career Matches</span>
                <span aria-hidden="true">·</span>
                <span>{discovery.experienceLevel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {(Array.isArray(discovery.careerPathComparisons)
                    ? discovery.careerPathComparisons
                    : []
                  ).length}{' '}
                  career paths compared
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A2736] tracking-tight">
                {discovery.headline}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="ar-btn-primary px-4 py-2.5 text-sm self-start sm:self-auto"
            >
              <span>
                See All{' '}
                {(Array.isArray(discovery.topMatchedJobs)
                  ? discovery.topMatchedJobs
                  : []
                ).length}{' '}
                Matched Jobs
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(Array.isArray(discovery.topMatchedJobs) ? discovery.topMatchedJobs : [])
              .slice(0, 3)
              .map((job) => (
              <div
                key={job.rank}
                className="flex flex-col justify-between gap-4 p-5 rounded-xl bg-[#FAF8F4] border border-[#E5E2D9] hover:border-[#255A92]/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#52606D] font-semibold">
                      <span className="font-mono tabular-nums">#{job.rank}</span> · {job.qualificationStatus}
                    </span>
                    <span className="font-mono tabular-nums text-[#235342] font-bold">
                      {job.matchScore}% Fit
                    </span>
                  </div>
                  <h3 className="text-base font-bold font-display text-[#1A2736] leading-snug">
                    {job.jobTitle}
                  </h3>
                  <p className="text-xs text-[#52606D]">
                    <span>{job.field}</span>
                    <span aria-hidden="true" className="mx-1.5 text-[#D2CDC0]">·</span>
                    <span className="font-mono tabular-nums font-medium text-[#364454]">
                      {job.estimatedSalaryRange}
                    </span>
                  </p>
                  <p className="text-sm text-[#364454] line-clamp-2 pt-1 leading-relaxed">
                    {job.whyYouQualify}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onExploreLiveJobsForRole(job)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#255A92] bg-white hover:bg-[#EAF1F8] border border-[#E5E2D9] hover:border-[#255A92]/40 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Browse Live Openings</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Dynamic Job Match Snapshot (when user has compared their resume to a job) */}
      {report && (
        <section className="ar-card rounded-2xl p-6 sm:p-8 space-y-6">
          {(() => {
            const totalWeightedScore = report.totalWeightedScore ?? 0;
            const fitTier = report.fitTier;
            const tierRationale = report.tierRationale;
            const dimensions = report.dimensions;
            const requirementsSummary = report.requirementsSummary || {
              total: 0,
              passed: 0,
              conditional: 0,
              blocked: 0,
              missingInfo: 0,
            };
            const recruiterScreening = report.recruiterScreening;
            const hiringManagerAssessment = report.hiringManagerAssessment;
            const safeStrengths = Array.isArray(report.keyStrengths) ? report.keyStrengths : [];
            const safeGaps = Array.isArray(report.qualificationGaps)
              ? report.qualificationGaps
              : [];
            const safeInterviewProbes = Array.isArray(hiringManagerAssessment?.interviewProbes)
              ? hiringManagerAssessment.interviewProbes
              : [];
            const tier = getTierLabel(fitTier);
            const isCompExcluded =
              !report.compensationDisclosed ||
              Boolean(dimensions?.compensationAlignment?.isExcluded);

            return (
              <>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E5E2D9]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#52606D]">
                      <span className={`font-bold ${tier.textClass}`}>{tier.label}</span>
                      {report.isProvisionalScore && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#A66B20] font-medium">
                            Provisional Score (Pay Not Listed)
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>Checked {new Date(report.generatedAt).toLocaleDateString()}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1A2736] tracking-tight">
                      {report.jobTitle} at {report.companyName}
                    </h2>
                    <p className="text-sm text-[#52606D]">{tierRationale}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('reports')}
                    className="ar-btn-primary px-4 py-2.5 text-sm self-start md:self-auto"
                  >
                    <span>Open Match Report</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Clean 4-Metric Horizontal Strip with Hairline Dividers */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-[#E5E2D9]">
                  <div>
                    <p className="text-xs font-medium text-[#52606D]">Overall Match Score</p>
                    <p className="text-3xl font-extrabold text-[#1A2736] font-mono tabular-nums mt-1">
                      {totalWeightedScore}
                      <span className="text-sm font-medium text-[#52606D] ml-1">/ 100</span>
                    </p>
                    <p className={`text-xs font-semibold mt-1 ${tier.textClass}`}>{tier.label}</p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#52606D]">Job Requirements Met</p>
                    <p className="text-3xl font-extrabold text-[#1A2736] font-mono tabular-nums mt-1">
                      {requirementsSummary.passed}
                      <span className="text-sm font-medium text-[#52606D] ml-1">
                        / {requirementsSummary.total}
                      </span>
                    </p>
                    <p className="text-xs text-[#52606D] font-mono tabular-nums mt-1">
                      {requirementsSummary.passed} Met · {requirementsSummary.conditional} Partial ·{' '}
                      {requirementsSummary.blocked} Missing
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#52606D]">Pay Alignment</p>
                    <p className="text-3xl font-extrabold text-[#1A2736] font-mono tabular-nums mt-1">
                      {isCompExcluded ? (
                        <span className="text-lg text-[#A66B20]">Not Listed</span>
                      ) : (
                        <>
                          {dimensions?.compensationAlignment?.score ?? 0}
                          <span className="text-sm font-medium text-[#52606D] ml-1">/ 100</span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-[#52606D] mt-1">
                      {isCompExcluded ? 'Scored without pay range' : 'Matches your pay goals'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#52606D]">Employer Outlook</p>
                    <p className="text-base font-bold text-[#1A2736] mt-2">
                      {recruiterScreening?.recommendation === 'ADVANCE'
                        ? 'Likely to Pass Screen'
                        : recruiterScreening?.recommendation === 'REVIEW'
                        ? 'Worth Applying (Close Call)'
                        : 'May Need Tailoring'}
                    </p>
                    <p className="text-xs text-[#52606D] mt-1">
                      {safeInterviewProbes.length} interview prep tips ready
                    </p>
                  </div>
                </div>

                {/* Clean Strengths vs Gaps Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#235342]" />
                      <span>Your Top Strengths ({safeStrengths.length})</span>
                    </h3>
                    <div className="divide-y divide-[#E5E2D9]">
                      {safeStrengths.slice(0, 2).map((s, idx) => (
                        <div key={idx} className="py-3 first:pt-0">
                          <p className="text-sm font-semibold text-[#1A2736]">{s.title}</p>
                          <p className="text-xs text-[#52606D] mt-1 line-clamp-2">
                            &ldquo;{s.evidence}&rdquo;
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#A66B20]" />
                      <span>Skills or Gaps to Watch ({safeGaps.length})</span>
                    </h3>
                    <div className="divide-y divide-[#E5E2D9]">
                      {safeGaps.slice(0, 2).map((g, idx) => (
                        <div key={idx} className="py-3 first:pt-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#1A2736]">{g.gap}</p>
                            <span className="text-xs font-mono font-semibold text-[#A66B20] shrink-0">
                              {g.severity}
                            </span>
                          </div>
                          <p className="text-xs text-[#52606D] mt-1 line-clamp-2">
                            {g.mitigationStrategy}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </section>
      )}

      {/* 5. Saved Cloud Workspace Strip (when signed in and items exist) */}
      {hasSavedItems && (
        <section className="ar-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1A2736] flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#255A92]" />
                <span>Your Saved Workspace</span>
              </h2>
              <p className="text-sm text-[#52606D] mt-0.5">
                Pick up right where you left off across saved matches, resume drafts, and job checks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#52606D]">
                Top 10 Matches ({savedDiscoveries.length})
              </p>
              {savedDiscoveries.length > 0 ? (
                savedDiscoveries.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedDiscovery(item)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#FAF8F4] hover:bg-[#EAF1F8] border border-[#E5E2D9] transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#1A2736] truncate">{item.headline}</p>
                    <p className="text-xs text-[#52606D] mt-0.5 truncate">
                      {item.experienceLevel} · Top {item.profileData?.topMatchedJobs?.length || 10} matches
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#52606D] py-1">No saved matches yet.</p>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#52606D]">
                Resume Drafts ({savedResumes.length})
              </p>
              {savedResumes.length > 0 ? (
                savedResumes.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedResume(item)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#FAF8F4] hover:bg-[#EAF1F8] border border-[#E5E2D9] transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#1A2736] truncate">{item.title}</p>
                    <p className="text-xs text-[#52606D] mt-0.5 capitalize truncate">
                      {item.sourceType}
                      {item.targetRole ? ` · ${item.targetRole}` : ''}
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#52606D] py-1">No saved drafts yet.</p>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#52606D]">
                Job Match Reports ({savedAudits.length})
              </p>
              {savedAudits.length > 0 ? (
                savedAudits.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedAudit(item)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#FAF8F4] hover:bg-[#EAF1F8] border border-[#E5E2D9] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1A2736] truncate">{item.jobTitle}</p>
                      <span className="text-xs font-mono font-bold text-[#255A92] tabular-nums shrink-0">
                        {item.totalWeightedScore}/100
                      </span>
                    </div>
                    <p className="text-xs text-[#52606D] mt-0.5 truncate flex items-center gap-1">
                      <Briefcase className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.companyName}</span>
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#52606D] py-1">No saved job checks yet.</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 6. Distinct Next-Step Highlights (Editorial Feature Cards) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ar-card rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] bg-[#EAF1F8] overflow-hidden">
            <EditorialImage
              src={PATHS_IMG}
              alt="Professionals comparing career paths and opportunities together in a bright studio"
              fallbackTitle="Career Switcher & Field Guide"
            />
          </div>
          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h3 className="font-editorial text-2xl font-medium text-[#1A2736] tracking-tight leading-snug">
                Not sure which field <em className="italic font-normal text-[#255A92]">fits you best?</em>
              </h3>
              <p className="text-sm text-[#52606D] leading-relaxed">
                Whether you&apos;re early in your career or switching paths, set your interests or leave every door open so we compare opportunities across industries for you.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                onClick={onOpenCareerProfile}
                className="ar-link inline-flex items-center gap-1.5 text-sm whitespace-nowrap"
              >
                <span>Customize career fields</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A2736] hover:text-[#255A92] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Browse live openings</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="ar-card rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] bg-[#FAF8F4] overflow-hidden">
            <EditorialImage
              src={RESUME_IMG}
              alt="Clean minimalist desk with laptop and printed resume ready for editing"
              fallbackTitle="Resume Studio"
            />
          </div>
          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h3 className="font-editorial text-2xl font-medium text-[#1A2736] tracking-tight leading-snug">
                Turn rough work notes into a <em className="italic font-normal text-[#255A92]">polished resume.</em>
              </h3>
              <p className="text-sm text-[#52606D] leading-relaxed">
                Don&apos;t know how to word your experience? Upgrade an existing draft for clear impact, or turn simple notes into a clean resume ready for real applications.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                onClick={() => onOpenResumeStudio('improve')}
                className="ar-link inline-flex items-center gap-1.5 text-sm whitespace-nowrap"
              >
                <span>Open Resume Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
