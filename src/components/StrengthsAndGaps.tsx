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
  const safeStrengths = Array.isArray(strengths) ? strengths : [];
  const safeGaps = Array.isArray(gaps) ? gaps : [];

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          label: 'Critical Blocker',
          classes: 'bg-[#FDF3F3] text-[#B43C3C] border-[#EFCACA]',
          iconColor: 'text-[#B43C3C]',
          icon: AlertOctagon,
        };
      case 'MODERATE':
        return {
          label: 'Moderate Stretch',
          classes: 'bg-[#FBF5EB] text-[#A66B20] border-[#E9D6B6]',
          iconColor: 'text-[#A66B20]',
          icon: AlertTriangle,
        };
      case 'LOW':
      default:
        return {
          label: 'Minor Discrepancy',
          classes: 'bg-[#FAF8F4] text-[#52606D] border-[#E5E2D9]',
          iconColor: 'text-[#52606D]',
          icon: Info,
        };
    }
  };

  return (
    <div id="strengths-gaps" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Key Strengths */}
      <div className="ar-card rounded-2xl p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E2D9]">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#E5EFE8] text-[#235342] border border-[#C5DDD0]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1A2736] tracking-tight">
                Your Top Strengths ({safeStrengths.length})
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#235342]">
              From your resume
            </span>
          </div>

          <div className="space-y-3.5">
            {safeStrengths.map((st, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E5E2D9] hover:border-[#C5DDD0] transition-colors rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#235342] flex-shrink-0 mt-0.5" />
                  <h4 className="text-sm font-bold text-[#1A2736] tracking-tight">
                    {st.title}
                  </h4>
                </div>

                <div className="pl-6 space-y-2 text-xs">
                  <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-lg p-2.5 font-mono text-[#1A2736] text-xs italic font-medium">
                    &quot;{st.evidence}&quot;
                  </div>

                  <div className="text-[#52606D] text-xs leading-relaxed">
                    <span className="text-[#235342] font-bold">Strategic Value: </span>
                    {st.strategicValue}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Qualification Gaps & Mitigations */}
      <div className="ar-card rounded-2xl p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E2D9]">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#FBF5EB] text-[#A66B20] border border-[#E9D6B6]">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#1A2736] tracking-tight">
                Gaps &amp; How to Close Them ({safeGaps.length})
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#A66B20]">
              Tips to strengthen
            </span>
          </div>

          <div className="space-y-3.5">
            {safeGaps.map((gap, idx) => {
              const sev = getSeverityBadge(gap.severity);
              const SevIcon = sev.icon;

              return (
                <div
                  key={idx}
                  className="bg-white border border-[#E5E2D9] hover:border-[#D2CDC0] transition-colors rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <SevIcon className={`w-4 h-4 ${sev.iconColor} flex-shrink-0 mt-0.5`} />
                      <h4 className="text-sm font-bold text-[#1A2736] tracking-tight">
                        {gap.gap}
                      </h4>
                    </div>

                    <span className={`text-xs font-mono px-2 py-0.5 rounded-md border font-bold flex-shrink-0 ${sev.classes}`}>
                      {sev.label}
                    </span>
                  </div>

                  <div className="pl-6 space-y-2 text-xs">
                    <div className="text-[#52606D] text-xs">
                      <strong className="text-[#1A2736]">Why it matters: </strong>
                      {gap.impactOnRole}
                    </div>

                    <div className="bg-[#EAF1F8]/70 border border-[#C5D7EA] rounded-lg p-2.5 text-[#1A2736] text-xs leading-relaxed">
                      <div className="text-[#1D4672] font-bold flex items-center gap-1 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#255A92]" />
                        How to handle this:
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
