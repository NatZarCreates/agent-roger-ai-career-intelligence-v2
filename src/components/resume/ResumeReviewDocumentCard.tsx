import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Columns2,
  Compass,
  Copy,
  Download,
  Eye,
  FileEdit,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { StructuredResumeDocument } from '../../types/career';
import { PrintableResumeSheet } from '../PrintableResumeSheet';
import { extractPlaceholdersRequiringConfirmation } from './resumeStudioHelpers';
import { LayeredPaperFrame } from '../ui/EditorialMotifs';

interface ResumeReviewDocumentCardProps {
  mode: 'improved' | 'built';
  title: string;
  subtitle: string;
  editableText: string;
  onChangeEditableText: (next: string) => void;
  baselineText: string;
  structuredResume?: StructuredResumeDocument;
  originalResumeText?: string;
  targetRole?: string;
  downloadBaseName: string;
  isSignedIn: boolean;
  copied: boolean;
  onCopy: () => void;
  onDownloadTxt: () => void;
  onPrint: () => void;
  onSaveDraft: () => void;
  onUseAsActive: () => void;
  onApplyAndDiscover: () => void;
  applyButtonLabel: string;
  activeButtonLabel: string;
}

type ReviewTab = 'preview' | 'edit' | 'compare';

export const ResumeReviewDocumentCard: React.FC<ResumeReviewDocumentCardProps> = ({
  mode,
  title,
  subtitle,
  editableText,
  onChangeEditableText,
  baselineText,
  structuredResume,
  originalResumeText,
  downloadBaseName: _downloadBaseName,
  isSignedIn,
  copied,
  onCopy,
  onDownloadTxt,
  onPrint,
  onSaveDraft,
  onUseAsActive,
  onApplyAndDiscover,
  applyButtonLabel,
  activeButtonLabel,
}) => {
  const canCompare =
    mode === 'improved' &&
    typeof originalResumeText === 'string' &&
    originalResumeText.trim().length > 0;

  const [activeTab, setActiveTab] = useState<ReviewTab>('preview');
  const effectiveTab: ReviewTab =
    activeTab === 'compare' && !canCompare ? 'preview' : activeTab;

  const placeholdersRequiringConfirmation = useMemo(
    () => extractPlaceholdersRequiringConfirmation(editableText),
    [editableText]
  );

  return (
    <section
      id="report-results-view"
      className="animate-fade-in print:animate-none"
    >
      <LayeredPaperFrame innerClassName="print:border-0 print:rounded-none print:overflow-visible print:shadow-none">
        {/* Document Toolbar */}
        <div className="resume-print-hide px-5 py-4 sm:px-6 border-b border-[#E5E2D9] bg-[#FAF8F4] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#255A92]">
              {mode === 'built' ? 'Generated Resume Draft' : 'Optimized Resume Draft'}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1A2736] mt-0.5 break-words">
              {title}
            </h3>
            <p className="text-xs text-[#52606D] mt-0.5 leading-relaxed">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* View Mode Switcher */}
            <div
              role="tablist"
              aria-label="Resume draft view mode"
              className="inline-flex p-0.5 rounded-lg bg-[#ECE9E1] border border-[#E5E2D9]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={effectiveTab === 'preview'}
                onClick={() => setActiveTab('preview')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  effectiveTab === 'preview'
                    ? 'bg-white text-[#1A2736] shadow-2xs'
                    : 'text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <Eye className="w-3.5 h-3.5 text-[#255A92]" />
                <span>Formatted Preview</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveTab === 'edit'}
                onClick={() => setActiveTab('edit')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  effectiveTab === 'edit'
                    ? 'bg-white text-[#1A2736] shadow-2xs'
                    : 'text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <FileEdit className="w-3.5 h-3.5 text-[#52606D]" />
                <span>Edit Draft</span>
              </button>
              {canCompare && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveTab === 'compare'}
                  onClick={() => setActiveTab('compare')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    effectiveTab === 'compare'
                      ? 'bg-white text-[#1A2736] shadow-2xs'
                      : 'text-[#52606D] hover:text-[#1A2736]'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5 text-[#255A92]" />
                  <span>Compare With Original</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onCopy}
              className="ar-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#235342]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#52606D]" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadTxt}
              className="ar-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#52606D]" />
              <span>Download .txt</span>
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="ar-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5 text-[#52606D]" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onSaveDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1A2736] hover:bg-[#131E2A] text-white cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isSignedIn ? 'Save Draft' : 'Sign In to Save'}</span>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 print:p-0 print:space-y-0">
          {/* Confirmation & Integrity Notice */}
          {placeholdersRequiringConfirmation.length > 0 ? (
            <div className="resume-print-hide rounded-xl bg-[#FBF5EB] border border-[#E9D6B6] p-4 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-[#A66B20] shrink-0 mt-0.5" />
              <div className="space-y-1.5 text-xs">
                <div className="font-bold text-[#1A2736]">
                  Confirm {placeholdersRequiringConfirmation.length}{' '}
                  {placeholdersRequiringConfirmation.length === 1
                    ? 'placeholder'
                    : 'placeholders'}{' '}
                  before sending
                </div>
                <p className="text-[#364454] leading-relaxed">
                  Bracketed markers hold space where a specific metric or detail would strengthen your story. Switch to{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('edit')}
                    className="font-semibold text-[#A66B20] underline underline-offset-2 cursor-pointer"
                  >
                    Edit Draft
                  </button>{' '}
                  to replace them with real numbers or remove any unverified item:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {placeholdersRequiringConfirmation.slice(0, 8).map((token) => (
                    <code
                      key={token}
                      className="px-2 py-0.5 rounded bg-white border border-[#E9D6B6] text-[11px] font-medium text-[#A66B20]"
                    >
                      {token}
                    </code>
                  ))}
                  {placeholdersRequiringConfirmation.length > 8 && (
                    <span className="text-[11px] text-[#52606D] self-center">
                      +{placeholdersRequiringConfirmation.length - 8} more in draft
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="resume-print-hide rounded-xl bg-[#E5EFE8]/60 border border-[#C4DBCC] px-4 py-3 flex items-start gap-2.5 text-xs text-[#235342]">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#235342]" />
              <p className="leading-relaxed">
                No bracketed placeholders remain in this draft. Review dates, job titles, and wording once more to confirm everything reflects your real background before exporting.
              </p>
            </div>
          )}

          {/* Formatted Preview (always kept in print tree so Print / Save PDF works cleanly from any tab) */}
          <div className={effectiveTab === 'preview' ? 'block' : 'hidden print:block'}>
            <div className="ar-desk-mat p-3 sm:p-5 print:p-0">
              <PrintableResumeSheet
                resumeText={editableText}
                baselineFormattedText={baselineText}
                structuredResume={structuredResume}
              />
            </div>
          </div>

          {/* Editable Plain Text View */}
          {effectiveTab === 'edit' && (
            <div className="resume-print-hide space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52606D]">
                <span>
                  Edits you make here update Formatted Preview and Print / Save PDF immediately. Your original source resume remains untouched.
                </span>
                {editableText.trim() !== baselineText.trim() && (
                  <button
                    type="button"
                    onClick={() => onChangeEditableText(baselineText)}
                    className="text-xs font-semibold text-[#255A92] hover:text-[#1A2736] cursor-pointer"
                  >
                    Reset edits to generated draft
                  </button>
                )}
              </div>
              <textarea
                value={editableText}
                onChange={(e) => onChangeEditableText(e.target.value)}
                aria-label="Editable resume draft"
                className="w-full min-h-[480px] p-4 rounded-xl border border-[#E5E2D9] bg-white text-sm text-[#1A2736] font-sans leading-relaxed focus:outline-none focus:border-[#255A92] custom-scrollbar"
              />
            </div>
          )}

          {/* Compare With Original Side-by-Side View */}
          {effectiveTab === 'compare' && canCompare && (
            <div className="resume-print-hide space-y-3">
              <p className="text-xs text-[#52606D]">
                Side-by-side comparison of your intact source text against the current draft. Check that every role, date, and metric matches your true experience.
              </p>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF8F4] overflow-hidden flex flex-col">
                  <div className="px-4 py-2.5 border-b border-[#E5E2D9] bg-white flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1A2736]">
                      Original Source Resume
                    </span>
                    <span className="text-[11px] font-medium text-[#52606D]">
                      Preserved unchanged
                    </span>
                  </div>
                  <pre className="p-4 text-xs text-[#364454] font-sans whitespace-pre-wrap leading-relaxed max-h-[460px] overflow-y-auto custom-scrollbar">
                    {originalResumeText}
                  </pre>
                </div>

                <div className="rounded-xl border border-[#C4DBCC] bg-white overflow-hidden flex flex-col">
                  <div className="px-4 py-2.5 border-b border-[#C4DBCC] bg-[#E5EFE8]/60 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#235342]">
                      Current Draft Version
                    </span>
                    <span className="text-[11px] font-medium text-[#235342]">
                      {editableText.trim() !== baselineText.trim()
                        ? 'Includes your edits'
                        : 'AI-structured revision'}
                    </span>
                  </div>
                  <pre className="p-4 text-xs text-[#1A2736] font-sans whitespace-pre-wrap leading-relaxed max-h-[460px] overflow-y-auto custom-scrollbar">
                    {editableText}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Confirmation Actions */}
          <div className="resume-print-hide pt-4 border-t border-[#E5E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#52606D] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#255A92] shrink-0" />
              <span>
                Your active workspace resume only updates when you click{' '}
                <strong className="text-[#1A2736] font-semibold">{activeButtonLabel}</strong> or apply for matches.
              </span>
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={onUseAsActive}
                className="ar-btn-secondary px-4 py-2.5 text-xs sm:text-sm"
              >
                {activeButtonLabel}
              </button>
              <button
                type="button"
                onClick={onApplyAndDiscover}
                className="ar-btn-primary px-5 py-2.5 text-xs sm:text-sm"
              >
                <Compass className="w-4 h-4" />
                <span>{applyButtonLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </LayeredPaperFrame>
    </section>
  );
};
