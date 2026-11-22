import React from 'react';
import {
  ShieldCheck,
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { KeyStrength, QualificationGap } from '../types/career';

interface StrengthsAndGapsProps {
  strengths: KeyStrength[];
  gaps: QualificationGap[];
}

export const StrengthsAndGaps: React.FC<StrengthsAndGapsProps> = ({ strengths, gaps }) => {
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          label: 'Critical Blocker',
          classes: 'bg-red-50 text-[#DC2626] border-red-200',
          icon: AlertOctagon,
        };
      case 'MODERATE':
        return {
          label: 'Moderate Stretch',
          classes: 'bg-amber-50 text-[#D97706] border-amber-200',
          icon: AlertTriangle,
        };
      case 'LOW':
      default:
        return {
          label: 'Minor Discrepancy',
          classes: 'bg-slate-100 text-[#475569] border-slate-200',
          icon: Info,
        };
    }
  };

  return (
    <div id="strengths-gaps" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Key Strengths */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-[#059669] border border-emerald-200">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#102A43] tracking-tight">
                Validated Key Strengths ({strengths.length})
              </h3>
            </div>
            <span className="text-xs uppercase font-mono text-[#059669] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
              Evidence-Backed
            </span>
          </div>

          <div className="space-y-3.5">
            {strengths.map((st, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 hover:border-emerald-300 transition-all rounded-xl p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] flex-shrink-0 mt-0.5" />
                  <h4 className="text-sm font-bold text-[#102A43] tracking-tight">
                    {st.title}
                  </h4>
                </div>

                <div className="pl-6 space-y-2 text-xs">
                  <div className="bg-[#F3F6FB] border border-slate-200 rounded-lg p-2.5 font-mono text-[#102A43] text-xs italic font-medium">
                    &quot;{st.evidence}&quot;
                  </div>

                  <div className="text-[#475569] text-xs leading-relaxed">
                    <span className="text-[#059669] font-bold">Strategic Value: </span>
                    {st.strategicValue}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Qualification Gaps & Mitigations */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-50 text-[#D97706] border border-amber-200">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#102A43] tracking-tight">
                Qualification Gaps & Mitigations ({gaps.length})
              </h3>
            </div>
            <span className="text-xs uppercase font-mono text-[#D97706] bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 font-bold">
              Action Plan
            </span>
          </div>

          <div className="space-y-3.5">
            {gaps.map((gap, idx) => {
              const sev = getSeverityBadge(gap.severity);
              const SevIcon = sev.icon;

              return (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 hover:border-slate-300 transition-all rounded-xl p-4 space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <SevIcon className="w-4 h-4 text-[#D97706] flex-shrink-0 mt-0.5" />
                      <h4 className="text-sm font-bold text-[#102A43] tracking-tight">
                        {gap.gap}
                      </h4>
                    </div>

                    <span className={`text-xs font-mono px-2 py-0.5 rounded-md border font-bold flex-shrink-0 ${sev.classes}`}>
                      {sev.label}
                    </span>
                  </div>

                  <div className="pl-6 space-y-2 text-xs">
                    <div className="text-[#475569] text-xs">
                      <strong className="text-[#102A43]">Impact on Evaluation: </strong>
                      {gap.impactOnRole}
                    </div>

                    <div className="bg-blue-50/40 border border-blue-200 rounded-lg p-2.5 text-[#1E3A8A] text-xs leading-relaxed">
                      <div className="text-[#1E3A8A] font-bold flex items-center gap-1 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#155EEF]" />
                        Actionable Mitigation:
                      </div>
                      {gap.mitigationStrategy}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
