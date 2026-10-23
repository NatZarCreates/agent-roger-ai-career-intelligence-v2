import React from 'react';
import {
  ShieldCheck,
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Target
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
          classes: 'bg-rose-950/80 text-rose-300 border-rose-700',
          icon: AlertOctagon,
        };
      case 'MODERATE':
        return {
          label: 'Moderate Stretch',
          classes: 'bg-amber-950/80 text-amber-300 border-amber-700',
          icon: AlertTriangle,
        };
      case 'LOW':
      default:
        return {
          label: 'Minor Discrepancy',
          classes: 'bg-slate-800 text-slate-300 border-slate-700',
          icon: Info,
        };
    }
  };

  return (
    <div id="strengths-gaps" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Key Strengths */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Validated Key Strengths ({strengths.length})
              </h3>
            </div>
            <span className="text-[10px] uppercase font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
              Evidence-Backed
            </span>
          </div>

          <div className="space-y-3.5">
            {strengths.map((st, idx) => (
              <div
                key={idx}
                className="bg-slate-950/70 border border-emerald-900/30 hover:border-emerald-700/60 transition-all rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <h4 className="text-xs font-bold text-white tracking-tight">
                    {st.title}
                  </h4>
                </div>

                <div className="pl-6 space-y-2 text-xs">
                  <div className="bg-slate-900/80 border border-slate-800/80 rounded-lg p-2.5 font-mono text-slate-300 text-[11px] italic">
                    "{st.evidence}"
                  </div>

                  <div className="text-slate-300 text-[11px] leading-relaxed">
                    <span className="text-emerald-400 font-semibold">Strategic Value: </span>
                    {st.strategicValue}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Qualification Gaps & Mitigations */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-950/80 text-amber-400 border border-amber-800">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Qualification Gaps & Mitigations ({gaps.length})
              </h3>
            </div>
            <span className="text-[10px] uppercase font-mono text-amber-400 bg-amber-950 px-2 py-0.5 rounded-full border border-amber-800">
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
                  className="bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <SevIcon className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <h4 className="text-xs font-bold text-white tracking-tight">
                        {gap.gap}
                      </h4>
                    </div>

                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border font-bold flex-shrink-0 ${sev.classes}`}>
                      {sev.label}
                    </span>
                  </div>

                  <div className="pl-6 space-y-2 text-xs">
                    <div className="text-slate-400 text-[11px]">
                      <strong className="text-slate-300">Impact on Evaluation: </strong>
                      {gap.impactOnRole}
                    </div>

                    <div className="bg-cyan-950/20 border border-cyan-900/40 rounded-lg p-2.5 text-slate-300 text-[11px] leading-relaxed">
                      <div className="text-cyan-300 font-semibold flex items-center gap-1 mb-1">
                        <Sparkles className="w-3 h-3 text-cyan-400" />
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
