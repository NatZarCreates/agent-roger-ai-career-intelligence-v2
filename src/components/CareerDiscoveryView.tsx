import React, { useState, useRef, useMemo } from 'react';
import {
  Compass,
  Upload,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileEdit,
  FileSearch,
  SlidersHorizontal,
  Bookmark,
  Trash2,
  ShieldCheck,
  ArrowRight,
  Layers,
  Award,
  TrendingUp,
  Briefcase,
  Search,
} from 'lucide-react';
import {
  CareerDiscoveryProfile,
  CareerPreferences,
  CareerStage,
  CAREER_STAGE_LABELS,
  TopMatchedJob,
} from '../types/career';
import { SavedDiscoveryItem } from '../contexts/AuthContext';
import { anonymizeResume } from '../utils/resumeAnonymizer';

interface CareerDiscoveryViewProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  discovery: CareerDiscoveryProfile | null;
  setDiscovery: (profile: CareerDiscoveryProfile | null) => void;
  interestedFields: string[];
  openToExploring: boolean;
  careerStage: CareerStage;
  targetRoleFocus: string;
  preferences: CareerPreferences;
  isAnonymizeEnabled: boolean;
  setIsAnonymizeEnabled: (enabled: boolean) => void;
  isSignedIn: boolean;
  savedDiscoveries: SavedDiscoveryItem[];
  onSaveDiscovery: (profile: CareerDiscoveryProfile) => Promise<void>;
  onDeleteDiscovery: (id: string) => Promise<void>;
  onOpenCustomizeProfile: () => void;
  onExploreLiveJobsForRole: (job: TopMatchedJob) => void;
  onExploreLiveJobsForField: (field: string) => void;
  onImproveResumeForRole: (roleTitle?: string) => void;
  onBuildResumeFromScratch: () => void;
  onAuditSpecificRole: (roleTitle: string) => void;
  onPromptSignIn: () => void;
  onSyncResumeToAccount: (text: string, filename?: string) => void;
}

export const CareerDiscoveryView: React.FC<CareerDiscoveryViewProps> = ({
  resumeText,
  setResumeText,
  discovery,
  setDiscovery,
  interestedFields,
  openToExploring,
  careerStage,
  targetRoleFocus,
  preferences,
  isAnonymizeEnabled,
  setIsAnonymizeEnabled,
  isSignedIn,
  savedDiscoveries,
  onSaveDiscovery,
  onDeleteDiscovery,
  onOpenCustomizeProfile,
  onExploreLiveJobsForRole,
  onExploreLiveJobsForField,
  onImproveResumeForRole,
  onBuildResumeFromScratch,
  onAuditSpecificRole,
  onPromptSignIn,
  onSyncResumeToAccount,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [qualFilter, setQualFilter] = useState<'ALL' | 'Automatically Qualified' | 'Strong Fit' | 'High-Potential Pivot'>('ALL');
  const [skillCatFilter, setSkillCatFilter] = useState<string>('ALL');
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [showResumeEditor, setShowResumeEditor] = useState(!discovery);

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(`"${file.name}" exceeds the 10MB limit.`);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isPdfOrDocx = lowerName.endsWith('.pdf') || lowerName.endsWith('.docx');
    const isTextDoc = lowerName.endsWith('.txt') || lowerName.endsWith('.md') || lowerName.endsWith('.text');

    if (!isPdfOrDocx && !isTextDoc) {
      setUploadError('Unsupported format. Please upload a PDF, Word (.docx), Markdown (.md), or text (.txt) file.');
      return;
    }

    setIsParsingDoc(true);
    try {
      if (isTextDoc) {
        const text = await file.text();
        setResumeText(text);
        setUploadedFilename(file.name);
        onSyncResumeToAccount(text, file.name);
      } else {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve((e.target?.result as string) || '');
          reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
          reader.readAsDataURL(file);
        });
        const res = await fetch('/api/parse-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, fileData: dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to extract document text.');
        setResumeText(data.text);
        setUploadedFilename(data.filename);
        onSyncResumeToAccount(data.text, data.filename);
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Error processing resume file.');
    } finally {
      setIsParsingDoc(false);
    }
  };

  const handleRunDiscovery = async () => {
    if (isAnalyzing) return;
    if (resumeText.trim().length < 30) {
      setAnalyzeError('Please upload or paste at least 30 characters of your resume first (or build one in Resume Studio).');
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);
    setJustSaved(false);
    setLoadingStage('Reading your skills, experience, and accomplishments...');

    const t1 = setTimeout(() => setLoadingStage('Comparing your profile across career paths...'), 2500);
    const t2 = setTimeout(() => setLoadingStage('Ranking your Top 10 best-fit roles and salary benchmarks...'), 6000);

    try {
      const textToSend = isAnonymizeEnabled ? anonymizeResume(resumeText).anonymizedText : resumeText;
      const response = await fetch('/api/discover-careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: textToSend,
          interestedFields,
          openToExploring,
          careerStage,
          targetRoleFocus,
          preferences,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Server responded with HTTP ${response.status}`);
      }
      setDiscovery(data as CareerDiscoveryProfile);
      setShowResumeEditor(false);
      if (isSignedIn) {
        onSyncResumeToAccount(resumeText, uploadedFilename || 'Active Resume');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setAnalyzeError(err?.message || 'Failed to analyze resume.');
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsAnalyzing(false);
      setLoadingStage('');
    }
  };

  const handleSave = async () => {
    if (!discovery || isSaving) return;
    if (!isSignedIn) {
      onPromptSignIn();
      return;
    }
    setIsSaving(true);
    try {
      await onSaveDiscovery(discovery);
      setJustSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredTopJobs = useMemo(() => {
    if (!discovery) return [];
    if (qualFilter === 'ALL') return discovery.topMatchedJobs;
    return discovery.topMatchedJobs.filter((j) => j.qualificationStatus === qualFilter);
  }, [discovery, qualFilter]);

  const filteredSkills = useMemo(() => {
    if (!discovery) return [];
    if (skillCatFilter === 'ALL') return discovery.coreSkills;
    return discovery.coreSkills.filter((s) => s.category === skillCatFilter);
  }, [discovery, skillCatFilter]);

  const skillCategories = useMemo(() => {
    if (!discovery) return [];
    return Array.from(new Set(discovery.coreSkills.map((s) => s.category)));
  }, [discovery]);

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header & Profile Context Bar */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-semibold text-[#0052FF] tracking-tight">
              Resume Intelligence &amp; Career Discovery
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight">
              Discover the Top 10 jobs you already qualify for
            </h2>
            <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
              Upload your resume to map your skills and experience, compare how you stack up across different career paths, and browse live public openings you can apply to right away.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCustomizeProfile}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] hover:bg-[#F0F5FF] border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#0052FF]" />
              <span>Customize Fields</span>
            </button>
            <button
              type="button"
              onClick={onBuildResumeFromScratch}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#0B192C] bg-white hover:bg-slate-50 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileEdit className="w-4 h-4 text-[#0D9488]" />
              <span>Build From Scratch</span>
            </button>
          </div>
        </div>

        {/* Active Interests Summary Strip (Clean Unboxed Metadata) */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-[#0B192C]">Stage:</strong> {CAREER_STAGE_LABELS[careerStage].label}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              <strong className="text-[#0B192C]">Scope:</strong>{' '}
              {openToExploring
                ? 'Open to exploring all matching fields'
                : interestedFields.length > 0
                ? `Focused on ${interestedFields.slice(0, 3).join(', ')}${interestedFields.length > 3 ? ` +${interestedFields.length - 3} more` : ''}`
                : 'Auto-discover from resume'}
            </span>
            {targetRoleFocus && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>
                  <strong className="text-[#0B192C]">Target Focus:</strong> {targetRoleFocus}
                </span>
              </>
            )}
          </div>
          {discovery && (
            <button
              type="button"
              onClick={() => setShowResumeEditor((prev) => !prev)}
              className="text-xs font-semibold text-[#0052FF] hover:text-[#0041CC] cursor-pointer whitespace-nowrap"
            >
              {showResumeEditor ? 'Hide Resume Input' : 'Update Resume & Re-Analyze'}
            </button>
          )}
        </div>
      </div>

      {/* Saved Discoveries Bar (if signed in and history exists) */}
      {isSignedIn && savedDiscoveries.length > 0 && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#0052FF]" />
              <span>Your Saved Career Discoveries ({savedDiscoveries.length})</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedDiscoveries.slice(0, 6).map((item) => {
              const isCurrent = discovery?.id === item.profileData?.id;
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border flex items-start justify-between gap-2 transition-colors ${
                    isCurrent ? 'border-[#0052FF] bg-[#F0F5FF]' : 'border-slate-200/80 bg-[#F8FAFC] hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDiscovery(item.profileData);
                      setShowResumeEditor(false);
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0B192C] truncate">{item.headline}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      {item.experienceLevel} · {item.profileData?.topMatchedJobs?.length || 10} matched roles
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDiscovery(item.id)}
                    className="p-1 text-slate-400 hover:text-[#DC2626] rounded cursor-pointer shrink-0"
                    title="Delete saved discovery"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Resume Upload / Paste Card */}
      {(showResumeEditor || !discovery) && (
        <div
          onDragEnter={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragActive(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
          }}
          className={`relative bg-white border rounded-3xl overflow-hidden transition-all ${
            dragActive ? 'border-[#0052FF] ring-2 ring-[#0052FF]/20' : 'border-slate-200/80'
          }`}
        >
          {dragActive && (
            <div className="absolute inset-0 z-20 bg-[#0052FF]/5 backdrop-blur-[1px] border-2 border-dashed border-[#0052FF] rounded-3xl flex flex-col items-center justify-center pointer-events-none">
              <Upload className="w-8 h-8 text-[#0052FF] mb-2" />
              <p className="text-sm font-bold text-[#0B192C]">Drop your resume file here</p>
              <p className="text-xs text-[#475569] mt-0.5">PDF, DOCX, TXT, or Markdown up to 10MB</p>
            </div>
          )}

          <div className="px-6 py-4 border-b border-slate-100 bg-[#F8FAFC]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#0B192C]">
                Your Resume or Experience Summary
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Upload PDF/DOCX or paste your resume below. No resume yet?{' '}
                <button
                  type="button"
                  onClick={onBuildResumeFromScratch}
                  className="text-[#0052FF] font-semibold hover:text-[#0041CC] cursor-pointer"
                >
                  Let Agent Roger build one with you
                </button>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md,.text"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                }}
                className="hidden"
              />
              <button
                type="button"
                disabled={isParsingDoc}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer whitespace-nowrap"
              >
                {isParsingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0052FF]" /> : <Upload className="w-3.5 h-3.5 text-[#0052FF]" />}
                <span>{isParsingDoc ? 'Extracting...' : 'Upload PDF / DOCX'}</span>
              </button>
              {resumeText && (
                <button
                  type="button"
                  onClick={() => {
                    setResumeText('');
                    setUploadedFilename(null);
                  }}
                  className="p-2 text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 rounded-xl cursor-pointer"
                  title="Clear resume text"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {uploadError && (
            <div className="px-6 py-2.5 bg-red-50 border-b border-red-200 text-xs text-[#DC2626] flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {uploadError}
              </span>
              <button type="button" onClick={() => setUploadError(null)} className="font-semibold cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {uploadedFilename && (
            <div className="px-6 py-2.5 bg-[#F0F5FF] border-b border-blue-200/70 text-xs text-[#0B192C] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0052FF] shrink-0" />
              <span>
                Loaded <strong>{uploadedFilename}</strong> ({wordCount.toLocaleString()} words)
              </span>
            </div>
          )}

          <div className="p-6 space-y-4">
            <div className="rounded-2xl border border-slate-200/80 focus-within:border-[#0052FF] focus-within:ring-2 focus-within:ring-[#0052FF]/10 overflow-hidden bg-[#FAFBFD] focus-within:bg-white transition-colors">
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume, LinkedIn summary, or work/project history here...

Tip: Include jobs, internships, school or personal projects, tools you use, and achievements. Agent Roger maps both direct experience and transferable skills across industries."
                className="w-full min-h-[250px] p-5 bg-transparent text-[14.5px] text-[#0B192C] placeholder:text-[#94A3B8] font-sans leading-[1.65] focus:outline-none resize-y custom-scrollbar"
              />
            </div>

            {analyzeError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-[#DC2626] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{analyzeError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymizeEnabled}
                    onChange={(e) => setIsAnonymizeEnabled(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-[#0052FF] cursor-pointer"
                  />
                  <ShieldCheck className={`w-4 h-4 ${isAnonymizeEnabled ? 'text-[#0D9488]' : 'text-slate-400'}`} />
                  <span className="font-medium text-[#0B192C]">Anonymize personal contact details</span>
                </label>
                <span className="font-mono tabular-nums">
                  {wordCount.toLocaleString()} words · {resumeText.length.toLocaleString()} chars
                </span>
              </div>

              <button
                type="button"
                disabled={isAnalyzing || isParsingDoc || resumeText.trim().length < 30}
                onClick={handleRunDiscovery}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                  isAnalyzing || isParsingDoc || resumeText.trim().length < 30
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    : 'bg-[#0052FF] hover:bg-[#0041CC] text-white cursor-pointer active:scale-[0.99]'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{loadingStage || 'Analyzing Resume...'}</span>
                  </>
                ) : (
                  <>
                    <Compass className="w-4 h-4" />
                    <span>Analyze Resume &amp; Find Top 10 Jobs</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DISCOVERY RESULTS DASHBOARD */}
      {discovery && (
        <div className="space-y-7 animate-fade-in">
          {/* 1. Bright Editorial Candidate Snapshot */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
              <div className="space-y-2 max-w-3xl">
                <div className="text-xs font-semibold text-[#0052FF]">
                  {discovery.experienceLevel} · {discovery.estimatedYearsExperience} · Analyzed{' '}
                  {new Date(discovery.generatedAt).toLocaleDateString()}
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight leading-snug">
                  {discovery.headline}
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {discovery.executiveOverview}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || justSaved}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {justSaved ? <CheckCircle2 className="w-4 h-4 text-[#0D9488]" /> : <Bookmark className="w-4 h-4 text-[#0052FF]" />}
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
                  onClick={() => onImproveResumeForRole(discovery.topMatchedJobs[0]?.jobTitle)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Improve My Resume</span>
                </button>
              </div>
            </div>

            {/* Clean 4-Metric Horizontal Strip */}
            <div className="pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div>
                <div className="text-xs font-medium text-[#64748B]">Top Match Score</div>
                <div className="text-3xl font-extrabold font-mono tabular-nums text-[#0B192C] mt-1">
                  {discovery.topMatchedJobs[0]?.matchScore ?? '—'}%
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-[#64748B]">Automatically Qualified</div>
                <div className="text-3xl font-extrabold font-mono tabular-nums text-[#0D9488] mt-1">
                  {discovery.topMatchedJobs.filter((j) => j.qualificationStatus === 'Automatically Qualified').length}
                  <span className="text-sm font-sans font-medium text-[#64748B] ml-1">roles</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-[#64748B]">Verified Skills Mapped</div>
                <div className="text-3xl font-extrabold font-mono tabular-nums text-[#0B192C] mt-1">
                  {discovery.coreSkills.length}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-[#64748B]">Career Paths Compared</div>
                <div className="text-3xl font-extrabold font-mono tabular-nums text-[#0052FF] mt-1">
                  {discovery.careerPathComparisons.length}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Top 10 Matched Roles Comparative Board */}
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0B192C] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#0052FF]" />
                  <span>Your Top 10 Matching Jobs</span>
                </h3>
                <p className="text-sm text-[#475569] mt-0.5">
                  Ranked comparatively from your resume evidence. Click any role to browse live openings online.
                </p>
              </div>

              {/* Interactive Filter Tabs */}
              <div className="inline-flex items-center gap-1 p-1 bg-[#F8FAFC] border border-slate-200/80 rounded-xl self-start md:self-auto overflow-x-auto max-w-full">
                {(['ALL', 'Automatically Qualified', 'Strong Fit', 'High-Potential Pivot'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setQualFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      qualFilter === tab
                        ? 'bg-white text-[#0B192C] shadow-2xs'
                        : 'text-[#64748B] hover:text-[#0B192C]'
                    }`}
                  >
                    {tab === 'ALL' ? `All (${discovery.topMatchedJobs.length})` : tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredTopJobs.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#475569]">
                  No roles in this filter category. Switch to &quot;All&quot; to see all 10 matches.
                </div>
              ) : (
                filteredTopJobs.map((job) => {
                  const statusColor =
                    job.qualificationStatus === 'Automatically Qualified'
                      ? 'text-[#0D9488]'
                      : job.qualificationStatus === 'Strong Fit'
                      ? 'text-[#0052FF]'
                      : 'text-[#D97706]';

                  const barColor =
                    job.matchScore >= 85
                      ? 'bg-[#0D9488]'
                      : job.matchScore >= 72
                      ? 'bg-[#0052FF]'
                      : 'bg-[#0284C7]';

                  return (
                    <div
                      key={job.rank}
                      className="p-6 hover:bg-[#FAFBFD] transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          {/* Rank Number */}
                          <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-center font-mono tabular-nums font-bold text-sm text-[#0B192C] shrink-0">
                            #{job.rank}
                          </div>

                          <div className="min-w-0 flex-1 space-y-2.5">
                            <div>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                <button
                                  type="button"
                                  onClick={() => onExploreLiveJobsForRole(job)}
                                  className="text-base font-bold text-[#0B192C] hover:text-[#0052FF] transition-colors text-left cursor-pointer"
                                >
                                  {job.jobTitle}
                                </button>
                                <span className={`text-xs font-semibold ${statusColor}`}>
                                  {job.qualificationStatus}
                                </span>
                              </div>
                              <div className="text-xs text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span>{job.field}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums font-medium text-[#0B192C]">
                                  Est. {job.estimatedSalaryRange}
                                </span>
                              </div>
                            </div>

                            {/* Comparative Progress Bar */}
                            <div className="max-w-md flex items-center gap-3">
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${barColor}`}
                                  style={{ width: `${job.matchScore}%` }}
                                />
                              </div>
                              <span className="font-mono tabular-nums text-xs font-bold text-[#0B192C] w-10 text-right">
                                {job.matchScore}%
                              </span>
                            </div>

                            <p className="text-sm text-[#334155] leading-relaxed">
                              {job.whyYouQualify}
                            </p>

                            {/* Clean Unboxed Matching Skills & Gaps Metadata */}
                            <div className="text-xs text-[#475569] space-y-1 pt-0.5">
                              {job.matchingSkills.length > 0 && (
                                <div>
                                  <span className="font-semibold text-[#0B192C]">Matched evidence: </span>
                                  <span>{job.matchingSkills.join(' · ')}</span>
                                </div>
                              )}
                              {job.gapsToWatch.length > 0 && (
                                <div>
                                  <span className="font-semibold text-[#D97706]">Watch / close: </span>
                                  <span>{job.gapsToWatch.join(' · ')}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Role Action Controls */}
                        <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0 lg:w-48">
                          <button
                            type="button"
                            onClick={() => onExploreLiveJobsForRole(job)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto lg:w-full"
                          >
                            <Search className="w-3.5 h-3.5" />
                            <span>View Live Openings</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>

                          <div className="flex items-center gap-2 w-full sm:w-auto lg:w-full">
                            <button
                              type="button"
                              onClick={() => onImproveResumeForRole(job.jobTitle)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#0B192C] bg-white hover:bg-[#F8FAFC] border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <FileEdit className="w-3.5 h-3.5 text-[#0D9488]" />
                              <span>Tailor</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onAuditSpecificRole(job.jobTitle)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#0B192C] bg-white hover:bg-[#F8FAFC] border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <FileSearch className="w-3.5 h-3.5 text-[#0052FF]" />
                              <span>Audit JD</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 3. How Your Resume Stacks Up Across Different Career Paths */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0B192C] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#0D9488]" />
                  <span>Career Path Readiness Comparison</span>
                </h3>
                <p className="text-sm text-[#475569] mt-0.5">
                  See how competitively your resume stacks up across different fields and career tracks.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCustomizeProfile}
                className="text-xs sm:text-sm font-semibold text-[#0052FF] hover:text-[#0041CC] cursor-pointer self-start sm:self-auto whitespace-nowrap"
              >
                Compare Different Fields →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {discovery.careerPathComparisons.map((path, idx) => (
                <div key={idx} className="p-5 rounded-2xl border border-slate-200/80 bg-[#FAFBFD] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-base font-bold text-[#0B192C]">{path.field}</h4>
                      <div className="text-xs font-semibold text-[#0D9488] mt-0.5">{path.readinessLabel}</div>
                    </div>
                    <div className="font-mono tabular-nums text-xl font-extrabold text-[#0B192C]">
                      {path.readinessScore}%
                    </div>
                  </div>

                  <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        path.readinessScore >= 80
                          ? 'bg-[#0D9488]'
                          : path.readinessScore >= 65
                          ? 'bg-[#0052FF]'
                          : 'bg-[#D97706]'
                      }`}
                      style={{ width: `${path.readinessScore}%` }}
                    />
                  </div>

                  <p className="text-sm text-[#475569] leading-relaxed">{path.summary}</p>

                  <div className="pt-2 border-t border-slate-200/60 space-y-1.5 text-xs">
                    <div>
                      <span className="font-semibold text-[#0D9488]">Top advantage: </span>
                      <span className="text-[#334155]">{path.topAdvantage}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#D97706]">Primary gap: </span>
                      <span className="text-[#334155]">{path.primaryGap}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onExploreLiveJobsForField(path.field)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0052FF] hover:text-[#0041CC] pt-1 cursor-pointer"
                  >
                    <span>Search live {path.field} openings</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Skills Inventory & Transferable Strengths / Gaps */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Core Skills Table */}
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#0052FF]" />
                    <span>Verified Skills &amp; Experience Map</span>
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Capabilities extracted directly from your resume evidence
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 bg-[#F8FAFC] p-1 rounded-xl border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setSkillCatFilter('ALL')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      skillCatFilter === 'ALL' ? 'bg-white text-[#0B192C] shadow-2xs' : 'text-[#64748B]'
                    }`}
                  >
                    All
                  </button>
                  {skillCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSkillCatFilter(cat)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        skillCatFilter === cat ? 'bg-white text-[#0B192C] shadow-2xs' : 'text-[#64748B]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredSkills.map((skill, idx) => (
                  <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0B192C]">{skill.name}</span>
                        <span className="text-xs text-[#64748B]">· {skill.category}</span>
                      </div>
                      <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{skill.evidence}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        skill.proficiency === 'Expert'
                          ? 'text-[#0D9488]'
                          : skill.proficiency === 'Proficient'
                          ? 'text-[#0052FF]'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {skill.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Transferable Strengths + Priority Gaps */}
            <div className="lg:col-span-5 space-y-6">
              {/* Transferable Strengths */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#0D9488]" />
                    <span>Transferable Cross-Domain Strengths</span>
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Capabilities that travel cleanly across industries
                  </p>
                </div>
                <div className="space-y-4">
                  {discovery.transferableStrengths.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="text-sm font-bold text-[#0B192C]">{item.strength}</div>
                      <p className="text-xs text-[#475569] leading-relaxed">{item.explanation}</p>
                      {item.applicableFields.length > 0 && (
                        <div className="text-xs font-medium text-[#0D9488]">
                          Applies to: {item.applicableFields.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Priority Gaps to Close */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[#D97706]" />
                    <span>High-Leverage Skill Gaps to Close</span>
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Targeted upgrades that unlock higher-tier roles
                  </p>
                </div>
                <div className="divide-y divide-slate-100">
                  {discovery.skillGapsToClose.map((gap, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0B192C]">{gap.skill}</span>
                        <span
                          className={`text-xs font-semibold ${
                            gap.priority === 'High'
                              ? 'text-[#DC2626]'
                              : gap.priority === 'Medium'
                              ? 'text-[#D97706]'
                              : 'text-[#64748B]'
                          }`}
                        >
                          {gap.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs text-[#475569]">{gap.impact}</p>
                      <p className="text-xs text-[#0B192C] font-medium">
                        Action: <span className="font-normal text-[#334155]">{gap.howToClose}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
