import React, { useState } from 'react';
import { X, Copy, Check, Download, Printer, FileText, CheckCircle2 } from 'lucide-react';
import { CareerIntelligenceReport } from '../types/career';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: CareerIntelligenceReport;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, report }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generateMarkdown = () => {
    const isCompExcluded = !report.compensationDisclosed || report.dimensions.compensationAlignment.isExcluded;

    return `# Agent Roger 2.0 — Career Intelligence Report
**Generated:** ${new Date(report.generatedAt).toLocaleString()}
**Target Role:** ${report.jobTitle} at ${report.companyName}
**Candidate:** ${report.candidateName || 'Candidate'}
${report.jobSalaryRangeProvided ? `**Job Compensation:** ${report.jobSalaryRangeProvided} (User Verified)` : ''}

---

## 1. Executive Summary & Fit Score
- **Total Weighted Fit Score:** ${report.totalWeightedScore} / 100 (${report.fitTier.replace('_', ' ')})
${report.isProvisionalScore ? `- **Scoring Status:** PROVISIONAL FIT SCORE (Compensation not disclosed; weights redistributed across 4 verified dimensions: Tech 35.3%, Scope 29.4%, Transferable 17.6%, Career 17.6%)` : '- **Scoring Status:** Full 5-Dimension Weighted Evaluation'}
- **Classification Rationale:** ${report.tierRationale}
- **Executive Summary:** ${report.executiveSummary}

*Note: The fit score is an explainable decision-support metric calculated across dimensions, not a statistical hiring guarantee.*

---

## 2. Weighted Dimension Breakdown
- **Technical Competency (${(report.dimensions.technicalCompetency.weight * 100).toFixed(1)}% weight):** ${report.dimensions.technicalCompetency.score}/100 (+${report.dimensions.technicalCompetency.weightedScore} pts)
  * Rationale: ${report.dimensions.technicalCompetency.rationale}
- **Demonstrated Scope & Impact (${(report.dimensions.demonstratedScopeAndImpact.weight * 100).toFixed(1)}% weight):** ${report.dimensions.demonstratedScopeAndImpact.score}/100 (+${report.dimensions.demonstratedScopeAndImpact.weightedScore} pts)
  * Rationale: ${report.dimensions.demonstratedScopeAndImpact.rationale}
- **Transferable Skills (${(report.dimensions.transferableSkills.weight * 100).toFixed(1)}% weight):** ${report.dimensions.transferableSkills.score}/100 (+${report.dimensions.transferableSkills.weightedScore} pts)
  * Rationale: ${report.dimensions.transferableSkills.rationale}
- **Compensation Alignment (${isCompExcluded ? 'EXCLUDED' : '15% weight'}):** ${isCompExcluded ? 'NOT DISCLOSED (0 pts earned, excluded from formula)' : `${report.dimensions.compensationAlignment.score}/100 (+${report.dimensions.compensationAlignment.weightedScore} pts)`}
  * Rationale: ${report.dimensions.compensationAlignment.rationale}
- **Career Advancement (${(report.dimensions.careerAdvancement.weight * 100).toFixed(1)}% weight):** ${report.dimensions.careerAdvancement.score}/100 (+${report.dimensions.careerAdvancement.weightedScore} pts)
  * Rationale: ${report.dimensions.careerAdvancement.rationale}

---

## 3. Mandatory Job Requirements Classification
${report.mandatoryRequirements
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
- **Recommendation:** ${report.recruiterScreening.recommendation}
- **Verdict:** ${report.recruiterScreening.verdictSummary}
- **Experience Evaluation:** ${report.recruiterScreening.yearsExperienceFound} found (Required: ${report.recruiterScreening.yearsExperienceRequired})
- **Compensation Assessment:** ${report.recruiterScreening.compensationAssessment}
- **Matched Keywords:** ${report.recruiterScreening.keywordsMatched.join(', ')}
- **Missing Keywords:** ${report.recruiterScreening.keywordsMissing.join(', ')}
- **Screener Notes:** ${report.recruiterScreening.screenerNotes}

---

## 5. Hiring Manager Assessment
- **Recommendation:** ${report.hiringManagerAssessment.recommendation}
- **Verdict:** ${report.hiringManagerAssessment.verdictSummary}
- **Technical Depth:** ${report.hiringManagerAssessment.technicalCompetenceDepth}
- **Architectural Scope:** ${report.hiringManagerAssessment.architecturalScopeAndImpact}
- **Autonomy & Leadership:** ${report.hiringManagerAssessment.autonomyAndLeadership}
- **Team Fit:** ${report.hiringManagerAssessment.teamAndCultureFit}

### Technical Interview Probes:
${report.hiringManagerAssessment.interviewProbes
  .map(
    (p, i) => `#### Probe ${i + 1}: ${p.topic}
- Question: "${p.sampleQuestion}"
- Target Depth: ${p.expectedDepth}
- Red Flags: ${p.redFlags}`
  )
  .join('\n\n')}

---

## 6. Key Strengths
${report.keyStrengths
  .map(
    (s, i) => `${i + 1}. **${s.title}**
   - Evidence: "${s.evidence}"
   - Strategic Value: ${s.strategicValue}`
  )
  .join('\n')}

---

## 7. Qualification Gaps & Mitigations
${report.qualificationGaps
  .map(
    (g, i) => `${i + 1}. **[${g.severity}] ${g.gap}**
   - Impact: ${g.impactOnRole}
   - Mitigation: ${g.mitigationStrategy}`
  )
  .join('\n')}

---

## 8. Strategic Application Advice
### Resume Tweaks:
${report.applicationAdvice.resumeAdjustments.map((r) => `- ${r}`).join('\n')}

### Interview Talking Points:
${report.applicationAdvice.interviewTalkingPoints.map((t) => `- ${t}`).join('\n')}

### Compensation Negotiation:
${report.applicationAdvice.salaryNegotiationStrategy}
`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Agent-Roger-Report-${report.jobTitle.replace(/\s+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const jsonStr = JSON.stringify(report, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Agent-Roger-Report-${report.jobTitle.replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Export Career Intelligence Dossier</h2>
              <p className="text-xs text-slate-400">Share or archive full report as Markdown, JSON, or Print Document</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800 flex flex-wrap items-center gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Markdown'}</span>
          </button>

          <button
            onClick={handleDownloadMarkdown}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download .MD</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download .JSON</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors ml-auto"
          >
            <Printer className="w-4 h-4" />
            <span>Print / PDF</span>
          </button>
        </div>

        {/* Preview Markdown Box */}
        <div className="p-5 overflow-y-auto flex-1 font-mono text-xs bg-slate-950 text-slate-300 leading-relaxed selection:bg-cyan-500/30">
          <pre className="whitespace-pre-wrap">{generateMarkdown()}</pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/70 text-xs text-slate-400">
          <span>{report.totalWeightedScore}/100 Weighted Score</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
