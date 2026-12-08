import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  MapPin,
  Briefcase,
  ExternalLink,
  Loader2,
  AlertCircle,
  FileSearch,
  Globe,
  Building,
  DollarSign,
  Compass,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  CareerDiscoveryProfile,
  JobSearchResponse,
  LiveJobOpening,
  TopMatchedJob,
} from '../types/career';
import editorialAuditImg from '../assets/images/editorial_interview_audit_1795104458528.jpg';
import { OpportunityHorizonIllustration } from './ui/EditorialMotifs';
import { anonymizeResume } from '../utils/resumeAnonymizer';
import { sanitizeJobText } from '../utils/jobSearchUtils';

function getSafeExternalUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '#';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Invalid URL
  }
  return '#';
}

interface JobSearchViewProps {
  initialQuery: string;
  initialLocation: string;
  initialWorkMode: string;
  autoSearchNonce: number;
  discovery: CareerDiscoveryProfile | null;
  resumeText: string;
  isAnonymizeEnabled?: boolean;
  onAuditOpening: (opening: LiveJobOpening) => void;
  onCheckCustomPosting?: () => void;
  onGoToDiscovery: () => void;
}

const OpportunityEditorialPhoto: React.FC = () => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-48 lg:h-full min-h-[200px] bg-[#EAF1F8]/75 flex flex-col items-center justify-center p-6 text-center gap-3">
        <OpportunityHorizonIllustration className="w-28 h-20" />
        <p className="text-xs font-semibold text-[#1A2736]">
          Live public openings mapped against your resume
        </p>
      </div>
    );
  }

  return (
    <img
      src={editorialAuditImg}
      alt="Quiet desk setup for reviewing live job descriptions and role fit"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-48 lg:h-full min-h-[200px] object-cover"
    />
  );
};

export const JobSearchView: React.FC<JobSearchViewProps> = ({
  initialQuery,
  initialLocation,
  initialWorkMode,
  autoSearchNonce,
  discovery,
  resumeText,
  isAnonymizeEnabled = true,
  onAuditOpening,
  onCheckCustomPosting,
  onGoToDiscovery,
}) => {
  const [query, setQuery] = useState(initialQuery || '');
  const [location, setLocation] = useState(initialLocation || 'United States');
  const [workMode, setWorkMode] = useState(initialWorkMode || 'any');
  const [experienceLevel, setExperienceLevel] = useState('');

  const [results, setResults] = useState<JobSearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const executeSearch = useCallback(
    async (q: string, loc: string, mode: string, exp: string) => {
      const cleanQ = q.trim();
      if (cleanQ.length < 2) {
        setSearchError(
          'Enter a job title, field, or skill keyword to search live public openings.'
        );
        return;
      }

      setIsSearching(true);
      setSearchError(null);
      try {
        const safeSkills = Array.isArray(discovery?.coreSkills) ? discovery.coreSkills : [];
        const fallbackResumeSnippet = isAnonymizeEnabled
          ? anonymizeResume(resumeText).anonymizedText.slice(0, 800)
          : resumeText.slice(0, 800);

        const res = await fetch('/api/search-jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: cleanQ,
            location: loc.trim() || 'United States',
            workMode: mode,
            experienceLevel: exp,
            resumeContext: discovery
              ? `${discovery.headline || ''}. Core skills: ${safeSkills
                  .slice(0, 10)
                  .map((s) => s.name)
                  .join(', ')}`
              : fallbackResumeSnippet,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Search failed with HTTP ${res.status}`);
        }
        setResults(data as JobSearchResponse);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to search live job openings right now.';
        setSearchError(message);
      } finally {
        setIsSearching(false);
      }
    },
    [discovery, resumeText, isAnonymizeEnabled]
  );

  // Sync & auto-search when triggered by clicking one of the matched roles
  useEffect(() => {
    if (autoSearchNonce > 0 && initialQuery) {
      setQuery(initialQuery);
      setLocation(initialLocation || 'United States');
      setWorkMode(initialWorkMode || 'any');
      executeSearch(
        initialQuery,
        initialLocation || 'United States',
        initialWorkMode || 'any',
        experienceLevel
      );
    }
  }, [autoSearchNonce, initialQuery, initialLocation, initialWorkMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query, location, workMode, experienceLevel);
  };

  const handleQuickRoleClick = (job: TopMatchedJob) => {
    const q = job.searchQuery || job.jobTitle;
    setQuery(q);
    executeSearch(q, location, workMode, experienceLevel);
  };

  const encodedQuery = encodeURIComponent(
    `${query.trim()} ${workMode === 'remote' ? 'remote' : ''}`.trim()
  );
  const encodedLoc = encodeURIComponent(location.trim() || 'United States');

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* ====================================================================
          1. DEEP FOREST OPPORTUNITY SEARCH MASTHEAD
         ==================================================================== */}
      <section className="ar-forest-anchor p-6 sm:p-8 lg:p-9 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C4A97C]">
              Live Opportunity Discovery
            </div>
            <h1 className="font-editorial text-3xl sm:text-[38px] font-medium text-white tracking-tight leading-[1.12]">
              Explore{' '}
              <em className="italic font-normal text-[#C4A97C]">live openings.</em>
            </h1>
            <p className="text-sm sm:text-[15px] text-[#DCE7F3]/85 leading-relaxed">
              Search real publicly listed roles by title, skill, or location—and inspect how your resume stacks up against any posting.
            </p>
          </div>

          {onCheckCustomPosting && (
            <button
              type="button"
              onClick={onCheckCustomPosting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/16 text-[#F4F2ED] border border-white/15 transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
            >
              <FileSearch className="w-3.5 h-3.5 text-[#C4A97C]" />
              <span>Paste posting to check resume fit</span>
            </button>
          )}
        </div>

        {/* High-Contrast Integrated White Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl p-2 flex flex-col lg:flex-row items-stretch lg:items-center gap-2 shadow-sm border border-[#E5E2D9] focus-within:ring-2 focus-within:ring-[#C4A97C]/60"
        >
          <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
            <Search className="w-4 h-4 text-[#52606D] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, role, or skill (e.g. Product Analyst, Backend Engineer)"
              aria-label="Job title, role, or skill"
              className="w-full bg-transparent text-sm text-[#1A2736] placeholder:text-[#52606D]/75 focus:outline-none"
            />
          </div>

          <div className="hidden lg:block w-px h-7 bg-[#E5E2D9] shrink-0" />

          <div className="lg:w-52 flex items-center gap-2 px-3 py-2 border-t lg:border-t-0 border-[#E5E2D9]">
            <MapPin className="w-4 h-4 text-[#52606D] shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location or Remote"
              aria-label="Location"
              className="w-full bg-transparent text-sm text-[#1A2736] placeholder:text-[#52606D]/75 focus:outline-none"
            />
          </div>

          <div className="hidden lg:block w-px h-7 bg-[#E5E2D9] shrink-0" />

          <div className="lg:w-36 px-2 py-1 border-t lg:border-t-0 border-[#E5E2D9]">
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              aria-label="Work arrangement"
              className="w-full px-2 py-1.5 bg-transparent text-sm text-[#1A2736] font-medium focus:outline-none cursor-pointer"
            >
              <option value="any">Any Mode</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSearching || query.trim().length < 2}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isSearching || query.trim().length < 2
                ? 'bg-[#ECE9E1] text-[#7E8B96] border border-[#DCD7CC] cursor-not-allowed'
                : 'ar-btn-primary cursor-pointer'
            }`}
          >
            {isSearching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>{isSearching ? 'Searching...' : 'Search Jobs'}</span>
          </button>
        </form>

        {/* Secondary Level Filter + Quick Top 10 Role Shortcuts */}
        <div className="pt-4 border-t border-white/12 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#DCE7F3]/75 mr-1">
              Experience level:
            </span>
            {[
              '',
              'Entry Level / Early Career',
              'Mid-Level',
              'Senior',
              'Staff / Lead / Manager',
            ].map((lvl) => (
              <button
                key={lvl || 'any'}
                type="button"
                onClick={() => setExperienceLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  experienceLevel === lvl
                    ? 'bg-[#C4A97C] text-[#1A2736]'
                    : 'bg-white/10 text-[#F4F2ED] hover:bg-white/18 border border-white/12'
                }`}
              >
                {lvl || 'All Levels'}
              </button>
            ))}
          </div>

          {discovery && Array.isArray(discovery.topMatchedJobs) && discovery.topMatchedJobs.length > 0 ? (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#C4A97C] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Jump directly to live openings for your Top 10 matched roles:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {discovery.topMatchedJobs.map((job) => {
                  const isActiveQuery =
                    query.toLowerCase() ===
                    (job.searchQuery || job.jobTitle).toLowerCase();
                  return (
                    <button
                      key={job.rank}
                      type="button"
                      onClick={() => handleQuickRoleClick(job)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        isActiveQuery
                          ? 'bg-[#C4A97C] text-[#1A2736] border-[#C4A97C]'
                          : 'bg-white/8 hover:bg-white/16 text-[#F4F2ED] border-white/15'
                      }`}
                    >
                      <span className="font-mono tabular-nums opacity-80 mr-1">
                        #{job.rank}
                      </span>
                      {job.jobTitle}{' '}
                      <span className="font-mono tabular-nums opacity-85 ml-0.5">
                        ({job.matchScore}%)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-[#DCE7F3]/85 flex flex-wrap items-center justify-between gap-3 bg-white/8 border border-white/12 px-4 py-3 rounded-xl">
              <span>
                Want Agent Roger to recommend your Top 10 best-fit roles automatically from your resume first?
              </span>
              <button
                type="button"
                onClick={onGoToDiscovery}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4A97C] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Find My Top 10 Matches</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Error State */}
      {searchError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#FDF3F3] border border-[#EFCACA] text-sm text-[#B43C3C] flex items-center gap-2.5"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Loading State */}
      {isSearching && (
        <div className="ar-paper p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 text-[#255A92] animate-spin mx-auto" />
          <div>
            <h2 className="text-base font-bold text-[#1A2736]">
              Searching live public job boards...
            </h2>
            <p className="text-sm text-[#52606D] mt-1">
              Finding verified openings for &quot;{query}&quot; ({location}) tailored to your profile.
            </p>
          </div>
        </div>
      )}

      {/* ====================================================================
          2. COMPACT ASYMMETRIC EXPLORATION STARTER (Replaces oversized empty box)
         ==================================================================== */}
      {!isSearching && !results && !searchError && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 ar-paper p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#255A92]">
                  Popular Search Directions
                </span>
                <OpportunityHorizonIllustration className="w-16 h-10 shrink-0 hidden sm:block" />
              </div>
              <h2 className="font-editorial text-2xl font-medium text-[#1A2736] leading-snug">
                Start with a role you&apos;re curious about.
              </h2>
              <p className="text-sm text-[#52606D] leading-relaxed">
                Pick a direction below or enter any job title above to inspect live public openings, salary hints, and tailored resume fit.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                'Data Analyst',
                'Technical Project Manager',
                'Full Stack Software Engineer',
                'Customer Success Manager',
                'UX Product Designer',
                'Operations Specialist',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    executeSearch(sample, location, workMode, experienceLevel);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#FAF8F4] hover:bg-[#255A92] hover:text-white text-[#1A2736] border border-[#E5E2D9] hover:border-[#255A92] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{sample}</span>
                  <ArrowRight className="w-3 h-3 opacity-70" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 ar-paper overflow-hidden flex flex-col">
            <div className="flex-1 relative min-h-[190px]">
              <OpportunityEditorialPhoto />
            </div>
            <div className="px-5 py-4 bg-[#FAF8F4] border-t border-[#E5E2D9] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1A2736]">
                  Apply with clarity, not guesswork
                </div>
                <p className="text-[11px] text-[#52606D] mt-0.5 leading-snug">
                  Every listing includes a one-click resume fit check against its requirements.
                </p>
              </div>
              <FileSearch className="w-4 h-4 text-[#255A92] shrink-0" />
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          3. POPULATED LIVE JOB OPENINGS
         ==================================================================== */}
      {!isSearching && results && (
        <div className="space-y-6 animate-fade-in">
          {/* Market Snapshot + Direct External Board Shortcuts */}
          <div className="ar-paper p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#235342] font-mono tabular-nums">
                {(Array.isArray(results.openings) ? results.openings : []).length} live{' '}
                {(Array.isArray(results.openings) ? results.openings : []).length === 1
                  ? 'opening'
                  : 'openings'}{' '}
                found · Updated {new Date(results.searchedAt).toLocaleTimeString()}
              </div>
              <p className="text-sm text-[#1A2736] leading-relaxed">
                {sanitizeJobText(results.marketNote)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
              <span className="text-[#52606D] font-medium">Also browse:</span>
              <a
                href={`https://www.google.com/search?q=${encodedQuery}+${encodedLoc}+jobs&ibp=htl;jobs`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-[#EAF1F8] text-[#1A2736] hover:text-[#1D4672] border border-[#E5E2D9] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Google Jobs</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={`https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=${encodedLoc}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-[#EAF1F8] text-[#1A2736] hover:text-[#1D4672] border border-[#E5E2D9] font-semibold transition-colors whitespace-nowrap"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={`https://www.indeed.com/jobs?q=${encodedQuery}&l=${encodedLoc}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-[#EAF1F8] text-[#1A2736] hover:text-[#1D4672] border border-[#E5E2D9] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Indeed</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Crisp Openings Grid */}
          {Array.isArray(results.openings) && results.openings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.openings.map((opening) => (
                <article
                  key={opening.id}
                  className="ar-paper hover:border-[#255A92]/55 p-6 flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="space-y-3.5">
                    <div>
                      <div className="text-xs text-[#52606D] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-semibold text-[#255A92]">
                          {sanitizeJobText(opening.sourceName)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{sanitizeJobText(opening.postedHint)}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1A2736] mt-1 leading-snug">
                        {sanitizeJobText(opening.title)}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#52606D]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A2736]">
                          <Building className="w-3.5 h-3.5 text-[#255A92]" />
                          {sanitizeJobText(opening.company)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#52606D]" />
                          {sanitizeJobText(opening.location)}
                        </span>
                        {opening.workType !== 'Not specified' && (
                          <span className="inline-flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-[#52606D]" />
                            {opening.workType}
                          </span>
                        )}
                        {opening.salaryRange && opening.salaryRange !== 'Not listed' && (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-[#235342]">
                            <DollarSign className="w-3.5 h-3.5" />
                            {sanitizeJobText(opening.salaryRange)}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#364454] leading-relaxed">
                      {sanitizeJobText(opening.summary)}
                    </p>

                    {opening.whyItFits && (
                      <p className="text-xs text-[#364454] bg-[#FAF8F4] border border-[#E5E2D9] px-3.5 py-2.5 rounded-lg leading-relaxed">
                        <span className="font-semibold text-[#235342]">
                          Why it fits:{' '}
                        </span>
                        {sanitizeJobText(opening.whyItFits)}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E5E2D9] flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAuditOpening(opening)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1A2736] bg-[#FAF8F4] hover:bg-[#EAF1F8] hover:text-[#1D4672] border border-[#E5E2D9] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <FileSearch className="w-3.5 h-3.5 text-[#255A92]" />
                      <span>Check My Resume Fit</span>
                    </button>

                    <a
                      href={getSafeExternalUrl(opening.applyUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ar-btn-primary px-4 py-2 text-xs"
                    >
                      <span>View &amp; Apply Online</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="ar-paper p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#1A2736]">
                No eligible live openings found in {sanitizeJobText(results.location) || 'this location'} for that filter.
              </p>
              <p className="text-xs text-[#52606D]">
                Try broadening your keywords or work mode, or use the Google Jobs, LinkedIn, and Indeed search links above to view active employer postings.
              </p>
            </div>
          )}

          {/* Verified Public Web Sources */}
          {Array.isArray(results.groundingSources) && results.groundingSources.length > 0 && (
            <div className="ar-paper p-5 sm:p-6 space-y-3">
              <h4 className="text-xs font-bold text-[#52606D] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#255A92]" />
                <span>
                  Verified Public Web Sources ({results.groundingSources.length})
                </span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {results.groundingSources.map((src, idx) => (
                  <a
                    key={idx}
                    href={getSafeExternalUrl(src.uri)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-lg border border-[#E5E2D9] hover:border-[#255A92]/50 bg-[#FAF8F4] hover:bg-white transition-colors flex items-center justify-between gap-2 text-xs text-[#1A2736] font-medium"
                  >
                    <span className="truncate">{src.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#255A92] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
