import React, { useState } from 'react';
import { X, Copy, Check, Download, Printer, FileText } from 'lucide-react';
import { CareerIntelligenceReport } from '../types/career';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: CareerIntelligenceReport;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, report }) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  if (!isOpen) return null;

  const generateMarkdown = () => {
    const compDim = report.dimensions?.compensationAlignment;
    const isCompExcluded = !report.compensationDisclosed || Boolean(compDim?.isExcluded);
    const requirements = Array.isArray(report.mandatoryRequirements) ? report.mandatoryRequirements : [];
    const keywordsMatched = Array.isArray(report.recruiterScreening?.keywordsMatched)
      ? report.recruiterScreening.keywordsMatched
      : [];
    const keywordsMissing = Array.isArray(report.recruiterScreening?.keywordsMissing)
      ? report.recruiterScreening.keywordsMissing
      : [];
    const probes = Array.isArray(report.hiringManagerAssessment?.interviewProbes)
      ? report.hiringManagerAssessment.interviewProbes
      : [];
    const strengths = Array.isArray(report.keyStrengths) ? report.keyStrengths : [];
    const gaps = Array.isArray(report.qualificationGaps) ? report.qualificationGaps : [];
    const adjustments = Array.isArray(report.applicationAdvice?.resumeAdjustments)
      ? report.applicationAdvice.resumeAdjustments
      : [];
    const talkingPoints = Array.isArray(report.applicationAdvice?.interviewTalkingPoints)
      ? report.applicationAdvice.interviewTalkingPoints
      : [];

    return `# Agent Roger 2.0 — Career Intelligence Report
**Generated:** ${new Date(report.generatedAt).toLocaleString()}
**Target Role:** ${report.jobTitle} at ${report.companyName}
**Candidate:** ${report.candidateName || 'Candidate'}
${report.jobSalaryRangeProvided ? `**Job Compensation:** ${report.jobSalaryRangeProvided} (User Verified)` : ''}

---

## 1. Executive Summary & Fit Score
- **Total Weighted Fit Score:** ${report.totalWeightedScore} / 100 (${(report.fitTier || '').replace('_', ' ')})
${report.isProvisionalScore ? `- **Scoring Status:** PROVISIONAL FIT SCORE (Compensation not disclosed; weights redistributed across 4 verified dimensions: Tech 35.3%, Scope 29.4%, Transferable 17.6%, Career 17.6%)` : '- **Scoring Status:** Full 5-Dimension Weighted Evaluation'}
- **Classification Rationale:** ${report.tierRationale}
- **Executive Summary:** ${report.executiveSummary}

*Note: The fit score is an explainable decision-support metric calculated across dimensions, not a statistical hiring guarantee.*

---

## 2. Weighted Dimension Breakdown
- **Technical Competency (${((report.dimensions?.technicalCompetency?.weight || 0) * 100).toFixed(1)}% weight):** ${report.dimensions?.technicalCompetency?.score ?? 0}/100 (+${report.dimensions?.technicalCompetency?.weightedScore ?? 0} pts)
  * Rationale: ${report.dimensions?.technicalCompetency?.rationale || ''}
- **Demonstrated Scope & Impact (${((report.dimensions?.demonstratedScopeAndImpact?.weight || 0) * 100).toFixed(1)}% weight):** ${report.dimensions?.demonstratedScopeAndImpact?.score ?? 0}/100 (+${report.dimensions?.demonstratedScopeAndImpact?.weightedScore ?? 0} pts)
  * Rationale: ${report.dimensions?.demonstratedScopeAndImpact?.rationale || ''}
- **Transferable Skills (${((report.dimensions?.transferableSkills?.weight || 0) * 100).toFixed(1)}% weight):** ${report.dimensions?.transferableSkills?.score ?? 0}/100 (+${report.dimensions?.transferableSkills?.weightedScore ?? 0} pts)
  * Rationale: ${report.dimensions?.transferableSkills?.rationale || ''}
- **Compensation Alignment (${isCompExcluded ? 'EXCLUDED' : '15% weight'}):** ${isCompExcluded ? 'NOT DISCLOSED (0 pts earned, excluded from formula)' : `${compDim?.score ?? 0}/100 (+${compDim?.weightedScore ?? 0} pts)`}
  * Rationale: ${compDim?.rationale || ''}
- **Career Advancement (${((report.dimensions?.careerAdvancement?.weight || 0) * 100).toFixed(1)}% weight):** ${report.dimensions?.careerAdvancement?.score ?? 0}/100 (+${report.dimensions?.careerAdvancement?.weightedScore ?? 0} pts)
  * Rationale: ${report.dimensions?.careerAdvancement?.rationale || ''}

---

## 3. Mandatory Job Requirements Classification
${requirements
  .map(
    (req, idx) => `### ${idx + 1}. [${req.status}] ${req.requirement} (${req.category})
- **Evidence Base:** "${req.evidence}"
- **Evaluation:** ${req.analysis}
- **Mitigation:** ${req.mitigation}
`
  )
  .join('\n')}

---

## 4. Recruiter Screening Assessment
- **Recommendation:** ${report.recruiterScreening?.recommendation || 'REVIEW'}
- **Verdict:** ${report.recruiterScreening?.verdictSummary || ''}
- **Experience Evaluation:** ${report.recruiterScreening?.yearsExperienceFound || 'N/A'} found (Required: ${report.recruiterScreening?.yearsExperienceRequired || 'N/A'})
- **Compensation Assessment:** ${report.recruiterScreening?.compensationAssessment || ''}
- **Matched Keywords:** ${keywordsMatched.join(', ')}
- **Missing Keywords:** ${keywordsMissing.join(', ')}
- **Screener Notes:** ${report.recruiterScreening?.screenerNotes || ''}

---

## 5. Hiring Manager Assessment
- **Recommendation:** ${report.hiringManagerAssessment?.recommendation || 'HIRE'}
- **Verdict:** ${report.hiringManagerAssessment?.verdictSummary || ''}
- **Technical Depth:** ${report.hiringManagerAssessment?.technicalCompetenceDepth || ''}
- **Architectural Scope:** ${report.hiringManagerAssessment?.architecturalScopeAndImpact || ''}
- **Autonomy & Leadership:** ${report.hiringManagerAssessment?.autonomyAndLeadership || ''}
- **Team Fit:** ${report.hiringManagerAssessment?.teamAndCultureFit || ''}

### Technical Interview Probes:
${probes
  .map(
    (p, i) => `#### Probe ${i + 1}: ${p.topic}
- Question: "${p.sampleQuestion}"
- Target Depth: ${p.expectedDepth}
- Red Flags: ${p.redFlags}`
  )
  .join('\n\n')}

---

## 6. Key Strengths
${strengths
  .map(
    (s, i) => `${i + 1}. **${s.title}**
   - Evidence: "${s.evidence}"
   - Strategic Value: ${s.strategicValue}`
  )
  .join('\n')}

---

## 7. Qualification Gaps & Mitigations
${gaps
  .map(
    (g, i) => `${i + 1}. **[${g.severity}] ${g.gap}**
   - Impact: ${g.impactOnRole}
   - Mitigation: ${g.mitigationStrategy}`
  )
  .join('\n')}

---

## 8. Strategic Application Advice
### Resume Tweaks:
${adjustments.map((r) => `- ${r}`).join('\n')}

### Interview Talking Points:
${talkingPoints.map((t) => `- ${t}`).join('\n')}

### Compensation Negotiation:
${report.applicationAdvice?.salaryNegotiationStrategy || ''}
`;
  };

  const getSafeFileSlug = () =>
    (report.jobTitle || 'role')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'role';

  const handleCopy = async () => {
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(generateMarkdown());
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
      setCopyFailed(true);
      setTimeout(() => setCopyFailed(false), 3000);
    }
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Agent-Roger-Report-${getSafeFileSlug()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const jsonStr = JSON.stringify(report, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Agent-Roger-Report-${getSafeFileSlug()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1822]/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-[#E5E2D9] w-full max-w-3xl rounded-2xl shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E5E2D9] flex items-center justify-between bg-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#EAF1F8] border border-[#C5D7EA] text-[#255A92]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A2736]">Save or Print Your Match Report</h2>
              <p className="text-xs text-[#52606D]">Copy, download, or print a clean PDF copy of your report</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52606D] hover:text-[#1A2736] hover:bg-[#ECE9E1] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="p-4 bg-white border-b border-[#E5E2D9] flex flex-wrap items-center gap-3">
          <button
            onClick={handleCopy}
            className="ar-btn-primary px-3.5 py-2 text-xs font-bold"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>
              {copied
                ? 'Copied to Clipboard!'
                : copyFailed
                ? 'Copy Unavailable (Use Download)'
                : 'Copy Text'}
            </span>
          </button>

          <button
            onClick={handleDownloadMarkdown}
            className="ar-btn-secondary px-3.5 py-2 text-xs font-bold"
          >
            <Download className="w-4 h-4 text-[#52606D]" />
            <span>Download .MD</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="ar-btn-secondary px-3.5 py-2 text-xs font-bold"
          >
            <Download className="w-4 h-4 text-[#52606D]" />
            <span>Download .JSON</span>
          </button>

          <button
            onClick={handlePrint}
            className="ar-btn-secondary px-3.5 py-2 text-xs font-bold ml-auto"
          >
            <Printer className="w-4 h-4 text-[#52606D]" />
            <span>Print / PDF</span>
          </button>
        </div>

        {/* Preview Markdown Box */}
        <div className="p-5 overflow-y-auto flex-1 font-mono text-xs bg-[#131E2A] text-[#F4F2ED] leading-relaxed selection:bg-[#255A92]/50 custom-scrollbar-subtle">
          <pre className="whitespace-pre-wrap">{generateMarkdown()}</pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E5E2D9] flex items-center justify-between bg-[#FAF8F4] text-xs text-[#52606D]">
          <span className="font-bold text-[#1A2736]">{report.totalWeightedScore}/100 Match Score</span>
          <button
            onClick={onClose}
            className="ar-btn-secondary px-4 py-1.5 text-xs font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
