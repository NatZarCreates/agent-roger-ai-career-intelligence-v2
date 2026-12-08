import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileEdit,
  FileText,
  Lock,
  ShieldCheck,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  BuiltResumeResult,
  CareerDiscoveryProfile,
  CareerStage,
  ResumeBuilderInput,
  ResumeImprovementResult,
} from '../types/career';
import { SavedResumeDraftItem } from '../contexts/AuthContext';
import { normalizeCondensedResumeText } from '../utils/resumeFormatter';
import { computeDeterministicResumeDiagnostics } from '../utils/resumeDiagnostic';
import { ResumeFocusMode } from './resume/resumeStudioHelpers';
import { ResumeImproverWorkspace } from './resume/ResumeImproverWorkspace';
import { ResumeBuilderWorkspace } from './resume/ResumeBuilderWorkspace';
import { DraftingFolioIllustration } from './ui/EditorialMotifs';
import editorialResumeImg from '../assets/images/editorial_resume_studio_1795104457801.jpg';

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

const StudioMastheadPhoto: React.FC = () => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-36 bg-[#EAF1F8]/75 flex items-center justify-center">
        <DraftingFolioIllustration className="w-20 h-20" />
      </div>
    );
  }

  return (
    <img
      src={editorialResumeImg}
      alt="Clean editorial stationery and resume drafting desk"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-36 object-cover"
    />
  );
};

const createEmptyBuilder = (
  stage: CareerStage,
  targetRole = ''
): ResumeBuilderInput => ({
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedinOrPortfolio: '',
  targetFieldOrRole: targetRole,
  careerStage: stage,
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
});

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
  skillsRaw:
    'Excel (Pivot Tables, VLOOKUP), Google Sheets, SQL Basics, Project Scheduling, Inventory Forecasting, Stakeholder Communication, Notion, Salesforce',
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

  // Improver state
  const [targetRole, setTargetRole] = useState(initialTargetRole);
  const [focusMode, setFocusMode] = useState<ResumeFocusMode>('impact');
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [isImproving, setIsImproving] = useState(false);
  const [improveError, setImproveError] = useState<string | null>(null);
  const [improvement, setImprovement] = useState<ResumeImprovementResult | null>(null);
  const [editableImprovedText, setEditableImprovedText] = useState('');
  const [isParsingDoc, setIsParsingDoc] = useState(false);

  // Builder state
  const [builderInput, setBuilderInput] = useState<ResumeBuilderInput>(() =>
    createEmptyBuilder(careerStage, initialTargetRole || '')
  );
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildError, setBuildError] = useState<string | null>(null);
  const [builtResult, setBuiltResult] = useState<BuiltResumeResult | null>(null);
  const [editableBuiltText, setEditableBuiltText] = useState('');

  // Shared feedback state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setStudioMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialTargetRole) {
      setTargetRole(initialTargetRole);
      setBuilderInput((prev) =>
        prev.targetFieldOrRole.trim()
          ? prev
          : { ...prev, targetFieldOrRole: initialTargetRole }
      );
    }
  }, [initialTargetRole]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('printing-resume-sheet');
    };
  }, []);

  useEffect(() => {
    if (!resumeText.trim()) {
      setUploadedFilename(null);
    }
  }, [resumeText]);

  const handleUploadForImprover = async (file: File) => {
    if (!file) return;
    setImproveError(null);
    if (file.size > 10 * 1024 * 1024) {
      setImproveError('File is too large. Please upload a PDF or DOCX smaller than 10MB.');
      return;
    }

    setIsParsingDoc(true);
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.text')) {
        const txt = await file.text();
        setResumeText(txt);
        setUploadedFilename(file.name);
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
        setUploadedFilename(file.name);
      } else {
        throw new Error('Please upload a PDF, DOCX, TXT, or MD file.');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed.';
      setImproveError(message);
    } finally {
      setIsParsingDoc(false);
    }
  };

  const handleRunImprove = async () => {
    if (isImproving) return;
    if (resumeText.trim().length < 30) {
      setImproveError(
        'Please paste or upload at least 30 characters of resume text to improve.'
      );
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
      const formattedText = normalizeCondensedResumeText(typed.improvedResumeText);
      setImprovement({ ...typed, improvedResumeText: formattedText });
      setEditableImprovedText(formattedText);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to improve resume.';
      setImproveError(message);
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
      const formattedText = normalizeCondensedResumeText(typed.formattedResumeText);
      setBuiltResult({ ...typed, formattedResumeText: formattedText });
      setEditableBuiltText(formattedText);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to build resume.';
      setBuildError(message);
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
    document.body.classList.add('printing-resume-sheet');
    const cleanup = () => {
      document.body.classList.remove('printing-resume-sheet');
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  };

  const handleRecheckEditedScores = () => {
    if (!improvement || !editableImprovedText.trim()) return;
    const updated = computeDeterministicResumeDiagnostics(
      editableImprovedText,
      targetRole.trim()
    );
    setImprovement({
      ...improvement,
      clarityScore: updated.clarityScore,
      atsReadinessScore: updated.atsReadinessScore,
      impactScore: updated.impactScore,
      diagnosticDetails: updated.details,
    });
  };

  const handleSaveDraft = async (
    sourceType: 'improved' | 'built',
    content: string,
    title: string,
    role: string
  ) => {
    if (!isSignedIn) {
      onPromptSignIn();
      return;
    }
    try {
      await onSaveResumeDraft({
        title: title || (sourceType === 'built' ? 'Built Resume' : 'Improved Resume'),
        sourceType,
        targetRole: role,
        content,
      });
      setSavedNotice('Saved to your Resume Library.');
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to save resume draft right now.';
      if (sourceType === 'built') {
        setBuildError(message);
      } else {
        setImproveError(message);
      }
    }
  };

  const addExperience = () => {
    setBuilderInput((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          roleTitle: '',
          organization: '',
          location: '',
          dates: '',
          notes: '',
        },
      ],
    }));
  };

  const updateExperience = (id: string, field: string, value: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      ),
    }));
  };

  const removeExperience = (id: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      experiences:
        prev.experiences.length > 1
          ? prev.experiences.filter((e) => e.id !== id)
          : prev.experiences,
    }));
  };

  const addEducation = () => {
    setBuilderInput((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          institution: '',
          credential: '',
          year: '',
          highlights: '',
        },
      ],
    }));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      education: prev.education.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      ),
    }));
  };

  const removeEducation = (id: string) => {
    setBuilderInput((prev) => ({
      ...prev,
      education:
        prev.education.length > 1
          ? prev.education.filter((e) => e.id !== id)
          : prev.education,
    }));
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* 1. Compact Asymmetric Resume Studio Masthead & Workflow Switcher */}
      <header className="resume-print-hide space-y-5 pb-6 border-b border-[#D2CDC0]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#255A92]">
              Resume Studio
            </div>
            <h1 className="font-editorial text-3xl sm:text-[38px] font-medium text-[#1A2736] tracking-tight leading-[1.12]">
              Tell your professional story.{' '}
              <em className="italic font-normal text-[#255A92]">With confidence.</em>
            </h1>
            <p className="text-sm sm:text-[15px] text-[#364454] leading-relaxed max-w-2xl">
              Strengthen an existing resume or build a clean draft from plain-language notes—grounded strictly in your real background, roles, and skills.
            </p>
          </div>

          {/* Subtle Editorial Studio Framing on lg+ */}
          <div className="hidden lg:block lg:col-span-4">
            <div className="ar-paper overflow-hidden">
              <StudioMastheadPhoto />
              <div className="px-4 py-2.5 bg-[#FAF8F4] border-t border-[#E5E2D9] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#52606D]">
                <span>Truthful Representation</span>
                <span className="text-[#C4A97C]">·</span>
                <span className="text-[#1A2736]">Zero Invented Claims</span>
              </div>
            </div>
          </div>
        </div>

        {/* Distinct Workflow Entry Cards */}
        <div
          role="tablist"
          aria-label="Resume Studio workflow"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studioMode === 'improve'}
            onClick={() => setStudioMode('improve')}
            className={`text-left p-4 sm:p-5 rounded-2xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
              studioMode === 'improve'
                ? 'bg-[#1A2736] border-[#1A2736] text-white shadow-sm'
                : 'bg-white border-[#E5E2D9] hover:border-[#255A92]/50 text-[#1A2736]'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                studioMode === 'improve'
                  ? 'bg-white/10 border-[#C4A97C]/50 text-[#C4A97C]'
                  : 'bg-[#FAF8F4] border-[#E5E2D9] text-[#255A92]'
              }`}
            >
              <Wand2 className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm sm:text-base font-bold ${
                    studioMode === 'improve' ? 'text-white' : 'text-[#1A2736]'
                  }`}
                >
                  Improve Existing Resume
                </span>
                {studioMode === 'improve' && (
                  <span className="text-[11px] font-semibold text-[#1A2736] bg-[#C4A97C] px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                    Active
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  studioMode === 'improve' ? 'text-[#DCE7F3]/85' : 'text-[#52606D]'
                }`}
              >
                Upload a PDF or DOCX or paste your resume to clarify bullet points, surface missing role terms, and inspect a printable revision.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={studioMode === 'build'}
            onClick={() => setStudioMode('build')}
            className={`text-left p-4 sm:p-5 rounded-2xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
              studioMode === 'build'
                ? 'bg-[#1A2736] border-[#1A2736] text-white shadow-sm'
                : 'bg-white border-[#E5E2D9] hover:border-[#255A92]/50 text-[#1A2736]'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                studioMode === 'build'
                  ? 'bg-white/10 border-[#C4A97C]/50 text-[#C4A97C]'
                  : 'bg-[#FAF8F4] border-[#E5E2D9] text-[#255A92]'
              }`}
            >
              <FileEdit className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm sm:text-base font-bold ${
                    studioMode === 'build' ? 'text-white' : 'text-[#1A2736]'
                  }`}
                >
                  Build From Scratch
                </span>
                {studioMode === 'build' && (
                  <span className="text-[11px] font-semibold text-[#1A2736] bg-[#C4A97C] px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                    Active
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  studioMode === 'build' ? 'text-[#DCE7F3]/85' : 'text-[#52606D]'
                }`}
              >
                Answer guided questions about jobs, internships, coursework, or projects to assemble a formatted, recruiter-ready draft.
              </p>
            </div>
          </button>
        </div>
      </header>

      {/* Saved Resume Library (Signed-In Users) */}
      {isSignedIn && savedResumes.length > 0 && (
        <section className="resume-print-hide ar-paper p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#255A92]" />
              <span>Saved Resume Versions ({savedResumes.length})</span>
            </h2>
            <span className="text-[11px] text-[#52606D]">
              Click any version to load it into the source editor
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedResumes.slice(0, 6).map((draft) => (
              <div
                key={draft.id}
                className="p-3.5 rounded-xl border border-[#E5E2D9] bg-[#FAF8F4] hover:border-[#D2CDC0] flex items-start justify-between gap-2 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    const normalized = normalizeCondensedResumeText(draft.content);
                    setResumeText(normalized);
                    setUploadedFilename(draft.title);
                    setStudioMode('improve');
                    onSyncResumeToAccount(normalized, draft.title);
                  }}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#1A2736] break-words">
                    {draft.title}
                  </div>
                  <div className="text-[11px] text-[#52606D] mt-0.5 capitalize">
                    {draft.sourceType}
                    {draft.targetRole ? ` · ${draft.targetRole}` : ''}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await onDeleteResumeDraft(draft.id);
                    } catch (err: unknown) {
                      const message =
                        err instanceof Error
                          ? err.message
                          : 'Unable to delete saved resume draft.';
                      if (studioMode === 'build') {
                        setBuildError(message);
                      } else {
                        setImproveError(message);
                      }
                    }
                  }}
                  className="p-1 text-[#52606D] hover:text-[#B43C3C] rounded cursor-pointer shrink-0"
                  title="Delete saved resume"
                  aria-label={`Delete ${draft.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {savedNotice && (
        <div
          role="status"
          className="resume-print-hide p-3.5 rounded-xl bg-[#E5EFE8] border border-[#C5DDD0] text-xs sm:text-sm text-[#235342] font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Active Studio Workflow */}
      {studioMode === 'improve' ? (
        <ResumeImproverWorkspace
          resumeText={resumeText}
          setResumeText={setResumeText}
          targetRole={targetRole}
          setTargetRole={setTargetRole}
          focusMode={focusMode}
          setFocusMode={setFocusMode}
          interestedFields={interestedFields}
          discovery={discovery}
          uploadedFilename={uploadedFilename}
          isParsingDoc={isParsingDoc}
          onUploadFile={handleUploadForImprover}
          isImproving={isImproving}
          improveError={improveError}
          onRunImprove={handleRunImprove}
          improvement={improvement}
          editableImprovedText={editableImprovedText}
          setEditableImprovedText={setEditableImprovedText}
          onRecheckEditedScores={handleRecheckEditedScores}
          isSignedIn={isSignedIn}
          copied={copiedId === 'improved'}
          onCopy={() => handleCopy(editableImprovedText, 'improved')}
          onDownloadTxt={() =>
            handleDownloadTxt(
              editableImprovedText,
              `improved-resume-${targetRole || 'draft'}`
            )
          }
          onPrint={handlePrintResume}
          onSaveDraft={() =>
            handleSaveDraft(
              'improved',
              editableImprovedText,
              targetRole ? `Improved — ${targetRole}` : 'Improved Resume',
              targetRole
            )
          }
          onUseAsActive={() => {
            setResumeText(editableImprovedText);
            onSyncResumeToAccount(
              editableImprovedText,
              targetRole ? `Improved - ${targetRole}` : 'Improved Resume'
            );
            setSavedNotice('Active resume updated across your workspace.');
            setTimeout(() => setSavedNotice(null), 3000);
          }}
          onApplyAndDiscover={() => onApplyAndDiscover(editableImprovedText)}
        />
      ) : (
        <ResumeBuilderWorkspace
          builderInput={builderInput}
          setBuilderInput={setBuilderInput}
          onLoadStarterExample={() => {
            setBuildError(null);
            setBuilderInput(STARTER_BUILDER_EXAMPLE);
          }}
          onClearBuilderForm={() => {
            setBuildError(null);
            setBuilderInput(createEmptyBuilder(careerStage, targetRole || ''));
          }}
          onAddExperience={addExperience}
          onUpdateExperience={updateExperience}
          onRemoveExperience={removeExperience}
          onAddEducation={addEducation}
          onUpdateEducation={updateEducation}
          onRemoveEducation={removeEducation}
          isBuilding={isBuilding}
          buildError={buildError}
          onRunBuild={handleRunBuild}
          builtResult={builtResult}
          editableBuiltText={editableBuiltText}
          setEditableBuiltText={setEditableBuiltText}
          isSignedIn={isSignedIn}
          copied={copiedId === 'built'}
          onCopy={() => handleCopy(editableBuiltText, 'built')}
          onDownloadTxt={() =>
            handleDownloadTxt(
              editableBuiltText,
              `resume-${builderInput.fullName || 'agent-roger'}`
            )
          }
          onPrint={handlePrintResume}
          onSaveDraft={() =>
            handleSaveDraft(
              'built',
              editableBuiltText,
              builderInput.fullName
                ? `${builderInput.fullName} — Built Resume`
                : 'Built Resume',
              builderInput.targetFieldOrRole
            )
          }
          onUseAsActive={() => {
            setResumeText(editableBuiltText);
            onSyncResumeToAccount(editableBuiltText, 'Built Resume');
            setSavedNotice('Set as your active resume across Agent Roger.');
            setTimeout(() => setSavedNotice(null), 3000);
          }}
          onApplyAndDiscover={() => onApplyAndDiscover(editableBuiltText)}
        />
      )}

      {/* Resume Integrity & Privacy Notice */}
      <aside className="resume-print-hide rounded-2xl border border-[#E5E2D9] bg-[#FAF8F4] p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#255A92] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs sm:text-sm font-bold text-[#1A2736]">
                Truthful Representation Standard
              </h3>
              <p className="text-xs text-[#364454] leading-relaxed">
                Your experience stays yours. Improve how you present it without inventing qualifications or achievements. Whenever metrics would clarify impact, bracketed placeholders prompt you to add your own verified figures.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#255A92] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs sm:text-sm font-bold text-[#1A2736]">
                Draft Handling &amp; Anonymized Input
              </h3>
              <p className="text-xs text-[#364454] leading-relaxed">
                Your drafts stay in your active session unless you sign in to save versions to your account library. You can also use anonymized contact headers (such as Candidate A, [Email], or [Phone]) without affecting your diagnostic evaluation.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
