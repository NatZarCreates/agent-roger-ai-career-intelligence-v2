import React, { useMemo } from 'react';
import { StructuredResumeDocument } from '../types/career';
import { parseResumeTextToDocument } from '../utils/resumeFormatter';

interface PrintableResumeSheetProps {
  resumeText: string;
  baselineFormattedText?: string;
  structuredResume?: StructuredResumeDocument;
}

/**
 * Highlights bracketed fill-in placeholders (e.g. [X%], [optional: ...]) gently on screen
 * so users remember to replace them, while rendering cleanly as plain text on print/PDF.
 */
function renderWithPlaceholderHighlights(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]{1,60}\])/g);
  return parts.map((part, idx) => {
    if (/^\[[^\]]{1,60}\]$/.test(part)) {
      return (
        <span
          key={idx}
          className="bg-[#FBF5EB] text-[#A66B20] border border-[#E9D6B6] px-1 rounded text-[0.94em] font-medium print:bg-transparent print:text-inherit print:border-0 print:px-0"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const PrintableResumeSheet: React.FC<PrintableResumeSheetProps> = ({
  resumeText,
  baselineFormattedText,
  structuredResume,
}) => {
  const doc = useMemo<StructuredResumeDocument>(() => {
    if (
      structuredResume &&
      baselineFormattedText &&
      resumeText.trim() === baselineFormattedText.trim()
    ) {
      return structuredResume;
    }
    return parseResumeTextToDocument(resumeText, structuredResume?.headline);
  }, [resumeText, baselineFormattedText, structuredResume]);

  return (
    <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 sm:p-8 print:bg-white print:border-0 print:p-0 print:rounded-none">
      <article
        id="printable-resume-sheet"
        className="max-w-[816px] mx-auto bg-white text-[#1A2736] border border-[#E5E2D9] shadow-2xs px-7 py-8 sm:px-12 sm:py-11 font-sans print:max-w-none print:border-0 print:shadow-none print:p-0 print:text-[#111827]"
      >
        {/* Document Header */}
        <header className="border-b border-[#D2CDC0] pb-4 mb-5 print:block">
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#1A2736] tracking-tight leading-tight">
            {doc.fullNameOrLabel || 'Candidate Resume'}
          </h1>

          {doc.headline && (
            <p className="text-[13.5px] font-semibold text-[#255A92] print:text-[#1E293B] mt-1">
              {doc.headline}
            </p>
          )}

          {doc.contactItems.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#52606D]">
              {doc.contactItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#D2CDC0]">
                      ·
                    </span>
                  )}
                  <span>{renderWithPlaceholderHighlights(item)}</span>
                </React.Fragment>
              ))}
            </div>
          )}
        </header>

        <div className="space-y-5">
          {/* Professional Summary */}
          {doc.summary && (
            <section className="space-y-1.5">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1A2736] border-b border-[#E5E2D9] pb-1">
                Professional Summary
              </h2>
              <p className="text-[13px] text-[#364454] leading-[1.6]">
                {renderWithPlaceholderHighlights(doc.summary)}
              </p>
            </section>
          )}

          {/* Technical Skills & Competencies */}
          {doc.skillGroups.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1A2736] border-b border-[#E5E2D9] pb-1">
                Skills &amp; Competencies
              </h2>
              <div className="space-y-1.5 text-[12.5px] leading-[1.55] text-[#364454]">
                {doc.skillGroups.map((group, idx) => (
                  <p key={idx}>
                    <span className="font-bold text-[#1A2736]">{group.category}: </span>
                    <span>{group.items.join(', ')}</span>
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* Professional Experience */}
          {doc.experience.length > 0 && (
            <section className="space-y-3.5">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1A2736] border-b border-[#E5E2D9] pb-1">
                Professional Experience
              </h2>
              <div className="space-y-4">
                {doc.experience.map((exp, idx) => {
                  const metaParts = [exp.location, exp.dates].filter(Boolean);
                  return (
                    <div key={idx} className="break-inside-avoid space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-4 gap-y-0.5">
                        <div className="text-[13.5px] leading-snug">
                          <span className="font-bold text-[#1A2736]">{exp.roleTitle}</span>
                          {exp.company && (
                            <span className="font-semibold text-[#364454]"> — {exp.company}</span>
                          )}
                        </div>
                        {metaParts.length > 0 && (
                          <div className="text-[12px] text-[#52606D] font-medium tabular-nums shrink-0">
                            {metaParts.join(' · ')}
                          </div>
                        )}
                      </div>

                      {exp.bullets.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-[12.5px] leading-[1.55] text-[#364454] marker:text-[#52606D]">
                          {exp.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>{renderWithPlaceholderHighlights(bullet)}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education */}
          {doc.education.length > 0 && (
            <section className="space-y-2 break-inside-avoid">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1A2736] border-b border-[#E5E2D9] pb-1">
                Education
              </h2>
              <div className="space-y-2">
                {doc.education.map((edu, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-4">
                      <div className="text-[13px]">
                        <span className="font-bold text-[#1A2736]">{edu.credential}</span>
                        {edu.institution && (
                          <span className="text-[#364454]"> — {edu.institution}</span>
                        )}
                      </div>
                      {edu.year && (
                        <span className="text-[12px] text-[#52606D] font-medium tabular-nums shrink-0">
                          {edu.year}
                        </span>
                      )}
                    </div>
                    {edu.details && (
                      <p className="text-[12px] text-[#52606D] leading-relaxed">{edu.details}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {doc.certifications && doc.certifications.length > 0 && (
            <section className="space-y-1.5 break-inside-avoid">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1A2736] border-b border-[#E5E2D9] pb-1">
                Certifications &amp; Awards
              </h2>
              <ul className="list-disc pl-4 space-y-1 text-[12.5px] leading-[1.5] text-[#364454] marker:text-[#52606D]">
                {doc.certifications.map((cert, idx) => (
                  <li key={idx}>{renderWithPlaceholderHighlights(cert)}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
    </div>
  );
};
