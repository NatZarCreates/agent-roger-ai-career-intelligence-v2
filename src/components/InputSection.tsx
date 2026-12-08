import React, { useRef, useState, useMemo } from 'react';
import {
  FileText,
  Upload,
  Briefcase,
  Play,
  SlidersHorizontal,
  Trash2,
  CheckCircle2,
  Building,
  DollarSign,
  MapPin,
  FileCheck,
  AlertCircle,
  Loader2,
  Edit3,
  ShieldCheck,
  ShieldAlert,
  Eye,
  Lock,
  ArrowLeft
} from 'lucide-react';
import { CareerPreferences } from '../types/career';
import { SamplePreset } from '../data/sampleData';
import { anonymizeResume } from '../utils/resumeAnonymizer';
import { DemoScenariosSection } from './DemoScenariosSection';

interface InputSectionProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  jobDescriptionText: string;
  setJobDescriptionText: (text: string) => void;
  jobTitle: string;
  setJobTitle: (title: string) => void;
  companyName: string;
  setCompanyName: (company: string) => void;
  manualJobSalaryRange: string;
  setManualJobSalaryRange: (range: string) => void;
  preferences: CareerPreferences;
  onOpenPreferences: () => void;
  onRunAnalysis: () => void;
  isLoading: boolean;
  loadingStep: string;
  onLoadPreset: (preset: SamplePreset) => void;
  isAnonymizeEnabled: boolean;
  setIsAnonymizeEnabled: (enabled: boolean) => void;
  hasReport?: boolean;
  onViewReport?: () => void;
  onBackToJobs?: () => void;
}

export const InputSection: React.FC<InputSectionProps> = ({
  resumeText,
  setResumeText,
  jobDescriptionText,
  setJobDescriptionText,
  jobTitle,
  setJobTitle,
  companyName,
  setCompanyName,
  manualJobSalaryRange,
  setManualJobSalaryRange,
  preferences,
  onOpenPreferences,
  onRunAnalysis,
  isLoading,
  loadingStep,
  onLoadPreset,
  isAnonymizeEnabled,
  setIsAnonymizeEnabled,
  hasReport,
  onViewReport,
  onBackToJobs,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [documentMetadata, setDocumentMetadata] = useState<{
    filename: string;
    wordCount: number;
  } | null>(null);
  const [activeResumeTab, setActiveResumeTab] = useState<'source' | 'anonymized'>('source');
  const [isEditingResume, setIsEditingResume] = useState(false);

  const anonymizedResult = useMemo(() => {
    return anonymizeResume(resumeText);
  }, [resumeText]);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    setUploadError(null);

    // 10MB limit check
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(`File "${file.name}" exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please choose a smaller file.`);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isPdfOrDocx = lowerName.endsWith('.pdf') || lowerName.endsWith('.docx');
    const isTextDoc = lowerName.endsWith('.txt') || lowerName.endsWith('.md') || lowerName.endsWith('.text');

    if (!isPdfOrDocx && !isTextDoc) {
      setUploadError(`Unsupported format for "${file.name}". Please upload a PDF (.pdf), Word (.docx), Markdown (.md), or plain text (.txt) document.`);
      return;
    }

    setIsParsingDoc(true);

    try {
      if (isTextDoc) {
        // Direct client-side text read
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = (e.target?.result as string) || '';
          setResumeText(text);
          setDocumentMetadata({
            filename: file.name,
            wordCount: text.trim().split(/\s+/).length,
          });
          setIsParsingDoc(false);
        };
        reader.onerror = () => {
          setUploadError(`Failed to read "${file.name}".`);
          setIsParsingDoc(false);
        };
        reader.readAsText(file);
      } else {
        // Send to server-side parser
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const dataUrl = e.target?.result as string;
            const res = await fetch('/api/parse-document', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                filename: file.name,
                fileData: dataUrl,
              }),
            });

            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || 'Failed to extract text from document.');
            }

            setResumeText(data.text);
            setDocumentMetadata({
              filename: data.filename,
              wordCount: data.wordCount,
            });
          } catch (err: any) {
            setUploadError(err?.message || 'Error processing document.');
          } finally {
            setIsParsingDoc(false);
          }
        };
        reader.onerror = () => {
          setUploadError(`Failed to read "${file.name}".`);
          setIsParsingDoc(false);
        };
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      setUploadError(err?.message || 'File upload failed.');
      setIsParsingDoc(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const resumeWordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const jdWordCount = jobDescriptionText.trim() ? jobDescriptionText.trim().split(/\s+/).length : 0;
  const hasActiveResume = resumeText.trim().length > 50;
  const canAnalyze = hasActiveResume && jobDescriptionText.trim().length > 50 && !isLoading && !isParsingDoc;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Contextual Back Link + Action-First Header */}
      <div className="space-y-3 pb-4 border-b border-[#E5E2D9]">
        {onBackToJobs && (
          <button
            type="button"
            onClick={onBackToJobs}
            className="ar-link inline-flex items-center gap-1.5 text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Browse Jobs</span>
          </button>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1A2736] tracking-tight">
              Check your resume against this job posting
            </h2>
            <p className="text-sm sm:text-base text-[#52606D] max-w-2xl leading-relaxed">
              See which job requirements you already meet, spot any gaps, and get advice tailored for applying.
            </p>
          </div>

          {hasReport && onViewReport && (
            <div className="inline-flex p-1 rounded-xl bg-[#FAF8F4] border border-[#E5E2D9] self-start lg:self-auto shrink-0">
              <span className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white text-[#1A2736] border border-[#E5E2D9]/60 whitespace-nowrap">
                Edit Posting
              </span>
              <button
                type="button"
                onClick={onViewReport}
                className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#255A92] hover:text-[#1C4570] cursor-pointer whitespace-nowrap"
              >
                View Match Report
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Show sample scenarios only when job posting box is empty */}
      {jobDescriptionText.trim().length <= 50 && (
        <DemoScenariosSection
          onSelectPreset={(preset) => {
            setDocumentMetadata(null);
            setUploadError(null);
            setIsEditingResume(false);
            onLoadPreset(preset);
          }}
          defaultExpanded={false}
        />
      )}

      {/* Main Two-Column Document Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Candidate Resume */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative flex flex-col rounded-2xl border transition-all duration-200 bg-white overflow-hidden ${
            dragActive
              ? 'border-[#255A92] ring-2 ring-[#255A92]/20 bg-[#EAF1F8]/35'
              : 'border-[#E5E2D9] hover:border-[#D2CDC0]'
          }`}
        >
          {/* Drag & Drop Visual Overlay */}
          {dragActive && (
            <div className="absolute inset-0 z-30 bg-[#EAF1F8]/45 backdrop-blur-[1px] border-2 border-dashed border-[#255A92] rounded-2xl flex flex-col items-center justify-center pointer-events-none p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#255A92]/30 flex items-center justify-center text-[#255A92] mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-base font-bold text-[#1A2736]">Drop your resume document here</p>
              <p className="text-xs text-[#52606D] mt-1">Supports PDF, DOCX, TXT, or Markdown (up to 10MB)</p>
            </div>
          )}

          {/* Header */}
          <div className="px-6 py-4 border-b border-[#E5E2D9] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EAF1F8] text-[#255A92] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-[#1A2736] tracking-tight">
                    Your Resume
                  </h3>
                  {isAnonymizeEnabled && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#235342]">
                      <Lock className="w-3 h-3" />
                      <span>Private</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#52606D] mt-0.5">Upload a PDF/DOCX or paste resume text</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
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
              <button
                type="button"
                disabled={isParsingDoc}
                onClick={() => fileInputRef.current?.click()}
                className="ar-btn-secondary px-3.5 py-2 text-xs"
                title="Upload PDF, Word, Markdown, or text file"
              >
                {isParsingDoc ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#255A92]" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-[#255A92]" />
                    <span>Upload Document</span>
                  </>
                )}
              </button>

              {resumeText && (
                <button
                  type="button"
                  onClick={() => {
                    setResumeText('');
                    setDocumentMetadata(null);
                    setUploadError(null);
                  }}
                  className="p-2 text-[#52606D] hover:text-[#B43C3C] hover:bg-[#FDF3F3] rounded-lg transition-colors cursor-pointer"
                  title="Clear resume"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Privacy Anonymization Control Strip */}
          <div className="px-6 py-3 bg-white border-b border-[#E5E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymizeEnabled}
                onChange={(e) => {
                  setIsAnonymizeEnabled(e.target.checked);
                  if (!e.target.checked && activeResumeTab === 'anonymized') {
                    setActiveResumeTab('source');
                  }
                }}
                className="w-4 h-4 rounded border-[#D2CDC0] accent-[#255A92] cursor-pointer"
              />
              <span className="flex items-center gap-1.5 font-semibold text-[#1A2736]">
                <ShieldCheck className={`w-4 h-4 ${isAnonymizeEnabled ? 'text-[#255A92]' : 'text-[#52606D]'}`} />
                <span>Anonymize personal identifiers before evaluation</span>
              </span>
            </label>

            {isAnonymizeEnabled && (
              <div className="inline-flex rounded-lg bg-[#FAF8F4] p-0.5 border border-[#E5E2D9] text-xs font-medium self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setActiveResumeTab('source')}
                  className={`px-3 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    activeResumeTab === 'source'
                      ? 'bg-white text-[#1A2736] font-semibold border border-[#E5E2D9]/60'
                      : 'text-[#52606D] hover:text-[#1A2736]'
                  }`}
                >
                  Original
                </button>
                <button
                  type="button"
                  onClick={() => setActiveResumeTab('anonymized')}
                  className={`px-3 py-1 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    activeResumeTab === 'anonymized'
                      ? 'bg-[#255A92] text-white font-semibold'
                      : 'text-[#52606D] hover:text-[#1A2736]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Redacted ({anonymizedResult.totalRedactionsCount})</span>
                </button>
              </div>
            )}
          </div>

          {/* Anonymization Notice */}
          {isAnonymizeEnabled && (
            <div className="px-6 py-2.5 bg-[#E5EFE8] border-b border-[#C5DDD0] text-xs text-[#235342] flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-[#235342] shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-semibold">Client-side privacy active:</span> Names, emails, phone numbers, and profile links are sanitized locally before analysis. Work history, skills, and metrics remain intact.
              </div>
            </div>
          )}

          {/* Extracted Document Preview Notice Banner */}
          {documentMetadata && (
            <div className="px-6 py-2.5 bg-[#FAF8F4] border-b border-[#E5E2D9] text-[#1A2736] text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileCheck className="w-4 h-4 text-[#255A92] shrink-0" />
                <span className="truncate">
                  Extracted from <strong>{documentMetadata.filename}</strong> ({documentMetadata.wordCount.toLocaleString()} words)
                </span>
              </div>
              <span className="text-xs text-[#255A92] font-semibold inline-flex items-center gap-1 shrink-0">
                <Edit3 className="w-3.5 h-3.5" /> Editable
              </span>
            </div>
          )}

          {/* Upload Error Banner */}
          {uploadError && (
            <div className="px-6 py-2.5 bg-[#FDF3F3] border-b border-[#EFCACA] text-[#B43C3C] text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#B43C3C] shrink-0" />
                <span className="font-medium">{uploadError}</span>
              </div>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="text-[#B43C3C] hover:text-[#8E2B2B] font-semibold text-xs cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Sleek Client-Facing Document Canvas */}
          <div className="p-5 sm:p-6 flex-1 flex flex-col bg-white">
            {hasActiveResume && !isEditingResume && activeResumeTab === 'source' ? (
              <div className="flex-1 flex flex-col justify-between gap-4">
                <div className="rounded-xl border border-[#C5D7EA] bg-[#EAF1F8]/55 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1A2736]">
                      <CheckCircle2 className="w-4 h-4 text-[#255A92]" />
                      <span>Active resume loaded from your session</span>
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#52606D]">
                      {resumeWordCount.toLocaleString()} words
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#364454] leading-relaxed whitespace-pre-line line-clamp-6 bg-white rounded-lg p-3.5 border border-[#E5E2D9]">
                    {resumeText.trim()}
                  </p>
                  <p className="text-xs text-[#52606D]">
                    No need to upload again — click <strong>Check How Well I Match</strong> below whenever your target job posting is ready.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5E2D9] text-xs">
                  <button
                    type="button"
                    onClick={() => setIsEditingResume(true)}
                    className="ar-link inline-flex items-center gap-1.5 text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit or swap resume text</span>
                  </button>
                  <span className="text-[#235342] font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ready to match</span>
                  </span>
                </div>
              </div>
            ) : activeResumeTab === 'source' ? (
              <>
                <div className="flex-1 flex flex-col relative rounded-xl border border-[#E5E2D9] focus-within:border-[#255A92] focus-within:ring-2 focus-within:ring-[#255A92]/10 transition-all bg-[#FAF8F4] focus-within:bg-white overflow-hidden">
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder={`Paste your resume here, or upload a PDF/Word file above.

Include your work experience, skills, accomplishments, and education.`}
                    className="w-full flex-1 min-h-[380px] lg:min-h-[420px] p-5 bg-transparent text-[#1A2736] placeholder:text-[#52606D]/60 font-sans text-[14.5px] leading-[1.65] focus:outline-none resize-none custom-scrollbar"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E2D9] text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#52606D] font-mono tabular-nums">
                    <span>{resumeWordCount.toLocaleString()} words</span>
                    <span aria-hidden="true">·</span>
                    <span>{resumeText.length.toLocaleString()} chars</span>
                    {isAnonymizeEnabled && anonymizedResult.totalRedactionsCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#235342] font-semibold font-sans">
                          {anonymizedResult.totalRedactionsCount} redactions active
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {hasActiveResume && isEditingResume && (
                      <button
                        type="button"
                        onClick={() => setIsEditingResume(false)}
                        className="ar-link text-xs"
                      >
                        Done editing
                      </button>
                    )}
                    {resumeText.length > 50 ? (
                      <span className="inline-flex items-center gap-1.5 text-[#235342] font-semibold text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Document ready</span>
                      </span>
                    ) : (
                      <span className="text-[#52606D]/70 font-medium">Enter at least 50 characters</span>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex-1 flex flex-col space-y-3">
                  {/* Clean Unboxed Redactions Summary */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E5E2D9] text-xs">
                    <div className="flex flex-wrap items-center gap-1.5 text-[#364454]">
                      <span className="font-semibold text-[#1A2736]">Sanitized:</span>
                      {anonymizedResult.redactions.length > 0 ? (
                        <span className="text-[#255A92] font-medium">
                          {anonymizedResult.redactions
                            .map((r) => `${r.description} (${r.count})`)
                            .join(' · ')}
                        </span>
                      ) : (
                        <span className="text-[#52606D]">No direct contact identifiers detected</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveResumeTab('source')}
                      className="ar-link text-xs whitespace-nowrap"
                    >
                      Switch to Original
                    </button>
                  </div>

                  <div className="flex-1 flex flex-col rounded-xl border border-[#C5D7EA] bg-[#FAF8F4] overflow-hidden">
                    <textarea
                      readOnly
                      value={anonymizedResult.anonymizedText}
                      className="w-full flex-1 min-h-[340px] lg:min-h-[380px] p-5 bg-transparent text-[#1A2736] font-sans text-[14.5px] leading-[1.65] focus:outline-none resize-none custom-scrollbar"
                    />
                  </div>
                </div>

                {/* Clean Unboxed Footer Metrics */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E2D9] text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#52606D] font-mono tabular-nums">
                    <span>{resumeWordCount.toLocaleString()} words</span>
                    <span aria-hidden="true">·</span>
                    <span>{resumeText.length.toLocaleString()} chars</span>
                    {isAnonymizeEnabled && anonymizedResult.totalRedactionsCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#235342] font-semibold font-sans">
                          {anonymizedResult.totalRedactionsCount} redactions active
                        </span>
                      </>
                    )}
                  </div>

                  <div>
                    {resumeText.length > 50 ? (
                      <span className="inline-flex items-center gap-1.5 text-[#235342] font-semibold text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Document ready</span>
                      </span>
                    ) : (
                      <span className="text-[#52606D]/70 font-medium">Enter at least 50 characters</span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Target Job Description */}
        <div className="flex flex-col rounded-2xl border border-[#E5E2D9] hover:border-[#D2CDC0] transition-all duration-200 bg-white overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#E5E2D9] bg-[#FAF8F4] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EAF1F8] text-[#255A92] flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1A2736] tracking-tight">
                  Target Job Description
                </h3>
                <p className="text-xs text-[#52606D] mt-0.5">Role title, compensation range, and full job posting</p>
              </div>
            </div>

            {jobDescriptionText && (
              <button
                type="button"
                onClick={() => setJobDescriptionText('')}
                className="p-2 text-[#52606D] hover:text-[#B43C3C] hover:bg-[#FDF3F3] rounded-lg transition-colors cursor-pointer"
                title="Clear job description"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="p-5 sm:p-6 flex-1 flex flex-col space-y-4 bg-white">
            {/* Job Metadata inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#52606D] mb-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#255A92]" /> Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Staff AI Platform Engineer"
                  className="ar-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52606D] mb-1.5 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-[#255A92]" /> Company / Organization
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Synthetix Cloud Labs"
                  className="ar-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>
            </div>

            {/* Compensation Bracket */}
            <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#1A2736] flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-[#255A92]" />
                  <span>Advertised Compensation Bracket (Optional)</span>
                </label>
                {manualJobSalaryRange && (
                  <button
                    type="button"
                    onClick={() => setManualJobSalaryRange('')}
                    className="ar-link text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="text"
                value={manualJobSalaryRange}
                onChange={(e) => setManualJobSalaryRange(e.target.value)}
                placeholder="e.g. $185,000 - $225,000 base (leave blank if omitted)"
                className="ar-input w-full px-3.5 py-2 text-sm"
              />
              <p className="text-xs text-[#52606D] leading-relaxed">
                If pay isn&apos;t listed in the job post, we&apos;ll mark it as <span className="font-semibold text-[#A66B20]">Not Listed</span> and calculate your match score based on your skills, experience, and goals.
              </p>
            </div>

            {/* Sleek Job Posting Text Area */}
            <div className="flex-1 flex flex-col">
              <div className="flex-1 flex flex-col rounded-xl border border-[#E5E2D9] focus-within:border-[#255A92] focus-within:ring-2 focus-within:ring-[#255A92]/10 transition-all bg-[#FAF8F4] focus-within:bg-white overflow-hidden">
                <textarea
                  value={jobDescriptionText}
                  onChange={(e) => setJobDescriptionText(e.target.value)}
                  placeholder={`Paste the full job posting here...

Include responsibilities, mandatory minimum qualifications, preferred technologies, compensation brackets, and team context.

Example:
Synthetix Cloud Labs is hiring a Staff AI Platform Engineer.
Compensation: $185,000 - $225,000 Base Salary + Equity
Mandatory Requirements:
- 6+ years professional backend engineering experience
- Production expertise in Go or Python...`}
                  className="w-full flex-1 min-h-[260px] lg:min-h-[290px] p-5 bg-transparent text-[#1A2736] placeholder:text-[#52606D]/60 font-sans text-[14.5px] leading-[1.65] focus:outline-none resize-none custom-scrollbar"
                />
              </div>

              {/* Clean Unboxed Footer Metrics */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E2D9] text-xs">
                <div className="flex items-center gap-2 text-[#52606D] font-mono tabular-nums">
                  <span>{jdWordCount.toLocaleString()} words</span>
                  <span aria-hidden="true">·</span>
                  <span>{jobDescriptionText.length.toLocaleString()} chars</span>
                </div>

                <div>
                  {jobDescriptionText.length > 50 ? (
                    <span className="inline-flex items-center gap-1.5 text-[#235342] font-semibold text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Posting ready</span>
                    </span>
                  ) : (
                    <span className="text-[#52606D]/70 font-medium">Enter at least 50 characters</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Unboxed Parameters Strip & Primary Run Action */}
      <div className="ar-card p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#52606D]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A2736]">
            <SlidersHorizontal className="w-4 h-4 text-[#255A92]" />
            <span>Parameters:</span>
          </span>
          <span className="font-mono tabular-nums text-[#1A2736]">
            Target <strong>${preferences.targetSalary.toLocaleString()}</strong> (Min ${preferences.minSalary.toLocaleString()})
          </span>
          <span aria-hidden="true" className="text-[#D2CDC0]">·</span>
          <span className="inline-flex items-center gap-1 capitalize">
            <MapPin className="w-3.5 h-3.5 text-[#255A92]" />
            {preferences.workLocationPreference.replace('_', ' ')}
          </span>
          <span aria-hidden="true" className="text-[#D2CDC0]">·</span>
          <span className="capitalize">
            {preferences.compensationFlexibility.replace('_', ' ')} flexibility
          </span>
          <span aria-hidden="true" className="text-[#D2CDC0]">·</span>
          <button
            type="button"
            onClick={onOpenPreferences}
            className="ar-link cursor-pointer whitespace-nowrap"
          >
            Customize
          </button>
        </div>

        <button
          type="button"
          onClick={onRunAnalysis}
          disabled={!canAnalyze}
          className={`w-full lg:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-all whitespace-nowrap shrink-0 ${
            canAnalyze
              ? 'ar-btn-primary'
              : 'bg-[#FAF8F4] text-[#52606D]/50 border border-[#E5E2D9] cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>{loadingStep || 'Checking Your Match...'}</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Check How Well I Match</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
