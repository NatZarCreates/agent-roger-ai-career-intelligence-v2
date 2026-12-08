import React from 'react';
import {
  AlertCircle,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BuiltResumeResult,
  CAREER_STAGE_LABELS,
  CareerStage,
  ResumeBuilderInput,
} from '../../types/career';
import { ResumeReviewDocumentCard } from './ResumeReviewDocumentCard';

interface ResumeBuilderWorkspaceProps {
  builderInput: ResumeBuilderInput;
  setBuilderInput: React.Dispatch<React.SetStateAction<ResumeBuilderInput>>;
  onLoadStarterExample: () => void;
  onClearBuilderForm: () => void;
  onAddExperience: () => void;
  onUpdateExperience: (id: string, field: string, value: string) => void;
  onRemoveExperience: (id: string) => void;
  onAddEducation: () => void;
  onUpdateEducation: (id: string, field: string, value: string) => void;
  onRemoveEducation: (id: string) => void;
  isBuilding: boolean;
  buildError: string | null;
  onRunBuild: () => void;
  builtResult: BuiltResumeResult | null;
  editableBuiltText: string;
  setEditableBuiltText: (text: string) => void;
  isSignedIn: boolean;
  copied: boolean;
  onCopy: () => void;
  onDownloadTxt: () => void;
  onPrint: () => void;
  onSaveDraft: () => void;
  onUseAsActive: () => void;
  onApplyAndDiscover: () => void;
}

export const ResumeBuilderWorkspace: React.FC<ResumeBuilderWorkspaceProps> = ({
  builderInput,
  setBuilderInput,
  onLoadStarterExample,
  onClearBuilderForm,
  onAddExperience,
  onUpdateExperience,
  onRemoveExperience,
  onAddEducation,
  onUpdateEducation,
  onRemoveEducation,
  isBuilding,
  buildError,
  onRunBuild,
  builtResult,
  editableBuiltText,
  setEditableBuiltText,
  isSignedIn,
  copied,
  onCopy,
  onDownloadTxt,
  onPrint,
  onSaveDraft,
  onUseAsActive,
  onApplyAndDiscover,
}) => {
  const sectionFlags = [
    builderInput.fullName.trim().length > 0 ||
      builderInput.targetFieldOrRole.trim().length > 0,
    builderInput.backgroundSummary.trim().length > 10,
    builderInput.experiences.some(
      (e) => e.roleTitle.trim().length > 0 || e.notes.trim().length > 0
    ),
    builderInput.education.some(
      (e) => e.institution.trim().length > 0 || e.credential.trim().length > 0
    ),
    builderInput.skillsRaw.trim().length > 2 ||
      builderInput.certificationsOrAwards.trim().length > 2,
  ];
  const startedSectionsCount = sectionFlags.filter(Boolean).length;

  const hasBuilderSubstance =
    sectionFlags[1] || sectionFlags[2] || sectionFlags[3] || sectionFlags[4];

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="resume-print-hide ar-paper overflow-hidden">
        {/* Header Bar */}
        <div className="px-5 py-4 sm:px-6 border-b border-[#E5E2D9] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-[#1A2736]">
                Guided Resume Builder
              </h2>
              <span className="font-mono tabular-nums text-[11px] font-semibold text-[#1D4672] bg-[#EAF1F8] border border-[#C5D7EA] px-2 py-0.5 rounded">
                {startedSectionsCount}/5 sections
              </span>
            </div>
            <p className="text-xs text-[#52606D] mt-0.5 leading-relaxed">
              Write plain notes about your work, coursework, or projects—Agent Roger organizes them into a clear, truthful resume.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadStarterExample}
              className="ar-btn-secondary px-3.5 py-2 text-xs text-[#255A92] border-[#C5D7EA] hover:bg-[#EAF1F8]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fill Example Notes</span>
            </button>
            <button
              type="button"
              onClick={onClearBuilderForm}
              className="ar-btn-secondary px-3.5 py-2 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#52606D]" />
              <span>Clear Form</span>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-7">
          {/* 01. Contact & Career Direction */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
                <span className="font-mono tabular-nums text-xs text-[#C4A97C]">01</span>
                <span>Professional Contact &amp; Career Direction</span>
              </h3>
              <span className="text-[11px] text-[#52606D]">
                Use initials or placeholders if you prefer to keep drafts private
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A2736] mb-1">
                  Full Name or Candidate Label
                </label>
                <input
                  type="text"
                  value={builderInput.fullName}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  placeholder="e.g. Jordan Taylor or Candidate A"
                  className="ar-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A2736] mb-1">
                  Email Address <span className="font-normal text-[#52606D]">(Optional)</span>
                </label>
                <input
                  type="email"
                  value={builderInput.email}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="name@example.com"
                  className="ar-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A2736] mb-1">
                  Phone Number <span className="font-normal text-[#52606D]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={builderInput.phone}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="(555) 234-5678"
                  className="ar-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A2736] mb-1">
                  Location <span className="font-normal text-[#52606D]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={builderInput.location}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="City, State or Remote"
                  className="ar-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A2736] mb-1">
                  LinkedIn or Portfolio URL{' '}
                  <span className="font-normal text-[#52606D]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={builderInput.linkedinOrPortfolio}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({
                      ...prev,
                      linkedinOrPortfolio: e.target.value,
                    }))
                  }
                  placeholder="linkedin.com/in/yourname"
                  className="ar-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="builder-career-stage"
                  className="block text-xs font-semibold text-[#1A2736] mb-1"
                >
                  Experience Stage
                </label>
                <select
                  id="builder-career-stage"
                  value={builderInput.careerStage}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({
                      ...prev,
                      careerStage: e.target.value as CareerStage,
                    }))
                  }
                  className="ar-input w-full px-3.5 py-2 text-sm bg-white"
                >
                  {(Object.keys(CAREER_STAGE_LABELS) as CareerStage[]).map((k) => (
                    <option key={k} value={k}>
                      {CAREER_STAGE_LABELS[k].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A2736] mb-1">
                Target Role or Field <span className="font-normal text-[#52606D]">(Optional)</span>
              </label>
              <input
                type="text"
                value={builderInput.targetFieldOrRole}
                onChange={(e) =>
                  setBuilderInput((prev) => ({
                    ...prev,
                    targetFieldOrRole: e.target.value,
                  }))
                }
                placeholder="Roles or fields you are targeting (or write 'Open to matching career paths')"
                className="ar-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </section>

          {/* 02. Professional Background */}
          <section className="space-y-2.5 pt-6 border-t border-[#E5E2D9]">
            <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
              <span className="font-mono tabular-nums text-xs text-[#C4A97C]">02</span>
              <span>Professional Background &amp; Strengths</span>
            </h3>
            <p className="text-xs text-[#52606D] leading-relaxed">
              Describe what kind of work you have done and what strengths you want highlighted. Casual phrasing is fine—your draft will translate it clearly without inventing credentials.
            </p>
            <textarea
              value={builderInput.backgroundSummary}
              onChange={(e) =>
                setBuilderInput((prev) => ({
                  ...prev,
                  backgroundSummary: e.target.value,
                }))
              }
              rows={3}
              placeholder="Example: Recent business graduate who coordinated campus operations and built inventory spreadsheets for a retail team..."
              className="ar-input w-full p-3.5 text-sm custom-scrollbar"
            />
          </section>

          {/* 03. Work Experience, Internships & Projects */}
          <section className="space-y-4 pt-6 border-t border-[#E5E2D9]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xs text-[#C4A97C]">03</span>
                  <span>Work Experience, Internships &amp; Projects</span>
                </h3>
                <p className="text-xs text-[#52606D]">
                  Include paid roles, internships, academic capstones, freelance work, or community leadership.
                </p>
              </div>
              <button
                type="button"
                onClick={onAddExperience}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-[#1D4672] bg-[#EAF1F8] hover:bg-[#DCE7F3] border border-[#C5D7EA] cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Entry</span>
              </button>
            </div>

            <div className="space-y-4">
              {builderInput.experiences.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-xl border border-[#E5E2D9] bg-[#FAF8F4] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#52606D] font-mono tabular-nums">
                      Experience Entry #{idx + 1}
                    </span>
                    {builderInput.experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveExperience(exp.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B43C3C] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={exp.roleTitle}
                      onChange={(e) =>
                        onUpdateExperience(exp.id, 'roleTitle', e.target.value)
                      }
                      placeholder="Role or Project Title"
                      aria-label={`Experience ${idx + 1} role title`}
                      className="ar-input px-3 py-2 text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      value={exp.organization}
                      onChange={(e) =>
                        onUpdateExperience(exp.id, 'organization', e.target.value)
                      }
                      placeholder="Company, School, or Org"
                      aria-label={`Experience ${idx + 1} organization`}
                      className="ar-input px-3 py-2 text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) =>
                        onUpdateExperience(exp.id, 'location', e.target.value)
                      }
                      placeholder="Location (Optional)"
                      aria-label={`Experience ${idx + 1} location`}
                      className="ar-input px-3 py-2 text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      value={exp.dates}
                      onChange={(e) =>
                        onUpdateExperience(exp.id, 'dates', e.target.value)
                      }
                      placeholder="Dates (e.g. 2023 – Present)"
                      aria-label={`Experience ${idx + 1} dates`}
                      className="ar-input px-3 py-2 text-xs sm:text-sm"
                    />
                  </div>

                  <textarea
                    value={exp.notes}
                    onChange={(e) =>
                      onUpdateExperience(exp.id, 'notes', e.target.value)
                    }
                    rows={3}
                    placeholder="What did you work on, improve, organize, or deliver? Include real numbers only if you know them."
                    aria-label={`Experience ${idx + 1} notes`}
                    className="ar-input w-full p-3 text-xs sm:text-sm custom-scrollbar"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 04. Education & 05. Skills / Certifications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 border-t border-[#E5E2D9]">
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xs text-[#C4A97C]">04</span>
                  <span>Education &amp; Training</span>
                </h3>
                <button
                  type="button"
                  onClick={onAddEducation}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#255A92] hover:text-[#1A2736] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add School</span>
                </button>
              </div>

              <div className="space-y-3">
                {builderInput.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-xl border border-[#E5E2D9] bg-[#FAF8F4] space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          onUpdateEducation(edu.id, 'institution', e.target.value)
                        }
                        placeholder="School, Bootcamp, or Program"
                        aria-label={`Education ${idx + 1} institution`}
                        className="ar-input px-3 py-2 text-xs sm:text-sm"
                      />
                      <input
                        type="text"
                        value={edu.credential}
                        onChange={(e) =>
                          onUpdateEducation(edu.id, 'credential', e.target.value)
                        }
                        placeholder="Degree, Major, or Certificate"
                        aria-label={`Education ${idx + 1} credential`}
                        className="ar-input px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={edu.year}
                        onChange={(e) =>
                          onUpdateEducation(edu.id, 'year', e.target.value)
                        }
                        placeholder="Year (Optional)"
                        aria-label={`Education ${idx + 1} year`}
                        className="ar-input px-3 py-2 text-xs sm:text-sm"
                      />
                      <input
                        type="text"
                        value={edu.highlights}
                        onChange={(e) =>
                          onUpdateEducation(edu.id, 'highlights', e.target.value)
                        }
                        placeholder="Honors or relevant coursework (Optional)"
                        aria-label={`Education ${idx + 1} highlights`}
                        className="sm:col-span-2 ar-input px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    {builderInput.education.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveEducation(edu.id)}
                        className="text-xs font-semibold text-[#B43C3C] hover:underline cursor-pointer"
                      >
                        Remove entry
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#1A2736] flex items-center gap-2">
                <span className="font-mono tabular-nums text-xs text-[#C4A97C]">05</span>
                <span>Skills &amp; Certifications</span>
              </h3>
              <div>
                <label className="block text-xs font-semibold text-[#52606D] mb-1">
                  Skills, Software, Languages, or Tools (comma-separated)
                </label>
                <textarea
                  value={builderInput.skillsRaw}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({
                      ...prev,
                      skillsRaw: e.target.value,
                    }))
                  }
                  rows={4}
                  placeholder="e.g. Excel, SQL, Python, Project Coordination, Customer Communication, Spanish, Figma..."
                  className="ar-input w-full p-3 text-sm custom-scrollbar"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52606D] mb-1">
                  Certifications, Licenses, or Awards{' '}
                  <span className="font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={builderInput.certificationsOrAwards}
                  onChange={(e) =>
                    setBuilderInput((prev) => ({
                      ...prev,
                      certificationsOrAwards: e.target.value,
                    }))
                  }
                  placeholder="e.g. Google Project Management Certificate, CompTIA Security+"
                  className="ar-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </section>
          </div>

          {buildError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FDF3F3] border border-[#EFCACA] text-xs sm:text-sm text-[#B43C3C] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{buildError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E5E2D9]">
            <p className="text-xs text-[#52606D]">
              {hasBuilderSubstance
                ? 'Ready to assemble your background notes into a structured resume draft.'
                : 'Add notes in your background, experience, education, or skills to generate a draft.'}
            </p>
            <button
              type="button"
              disabled={isBuilding}
              onClick={onRunBuild}
              className="ar-btn-primary px-6 py-3 text-sm shrink-0"
            >
              {isBuilding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isBuilding
                  ? 'Drafting Your Resume...'
                  : 'Build My Professional Resume'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading Indicator while building */}
      {isBuilding && (
        <div
          aria-live="polite"
          className="resume-print-hide ar-paper p-6 flex items-center gap-3 text-sm text-[#1A2736]"
        >
          <Loader2 className="w-5 h-5 animate-spin text-[#255A92] shrink-0" />
          <div>
            <div className="font-bold">Organizing your experience into a structured resume</div>
            <p className="text-xs text-[#52606D] mt-0.5">
              Formatting your notes strictly from the details you provided without inventing roles or achievements.
            </p>
          </div>
        </div>
      )}

      {/* Generated Built Resume Output */}
      {builtResult && (
        <div className="space-y-6 animate-fade-in print:space-y-0">
          {(builtResult.builderNotes.length > 0 ||
            builtResult.nextStepTips.length > 0) && (
            <section className="resume-print-hide ar-paper p-5 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#1A2736]">
                    How Your Background Was Structured
                  </h3>
                  <ul className="space-y-1.5 text-[#364454] leading-relaxed">
                    {builtResult.builderNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#255A92] font-bold">·</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#1A2736]">
                    Practical Ways to Strengthen Further
                  </h3>
                  <ul className="space-y-1.5 text-[#364454] leading-relaxed">
                    {builtResult.nextStepTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#255A92] font-bold">·</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          <ResumeReviewDocumentCard
            mode="built"
            title={builtResult.headline}
            subtitle="Printer-ready US Letter layout created from your notes. Edit any line or fill optional placeholders before applying."
            editableText={editableBuiltText}
            onChangeEditableText={setEditableBuiltText}
            baselineText={builtResult.formattedResumeText}
            structuredResume={builtResult.structuredResume}
            targetRole={builderInput.targetFieldOrRole}
            downloadBaseName={`resume-${builderInput.fullName || 'agent-roger'}`}
            isSignedIn={isSignedIn}
            copied={copied}
            onCopy={onCopy}
            onDownloadTxt={onDownloadTxt}
            onPrint={onPrint}
            onSaveDraft={onSaveDraft}
            onUseAsActive={onUseAsActive}
            onApplyAndDiscover={onApplyAndDiscover}
            activeButtonLabel="Set as Active Resume"
            applyButtonLabel="Apply & Find Career Matches"
          />
        </div>
      )}
    </div>
  );
};
