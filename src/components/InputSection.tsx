import React, { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Briefcase,
  Play,
  Sparkles,
  SlidersHorizontal,
  Trash2,
  CheckCircle2,
  Building,
  DollarSign,
  MapPin,
  HelpCircle,
  FileCheck,
  AlertCircle,
  Loader2,
  FileSpreadsheet,
  Edit3
} from 'lucide-react';
import { CareerPreferences } from '../types/career';
import { SAMPLE_PRESETS, SamplePreset } from '../data/sampleData';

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
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [documentMetadata, setDocumentMetadata] = useState<{
    filename: string;
    wordCount: number;
  } | null>(null);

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
    <div className="space-y-6">
      {/* Top Banner with Presets & Guidance */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/80 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Evidence-Based Decision Engine
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Evaluate Candidate Fit Against Job Requirements
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Agent Roger audits mandatory qualifications, tests claims directly against candidate evidence without fabrication, and computes an explainable 5-dimension weighted score.
            </p>
          </div>

          {/* Quick preset trigger pills */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Instant Test Presets:</span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    setDocumentMetadata(null);
                    setUploadError(null);
                    onLoadPreset(preset);
                  }}
                  className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-700/60 transition-all text-left"
                >
                  <div className="w-2 h-2 rounded-full bg-cyan-400 group-hover:scale-125 transition-transform" />
                  <div>
                    <div className="text-xs font-medium text-slate-200 group-hover:text-cyan-300">
                      {preset.jobTitle.split(' ').slice(0, 3).join(' ')}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Expected {preset.expectedScore}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Candidate Resume */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`flex flex-col rounded-2xl border transition-all bg-slate-900/90 shadow-xl overflow-hidden ${
            dragActive ? 'border-cyan-500 ring-2 ring-cyan-500/20' : 'border-slate-800'
          }`}
        >
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-cyan-950/80 text-cyan-400 border border-cyan-800">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Candidate Resume / CV</h3>
                <span className="text-[11px] text-slate-400">PDF, Word (.docx), Markdown, or Paste text</span>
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
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors border border-slate-700"
                title="Upload PDF, DOCX, TXT, or MD resume file"
              >
                {isParsingDoc ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                    <span>Parsing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Upload PDF / DOCX</span>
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
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                  title="Clear resume text"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Upload Error Banner if any */}
          {uploadError && (
            <div className="px-4 py-2.5 bg-rose-950/80 border-b border-rose-800 text-rose-200 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{uploadError}</span>
              </div>
              <button
                onClick={() => setUploadError(null)}
                className="text-rose-400 hover:text-white font-mono text-[11px]"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Extracted Document Preview Notice Banner */}
          {documentMetadata && (
            <div className="px-4 py-2 bg-cyan-950/70 border-b border-cyan-800/80 text-cyan-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>
                  Extracted from <strong className="text-white">{documentMetadata.filename}</strong> ({documentMetadata.wordCount} words) — <span className="text-cyan-200">Editable preview below</span>
                </span>
              </div>
              <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1">
                <Edit3 className="w-3 h-3" /> Ready to Edit
              </span>
            </div>
          )}

          {/* Text Area */}
          <div className="p-4 flex-1 flex flex-col">
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste candidate resume or CV here, or upload a PDF/DOCX document above.
Include work experience, technical stack, responsibilities, quantified achievements, and education.

Example:
ALEX MERCER
Senior Software Engineer with 7+ years of experience engineering high-scale distributed backend systems..."
              className="w-full flex-1 min-h-[380px] p-3.5 bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl text-slate-200 placeholder:text-slate-600 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-cyan-500/30"
            />

            {/* Footer metrics */}
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800/60 font-mono">
              <div className="flex items-center gap-3">
                <span>{resumeWordCount} words</span>
                <span>{resumeText.length} characters</span>
              </div>
              <div>
                {resumeText.length > 50 ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Ready for analysis
                  </span>
                ) : (
                  <span className="text-slate-500">Provide at least 50 chars</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Job Description & Target Info */}
        <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-indigo-950/80 text-indigo-400 border border-indigo-800">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Target Job Description</h3>
                <span className="text-[11px] text-slate-400">Position specs, compensation, and mandatory requirements</span>
              </div>
            </div>

            {jobDescriptionText && (
              <button
                type="button"
                onClick={() => setJobDescriptionText('')}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                title="Clear job description"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="p-4 flex-1 flex flex-col space-y-3">
            {/* Job Metadata inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-cyan-400" /> Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Staff AI Platform Engineer"
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1">
                  <Building className="w-3 h-3 text-cyan-400" /> Company / Organization
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Synthetix Cloud Labs"
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>
            </div>

            {/* Manual Compensation Override / Range Input */}
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Job Advertised Compensation / Verified Range (Optional)</span>
                </label>
                {manualJobSalaryRange && (
                  <button
                    type="button"
                    onClick={() => setManualJobSalaryRange('')}
                    className="text-[10px] text-slate-500 hover:text-slate-300"
                  >
                    Clear override
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualJobSalaryRange}
                  onChange={(e) => setManualJobSalaryRange(e.target.value)}
                  placeholder="e.g. $185,000 - $225,000 base (Leave blank if omitted from posting)"
                  className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-cyan-500 placeholder:text-slate-600"
                />
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                * Note: If compensation is omitted from the job posting and left blank here, it will be marked <strong className="text-amber-400 font-semibold">NOT DISCLOSED</strong> and a provisional fit score will be calculated by redistributing weight across the 4 verified dimensions.
              </p>
            </div>

            {/* Text Area */}
            <div className="flex-1 flex flex-col">
              <textarea
                value={jobDescriptionText}
                onChange={(e) => setJobDescriptionText(e.target.value)}
                placeholder="Paste the full job posting here...
Include responsibilities, mandatory minimum qualifications, preferred technologies, compensation brackets, and team context.

Example:
Synthetix Cloud Labs is hiring a Staff AI Platform Engineer.
Compensation: $185,000 - $225,000 Base Salary + Equity
Mandatory Requirements:
- 6+ years professional backend engineering experience
- Production expertise in Go or Python..."
                className="w-full flex-1 min-h-[250px] p-3.5 bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl text-slate-200 placeholder:text-slate-600 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-cyan-500/30"
              />

              {/* Footer metrics */}
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800/60 font-mono">
                <div className="flex items-center gap-3">
                  <span>{jdWordCount} words</span>
                  <span>{jobDescriptionText.length} characters</span>
                </div>
                <div>
                  {jobDescriptionText.length > 50 ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Ready for analysis
                    </span>
                  ) : (
                    <span className="text-slate-500">Provide at least 50 chars</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preferences Summary Strip & Run Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Configured Preferences Summary */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="text-slate-400 font-medium flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Active Parameters:</span>
          </div>

          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              Target: <strong className="text-white">${preferences.targetSalary.toLocaleString()}</strong> (Min: ${preferences.minSalary.toLocaleString()})
            </span>
          </div>

          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="capitalize">{preferences.workLocationPreference.replace('_', ' ')}</span>
          </div>

          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
            <span className="text-indigo-400 font-medium">Flexibility:</span>
            <span className="capitalize">{preferences.compensationFlexibility.replace('_', ' ')}</span>
          </div>

          <button
            type="button"
            onClick={onOpenPreferences}
            className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-medium"
          >
            Customize Parameters →
          </button>
        </div>

        {/* Primary Action Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRunAnalysis}
            disabled={!canAnalyze}
            className={`w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg ${
              canAnalyze
                ? 'bg-gradient-to-r from-cyan-500 via-indigo-600 to-cyan-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-cyan-900/40 hover:shadow-cyan-900/70 hover:scale-[1.01] active:scale-[0.99] cursor-pointer'
                : 'bg-slate-800 text-slate-500 border border-slate-700/60 cursor-not-allowed shadow-none'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
    </div>
  );
};
