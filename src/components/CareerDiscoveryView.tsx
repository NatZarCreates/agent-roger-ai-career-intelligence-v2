import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Compass,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  Bookmark,
  Trash2,
  ShieldCheck,
  Layers,
  Award,
  TrendingUp,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  FileText,
  ArrowRight,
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
import { CareerOverviewCard } from './discovery/CareerOverviewCard';
import { CareerMatchCard } from './discovery/CareerMatchCard';
import { CareerPathsSection } from './discovery/CareerPathsSection';
import { SkillsGrowthSection } from './discovery/SkillsGrowthSection';
import { MatchViewMode, QualFilter } from './discovery/discoveryHelpers';
import {
  CartographicUploadEmblem,
  EditorialCompassRoseIllustration,
  LayeredPaperFrame,
} from './ui/EditorialMotifs';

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
  onPromptSignIn: () => void;
  onSyncResumeToAccount: (text: string, filename?: string) => void;
}

type ResultTab = 'matches' | 'paths' | 'skills';

const DISCOVERY_HIGHLIGHTS = [
  {
    index: '01',
    title: 'Career Matches',
    description:
      'Up to 10 best-fit target roles ranked by resume evidence and salary range context.',
  },
  {
    index: '02',
    title: 'Career Paths',
    description:
      'Direct trajectories compared alongside adjacent pivots and progression steps.',
  },
  {
    index: '03',
    title: 'Resume-Supported Strengths',
    description:
      'Demonstrated work skills distinguished from academic or project exposure.',
  },
  {
    index: '04',
    title: 'Growth Opportunities',
    description:
      'Prioritized skill gaps and practical steps to strengthen your readiness.',
  },
];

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
  onPromptSignIn,
  onSyncResumeToAccount,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [intakeMode, setIntakeMode] = useState<'upload' | 'paste'>(() =>
    resumeText.trim().length > 0 ? 'paste' : 'upload'
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [activeResultTab, setActiveResultTab] = useState<ResultTab>('matches');
  const [qualFilter, setQualFilter] = useState<QualFilter>('ALL');
  const [matchViewMode, setMatchViewMode] = useState<MatchViewMode>('grid');
  const [expandedRanks, setExpandedRanks] = useState<Record<number, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [showResumeEditor, setShowResumeEditor] = useState(!discovery);
  const [showSavedList, setShowSavedList] = useState(!discovery);

  // Reset UI filters and expanded states when a different discovery analysis is loaded
  useEffect(() => {
    if (discovery) {
      setQualFilter('ALL');
      setExpandedRanks({});
      setActiveResultTab('matches');
      setShowResumeEditor(false);
    }
  }, [discovery?.id]);

  // Automatically reveal editor when resumeText becomes populated externally
  useEffect(() => {
    if (resumeText.trim().length > 0) {
      setIntakeMode('paste');
    }
  }, [resumeText]);

  const handleToggleExpandRank = (rank: number) => {
    setExpandedRanks((prev) => ({
      ...prev,
      [rank]: !prev[rank],
    }));
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(`"${file.name}" exceeds the 10MB limit.`);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isPdfOrDocx = lowerName.endsWith('.pdf') || lowerName.endsWith('.docx');
    const isTextDoc =
      lowerName.endsWith('.txt') || lowerName.endsWith('.md') || lowerName.endsWith('.text');

    if (!isPdfOrDocx && !isTextDoc) {
      setUploadError(
        'Unsupported format. Please upload a PDF, Word (.docx), Markdown (.md), or text (.txt) file.'
      );
      return;
    }

    setIsParsingDoc(true);
    try {
      if (isTextDoc) {
        const text = await file.text();
        setResumeText(text);
        setUploadedFilename(file.name);
        setIntakeMode('paste');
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
        setIntakeMode('paste');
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
      setAnalyzeError(
        'Please upload or paste at least 30 characters of your resume first (or build one in Resume Studio).'
      );
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);
    setJustSaved(false);
    setLoadingStage('Reading your skills, experience, and accomplishments...');

    const t1 = setTimeout(
      () => setLoadingStage('Comparing your profile across career paths...'),
      2500
    );
    const t2 = setTimeout(
      () => setLoadingStage('Ranking your best-fit roles and estimated pay ranges...'),
      6000
    );

    try {
      const textToSend = isAnonymizeEnabled
        ? anonymizeResume(resumeText).anonymizedText
        : resumeText;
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
    setAnalyzeError(null);
    try {
      await onSaveDiscovery(discovery);
      setJustSaved(true);
    } catch (err: any) {
      setAnalyzeError(err?.message || 'Failed to save career analysis.');
    } finally {
      setIsSaving(false);
    }
  };

  const safeTopJobs = useMemo(
    () => (Array.isArray(discovery?.topMatchedJobs) ? discovery.topMatchedJobs : []),
    [discovery]
  );
  const safePathComparisons = useMemo(
    () => (Array.isArray(discovery?.careerPathComparisons) ? discovery.careerPathComparisons : []),
    [discovery]
  );
  const safeCoreSkills = useMemo(
    () => (Array.isArray(discovery?.coreSkills) ? discovery.coreSkills : []),
    [discovery]
  );
  const safeSkillGaps = useMemo(
    () => (Array.isArray(discovery?.skillGapsToClose) ? discovery.skillGapsToClose : []),
    [discovery]
  );

  const filteredTopJobs = useMemo(() => {
    if (qualFilter === 'ALL') return safeTopJobs;
    return safeTopJobs.filter((j) => j.qualificationStatus === qualFilter);
  }, [safeTopJobs, qualFilter]);

  const highAlignmentCount = useMemo(() => {
    return safeTopJobs.filter(
      (j) => j.qualificationStatus === 'Automatically Qualified'
    ).length;
  }, [safeTopJobs]);

  const strongFitCount = useMemo(() => {
    return safeTopJobs.filter((j) => j.qualificationStatus === 'Strong Fit').length;
  }, [safeTopJobs]);

  const pivotCount = useMemo(() => {
    return safeTopJobs.filter(
      (j) => j.qualificationStatus === 'High-Potential Pivot'
    ).length;
  }, [safeTopJobs]);

  const { highestFitScore, topMatchTitle } = useMemo(() => {
    if (safeTopJobs.length === 0) {
      return { highestFitScore: null, topMatchTitle: '' };
    }
    const best = [...safeTopJobs].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))[0];
    return {
      highestFitScore: best?.matchScore ?? null,
      topMatchTitle: best?.jobTitle || '',
    };
  }, [safeTopJobs]);

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const showTextEntry = intakeMode === 'paste';

  const targetFieldsSummary = openToExploring
    ? 'Open to all matching fields'
    : interestedFields.length > 0
    ? interestedFields.join(', ')
    : 'Auto-matched from your resume';

  const renderResumeIntakeCard = () => (
    <LayeredPaperFrame>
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
        className={`relative transition-colors ${
          dragActive ? 'ring-2 ring-[#255A92]/25 bg-[#EAF1F8]/30' : ''
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md,.text"
          onChange={(e) => {
            if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
            e.currentTarget.value = '';
          }}
          className="hidden"
        />

        {dragActive && (
          <div className="absolute inset-0 z-20 bg-[#255A92]/5 backdrop-blur-[1px] border-2 border-dashed border-[#255A92] rounded-2xl flex flex-col items-center justify-center pointer-events-none">
            <Upload className="w-8 h-8 text-[#255A92] mb-2" />
            <p className="text-sm font-bold text-[#1A2736]">Drop your resume file here</p>
            <p className="text-xs text-[#52606D] mt-0.5">
              PDF, DOCX, TXT, or Markdown up to 10MB
            </p>
          </div>
        )}

        {/* Crisp Header Bar with Mode Switcher & Upload Action */}
        <div className="px-6 py-4 border-b border-[#E5E2D9] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#1A2736]">
              Your Resume or Experience Summary
            </h2>
            <p className="text-xs text-[#52606D] mt-0.5">
              Upload a document or enter resume text below.{' '}
              <button
                type="button"
                onClick={onBuildResumeFromScratch}
                className="text-[#255A92] font-semibold hover:text-[#1A2736] hover:underline cursor-pointer"
              >
                Need a draft from scratch?
              </button>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Resume input method"
              className="inline-flex p-0.5 rounded-lg bg-[#ECE9E1] border border-[#E5E2D9]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!showTextEntry}
                onClick={() => setIntakeMode('upload')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  !showTextEntry
                    ? 'bg-white text-[#1A2736] shadow-2xs'
                    : 'text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <Upload className="w-3 h-3 text-[#255A92]" />
                <span>Upload</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={showTextEntry}
                onClick={() => setIntakeMode('paste')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showTextEntry
                    ? 'bg-white text-[#1A2736] shadow-2xs'
                    : 'text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <FileText className="w-3 h-3 text-[#255A92]" />
                <span>Paste / Edit Text</span>
              </button>
            </div>

            <button
              type="button"
              disabled={isParsingDoc}
              onClick={() => fileInputRef.current?.click()}
              className="ar-btn-secondary px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
            >
              {isParsingDoc ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#255A92]" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#255A92]" />
              )}
              <span>{isParsingDoc ? 'Extracting...' : 'Upload PDF / DOCX'}</span>
            </button>

            {resumeText && (
              <button
                type="button"
                onClick={() => {
                  setResumeText('');
                  setUploadedFilename(null);
                  setIntakeMode('upload');
                }}
                className="p-1.5 text-[#52606D] hover:text-[#B43C3C] hover:bg-[#FDF3F3] rounded-lg cursor-pointer"
                title="Clear resume text"
                aria-label="Clear resume text"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <div className="px-6 py-2.5 bg-[#FDF3F3] border-b border-[#EFCACA] text-xs text-[#B43C3C] flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {uploadError}
            </span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {uploadedFilename && (
          <div className="px-6 py-2.5 bg-[#E5EFE8]/75 border-b border-[#C5DDD0] text-xs text-[#1A2736] flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#235342] shrink-0" />
              <span>
                Loaded <strong>{uploadedFilename}</strong> ({wordCount.toLocaleString()} words)
              </span>
            </span>
            <span className="text-[11px] text-[#235342] font-medium hidden sm:inline">
              Ready to analyze or edit below
            </span>
          </div>
        )}

        <div className="p-6 space-y-5">
          {!showTextEntry ? (
            /* Inviting Editorial Document Upload Canvas */
            <div className="rounded-xl border border-dashed border-[#255A92]/40 bg-[#FAF8F4]/75 hover:bg-[#EAF1F8]/35 transition-colors px-6 py-8 sm:py-9 text-center space-y-4">
              <CartographicUploadEmblem className="w-14 h-14 mx-auto" />

              <div className="max-w-md mx-auto space-y-1.5">
                <h3 className="text-base font-bold text-[#1A2736]">
                  Drop your resume here, or choose a file
                </h3>
                <p className="text-xs sm:text-[13px] text-[#52606D] leading-relaxed">
                  Supports PDF, Word (.docx), Markdown, and plain text up to 10MB. Agent Roger extracts your sections cleanly so you can inspect or anonymize before matching.
                </p>
                {resumeText.trim().length > 0 && (
                  <p className="text-xs font-semibold text-[#235342] pt-1">
                    Active resume text ready ({wordCount.toLocaleString()} words) — drop a file to replace or open Paste / Edit Text.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isParsingDoc}
                  onClick={() => fileInputRef.current?.click()}
                  className="ar-btn-primary px-5 py-2.5 text-xs sm:text-sm"
                >
                  {isParsingDoc ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>{isParsingDoc ? 'Extracting Document...' : 'Choose Resume File'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIntakeMode('paste')}
                  className="ar-btn-secondary px-4 py-2.5 text-xs sm:text-sm"
                >
                  <FileText className="w-4 h-4 text-[#255A92]" />
                  <span>
                    {resumeText.trim().length > 0 ? 'Inspect / Edit Text' : 'Paste Resume Text'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Complete Editable Resume Text Entry */
            <div className="rounded-xl border border-[#E5E2D9] focus-within:border-[#255A92] focus-within:ring-2 focus-within:ring-[#255A92]/15 overflow-hidden bg-[#FAF8F4] focus-within:bg-white transition-colors">
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                aria-label="Resume or experience summary text"
                placeholder="Paste your resume, LinkedIn summary, or work/project history here...

Tip: Include jobs, internships, school or personal projects, tools you use, and achievements. Agent Roger maps both direct experience and transferable skills across industries."
                className="w-full min-h-[210px] p-5 bg-transparent text-[14.5px] text-[#1A2736] placeholder:text-[#52606D]/70 font-sans leading-[1.65] focus:outline-none resize-y custom-scrollbar"
              />
            </div>
          )}

          {analyzeError && (
            <div className="p-3.5 rounded-xl bg-[#FDF3F3] border border-[#EFCACA] text-xs sm:text-sm text-[#B43C3C] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{analyzeError}</span>
            </div>
          )}

          {/* Privacy Controls & Prominent Analysis Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E5E2D9]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#52606D]">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnonymizeEnabled}
                  onChange={(e) => setIsAnonymizeEnabled(e.target.checked)}
                  className="w-4 h-4 rounded border-[#D2CDC0] accent-[#255A92] cursor-pointer"
                />
                <ShieldCheck
                  className={`w-4 h-4 ${
                    isAnonymizeEnabled ? 'text-[#255A92]' : 'text-[#52606D]/60'
                  }`}
                />
                <span className="font-medium text-[#1A2736]">
                  Anonymize personal contact details
                </span>
              </label>
              {resumeText.length > 0 && (
                <span className="font-mono tabular-nums text-[11px] text-[#52606D]">
                  {wordCount.toLocaleString()} words · {resumeText.length.toLocaleString()} chars
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isAnalyzing || isParsingDoc || resumeText.trim().length < 30}
              onClick={handleRunDiscovery}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                isAnalyzing || isParsingDoc || resumeText.trim().length < 30
                  ? 'bg-[#ECE9E1] text-[#52606D]/70 border border-[#D2CDC0] cursor-not-allowed'
                  : 'ar-btn-primary active:scale-[0.99]'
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
                  <span>Analyze Resume &amp; Find Career Matches</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </LayeredPaperFrame>
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* ====================================================================
          PRE-ANALYSIS EDITORIAL INTRODUCTION (Ivory Canvas + Compass Rose)
         ==================================================================== */}
      {!discovery && (
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-[#D2CDC0]/80">
          <div className="space-y-3 max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#255A92]">
              Career Matches
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-medium text-[#1A2736] tracking-tight leading-[1.12]">
              Your experience. Your direction.{' '}
              <em className="italic font-normal text-[#255A92]">Your possibilities.</em>
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-0.5 text-xs sm:text-sm text-[#52606D]">
              <span>
                <strong className="font-semibold text-[#1A2736]">Preference:</strong>{' '}
                {CAREER_STAGE_LABELS[careerStage].label}
              </span>
              <span aria-hidden="true" className="text-[#C4A97C]">
                ·
              </span>
              <span>{targetFieldsSummary}</span>
              {targetRoleFocus && (
                <>
                  <span aria-hidden="true" className="text-[#C4A97C]">
                    ·
                  </span>
                  <span>Focus: {targetRoleFocus}</span>
                </>
              )}
              <button
                type="button"
                onClick={onOpenCustomizeProfile}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#255A92] hover:text-[#1A2736] underline underline-offset-4 decoration-[#C4A97C] transition-colors cursor-pointer whitespace-nowrap ml-1"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Customize Fields</span>
              </button>
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-end shrink-0">
            <EditorialCompassRoseIllustration className="w-28 h-28 lg:w-36 lg:h-36" />
          </div>
        </header>
      )}

      {/* ====================================================================
          1. PERSONALIZED CAREER OVERVIEW (Post-Analysis)
         ==================================================================== */}
      {discovery && (
        <CareerOverviewCard
          discovery={discovery}
          careerStage={careerStage}
          interestedFields={interestedFields}
          openToExploring={openToExploring}
          targetRoleFocus={targetRoleFocus}
          highestFitScore={highestFitScore}
          topMatchTitle={topMatchTitle}
          highAlignmentCount={highAlignmentCount}
          strongFitCount={strongFitCount}
          showResumeEditor={showResumeEditor}
          isSaving={isSaving}
          justSaved={justSaved}
          isSignedIn={isSignedIn}
          onToggleResumeEditor={() => setShowResumeEditor((prev) => !prev)}
          onOpenCustomizeProfile={onOpenCustomizeProfile}
          onSaveDiscovery={handleSave}
          onImproveResume={() =>
            onImproveResumeForRole(topMatchTitle || safeTopJobs[0]?.jobTitle)
          }
          onMetricSelectMatches={(filter) => {
            setActiveResultTab('matches');
            setQualFilter(filter);
          }}
          onMetricSelectPaths={() => setActiveResultTab('paths')}
          onMetricSelectSkills={() => setActiveResultTab('skills')}
        />
      )}

      {/* Saved Discoveries Switcher (compact, collapsible when results are active) */}
      {isSignedIn && savedDiscoveries.length > 0 && (
        <div className="bg-white/85 border border-[#E5E2D9] rounded-xl px-5 py-3">
          <button
            type="button"
            aria-expanded={showSavedList}
            onClick={() => setShowSavedList((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <span className="text-xs sm:text-sm font-bold text-[#1A2736] inline-flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#255A92]" />
              <span>Saved Career Analyses ({savedDiscoveries.length})</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#52606D]">
              <span>{showSavedList ? 'Hide' : 'Switch saved'}</span>
              {showSavedList ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </span>
          </button>

          {showSavedList && (
            <div className="mt-3 pt-3 border-t border-[#E5E2D9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-fade-in">
              {savedDiscoveries.slice(0, 6).map((item) => {
                const isCurrent = discovery?.id === item.profileData?.id;
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-lg border flex items-start justify-between gap-2 transition-colors ${
                      isCurrent
                        ? 'border-[#255A92] bg-[#EAF1F8]/65'
                        : 'border-[#E5E2D9] bg-[#FAF8F4] hover:border-[#D2CDC0]'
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
                      <div className="text-xs font-bold text-[#1A2736] leading-snug">
                        {item.headline}
                      </div>
                      <div className="text-[11px] text-[#52606D] mt-0.5">
                        {item.experienceLevel} · {item.profileData?.topMatchedJobs?.length || 10}{' '}
                        career matches
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await onDeleteDiscovery(item.id);
                        } catch (err: any) {
                          setAnalyzeError(err?.message || 'Failed to delete saved analysis.');
                        }
                      }}
                      className="p-1 text-[#52606D] hover:text-[#B43C3C] rounded cursor-pointer shrink-0"
                      title="Delete saved analysis"
                      aria-label={`Delete saved analysis ${item.headline}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          PRE-ANALYSIS ASYMMETRIC WORKSPACE (White Upload Folio + Open Ivory Index)
         ==================================================================== */}
      {!discovery && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">{renderResumeIntakeCard()}</div>

          {/* Unboxed Supporting Discovery Overview directly on Warm Ivory */}
          <aside className="lg:col-span-4 space-y-5 lg:pt-1">
            <div className="space-y-1.5">
              <div className="w-8 h-[2px] bg-[#C4A97C]" />
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#255A92]">
                What You&apos;ll Discover
              </div>
              <h2 className="font-editorial text-xl font-medium text-[#1A2736] leading-snug">
                Four evidence-grounded views from one resume
              </h2>
            </div>

            <ol className="divide-y divide-[#D2CDC0]/75 border-t border-b border-[#D2CDC0]/75">
              {DISCOVERY_HIGHLIGHTS.map((item) => (
                <li key={item.index} className="py-3 flex items-start gap-3">
                  <span className="font-mono tabular-nums text-xs font-bold text-[#A66B20] pt-0.5 shrink-0">
                    {item.index}
                  </span>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs sm:text-[13px] font-bold text-[#1A2736]">
                      {item.title}
                    </div>
                    <p className="text-xs text-[#52606D] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={onOpenCustomizeProfile}
                className="ar-link inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Edit career preferences</span>
              </button>

              <button
                type="button"
                onClick={onBuildResumeFromScratch}
                className="inline-flex items-center gap-1 font-semibold text-[#52606D] hover:text-[#1A2736] transition-colors cursor-pointer"
              >
                <span>Build in Resume Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Collapsible Resume Editor when results are active */}
      {discovery && showResumeEditor && renderResumeIntakeCard()}

      {/* ========================================================================
          POST-ANALYSIS RESULTS NAVIGATION & VIEWS
         ======================================================================== */}
      {discovery && (
        <div className="space-y-6 animate-fade-in">
          {/* Editorial Tab Navigation Bar directly on Warm Ivory */}
          <div className="border-b border-[#D2CDC0]">
            <div
              role="tablist"
              aria-label="Career results views"
              className="flex items-center gap-6 overflow-x-auto max-w-full"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeResultTab === 'matches'}
                onClick={() => setActiveResultTab('matches')}
                className={`inline-flex items-center gap-2 pb-3 pt-1 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeResultTab === 'matches'
                    ? 'border-[#255A92] text-[#1A2736]'
                    : 'border-transparent text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <Award
                  className={`w-4 h-4 ${
                    activeResultTab === 'matches' ? 'text-[#255A92]' : 'text-[#52606D]'
                  }`}
                />
                <span>Career Matches ({safeTopJobs.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeResultTab === 'paths'}
                onClick={() => setActiveResultTab('paths')}
                className={`inline-flex items-center gap-2 pb-3 pt-1 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeResultTab === 'paths'
                    ? 'border-[#255A92] text-[#1A2736]'
                    : 'border-transparent text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <TrendingUp
                  className={`w-4 h-4 ${
                    activeResultTab === 'paths' ? 'text-[#255A92]' : 'text-[#52606D]'
                  }`}
                />
                <span>Career Paths ({safePathComparisons.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeResultTab === 'skills'}
                onClick={() => setActiveResultTab('skills')}
                className={`inline-flex items-center gap-2 pb-3 pt-1 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeResultTab === 'skills'
                    ? 'border-[#255A92] text-[#1A2736]'
                    : 'border-transparent text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <Layers
                  className={`w-4 h-4 ${
                    activeResultTab === 'skills' ? 'text-[#255A92]' : 'text-[#52606D]'
                  }`}
                />
                <span>Skills &amp; Growth ({safeCoreSkills.length})</span>
              </button>
            </div>
          </div>

          {/* ====================================================================
              TAB 1: CAREER MATCHES (Retained Cards, Filters & View Toggle)
             ==================================================================== */}
          {activeResultTab === 'matches' && (
            <div className="space-y-5">
              {/* Filter Bar, Clarifying Subtext & Grid/List Toggle */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E2D9] rounded-xl self-start">
                  {(
                    [
                      {
                        id: 'ALL' as const,
                        label: `All Matches (${safeTopJobs.length})`,
                      },
                      {
                        id: 'Automatically Qualified' as const,
                        label: `High Alignment (${highAlignmentCount})`,
                      },
                      { id: 'Strong Fit' as const, label: `Strong Fit (${strongFitCount})` },
                      {
                        id: 'High-Potential Pivot' as const,
                        label: `Career Pivot (${pivotCount})`,
                      },
                    ]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setQualFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        qualFilter === tab.id
                          ? 'bg-[#255A92] text-white'
                          : 'text-[#52606D] hover:text-[#1A2736] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Optional Compact List View Toggle */}
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <p className="text-xs text-[#52606D]">
                    Career direction guides from resume evidence — select any role to search live public openings.
                  </p>

                  <div
                    role="group"
                    aria-label="Match layout view"
                    className="inline-flex items-center gap-1 p-1 bg-white border border-[#E5E2D9] rounded-lg shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => setMatchViewMode('grid')}
                      aria-pressed={matchViewMode === 'grid'}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        matchViewMode === 'grid'
                          ? 'bg-[#1A2736] text-white'
                          : 'text-[#52606D] hover:text-[#1A2736]'
                      }`}
                      title="Grid view"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMatchViewMode('list')}
                      aria-pressed={matchViewMode === 'list'}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        matchViewMode === 'list'
                          ? 'bg-[#1A2736] text-white'
                          : 'text-[#52606D] hover:text-[#1A2736]'
                      }`}
                      title="Compact list view"
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>List</span>
                    </button>
                  </div>
                </div>
              </div>

              {filteredTopJobs.length === 0 ? (
                <div className="ar-paper p-10 text-center space-y-3">
                  <p className="text-sm font-medium text-[#52606D]">
                    No career matches fall into this alignment filter right now.
                  </p>
                    <button
                    type="button"
                    onClick={() => setQualFilter('ALL')}
                    className="ar-btn-primary px-4 py-2 text-xs"
                  >
                    Show All {safeTopJobs.length} Matches
                  </button>
                </div>
              ) : matchViewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  {filteredTopJobs.map((job) => (
                    <CareerMatchCard
                      key={job.rank}
                      job={job}
                      viewMode="grid"
                      isExpanded={Boolean(expandedRanks[job.rank])}
                      coreSkills={safeCoreSkills}
                      skillGapsToClose={safeSkillGaps}
                      onToggleExpand={handleToggleExpandRank}
                      onExploreLiveJobsForRole={onExploreLiveJobsForRole}
                      onImproveResumeForRole={onImproveResumeForRole}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTopJobs.map((job) => (
                    <CareerMatchCard
                      key={job.rank}
                      job={job}
                      viewMode="list"
                      isExpanded={Boolean(expandedRanks[job.rank])}
                      coreSkills={safeCoreSkills}
                      skillGapsToClose={safeSkillGaps}
                      onToggleExpand={handleToggleExpandRank}
                      onExploreLiveJobsForRole={onExploreLiveJobsForRole}
                      onImproveResumeForRole={onImproveResumeForRole}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ====================================================================
              TAB 2: CAREER PATHS EXPLORATION, ROADMAP & COMPARISON
             ==================================================================== */}
          {activeResultTab === 'paths' && (
            <CareerPathsSection
              discovery={discovery}
              onOpenCustomizeProfile={onOpenCustomizeProfile}
              onExploreLiveJobsForField={onExploreLiveJobsForField}
              onExploreLiveJobsForRole={onExploreLiveJobsForRole}
              onImproveResumeForRole={onImproveResumeForRole}
            />
          )}

          {/* ====================================================================
              TAB 3: SKILLS & GROWTH (Editorial Evidence-Grounded View)
             ==================================================================== */}
          {activeResultTab === 'skills' && (
            <SkillsGrowthSection
              discovery={discovery}
              onOpenCustomizeProfile={onOpenCustomizeProfile}
              onExploreLiveJobsForField={onExploreLiveJobsForField}
              onExploreLiveJobsForRole={onExploreLiveJobsForRole}
              onImproveResumeForRole={onImproveResumeForRole}
            />
          )}
        </div>
      )}
    </div>
  );
};
