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
  Lock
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
  const canAnalyze = resumeText.trim().length > 50 && jobDescriptionText.trim().length > 50 && !isLoading && !isParsingDoc;

  return (
    <div className="space-y-7 max-w-6xl mx-auto">
      {/* Clean Editorial Header */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8">
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold text-[#0052FF] tracking-tight">
            Targeted 5-Dimension Job Audit
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            Benchmark your resume against a specific job posting
          </h2>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
            Audit mandatory requirements, verify qualifications directly against resume evidence without fabrication, and generate a recruiter-ready 5-dimension fit report.
          </p>
        </div>
      </div>

      {/* Consolidated Collapsible Demo Scenarios Section */}
      <DemoScenariosSection
        onSelectPreset={(preset) => {
          setDocumentMetadata(null);
          setUploadError(null);
          onLoadPreset(preset);
        }}
        defaultExpanded={false}
      />

      {/* Main Two-Column Document Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Candidate Resume */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative flex flex-col rounded-3xl border transition-all duration-200 bg-white overflow-hidden ${
            dragActive
              ? 'border-[#0052FF] ring-2 ring-[#0052FF]/20 bg-[#F0F5FF]/40'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          {/* Drag & Drop Visual Overlay */}
          {dragActive && (
            <div className="absolute inset-0 z-30 bg-[#0052FF]/5 backdrop-blur-[1px] border-2 border-dashed border-[#0052FF] rounded-3xl flex flex-col items-center justify-center pointer-events-none p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#0052FF]/30 flex items-center justify-center text-[#0052FF] mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-base font-bold text-[#0B192C]">Drop your resume document here</p>
              <p className="text-xs text-[#475569] mt-1">Supports PDF, DOCX, TXT, or Markdown (up to 10MB)</p>
            </div>
          )}

          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 bg-[#F8FAFC]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F0F5FF] text-[#0052FF] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-[#0B192C] tracking-tight">
                    Candidate Resume / CV
                  </h3>
                  {isAnonymizeEnabled && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488]">
                      <Lock className="w-3 h-3" />
                      <span>Anonymized</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">Upload a PDF/DOCX or paste resume text</p>
              </div>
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
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                title="Upload PDF, Word, Markdown, or text file"
              >
                {isParsingDoc ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0052FF]" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-[#0052FF]" />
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
                  className="p-2 text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  title="Clear resume"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Privacy Anonymization Control Strip */}
          <div className="px-6 py-3 bg-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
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
                className="w-4 h-4 rounded border-slate-300 text-[#0052FF] focus:ring-[#0052FF]/20 cursor-pointer accent-[#0052FF]"
              />
              <span className="flex items-center gap-1.5 font-semibold text-[#0B192C]">
                <ShieldCheck className={`w-4 h-4 ${isAnonymizeEnabled ? 'text-[#0D9488]' : 'text-[#64748B]'}`} />
                <span>Anonymize personal identifiers before evaluation</span>
              </span>
            </label>

            {isAnonymizeEnabled && (
              <div className="inline-flex rounded-xl bg-[#F8FAFC] p-0.5 border border-slate-200/80 text-xs font-medium self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setActiveResumeTab('source')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeResumeTab === 'source'
                      ? 'bg-white text-[#0B192C] font-semibold shadow-2xs'
                      : 'text-[#64748B] hover:text-[#0B192C]'
                  }`}
                >
                  Original
                </button>
                <button
                  type="button"
                  onClick={() => setActiveResumeTab('anonymized')}
                  className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    activeResumeTab === 'anonymized'
                      ? 'bg-[#0052FF] text-white font-semibold'
                      : 'text-[#64748B] hover:text-[#0B192C]'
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
            <div className="px-6 py-2.5 bg-[#F0FDFA] border-b border-teal-200/70 text-xs text-[#115E59] flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-semibold">Client-side privacy active:</span> Names, emails, phone numbers, and profile links are sanitized locally before analysis. Work history, skills, and metrics remain intact.
              </div>
            </div>
          )}

          {/* Extracted Document Preview Notice Banner */}
          {documentMetadata && (
            <div className="px-6 py-2.5 bg-[#F0F5FF] border-b border-blue-200/70 text-[#0B192C] text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileCheck className="w-4 h-4 text-[#0052FF] shrink-0" />
                <span className="truncate">
                  Extracted from <strong>{documentMetadata.filename}</strong> ({documentMetadata.wordCount.toLocaleString()} words)
                </span>
              </div>
              <span className="text-xs text-[#0052FF] font-semibold inline-flex items-center gap-1 shrink-0">
                <Edit3 className="w-3.5 h-3.5" /> Editable
              </span>
            </div>
          )}

          {/* Upload Error Banner */}
          {uploadError && (
            <div className="px-6 py-2.5 bg-red-50 border-b border-red-200 text-[#DC2626] text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                <span className="font-medium">{uploadError}</span>
              </div>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="text-[#DC2626] hover:text-red-800 font-semibold text-xs cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Sleek Client-Facing Document Canvas */}
          <div className="p-5 sm:p-6 flex-1 flex flex-col bg-white">
            {activeResumeTab === 'source' ? (
              <div className="flex-1 flex flex-col relative rounded-2xl border border-slate-200/80 focus-within:border-[#0052FF] focus-within:ring-2 focus-within:ring-[#0052FF]/10 transition-all bg-[#FAFBFD] focus-within:bg-white overflow-hidden">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder={`Paste candidate resume or CV here, or upload a document above.

Include work experience, technical stack, responsibilities, quantified achievements, and education.

Example:
ALEX MERCER
Senior Software Engineer with 7+ years of experience engineering high-scale distributed backend systems...`}
                  className="w-full flex-1 min-h-[380px] lg:min-h-[420px] p-5 bg-transparent text-[#0B192C] placeholder:text-[#94A3B8] font-sans text-[14.5px] leading-[1.65] focus:outline-none resize-none custom-scrollbar"
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col space-y-3">
                {/* Clean Unboxed Redactions Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 text-[#334155]">
                    <span className="font-semibold text-[#0B192C]">Sanitized:</span>
                    {anonymizedResult.redactions.length > 0 ? (
                      <span className="text-[#0052FF] font-medium">
                        {anonymizedResult.redactions
                          .map((r) => `${r.description} (${r.count})`)
                          .join(' · ')}
                      </span>
                    ) : (
                      <span className="text-[#64748B]">No direct contact identifiers detected</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveResumeTab('source')}
                    className="text-[#0052FF] hover:text-[#0041CC] font-semibold text-xs cursor-pointer whitespace-nowrap"
                  >
                    Switch to Original
                  </button>
                </div>

                <div className="flex-1 flex flex-col rounded-2xl border border-blue-200/80 bg-[#F8FAFC] overflow-hidden">
                  <textarea
                    readOnly
                    value={anonymizedResult.anonymizedText}
                    className="w-full flex-1 min-h-[340px] lg:min-h-[380px] p-5 bg-transparent text-[#0B192C] font-sans text-[14.5px] leading-[1.65] focus:outline-none resize-none custom-scrollbar"
                  />
                </div>
              </div>
            )}

            {/* Clean Unboxed Footer Metrics */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#64748B] font-mono tabular-nums">
                <span>{resumeWordCount.toLocaleString()} words</span>
                <span aria-hidden="true">·</span>
                <span>{resumeText.length.toLocaleString()} chars</span>
                {isAnonymizeEnabled && anonymizedResult.totalRedactionsCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#0D9488] font-semibold font-sans">
                      {anonymizedResult.totalRedactionsCount} redactions active
                    </span>
                  </>
                )}
              </div>

              <div>
                {resumeText.length > 50 ? (
                  <span className="inline-flex items-center gap-1.5 text-[#0D9488] font-semibold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Document ready</span>
                  </span>
                ) : (
                  <span className="text-[#94A3B8] font-medium">Enter at least 50 characters</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Target Job Description */}
        <div className="flex flex-col rounded-3xl border border-slate-200/80 hover:border-slate-300 transition-all duration-200 bg-white overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 bg-[#F8FAFC]/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0B192C] tracking-tight">
                  Target Job Description
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">Role title, compensation range, and full job posting</p>
              </div>
            </div>

            {jobDescriptionText && (
              <button
                type="button"
                onClick={() => setJobDescriptionText('')}
                className="p-2 text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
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
                <label className="block text-xs font-semibold text-[#475569] mb-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#0052FF]" /> Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Staff AI Platform Engineer"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-[#0B192C] text-sm font-medium focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-[#0052FF]/10 placeholder:text-[#94A3B8] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-[#0052FF]" /> Company / Organization
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Synthetix Cloud Labs"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-[#0B192C] text-sm font-medium focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-[#0052FF]/10 placeholder:text-[#94A3B8] transition-all"
                />
              </div>
            </div>

            {/* Compensation Bracket */}
            <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#0B192C] flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-[#0D9488]" />
                  <span>Advertised Compensation Bracket (Optional)</span>
                </label>
                {manualJobSalaryRange && (
                  <button
                    type="button"
                    onClick={() => setManualJobSalaryRange('')}
                    className="text-xs text-[#0052FF] hover:text-[#0041CC] font-semibold cursor-pointer"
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
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-[#0B192C] text-sm focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-[#0052FF]/10 placeholder:text-[#94A3B8] transition-all"
              />
              <p className="text-xs text-[#64748B] leading-relaxed">
                If omitted from the posting, compensation is marked <span className="font-semibold text-[#D97706]">Not Disclosed</span> and a provisional score is calculated across the 4 verified dimensions.
              </p>
            </div>

            {/* Sleek Job Posting Text Area */}
            <div className="flex-1 flex flex-col">
              <div className="flex-1 flex flex-col rounded-2xl border border-slate-200/80 focus-within:border-[#0052FF] focus-within:ring-2 focus-within:ring-[#0052FF]/10 transition-all bg-[#FAFBFD] focus-within:bg-white overflow-hidden">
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
                  className="w-full flex-1 min-h-[260px] lg:min-h-[290px] p-5 bg-transparent text-[#0B192C] placeholder:text-[#94A3B8] font-sans text-[14.5px] leading-[1.65] focus:outline-none resize-none custom-scrollbar"
                />
              </div>

              {/* Clean Unboxed Footer Metrics */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-[#64748B] font-mono tabular-nums">
                  <span>{jdWordCount.toLocaleString()} words</span>
                  <span aria-hidden="true">·</span>
                  <span>{jobDescriptionText.length.toLocaleString()} chars</span>
                </div>

                <div>
                  {jobDescriptionText.length > 50 ? (
                    <span className="inline-flex items-center gap-1.5 text-[#0D9488] font-semibold text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Posting ready</span>
                    </span>
                  ) : (
                    <span className="text-[#94A3B8] font-medium">Enter at least 50 characters</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Unboxed Parameters Strip & Primary Run Action */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#475569]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B192C]">
            <SlidersHorizontal className="w-4 h-4 text-[#0052FF]" />
            <span>Parameters:</span>
          </span>
          <span className="font-mono tabular-nums text-[#0B192C]">
            Target <strong>${preferences.targetSalary.toLocaleString()}</strong> (Min ${preferences.minSalary.toLocaleString()})
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1 capitalize">
            <MapPin className="w-3.5 h-3.5 text-[#0D9488]" />
            {preferences.workLocationPreference.replace('_', ' ')}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="capitalize">
            {preferences.compensationFlexibility.replace('_', ' ')} flexibility
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <button
            type="button"
            onClick={onOpenPreferences}
            className="text-[#0052FF] hover:text-[#0041CC] font-semibold cursor-pointer whitespace-nowrap"
          >
            Customize
          </button>
        </div>

        <button
          type="button"
          onClick={onRunAnalysis}
          disabled={!canAnalyze}
          className={`w-full lg:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all whitespace-nowrap shrink-0 ${
            canAnalyze
              ? 'bg-[#0052FF] hover:bg-[#0041CC] text-white cursor-pointer active:scale-[0.99]'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>{loadingStep || 'Analyzing Evidence...'}</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Run Career Intelligence Analysis</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
