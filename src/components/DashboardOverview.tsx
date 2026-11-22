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
import { DemoScenariosSection } from './DemoScenariosSection';

import heroCareerImg from '../assets/images/hero_career_discovery_1795104454809.jpg';
import editorialPathsImg from '../assets/images/editorial_career_paths_1795104456269.jpg';
import editorialResumeImg from '../assets/images/editorial_resume_studio_1795104457801.jpg';
import editorialAuditImg from '../assets/images/editorial_interview_audit_1795104458528.jpg';

const HERO_IMG = heroCareerImg;
const PATHS_IMG = editorialPathsImg;
const RESUME_IMG = editorialResumeImg;
const AUDIT_IMG = editorialAuditImg;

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
        className={`w-full h-full bg-gradient-to-br from-[#EEF4FF] via-[#F8FAFC] to-[#E6F4F1] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <ShieldCheck className="w-8 h-8 text-[#0052FF] mb-2" />
        <p className="text-sm font-semibold text-[#0B192C]">{fallbackTitle}</p>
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
  activePresetId,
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
        return { label: 'Strong Match', textClass: 'text-[#059669]' };
      case 'COMPETITIVE_MATCH':
        return { label: 'Competitive Match', textClass: 'text-[#0052FF]' };
      case 'DEVELOPING_MATCH':
        return { label: 'Developing Match', textClass: 'text-[#D97706]' };
      case 'SIGNIFICANT_GAPS':
      default:
        return { label: 'Significant Gaps', textClass: 'text-[#DC2626]' };
    }
  };

  const hasSavedItems =
    isSignedIn && (savedDiscoveries.length > 0 || savedResumes.length > 0 || savedAudits.length > 0);
  const firstName = userDisplayName?.trim().split(/\s+/)[0];

  const featuredFields = CAREER_FIELD_OPTIONS.slice(0, 10);

  return (
    <div className="space-y-12">
      {/* 1. WayUp-Inspired Bright Split Editorial Hero */}
      <section className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Focal Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-6">
            <div className="space-y-3.5">
              <p className="text-xs sm:text-sm font-semibold text-[#0052FF] tracking-tight">
                {isSignedIn && firstName
                  ? `Welcome back, ${firstName} · AI Career Intelligence`
                  : 'AI Career Intelligence · Built for Job Seekers & Recruiters'}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#0B192C] tracking-tight leading-[1.1]">
                Discover jobs you already qualify for.
              </h1>

              <p className="text-base text-[#334155] leading-relaxed max-w-xl">
                Upload your resume to uncover your skill strengths, spot qualification gaps, and unlock a ranked Top 10 list of roles built for your background — with live public openings you can apply to today.
              </p>
            </div>

            {/* Unified Consumer Job Search Bar (WayUp-style instant utility) */}
            <form
              onSubmit={handleHeroSearchSubmit}
              className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-[#0052FF] focus-within:bg-white transition-colors"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search className="w-4 h-4 text-[#64748B] shrink-0" />
                <input
                  type="text"
                  value={heroRoleQuery}
                  onChange={(e) => setHeroRoleQuery(e.target.value)}
                  placeholder="Job title, field, or skill (e.g. Product Analyst)"
                  aria-label="Search job title, field, or skill"
                  className="w-full bg-transparent text-sm text-[#0B192C] placeholder:text-[#64748B] focus:outline-none"
                />
              </div>

              <div className="hidden sm:block w-px h-7 bg-slate-200 shrink-0" />

              <div className="sm:w-44 flex items-center gap-2 px-3 py-2 border-t sm:border-t-0 border-slate-200/80">
                <MapPin className="w-4 h-4 text-[#64748B] shrink-0" />
                <input
                  type="text"
                  value={heroLocation}
                  onChange={(e) => setHeroLocation(e.target.value)}
                  placeholder="Location or Remote"
                  aria-label="Location"
                  className="w-full bg-transparent text-sm text-[#0B192C] placeholder:text-[#64748B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-3 rounded-xl text-sm font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Search Jobs
              </button>
            </form>

            {/* Primary Resume Action & Quick Paths */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0B192C] hover:bg-[#1E293B] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4 text-[#38BDF8]" />
                <span>Upload Resume — Get Top 10 Jobs</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenResumeStudio('build')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0052FF] hover:text-[#0041CC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileEdit className="w-4 h-4" />
                <span>Build a resume from scratch</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quiet Unboxed Reassurance Line */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] pt-1">
              <span>Free to try immediately</span>
              <span aria-hidden="true">·</span>
              <span>Client-side resume anonymization</span>
              <span aria-hidden="true">·</span>
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={onOpenCareerProfile}
                  className="text-[#0B192C] font-semibold hover:text-[#0052FF] transition-colors cursor-pointer"
                >
                  Customize your career fields
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-[#0B192C] font-semibold hover:text-[#0052FF] transition-colors cursor-pointer"
                >
                  Create a free account to save progress
                </button>
              )}
            </div>
          </div>

          {/* Right Sunlit Editorial Visual Column */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#EEF4FF]">
            <EditorialImage
              src={HERO_IMG}
              alt="Young professional exploring matched career opportunities on a laptop in a bright modern workspace"
              fallbackTitle="AI Career Discovery"
              className="lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* 2. WayUp-Style Interactive Career Field Explorer */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B192C] tracking-tight">
              Browse careers by field — or keep every door open
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              <span className="font-medium text-[#0B192C]">
                {CAREER_STAGE_LABELS[careerStage].label}
              </span>
              <span aria-hidden="true" className="mx-2 text-slate-300">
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
                  <span aria-hidden="true" className="mx-2 text-slate-300">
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-[#0B192C] bg-white hover:bg-slate-50 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#0052FF]" />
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
                className={`group text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'bg-[#F0F5FF] border-[#0052FF]/40'
                    : 'bg-white border-slate-200/80 hover:border-[#0052FF]/50 hover:bg-[#FAFBFD]'
                }`}
              >
                <span className="text-sm font-bold text-[#0B192C] group-hover:text-[#0052FF] transition-colors leading-snug">
                  {field.label}
                </span>
                <span className="text-xs text-[#64748B] inline-flex items-center gap-1">
                  <span>{isSelected ? 'In your fields · View jobs' : 'Explore openings'}</span>
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Explorer reassurance bar for undecided / career switchers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-sm text-[#475569]">
          <span>
            Not sure which field fits your background best? Let Agent Roger analyze your skills across all domains.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0052FF] hover:text-[#0041CC] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>Compare career paths from my resume</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Dynamic Active Career Discovery Snapshot (when user has analyzed their resume) */}
      {discovery && (
        <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="font-semibold text-[#0052FF]">Your Top 10 Career Matches</span>
                <span aria-hidden="true">·</span>
                <span>{discovery.experienceLevel}</span>
                <span aria-hidden="true">·</span>
                <span>{discovery.careerPathComparisons.length} career paths compared</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B192C] tracking-tight">
                {discovery.headline}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>See All {discovery.topMatchedJobs.length} Matched Jobs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {discovery.topMatchedJobs.slice(0, 3).map((job) => (
              <div
                key={job.rank}
                className="flex flex-col justify-between gap-4 p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="text-[#475569] font-semibold">
                      #{job.rank} · {job.qualificationStatus}
                    </span>
                    <span className="text-[#0D9488] font-bold">{job.matchScore}% Fit</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B192C] leading-snug">
                    {job.jobTitle}
                  </h3>
                  <p className="text-xs text-[#64748B] font-mono tabular-nums">
                    {job.field} · {job.estimatedSalaryRange}
                  </p>
                  <p className="text-sm text-[#334155] line-clamp-2 pt-1 leading-relaxed">
                    {job.whyYouQualify}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onExploreLiveJobsForRole(job)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#0052FF] bg-white hover:bg-[#F0F5FF] border border-slate-200 hover:border-[#0052FF]/40 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Browse Live Openings</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Dynamic Targeted 5-Dimension Audit Snapshot (when user has run a Job Audit) */}
      {report && (
        <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
          {(() => {
            const {
              totalWeightedScore,
              fitTier,
              tierRationale,
              dimensions,
              requirementsSummary,
              recruiterScreening,
              hiringManagerAssessment,
            } = report;
            const tier = getTierLabel(fitTier);
            const isCompExcluded =
              !report.compensationDisclosed || dimensions.compensationAlignment.isExcluded;

            return (
              <>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span className={`font-bold ${tier.textClass}`}>{tier.label}</span>
                      {report.isProvisionalScore && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#D97706] font-medium">
                            Provisional Score (Compensation Undisclosed)
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>Evaluated {new Date(report.generatedAt).toLocaleDateString()}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0B192C] tracking-tight">
                      {report.jobTitle} at {report.companyName}
                    </h2>
                    <p className="text-sm text-[#475569]">{tierRationale}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('reports')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
                  >
                    <span>Open Full Audit Dossier</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Clean 4-Metric Horizontal Strip with Hairline Dividers */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Overall Fit Score</p>
                    <p className="text-3xl font-extrabold text-[#0B192C] font-mono tabular-nums mt-1">
                      {totalWeightedScore}
                      <span className="text-sm font-medium text-[#64748B] ml-1">/ 100</span>
                    </p>
                    <p className={`text-xs font-semibold mt-1 ${tier.textClass}`}>{tier.label}</p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Mandatory Requirements</p>
                    <p className="text-3xl font-extrabold text-[#0B192C] font-mono tabular-nums mt-1">
                      {requirementsSummary.passed}
                      <span className="text-sm font-medium text-[#64748B] ml-1">
                        / {requirementsSummary.total}
                      </span>
                    </p>
                    <p className="text-xs text-[#475569] font-mono tabular-nums mt-1">
                      {requirementsSummary.passed} Pass · {requirementsSummary.conditional} Cond ·{' '}
                      {requirementsSummary.blocked} Block
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Compensation Alignment</p>
                    <p className="text-3xl font-extrabold text-[#0B192C] font-mono tabular-nums mt-1">
                      {isCompExcluded ? (
                        <span className="text-lg text-[#D97706]">Undisclosed</span>
                      ) : (
                        <>
                          {dimensions.compensationAlignment.score}
                          <span className="text-sm font-medium text-[#64748B] ml-1">/ 100</span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      {isCompExcluded ? 'Excluded (4 active dimensions)' : 'Standard 15% weight'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Recruiter &amp; Hiring Mgr</p>
                    <p className="text-base font-bold text-[#0B192C] font-mono mt-2">
                      {recruiterScreening.recommendation} / {hiringManagerAssessment.recommendation}
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      {hiringManagerAssessment.interviewProbes.length} interview probes prepared
                    </p>
                  </div>
                </div>

                {/* Clean Strengths vs Gaps Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      <span>Top Evidence-Backed Strengths ({report.keyStrengths.length})</span>
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {report.keyStrengths.slice(0, 2).map((s, idx) => (
                        <div key={idx} className="py-3 first:pt-0">
                          <p className="text-sm font-semibold text-[#0B192C]">{s.title}</p>
                          <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                            &ldquo;{s.evidence}&rdquo;
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                      <span>Priority Qualification Gaps ({report.qualificationGaps.length})</span>
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {report.qualificationGaps.slice(0, 2).map((g, idx) => (
                        <div key={idx} className="py-3 first:pt-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#0B192C]">{g.gap}</p>
                            <span className="text-xs font-mono font-semibold text-[#D97706] shrink-0">
                              {g.severity}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] mt-1 line-clamp-2">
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
        <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0B192C] flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#0052FF]" />
                <span>Your Saved Workspace</span>
              </h2>
              <p className="text-sm text-[#475569] mt-0.5">
                Resume right where you left off across saved discoveries, drafts, and audits.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#64748B]">
                Career Discoveries ({savedDiscoveries.length})
              </p>
              {savedDiscoveries.length > 0 ? (
                savedDiscoveries.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedDiscovery(item)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] border border-slate-200/70 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#0B192C] truncate">{item.headline}</p>
                    <p className="text-xs text-[#64748B] mt-0.5 truncate">
                      {item.experienceLevel} · Top {item.profileData?.topMatchedJobs?.length || 10} matches
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#64748B] py-1">No saved discoveries yet.</p>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#64748B]">
                Resume Drafts ({savedResumes.length})
              </p>
              {savedResumes.length > 0 ? (
                savedResumes.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedResume(item)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] border border-slate-200/70 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#0B192C] truncate">{item.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5 capitalize truncate">
                      {item.sourceType}
                      {item.targetRole ? ` · ${item.targetRole}` : ''}
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#64748B] py-1">No saved drafts yet.</p>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#64748B]">
                Targeted Audits ({savedAudits.length})
              </p>
              {savedAudits.length > 0 ? (
                savedAudits.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLoadSavedAudit(item)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] border border-slate-200/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0B192C] truncate">{item.jobTitle}</p>
                      <span className="text-xs font-mono font-bold text-[#0052FF] tabular-nums shrink-0">
                        {item.totalWeightedScore}/100
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5 truncate flex items-center gap-1">
                      <Briefcase className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.companyName}</span>
                    </p>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#64748B] py-1">No saved audits yet.</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 6. Asymmetric Editorial Platform Showcase (WayUp-inspired Visual Storytelling) */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            Everything you need to go from resume to offer
          </h2>
          <p className="text-base text-[#475569] mt-2 leading-relaxed">
            Whether you&apos;re exploring your first career path, pivoting across industries, or recruiting top talent against strict role criteria, Agent Roger turns qualifications into clear next steps.
          </p>
        </div>

        {/* Marquee Wide Editorial Card (01) */}
        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 min-h-[240px] lg:min-h-[340px] bg-[#EEF4FF]">
            <EditorialImage
              src={PATHS_IMG}
              alt="Professionals comparing career paths and opportunities together in a bright studio"
              fallbackTitle="Career Discovery & Top 10 Matches"
              className="lg:h-full"
            />
          </div>
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold text-[#0052FF] font-mono">01. Career Discovery</p>
            <h3 className="text-2xl font-bold text-[#0B192C] tracking-tight">
              See your Top 10 best-fit jobs — and how you stack up across paths
            </h3>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              Upload your PDF or Word resume once. Agent Roger maps your verified skills, surfaces transferable strengths across industries, highlights high-impact skill gaps, and ranks the 10 roles you are strongest for right now. Click any role to pull live public openings online.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Analyze My Resume</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#0052FF] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Browse live public jobs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Asymmetric 2-Column Editorial Pair (02 & 03) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 02. AI Resume Studio */}
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-[#F1F5F9] overflow-hidden">
              <EditorialImage
                src={RESUME_IMG}
                alt="Clean minimalist desk with laptop and printed resume ready for editing"
                fallbackTitle="AI Resume Studio"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#0D9488] font-mono">02. Resume Studio</p>
                <h3 className="text-xl font-bold text-[#0B192C] tracking-tight">
                  Upgrade your current resume — or build one from scratch
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  Get honest clarity and ATS readiness scores, before-and-after bullet upgrades without inventing experience, or answer plain-language prompts to generate a polished first resume ready to print or save.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenResumeStudio('improve')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0052FF] hover:text-[#0041CC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Improve my resume</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenResumeStudio('build')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#0052FF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Build from scratch</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 03. Targeted 5-Dimension Audit */}
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-[#F1F5F9] overflow-hidden">
              <EditorialImage
                src={AUDIT_IMG}
                alt="Hiring manager and candidate discussing role qualifications during a welcoming interview"
                fallbackTitle="Targeted 5-Dimension Audit"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#0052FF] font-mono">03. Targeted Job Audit</p>
                <h3 className="text-xl font-bold text-[#0B192C] tracking-tight">
                  Audit a specific posting like a recruiter &amp; hiring manager
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  Have a dream posting in mind? Benchmark your resume against every mandatory requirement with weighted 5-dimension scoring, tailored interview probes, compensation alignment, and a printable PDF dossier.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('analyze')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0052FF] hover:text-[#0041CC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Run a targeted job audit</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Preserved Collapsible Demo & Test Scenarios Section */}
      <section>
        <DemoScenariosSection
          onSelectPreset={onSelectPreset}
          activePresetId={activePresetId}
          defaultExpanded={false}
          onPresetLoaded={() => onNavigate('analyze')}
        />
      </section>
    </div>
  );
};
