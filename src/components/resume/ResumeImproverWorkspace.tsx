import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  CareerDiscoveryProfile,
  ResumeImprovementResult,
  StructuredResumeDocument,
} from '../../types/career';
import {
  OPTIMIZATION_MODE_OPTIONS,
  ResumeFocusMode,
  inspectSourceResumeDocument,
} from './resumeStudioHelpers';
import { ResumeReviewDocumentCard } from './ResumeReviewDocumentCard';
import {
  BearingScoreMeter,
  DraftingFolioIllustration,
} from '../ui/EditorialMotifs';

interface ResumeImproverWorkspaceProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  targetRole: string;
  setTargetRole: (role: string) => void;
  focusMode: ResumeFocusMode;
  setFocusMode: (mode: ResumeFocusMode) => void;
  interestedFields: string[];
  discovery: CareerDiscoveryProfile | null;
  uploadedFilename: string | null;
  isParsingDoc: boolean;
  onUploadFile: (file: File) => void;
  isImproving: boolean;
  improveError: string | null;
  onRunImprove: () => void;
  improvement: ResumeImprovementResult | null;
  editableImprovedText: string;
  setEditableImprovedText: (text: string) => void;
  onRecheckEditedScores: () => void;
  isSignedIn: boolean;
  copied: boolean;
  onCopy: () => void;
  onDownloadTxt: () => void;
  onPrint: () => void;
  onSaveDraft: () => void;
  onUseAsActive: () => void;
  onApplyAndDiscover: () => void;
}

const SourceStructuredPreview: React.FC<{ doc: StructuredResumeDocument }> = ({ doc }) => (
  <div className="bg-white border border-[#DDD8CC] rounded-xl p-5 sm:p-6 space-y-4 text-[#1A2736] shadow-xs">
    <div className="border-b border-[#E5E2D9] pb-3">
      <div className="text-lg font-bold text-[#1A2736] leading-tight">
        {doc.fullNameOrLabel || 'Resume Draft'}
      </div>
      {doc.headline && (
        <div className="text-xs font-semibold text-[#255A92] mt-1">{doc.headline}</div>
      )}
      {doc.contactItems.length > 0 && (
        <div className="text-[11px] text-[#52606D] mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5">
          {doc.contactItems.map((item, idx) => (
            <span key={idx}>
              {idx > 0 ? '· ' : ''}
              {item}
            </span>
          ))}
        </div>
      )}
    </div>

    {doc.summary && (
      <div className="space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#52606D]">
          Summary
        </div>
        <p className="text-xs text-[#364454] leading-relaxed">{doc.summary}</p>
      </div>
    )}

    {doc.skillGroups.length > 0 && (
      <div className="space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#52606D]">
          Skills
        </div>
        <div className="space-y-1 text-xs text-[#364454]">
          {doc.skillGroups.map((group, idx) => (
            <p key={idx}>
              <span className="font-semibold text-[#1A2736]">{group.category}: </span>
              <span>{group.items.join(', ')}</span>
            </p>
          ))}
        </div>
      </div>
    )}

    {doc.experience.length > 0 && (
      <div className="space-y-2.5">
        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#52606D]">
          Experience
        </div>
        <div className="space-y-3">
          {doc.experience.map((exp, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#1A2736]">{exp.roleTitle}</span>
                  {exp.company && (
                    <span className="text-[#364454]"> — {exp.company}</span>
                  )}
                </div>
                {(exp.location || exp.dates) && (
                  <span className="text-[11px] text-[#52606D] tabular-nums">
                    {[exp.location, exp.dates].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
              {exp.bullets.length > 0 && (
                <ul className="list-disc pl-4 space-y-0.5 text-xs text-[#364454] leading-relaxed">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    {doc.education.length > 0 && (
      <div className="space-y-1.5">
        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#52606D]">
          Education
        </div>
        <div className="space-y-1 text-xs text-[#364454]">
          {doc.education.map((edu, idx) => (
            <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="font-semibold text-[#1A2736]">{edu.credential}</span>
                {edu.institution && <span> — {edu.institution}</span>}
              </div>
              {edu.year && <span className="text-[11px] text-[#52606D]">{edu.year}</span>}
            </div>
          ))}
        </div>
      </div>
    )}

    {doc.certifications && doc.certifications.length > 0 && (
      <div className="space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#52606D]">
          Certifications
        </div>
        <ul className="list-disc pl-4 space-y-0.5 text-xs text-[#364454]">
          {doc.certifications.map((cert, idx) => (
            <li key={idx}>{cert}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export const ResumeImproverWorkspace: React.FC<ResumeImproverWorkspaceProps> = ({
  resumeText,
  setResumeText,
  targetRole,
  setTargetRole,
  focusMode,
  setFocusMode,
  interestedFields,
  discovery,
  uploadedFilename,
  isParsingDoc,
  onUploadFile,
  isImproving,
  improveError,
  onRunImprove,
  improvement,
  editableImprovedText,
  setEditableImprovedText,
  onRecheckEditedScores,
  isSignedIn,
  copied,
  onCopy,
  onDownloadTxt,
  onPrint,
  onSaveDraft,
  onUseAsActive,
  onApplyAndDiscover,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourcePreviewMode, setSourcePreviewMode] = useState<'auto' | 'raw'>('auto');

  const sourceInspection = useMemo(
    () => inspectSourceResumeDocument(resumeText),
    [resumeText]
  );

  const roleSuggestions = useMemo(() => {
    const items: string[] = [];
    const seen = new Set<string>();
    const addSuggestion = (val?: string) => {
      const cleaned = (val || '').trim();
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push(cleaned);
      }
    };

    if (discovery?.topMatchedJobs) {
      discovery.topMatchedJobs.slice(0, 4).forEach((j) => addSuggestion(j.jobTitle));
    }
    if (items.length < 4 && interestedFields.length > 0) {
      interestedFields.slice(0, 4 - items.length).forEach((f) => addSuggestion(f));
    }
    return items.slice(0, 4);
  }, [discovery, interestedFields]);

  const showStructuredSourcePreview =
    sourceInspection.hasContent &&
    sourceInspection.hasReliableStructuredPreview &&
    sourceInspection.parsedDocument !== null &&
    sourcePreviewMode === 'auto';

  const hasDraftEdits =
    Boolean(improvement) &&
    editableImprovedText.trim() !== (improvement?.improvedResumeText || '').trim();

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Compact Optimization Preferences + Document Workbench */}
      <div className="resume-print-hide ar-paper overflow-hidden">
        {/* Preferences Header */}
        <div className="px-5 py-4 sm:px-6 border-b border-[#E5E2D9] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1A2736]">
              Optimization Preferences &amp; Source Document
            </h2>
            <p className="text-xs text-[#52606D] mt-0.5 leading-relaxed">
              Upload a PDF or DOCX, refine your target direction, and choose an optimization focus. Your original text stays intact.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md,.text"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) onUploadFile(selected);
                e.currentTarget.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              disabled={isParsingDoc}
              onClick={() => fileInputRef.current?.click()}
              className="ar-btn-secondary px-3.5 py-2 text-xs whitespace-nowrap"
            >
              {isParsingDoc ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#255A92]" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#255A92]" />
              )}
              <span>{isParsingDoc ? 'Extracting document...' : 'Upload PDF / DOCX'}</span>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Row 1: Target Role + Optimization Mode Cards */}
          <div className="space-y-5">
            <div>
              <label
                htmlFor="resume-target-role-input"
                className="block text-xs font-bold text-[#1A2736] mb-1.5"
              >
                Target Role or Career Direction{' '}
                <span className="font-normal text-[#52606D]">(Optional)</span>
              </label>
              <input
                id="resume-target-role-input"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Product Analyst, Operations Coordinator, Customer Success Lead..."
                className="ar-input w-full px-3.5 py-2.5 text-sm"
              />
              {roleSuggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-[#52606D] mr-1">
                    {discovery?.topMatchedJobs?.length
                      ? 'From your Career Matches:'
                      : 'From your profile:'}
                  </span>
                  {roleSuggestions.map((suggestion) => {
                    const isSelected =
                      targetRole.trim().toLowerCase() === suggestion.toLowerCase();
                    return (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setTargetRole(suggestion)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#EAF1F8] text-[#1D4672] border-[#255A92]'
                            : 'bg-[#FAF8F4] hover:bg-[#EAF1F8] text-[#1A2736] border-[#E5E2D9]'
                        }`}
                      >
                        {suggestion}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-[#1A2736]">
                  Optimization Focus
                </span>
                <span className="text-[11px] text-[#52606D]">
                  Select how Agent Roger frames your revision
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {OPTIMIZATION_MODE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = focusMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFocusMode(opt.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                        active
                          ? 'bg-[#EAF1F8]/70 border-[#255A92] ring-1 ring-[#255A92]/25'
                          : 'bg-white border-[#E5E2D9] hover:border-[#D2CDC0] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A2736]">
                          <Icon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#255A92]' : 'text-[#52606D]'
                            }`}
                          />
                          <span>{opt.label}</span>
                        </span>
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-[#255A92] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#52606D] leading-snug">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Two-Column Document Workbench (Source Editor + Warm Desk Mat Document Preview) */}
          <div className="pt-5 border-t border-[#E5E2D9] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#52606D]">
                  Source Resume Workspace
                </h3>
                {uploadedFilename && (
                  <span className="ar-badge ar-badge-neutral text-[11px]">
                    <FileText className="w-3 h-3 text-[#255A92]" />
                    <span>{uploadedFilename}</span>
                  </span>
                )}
                {sourceInspection.hasAnonymizedPlaceholders && (
                  <span className="ar-badge ar-badge-positive text-[11px]">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Anonymized header recognized</span>
                  </span>
                )}
              </div>

              {sourceInspection.hasContent && (
                <div className="flex items-center gap-3 text-xs text-[#52606D] font-mono tabular-nums">
                  <span>{sourceInspection.wordCount} words</span>
                  <span>·</span>
                  <span>{sourceInspection.lineCount} lines</span>
                  <button
                    type="button"
                    onClick={() => setResumeText('')}
                    className="font-sans text-xs font-semibold text-[#52606D] hover:text-[#B43C3C] cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              {/* Left Column: Editable Original Source Text */}
              <div className="rounded-xl border border-[#E5E2D9] focus-within:border-[#255A92] focus-within:ring-2 focus-within:ring-[#255A92]/15 bg-white flex flex-col overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[#E5E2D9] bg-[#FAF8F4] flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1A2736]">
                    Original Source Resume (Editable)
                  </span>
                  <span className="text-[11px] text-[#52606D]">
                    Paste text or upload PDF / DOCX
                  </span>
                </div>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  aria-label="Original source resume text"
                  placeholder="Paste your current resume text here, or use Upload PDF / DOCX above to import your document..."
                  className="w-full flex-1 min-h-[300px] lg:min-h-[360px] p-4 text-sm text-[#1A2736] placeholder:text-[#52606D]/70 font-sans leading-relaxed focus:outline-none resize-y custom-scrollbar"
                />
              </div>

              {/* Right Column: Tactile Desk Mat cradling the Live Document Sheet */}
              <div className="ar-desk-mat flex flex-col overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[#DDD8CC] bg-white/90 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1A2736] inline-flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#255A92]" />
                    <span>Source Document Preview</span>
                  </span>
                  {sourceInspection.hasContent &&
                    sourceInspection.hasReliableStructuredPreview && (
                      <div className="inline-flex p-0.5 rounded-md bg-[#ECE9E1] border border-[#E5E2D9]">
                        <button
                          type="button"
                          onClick={() => setSourcePreviewMode('auto')}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                            sourcePreviewMode === 'auto'
                              ? 'bg-white text-[#1A2736]'
                              : 'text-[#52606D]'
                          }`}
                        >
                          Structured
                        </button>
                        <button
                          type="button"
                          onClick={() => setSourcePreviewMode('raw')}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                            sourcePreviewMode === 'raw'
                              ? 'bg-white text-[#1A2736]'
                              : 'text-[#52606D]'
                          }`}
                        >
                          Full Text
                        </button>
                      </div>
                    )}
                </div>

                <div className="p-4 flex-1 min-h-[300px] lg:min-h-[360px] max-h-[420px] overflow-y-auto custom-scrollbar">
                  {!sourceInspection.hasContent ? (
                    <div className="h-full min-h-[260px] bg-white/70 border border-[#DDD8CC] rounded-xl flex flex-col items-center justify-center text-center px-6 py-8">
                      <DraftingFolioIllustration className="w-20 h-20 mb-2" />
                      <h4 className="text-sm font-bold text-[#1A2736]">
                        Your document preview appears here
                      </h4>
                      <p className="text-xs text-[#52606D] mt-1.5 max-w-xs leading-relaxed">
                        Add or upload your resume on the left to inspect how your sections and text read before running an improvement pass.
                      </p>
                    </div>
                  ) : showStructuredSourcePreview && sourceInspection.parsedDocument ? (
                    <SourceStructuredPreview doc={sourceInspection.parsedDocument} />
                  ) : (
                    <div className="bg-white border border-[#DDD8CC] rounded-xl p-5 shadow-xs space-y-2.5">
                      {!sourceInspection.hasReliableStructuredPreview && (
                        <div className="text-[11px] text-[#52606D] pb-2 border-b border-[#E5E2D9] flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-[#255A92] shrink-0" />
                          <span>
                            Showing your complete unedited source text so no custom sections or lines are omitted.
                          </span>
                        </div>
                      )}
                      <pre className="text-xs text-[#1A2736] font-sans whitespace-pre-wrap leading-relaxed">
                        {resumeText}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {improveError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FDF3F3] border border-[#EFCACA] text-xs sm:text-sm text-[#B43C3C] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{improveError}</span>
            </div>
          )}

          {/* Primary Optimization Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#52606D]">
              {!sourceInspection.hasContent
                ? 'Paste or upload at least 30 characters of your resume to begin.'
                : !sourceInspection.isLongEnoughToImprove
                ? 'Add a bit more detail (at least 30 characters) so Agent Roger can evaluate your resume.'
                : 'Ready to evaluate clarity, keyword alignment, and bullet phrasing without overwriting your original.'}
            </p>
            <button
              type="button"
              disabled={isImproving || !sourceInspection.isLongEnoughToImprove}
              onClick={onRunImprove}
              className="ar-btn-primary px-6 py-3 text-sm shrink-0"
            >
              {isImproving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isImproving ? 'Polishing Your Resume...' : 'Improve My Resume'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading Indicator while optimization request runs */}
      {isImproving && (
        <div
          aria-live="polite"
          className="resume-print-hide ar-paper p-6 flex items-center gap-3 text-sm text-[#1A2736]"
        >
          <Loader2 className="w-5 h-5 animate-spin text-[#255A92] shrink-0" />
          <div>
            <div className="font-bold">
              Evaluating structure, ATS readiness, and impact phrasing
            </div>
            <p className="text-xs text-[#52606D] mt-0.5">
              Keeping your original document intact while generating targeted upgrades and a printer-ready draft.
            </p>
          </div>
        </div>
      )}

      {/* Completed Improvement Review */}
      {improvement && (
        <div className="space-y-6 animate-fade-in print:space-y-0">
          {/* Deep Forest Green Diagnostic Anchor */}
          <section className="resume-print-hide ar-forest-anchor p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5 max-w-3xl">
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C4A97C]">
                  Diagnostic Assessment
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Resume Diagnostic &amp; Recommendations
                </h3>
                <p className="text-sm text-[#DCE7F3]/90 leading-relaxed">
                  {improvement.overallDiagnosis}
                </p>
              </div>
              {hasDraftEdits && (
                <button
                  type="button"
                  onClick={onRecheckEditedScores}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1A2736] bg-[#C4A97C] hover:bg-[#D2B98F] cursor-pointer whitespace-nowrap transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-score Edited Draft</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/12">
              {[
                {
                  label: 'Structural Clarity',
                  score: improvement.clarityScore,
                  note: improvement.diagnosticDetails?.clarityNote,
                },
                {
                  label: 'ATS Structure & Keywords',
                  score: improvement.atsReadinessScore,
                  note: improvement.diagnosticDetails?.atsNote,
                },
                {
                  label: 'Impact Framing',
                  score: improvement.impactScore,
                  note: improvement.diagnosticDetails?.impactNote,
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl bg-white/8 border border-white/12 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-white leading-snug">
                      {m.label}
                    </span>
                    <BearingScoreMeter
                      score={m.score}
                      size="sm"
                      darkSurface
                      tone={m.score >= 80 ? 'champagne' : m.score >= 65 ? 'evergreen' : 'caution'}
                    />
                  </div>
                  <div className="h-1.5 bg-white/12 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        m.score >= 80
                          ? 'bg-[#C4A97C]'
                          : m.score >= 65
                          ? 'bg-[#DCE7F3]'
                          : 'bg-[#A66B20]'
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, m.score))}%` }}
                    />
                  </div>
                  {m.note && (
                    <p className="text-[11px] text-[#DCE7F3]/75 leading-snug">{m.note}</p>
                  )}
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#DCE7F3]/75 flex items-start gap-1.5 pt-1">
              <Info className="w-3.5 h-3.5 text-[#C4A97C] shrink-0 mt-0.5" />
              <span>
                Scores use a deterministic rubric checking formatting, standard headings, role keywords, and quantified outcomes. They guide revision only and do not guarantee passing an employer&apos;s automated screening.
              </span>
            </p>
          </section>

          {/* Original vs Suggested Bullet Upgrades */}
          {improvement.keyUpgrades.length > 0 && (
            <section className="resume-print-hide ar-paper p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1A2736]">
                  Original vs. Suggested Wording
                </h3>
                <p className="text-xs text-[#52606D] mt-0.5">
                  Compare each proposed revision against your original phrasing before accepting it.
                </p>
              </div>
              <div className="divide-y divide-[#E5E2D9]">
                {improvement.keyUpgrades.map((u, idx) => (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="text-xs font-bold text-[#255A92]">{u.section}</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5E2D9]">
                        <div className="text-[11px] font-bold text-[#52606D] mb-1">
                          Original Wording
                        </div>
                        <p className="text-[#52606D] leading-relaxed">{u.before}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#E5EFE8]/60 border border-[#C5DDD0]">
                        <div className="text-[11px] font-bold text-[#235342] mb-1">
                          Suggested Revision
                        </div>
                        <p className="text-[#1A2736] font-medium leading-relaxed">
                          {u.after}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#52606D]">
                      <strong className="text-[#1A2736]">Rationale:</strong> {u.reason}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Keywords + Formatting Recommendations */}
          {(improvement.recommendedKeywords.length > 0 ||
            improvement.formattingRecommendations.length > 0) && (
            <div className="resume-print-hide grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="ar-paper p-5 space-y-2.5">
                <h4 className="text-sm font-bold text-[#1A2736]">
                  Evidence-Grounded Keywords to Consider
                </h4>
                <p className="text-xs text-[#52606D]">
                  Include only terms that honestly describe work you have performed:
                </p>
                {improvement.recommendedKeywords.length > 0 ? (
                  <p className="text-xs sm:text-sm text-[#1A2736] font-medium leading-relaxed">
                    {improvement.recommendedKeywords.join(' · ')}
                  </p>
                ) : (
                  <p className="text-xs text-[#52606D]">
                    No additional keywords suggested beyond those already present.
                  </p>
                )}
              </div>

              <div className="ar-paper p-5 space-y-2.5">
                <h4 className="text-sm font-bold text-[#1A2736]">
                  Formatting &amp; Readability Checklist
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#364454]">
                  {improvement.formattingRecommendations.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#255A92] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Clean Document Review & Export */}
          <ResumeReviewDocumentCard
            mode="improved"
            title={
              targetRole.trim()
                ? `Revised Resume — ${targetRole.trim()}`
                : 'Your Revised Resume'
            }
            subtitle="Printer-ready US Letter layout. Review any amber placeholders, compare with your original text, or edit directly before exporting."
            editableText={editableImprovedText}
            onChangeEditableText={setEditableImprovedText}
            baselineText={improvement.improvedResumeText}
            structuredResume={improvement.structuredResume}
            originalResumeText={resumeText}
            targetRole={targetRole}
            downloadBaseName={`improved-resume-${targetRole || 'draft'}`}
            isSignedIn={isSignedIn}
            copied={copied}
            onCopy={onCopy}
            onDownloadTxt={onDownloadTxt}
            onPrint={onPrint}
            onSaveDraft={onSaveDraft}
            onUseAsActive={onUseAsActive}
            onApplyAndDiscover={onApplyAndDiscover}
            activeButtonLabel="Use as Active Resume"
            applyButtonLabel="Apply & Find Career Matches"
          />
        </div>
      )}
    </div>
  );
};
