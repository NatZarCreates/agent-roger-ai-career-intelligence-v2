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
} from 'lucide-react';
import {
  CareerDiscoveryProfile,
  JobSearchResponse,
  LiveJobOpening,
  TopMatchedJob,
} from '../types/career';

interface JobSearchViewProps {
  initialQuery: string;
  initialLocation: string;
  initialWorkMode: string;
  autoSearchNonce: number;
  discovery: CareerDiscoveryProfile | null;
  resumeText: string;
  onAuditOpening: (opening: LiveJobOpening) => void;
  onGoToDiscovery: () => void;
}

export const JobSearchView: React.FC<JobSearchViewProps> = ({
  initialQuery,
  initialLocation,
  initialWorkMode,
  autoSearchNonce,
  discovery,
  resumeText,
  onAuditOpening,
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
        setSearchError('Enter a job title, field, or skill keyword to search live public openings.');
        return;
      }

      setIsSearching(true);
      setSearchError(null);
      try {
        const res = await fetch('/api/search-jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: cleanQ,
            location: loc.trim() || 'United States',
            workMode: mode,
            experienceLevel: exp,
            resumeContext: discovery
              ? `${discovery.headline}. Core skills: ${discovery.coreSkills.slice(0, 10).map((s) => s.name).join(', ')}`
              : resumeText.slice(0, 800),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Search failed with HTTP ${res.status}`);
        }
        setResults(data as JobSearchResponse);
      } catch (err: any) {
        setSearchError(err?.message || 'Unable to search live job openings right now.');
      } finally {
        setIsSearching(false);
      }
    },
    [discovery, resumeText]
  );

  // Sync & auto-search when triggered by clicking one of the Top 10 matched roles
  useEffect(() => {
    if (autoSearchNonce > 0 && initialQuery) {
      setQuery(initialQuery);
      setLocation(initialLocation || 'United States');
      setWorkMode(initialWorkMode || 'any');
      executeSearch(initialQuery, initialLocation || 'United States', initialWorkMode || 'any', experienceLevel);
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

  const encodedQuery = encodeURIComponent(`${query.trim()} ${workMode === 'remote' ? 'remote' : ''}`.trim());
  const encodedLoc = encodeURIComponent(location.trim() || 'United States');

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Unified WayUp-Inspired Search Header & Bar */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold text-[#0052FF] tracking-tight">
            Live Public Job Explorer
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            Browse real openings you can apply to today
          </h2>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
            Search live public listings curated from verified job boards and web search—either by keyword or straight from your Top 10 matched roles.
          </p>
        </div>

        {/* Unified Horizontal Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-2 flex flex-col lg:flex-row items-stretch lg:items-center gap-2 focus-within:border-[#0052FF] focus-within:bg-white transition-colors"
        >
          <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
            <Search className="w-4 h-4 text-[#64748B] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, role, or skill (e.g. Product Analyst, Backend Engineer)"
              aria-label="Job title, role, or skill"
              className="w-full bg-transparent text-sm text-[#0B192C] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>

          <div className="hidden lg:block w-px h-7 bg-slate-200 shrink-0" />

          <div className="lg:w-52 flex items-center gap-2 px-3 py-2 border-t lg:border-t-0 border-slate-200/80">
            <MapPin className="w-4 h-4 text-[#64748B] shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location or Remote"
              aria-label="Location"
              className="w-full bg-transparent text-sm text-[#0B192C] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>

          <div className="hidden lg:block w-px h-7 bg-slate-200 shrink-0" />

          <div className="lg:w-36 px-2 py-1 border-t lg:border-t-0 border-slate-200/80">
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              aria-label="Work arrangement"
              className="w-full px-2 py-1.5 bg-transparent text-sm text-[#0B192C] font-medium focus:outline-none cursor-pointer"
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
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isSearching || query.trim().length < 2
                ? 'bg-slate-200/70 text-slate-400 cursor-not-allowed'
                : 'bg-[#0052FF] hover:bg-[#0041CC] text-white cursor-pointer'
            }`}
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{isSearching ? 'Searching...' : 'Search Jobs'}</span>
          </button>
        </form>

        {/* Secondary Level Filter + Quick Top 10 Suggestions */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#64748B] mr-1">Experience level:</span>
            {['', 'Entry Level / Early Career', 'Mid-Level', 'Senior', 'Staff / Lead / Manager'].map((lvl) => (
              <button
                key={lvl || 'any'}
                type="button"
                onClick={() => setExperienceLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  experienceLevel === lvl
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0B192C] border border-slate-200/70'
                }`}
              >
                {lvl || 'All Levels'}
              </button>
            ))}
          </div>

          {discovery && discovery.topMatchedJobs.length > 0 ? (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#0B192C] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0052FF]" />
                <span>Jump directly to live openings for your Top 10 matched roles:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {discovery.topMatchedJobs.map((job) => (
                  <button
                    key={job.rank}
                    type="button"
                    onClick={() => handleQuickRoleClick(job)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      query.toLowerCase() === (job.searchQuery || job.jobTitle).toLowerCase()
                        ? 'bg-[#0052FF] text-white border-[#0052FF]'
                        : 'bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] border-slate-200 hover:border-[#0052FF]/40'
                    }`}
                  >
                    #{job.rank} {job.jobTitle} ({job.matchScore}%)
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-sm text-[#475569] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] border border-slate-200/70 px-4 py-3.5 rounded-2xl">
              <span>Want Agent Roger to recommend your Top 10 best-fit roles automatically from your resume first?</span>
              <button
                type="button"
                onClick={onGoToDiscovery}
                className="font-semibold text-[#0052FF] hover:text-[#0041CC] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4" />
                <span>Run Career Discovery</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error State */}
      {searchError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-[#DC2626] flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Loading State */}
      {isSearching && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 text-[#0052FF] animate-spin mx-auto" />
          <div>
            <h3 className="text-base font-bold text-[#0B192C]">Searching live public job boards...</h3>
            <p className="text-sm text-[#475569] mt-1">
              Finding verified openings for &quot;{query}&quot; ({location}) tailored to your profile.
            </p>
          </div>
        </div>
      )}

      {/* Empty Initial State */}
      {!isSearching && !results && !searchError && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F5FF] text-[#0052FF] mx-auto flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="text-lg font-bold text-[#0B192C]">Start with a role you&apos;re curious about</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Enter any title above — or try a popular search below — to pull real publicly listed openings you can apply to directly.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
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
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#F8FAFC] hover:bg-[#0052FF] hover:text-white text-[#0B192C] border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Populated Live Job Openings */}
      {!isSearching && results && (
        <div className="space-y-6 animate-fade-in">
          {/* Market Snapshot + Direct External Board Shortcuts */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#0D9488] font-mono tabular-nums">
                {results.openings.length} live openings found · Updated {new Date(results.searchedAt).toLocaleTimeString()}
              </div>
              <p className="text-sm text-[#0B192C] leading-relaxed">{results.marketNote}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
              <span className="text-[#64748B] font-medium">Also browse:</span>
              <a
                href={`https://www.google.com/search?q=${encodedQuery}+${encodedLoc}+jobs&ibp=htl;jobs`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] border border-slate-200/80 font-semibold transition-colors whitespace-nowrap"
              >
                <span>Google Jobs</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={`https://www.linkedin.com/jobs/search/?keywords=${encodedQuery}&location=${encodedLoc}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] border border-slate-200/80 font-semibold transition-colors whitespace-nowrap"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={`https://www.indeed.com/jobs?q=${encodedQuery}&l=${encodedLoc}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] border border-slate-200/80 font-semibold transition-colors whitespace-nowrap"
              >
                <span>Indeed</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* WayUp-Style Crisp Openings Grid */}
          {results.openings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.openings.map((opening) => (
                <article
                  key={opening.id}
                  className="bg-white border border-slate-200/80 hover:border-[#0052FF]/45 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all"
                >
                  <div className="space-y-3.5">
                    <div>
                      <div className="text-xs text-[#64748B] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-semibold text-[#0052FF]">{opening.sourceName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opening.postedHint}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0B192C] mt-1 leading-snug">
                        {opening.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#475569]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B192C]">
                          <Building className="w-3.5 h-3.5 text-[#0D9488]" />
                          {opening.company}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                          {opening.location}
                        </span>
                        {opening.workType !== 'Not specified' && (
                          <span className="inline-flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-[#64748B]" />
                            {opening.workType}
                          </span>
                        )}
                        {opening.salaryRange && opening.salaryRange !== 'Not listed' && (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-[#0D9488]">
                            <DollarSign className="w-3.5 h-3.5" />
                            {opening.salaryRange}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#334155] leading-relaxed">
                      {opening.summary}
                    </p>

                    {opening.whyItFits && (
                      <p className="text-xs text-[#334155] bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5 rounded-xl leading-relaxed">
                        <span className="font-semibold text-[#0052FF]">Why it fits: </span>
                        {opening.whyItFits}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAuditOpening(opening)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0B192C] bg-[#F8FAFC] hover:bg-[#F0F5FF] hover:text-[#0052FF] border border-slate-200/80 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <FileSearch className="w-3.5 h-3.5 text-[#0052FF]" />
                      <span>Run 5-Dimension Audit</span>
                    </button>

                    <a
                      href={opening.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors whitespace-nowrap"
                    >
                      <span>View &amp; Apply Online</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0B192C]">No structured listings returned for that exact filter.</p>
              <p className="text-xs text-[#475569]">Try broadening the location to &quot;United States&quot; or &quot;Remote&quot;, or open the direct job board links above.</p>
            </div>
          )}

          {/* Verified Public Web Sources */}
          {results.groundingSources.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-3">
              <h4 className="text-xs font-bold text-[#64748B] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Verified Public Web Sources ({results.groundingSources.length})</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {results.groundingSources.map((src, idx) => (
                  <a
                    key={idx}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl border border-slate-200/80 hover:border-[#0052FF]/50 bg-[#F8FAFC] hover:bg-white transition-colors flex items-center justify-between gap-2 text-xs text-[#0B192C] font-medium"
                  >
                    <span className="truncate">{src.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#0052FF] shrink-0" />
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
