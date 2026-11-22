import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  FileEdit,
  Plus,
  Trash2,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Printer,
  Bookmark,
  Compass,
  Wand2,
  ArrowRight,
  FileText,
} from 'lucide-react';
import {
  BuiltResumeResult,
  CareerDiscoveryProfile,
  CareerStage,
  CAREER_STAGE_LABELS,
  ResumeBuilderInput,
  ResumeImprovementResult,
} from '../types/career';
import { SavedResumeDraftItem } from '../contexts/AuthContext';

interface ResumeStudioViewProps {
  initialMode?: 'improve' | 'build';
  initialTargetRole?: string;
  resumeText: string;
  setResumeText: (text: string) => void;
  interestedFields: string[];
  careerStage: CareerStage;
  discovery: CareerDiscoveryProfile | null;
  isSignedIn: boolean;
  savedResumes: SavedResumeDraftItem[];
  onSaveResumeDraft: (draft: {
    title: string;
    sourceType: 'uploaded' | 'improved' | 'built';
    targetRole?: string;
    content: string;
  }) => Promise<void>;
  onDeleteResumeDraft: (id: string) => Promise<void>;
  onApplyAndDiscover: (finalResumeText: string) => void;
  onSyncResumeToAccount: (text: string, filename?: string) => void;
  onPromptSignIn: () => void;
}

const EMPTY_BUILDER: ResumeBuilderInput = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedinOrPortfolio: '',
  targetFieldOrRole: '',
  careerStage: 'early_career',
  backgroundSummary: '',
  experiences: [
    {
      id: 'exp-1',
      roleTitle: '',
      organization: '',
      location: '',
      dates: '',
      notes: '',
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: '',
      credential: '',
      year: '',
      highlights: '',
    },
  ],
  skillsRaw: '',
  certificationsOrAwards: '',
};

const STARTER_BUILDER_EXAMPLE: ResumeBuilderInput = {
  fullName: 'Jordan Taylor',
  email: 'jordan.taylor@example.com',
  phone: '(555) 234-5678',
  location: 'Denver, CO (Open to Remote)',
  linkedinOrPortfolio: 'linkedin.com/in/jordantaylor',
  targetFieldOrRole: 'Operations Analyst or Project Coordinator',
  careerStage: 'career_switcher',
  backgroundSummary:
    'Organized, analytical problem-solver transitioning from retail store operations and customer team leadership into corporate operations, data reporting, or project coordination. Strong with Excel, dashboards, scheduling, and cross-team communication.',
  experiences: [
    {
      id: 'exp-ex-1',
      roleTitle: 'Assistant Store Operations Manager',
      organization: 'Summit Outdoor Gear Co.',
      location: 'Denver, CO',
      dates: '2023 – Present',
      notes:
        'Managed weekly schedules and daily operations for a team of 18 staff. Built an Excel inventory tracking sheet that reduced out-of-stock issues on top products. Trained 12 new hires and handled vendor shipment coordination.',
    },
    {
      id: 'exp-ex-2',
      roleTitle: 'Customer Experience Lead',
      organization: 'Front Range Fitness Collective',
      location: 'Boulder, CO',
      dates: '2021 – 2023',
      notes:
        'Resolved billing and membership issues, maintained 95%+ member satisfaction survey feedback, and coordinated monthly community events with local partners.',
    },
  ],
  education: [
    {
      id: 'edu-ex-1',
      institution: 'University of Colorado Denver',
      credential: 'B.S. in Business Administration',
      year: '2022',
      highlights: 'Coursework in Business Analytics, Operations Management, and Statistics',
    },
  ],
  skillsRaw: 'Excel (Pivot Tables, VLOOKUP), Google Sheets, SQL Basics, Project Scheduling, Inventory Forecasting, Stakeholder Communication, Notion, Salesforce',
  certificationsOrAwards: 'Google Project Management Certificate (In Progress)',
};

export const ResumeStudioView: React.FC<ResumeStudioViewProps> = ({
  initialMode = 'improve',
  initialTargetRole = '',
  resumeText,
  setResumeText,
  interestedFields,
  careerStage,
  discovery,
  isSignedIn,
  savedResumes,
  onSaveResumeDraft,
  onDeleteResumeDraft,
  onApplyAndDiscover,
  onSyncResumeToAccount,
  onPromptSignIn,
}) => {
  const [studioMode, setStudioMode] = useState<'improve' | 'build'>(initialMode);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Improver state
  const [targetRole, setTargetRole] = useState(initialTargetRole);
  const [focusMode, setFocusMode] = useState<'impact' | 'ats' | 'pivot' | 'executive'>('impact');
  const [isImproving, setIsImproving] = useState(false);
  const [improveError, setImproveError] = useState<string | null>(null);
  const [improvement, setImprovement] = useState<ResumeImprovementResult | null>(null);
  const [editableImprovedText, setEditableImprovedText] = useState('');
  const [isParsingDoc, setIsParsingDoc] = useState(false);

  // Builder state
  const [builderInput, setBuilderInput] = useState<ResumeBuilderInput>({
    ...EMPTY_BUILDER,
    careerStage,
    targetFieldOrRole: initialTargetRole || '',
  });
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildError, setBuildError] = useState<string | null>(null);
  const [builtResult, setBuiltResult] = useState<BuiltResumeResult | null>(null);
  const [editableBuiltText, setEditableBuiltText] = useState('');

  // Shared action state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setStudioMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialTargetRole) {
      setTargetRole(initialTargetRole);
    }
  }, [initialTargetRole]);

  const handleUploadForImprover = async (file: File) => {
    if (!file) return;
    setImproveError(null);
    setIsParsingDoc(true);
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.text')) {
        const txt = await file.text();
        setResumeText(txt);
      } else if (lower.endsWith('.pdf') || lower.endsWith('.docx')) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve((e.target?.result as string) || '');
          reader.onerror = () => reject(new Error('Could not read file.'));
          reader.readAsDataURL(file);
        });
        const res = await fetch('/api/parse-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, fileData: dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to parse document.');
        setResumeText(data.text);
      } else {
        throw new Error('Please upload a PDF, DOCX, TXT, or MD file.');
      }
    } catch (err: any) {
      setImproveError(err?.message || 'Upload failed.');
    } finally {
      setIsParsingDoc(false);
    }
  };

  const handleRunImprove = async () => {
    if (isImproving) return;
    if (resumeText.trim().length < 30) {
      setImproveError('Please paste or upload at least 30 characters of resume text to improve.');
      return;
    }

    setIsImproving(true);
    setImproveError(null);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/improve-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          targetRole: targetRole.trim(),
          interestedFields,
          focusMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      const typed = data as ResumeImprovementResult;
      setImprovement(typed);
      setEditableImprovedText(typed.improvedResumeText);
    } catch (err: any) {
      setImproveError(err?.message || 'Unable to improve resume.');
    } finally {
      setIsImproving(false);
    }
  };

  const handleRunBuild = async () => {
    if (isBuilding) return;
    setIsBuilding(true);
    setBuildError(null);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/build-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(builderInput),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      const typed = data as BuiltResumeResult;
      setBuiltResult(typed);
      setEditableBuiltText(typed.formattedResumeText);
    } catch (err: any) {
      setBuildError(err?.message || 'Unable to build resume.');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadTxt = (text: string, baseName: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintResume = () => {
    window.print();
  };

  const handleSaveDraft = async (sourceType: 'improved' | 'built', content: string, title: string, role: string) => {
    if (!isSignedIn) {
      onPromptSignIn();
      return;
    }
    await onSaveResumeDraft({
      title: title || (sourceType === 'built' ? 'Built Resume' : 'Improved Resume'),
      sourceType,
      targetRole: role,
      content,
    });
    setSavedNotice('Saved to your Resume Library.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const addExperience = () => {
    setBuilderInput((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { id: `exp-${Date.now()}`, roleTitle: '', organization: '', location: '', dates: '', notes: '' },
      ],
    }));
  };

  const updateExperience = (id: string, field: string, value: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeExperience = (id: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      experiences: prev.experiences.length > 1 ? prev.experiences.filter((e) => e.id !== id) : prev.experiences,
    }));
  };

  const addEducation = () => {
    setBuilderInput((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: `edu-${Date.now()}`, institution: '', credential: '', year: '', highlights: '' },
      ],
    }));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeEducation = (id: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      education: prev.education.length > 1 ? prev.education.filter((e) => e.id !== id) : prev.education,
    }));
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Studio Header & Mode Switcher */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold text-[#0052FF] tracking-tight">AI Resume Studio</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            Improve your resume or build one from scratch
          </h2>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
            Whether you want sharper wording for an existing resume or step-by-step help creating your first recruiter-ready resume, Agent Roger keeps every word truthful to your real experience.
          </p>
        </div>

        {/* Interactive Mode Segmented Control */}
        <div className="inline-flex p-1 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setStudioMode('improve')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              studioMode === 'improve' ? 'bg-white text-[#0B192C] shadow-2xs' : 'text-[#64748B] hover:text-[#0B192C]'
            }`}
          >
            <Wand2 className="w-4 h-4 text-[#0052FF]" />
            <span>Improve Existing</span>
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('build')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              studioMode === 'build' ? 'bg-white text-[#0B192C] shadow-2xs' : 'text-[#64748B] hover:text-[#0B192C]'
            }`}
          >
            <FileEdit className="w-4 h-4 text-[#0D9488]" />
            <span>Build From Scratch</span>
          </button>
        </div>
      </div>

      {/* Saved Resume Library (Signed-In Users) */}
      {isSignedIn && savedResumes.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0052FF]" />
              <span>Your Saved Resume Versions ({savedResumes.length})</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedResumes.slice(0, 6).map((draft) => (
              <div
                key={draft.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC]/50 flex items-start justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    setResumeText(draft.content);
                    setStudioMode('improve');
                    onSyncResumeToAccount(draft.content, draft.title);
                  }}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#0B192C] truncate">{draft.title}</div>
                  <div className="text-[11px] text-[#475569] mt-0.5 capitalize">
                    {draft.sourceType} {draft.targetRole ? `· ${draft.targetRole}` : ''}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteResumeDraft(draft.id)}
                  className="p-1 text-slate-400 hover:text-[#DC2626] rounded cursor-pointer shrink-0"
                  title="Delete saved resume"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#059669] font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* ============================================================
          MODE 1: AI RESUME IMPROVER
         ============================================================ */}
      {studioMode === 'improve' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0B192C]">1. Current Resume &amp; Optimization Focus</h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Agent Roger strengthens phrasing and ATS alignment without fabricating credentials or numbers.
                </p>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.text"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleUploadForImprover(e.target.files[0]);
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isParsingDoc}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                >
                  {isParsingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0052FF]" /> : <Upload className="w-3.5 h-3.5 text-[#0052FF]" />}
                  <span>{isParsingDoc ? 'Extracting...' : 'Upload PDF / DOCX'}</span>
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
                    Target Role or Career Direction (Optional)
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Product Analyst, Engineering Manager..."
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-[#0B192C] placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-[#0052FF]/10"
                  />
                  {discovery && discovery.topMatchedJobs.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {discovery.topMatchedJobs.slice(0, 4).map((j) => (
                        <button
                          key={j.rank}
                          type="button"
                          onClick={() => setTargetRole(j.jobTitle)}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#F8FAFC] hover:bg-blue-50 text-[#0B192C] hover:text-[#0052FF] border border-slate-200 cursor-pointer"
                        >
                          {j.jobTitle}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0B192C] mb-1.5">Primary Upgrade Style</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'impact' as const, label: 'Impact & Metrics' },
                      { id: 'ats' as const, label: 'ATS & Keywords' },
                      { id: 'pivot' as const, label: 'Career Pivot Framing' },
                      { id: 'executive' as const, label: 'Executive Polish' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFocusMode(opt.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          focusMode === opt.id
                            ? 'bg-[#0052FF] text-white border-[#0052FF]'
                            : 'bg-white text-[#0B192C] border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 focus-within:border-[#0052FF] focus-within:ring-2 focus-within:ring-[#0052FF]/10 overflow-hidden bg-white">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your current resume text here, or upload a PDF/DOCX above..."
                  className="w-full min-h-[220px] p-4 text-sm text-[#0B192C] placeholder:text-slate-400 font-sans leading-relaxed focus:outline-none resize-y custom-scrollbar"
                />
              </div>

              {improveError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-[#DC2626] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{improveError}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isImproving || resumeText.trim().length < 30}
                  onClick={handleRunImprove}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-colors ${
                    isImproving || resumeText.trim().length < 30
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                      : 'bg-[#0052FF] hover:bg-[#0041CC] text-white cursor-pointer'
                  }`}
                >
                  {isImproving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{isImproving ? 'Auditing & Rewriting Resume...' : 'Improve My Resume'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Improvement Results */}
          {improvement && (
            <div className="space-y-6 animate-fade-in">
              {/* Diagnostic Rubric Strip */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
                <div>
                  <h3 className="text-base font-bold text-[#0B192C]">Resume Diagnostic &amp; Recommendations</h3>
                  <p className="text-sm text-[#334155] mt-1 leading-relaxed">{improvement.overallDiagnosis}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                  {[
                    { label: 'Current Clarity', score: improvement.clarityScore },
                    { label: 'ATS Readiness', score: improvement.atsReadinessScore },
                    { label: 'Impact Framing', score: improvement.impactScore },
                  ].map((m) => (
                    <div key={m.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-[#0B192C]">
                        <span>{m.label}</span>
                        <span className="font-mono tabular-nums">{m.score}/100</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            m.score >= 80 ? 'bg-[#059669]' : m.score >= 65 ? 'bg-[#0052FF]' : 'bg-[#D97706]'
                          }`}
                          style={{ width: `${m.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Before vs After Bullet Upgrades */}
              {improvement.keyUpgrades.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h3 className="text-base font-bold text-[#0B192C]">Before &amp; After Bullet Upgrades</h3>
                  <div className="divide-y divide-slate-100">
                    {improvement.keyUpgrades.map((u, idx) => (
                      <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                        <div className="text-xs font-bold text-[#0052FF]">{u.section}</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <div className="text-[11px] font-bold text-[#475569] mb-1">Before</div>
                            <p className="text-[#475569] leading-relaxed">{u.before}</p>
                          </div>
                          <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200">
                            <div className="text-[11px] font-bold text-[#059669] mb-1">After (Upgraded)</div>
                            <p className="text-[#0B192C] font-medium leading-relaxed">{u.after}</p>
                          </div>
                        </div>
                        <p className="text-xs text-[#475569]">
                          <strong className="text-[#0B192C]">Why it works:</strong> {u.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Keywords + Formatting Tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
                  <h4 className="text-sm font-bold text-[#0B192C]">Truthful Keywords to Consider Highlighting</h4>
                  <p className="text-xs text-[#475569]">Only keep keywords that honestly reflect your background:</p>
                  <p className="text-xs sm:text-sm text-[#0B192C] font-medium leading-relaxed">
                    {improvement.recommendedKeywords.join(' · ')}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
                  <h4 className="text-sm font-bold text-[#0B192C]">Recruiter Formatting Checklist</h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#334155]">
                    {improvement.formattingRecommendations.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Editable Upgraded Resume Canvas */}
              <div id="report-results-view" className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC]/70 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B192C]">Your Upgraded Resume (Editable)</h3>
                    <p className="text-xs text-[#475569]">Review any bracketed placeholders like [X%] and replace them with your real numbers.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(editableImprovedText, 'improved')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                    >
                      {copiedId === 'improved' ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'improved' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadTxt(editableImprovedText, `improved-resume-${targetRole || 'draft'}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .txt</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintResume}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print / PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveDraft(
                          'improved',
                          editableImprovedText,
                          targetRole ? `Improved — ${targetRole}` : 'Improved Resume',
                          targetRole
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B192C] hover:bg-[#1B3A57] text-white cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isSignedIn ? 'Save Draft' : 'Sign In to Save'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <textarea
                    value={editableImprovedText}
                    onChange={(e) => setEditableImprovedText(e.target.value)}
                    className="w-full min-h-[420px] p-4 rounded-xl border border-slate-200 text-sm text-[#0B192C] font-sans leading-relaxed focus:outline-none focus:border-[#0052FF] custom-scrollbar"
                  />

                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setResumeText(editableImprovedText);
                        onSyncResumeToAccount(editableImprovedText, targetRole ? `Improved - ${targetRole}` : 'Improved Resume');
                        setSavedNotice('Active resume updated across your workspace!');
                        setTimeout(() => setSavedNotice(null), 3000);
                      }}
                      className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] hover:bg-slate-200 border border-slate-200 cursor-pointer"
                    >
                      Use as Active Resume
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyAndDiscover(editableImprovedText)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#0052FF] hover:bg-[#0041CC] cursor-pointer"
                    >
                      <Compass className="w-4 h-4" />
                      <span>Apply &amp; Find My Top 10 Jobs</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          MODE 2: GUIDED RESUME BUILDER (FROM SCRATCH)
         ============================================================ */}
      {studioMode === 'build' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0B192C]">
                  Guided Resume Builder — No Resume Formatting Experience Needed
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Write plain, casual notes about what you&apos;ve done—jobs, internships, school projects, or volunteer work—and Agent Roger turns them into a polished resume.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderInput(STARTER_BUILDER_EXAMPLE)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0052FF] border border-blue-200 cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load Example Starter Notes</span>
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Contact & Goal */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#0B192C]">1. Contact Details &amp; Career Direction</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    value={builderInput.fullName}
                    onChange={(e) => setBuilderInput({ ...builderInput, fullName: e.target.value })}
                    placeholder="Full Name (e.g. Jordan Taylor)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                  />
                  <input
                    type="email"
                    value={builderInput.email}
                    onChange={(e) => setBuilderInput({ ...builderInput, email: e.target.value })}
                    placeholder="Email Address"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                  />
                  <input
                    type="text"
                    value={builderInput.phone}
                    onChange={(e) => setBuilderInput({ ...builderInput, phone: e.target.value })}
                    placeholder="Phone Number (Optional)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                  />
                  <input
                    type="text"
                    value={builderInput.location}
                    onChange={(e) => setBuilderInput({ ...builderInput, location: e.target.value })}
                    placeholder="City, State or Remote"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                  />
                  <input
                    type="text"
                    value={builderInput.linkedinOrPortfolio}
                    onChange={(e) => setBuilderInput({ ...builderInput, linkedinOrPortfolio: e.target.value })}
                    placeholder="LinkedIn or Portfolio URL (Optional)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                  />
                  <select
                    value={builderInput.careerStage}
                    onChange={(e) => setBuilderInput({ ...builderInput, careerStage: e.target.value as CareerStage })}
                    aria-label="Career Stage"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] bg-white focus:outline-none focus:border-[#0052FF]"
                  >
                    {(Object.keys(CAREER_STAGE_LABELS) as CareerStage[]).map((k) => (
                      <option key={k} value={k}>
                        {CAREER_STAGE_LABELS[k].label}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  value={builderInput.targetFieldOrRole}
                  onChange={(e) => setBuilderInput({ ...builderInput, targetFieldOrRole: e.target.value })}
                  placeholder="Fields or roles you're interested in (or write 'Not sure yet — open to strong matches')"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                />
              </div>

              {/* Plain-English Background Summary */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-[#0B192C]">2. Tell Agent Roger About Yourself (In Plain English)</h4>
                <p className="text-xs text-[#475569]">
                  What are you good at? What kind of work do you enjoy? Don&apos;t worry about sounding formal—Agent Roger will craft a professional summary for you.
                </p>
                <textarea
                  value={builderInput.backgroundSummary}
                  onChange={(e) => setBuilderInput({ ...builderInput, backgroundSummary: e.target.value })}
                  rows={3}
                  placeholder="Example: I'm a recent graduate / career changer with strong analytical and customer communication skills. I've coordinated schedules, solved client problems, and built spreadsheets to track inventory..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] custom-scrollbar"
                />
              </div>

              {/* Experiences / Projects / Volunteer */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-[#0B192C]">
                      3. Work Experience, Projects, Internships, or Volunteer Work
                    </h4>
                    <p className="text-xs text-[#475569]">
                      Include any jobs, school capstones, freelance work, or leadership roles.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addExperience}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#0052FF] bg-blue-50 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Entry</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {builderInput.experiences.map((exp, idx) => (
                    <div key={exp.id} className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC]/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#475569]">Entry #{idx + 1}</span>
                        {builderInput.experiences.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeExperience(exp.id)}
                            className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        <input
                          type="text"
                          value={exp.roleTitle}
                          onChange={(e) => updateExperience(exp.id, 'roleTitle', e.target.value)}
                          placeholder="Role / Project Title"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                        <input
                          type="text"
                          value={exp.organization}
                          onChange={(e) => updateExperience(exp.id, 'organization', e.target.value)}
                          placeholder="Company, School, or Org"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                          placeholder="Location / Remote"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                        <input
                          type="text"
                          value={exp.dates}
                          onChange={(e) => updateExperience(exp.id, 'dates', e.target.value)}
                          placeholder="Dates (e.g. 2022 – Present)"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                      </div>
                      <textarea
                        value={exp.notes}
                        onChange={(e) => updateExperience(exp.id, 'notes', e.target.value)}
                        rows={3}
                        placeholder="Describe what you did, helped build, improved, or led—casual notes are completely fine!"
                        className="w-full p-3 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Education & Skills */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#0B192C]">4. Education &amp; Training</h4>
                    <button
                      type="button"
                      onClick={addEducation}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0052FF] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add School</span>
                    </button>
                  </div>
                  {builderInput.education.map((edu) => (
                    <div key={edu.id} className="p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC]/40 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                          placeholder="School / Bootcamp / Program"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                        <input
                          type="text"
                          value={edu.credential}
                          onChange={(e) => updateEducation(edu.id, 'credential', e.target.value)}
                          placeholder="Degree, Major, or Certificate"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={edu.year}
                          onChange={(e) => updateEducation(edu.id, 'year', e.target.value)}
                          placeholder="Year (e.g. 2024)"
                          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                        <input
                          type="text"
                          value={edu.highlights}
                          onChange={(e) => updateEducation(edu.id, 'highlights', e.target.value)}
                          placeholder="Honors or relevant coursework"
                          className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                        />
                      </div>
                      {builderInput.education.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeEducation(edu.id)}
                          className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#0B192C]">5. Skills, Tools &amp; Certifications</h4>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Skills, Software, Languages, or Strengths (comma-separated)
                    </label>
                    <textarea
                      value={builderInput.skillsRaw}
                      onChange={(e) => setBuilderInput({ ...builderInput, skillsRaw: e.target.value })}
                      rows={3}
                      placeholder="e.g. Excel, SQL, Python, Project Coordination, Customer Communication, Spanish, Figma..."
                      className="w-full p-3 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Certifications, Licenses, or Awards (Optional)
                    </label>
                    <input
                      type="text"
                      value={builderInput.certificationsOrAwards}
                      onChange={(e) => setBuilderInput({ ...builderInput, certificationsOrAwards: e.target.value })}
                      placeholder="e.g. AWS Cloud Practitioner, Google Analytics, CPR, Dean's List"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                    />
                  </div>
                </div>
              </div>

              {buildError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-[#DC2626] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{buildError}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={isBuilding}
                  onClick={handleRunBuild}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-colors ${
                    isBuilding
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                      : 'bg-[#0052FF] hover:bg-[#0041CC] text-white cursor-pointer'
                  }`}
                >
                  {isBuilding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{isBuilding ? 'Crafting Your Recruiter-Ready Resume...' : 'Build My Professional Resume'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Generated Built Resume Output */}
          {builtResult && (
            <div id="report-results-view" className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-fade-in">
              <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC]/70 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#059669]">Recruiter-Ready Draft Generated</div>
                  <h3 className="text-base font-bold text-[#0B192C]">{builtResult.headline}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(editableBuiltText, 'built')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                  >
                    {copiedId === 'built' ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'built' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadTxt(editableBuiltText, `resume-${builderInput.fullName || 'agent-roger'}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .txt</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintResume}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveDraft(
                        'built',
                        editableBuiltText,
                        builderInput.fullName ? `${builderInput.fullName} — Built Resume` : 'Built Resume',
                        builderInput.targetFieldOrRole
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B192C] hover:bg-[#1B3A57] text-white cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSignedIn ? 'Save Draft' : 'Sign In to Save'}</span>
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Coaching notes */}
                {(builtResult.builderNotes.length > 0 || builtResult.nextStepTips.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F8FAFC] p-4 rounded-xl text-xs">
                    <div className="space-y-1.5">
                      <div className="font-bold text-[#0B192C]">How Agent Roger Structured Your Background</div>
                      <ul className="space-y-1 text-[#334155]">
                        {builtResult.builderNotes.map((n, i) => (
                          <li key={i}>• {n}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-bold text-[#0B192C]">Quick Ways to Make It Even Stronger</div>
                      <ul className="space-y-1 text-[#334155]">
                        {builtResult.nextStepTips.map((t, i) => (
                          <li key={i}>• {t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <textarea
                  value={editableBuiltText}
                  onChange={(e) => setEditableBuiltText(e.target.value)}
                  className="w-full min-h-[420px] p-4 rounded-xl border border-slate-200 text-sm text-[#0B192C] font-sans leading-relaxed focus:outline-none focus:border-[#0052FF] custom-scrollbar"
                />

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setResumeText(editableBuiltText);
                      onSyncResumeToAccount(editableBuiltText, 'Built Resume');
                      setSavedNotice('Set as your active resume across Agent Roger!');
                      setTimeout(() => setSavedNotice(null), 3000);
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] hover:bg-slate-200 border border-slate-200 cursor-pointer"
                  >
                    Set as Active Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyAndDiscover(editableBuiltText)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#0052FF] hover:bg-[#0041CC] cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>Discover My Top 10 Matching Jobs</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
