import React from 'react';
import {
  Sparkles,
  FileEdit,
  MessageSquare,
  DollarSign,
  FolderGit2,
  Share2
} from 'lucide-react';
import { ApplicationAdvice } from '../types/career';

interface ApplicationAdviceCardProps {
  advice: ApplicationAdvice;
  onOpenExport: () => void;
}

export const ApplicationAdviceCard: React.FC<ApplicationAdviceCardProps> = ({
  advice,
  onOpenExport,
}) => {
  return (
    <div id="application-advice" className="space-y-6">
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#155EEF]" />
              <h3 className="text-base font-bold text-[#102A43] tracking-tight">
                Strategic Application & Negotiation Playbook
              </h3>
            </div>
            <p className="text-xs text-[#475569] mt-0.5 font-normal">
              Tactical actions to maximize interview conversion and compensation leverage
            </p>
          </div>

          <button
            onClick={onOpenExport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#155EEF] hover:bg-[#1048C6] text-white shadow-xs transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Export & Share Intelligence Report</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
          {/* Resume Adjustments */}
          <div className="bg-[#F3F6FB]/80 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#155EEF] font-bold text-xs uppercase tracking-wider font-mono">
                <FileEdit className="w-4 h-4" />
                <span>Targeted Resume Tweaks</span>
              </div>
              <ul className="space-y-2 text-xs text-[#102A43]">
                {advice.resumeAdjustments.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed shadow-2xs font-medium">
                    <span className="text-[#155EEF] font-mono font-bold mt-0.5">#{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interview Talking Points */}
          <div className="bg-[#F3F6FB]/80 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#0891B2] font-bold text-xs uppercase tracking-wider font-mono">
                <MessageSquare className="w-4 h-4" />
                <span>High-Leverage Interview Talking Points</span>
              </div>
              <ul className="space-y-2 text-xs text-[#102A43]">
                {advice.interviewTalkingPoints.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed shadow-2xs font-medium">
                    <span className="text-[#0891B2] font-mono font-bold mt-0.5">#{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Salary Negotiation & Artifacts */}
          <div className="space-y-4">
            {/* Salary Negotiation */}
            <div className="bg-emerald-50/40 border border-emerald-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#065F46] font-bold text-xs uppercase tracking-wider font-mono">
                <DollarSign className="w-4 h-4 text-[#059669]" />
                <span>Compensation Negotiation Strategy</span>
              </div>
              <p className="text-xs text-[#102A43] leading-relaxed font-medium">
                {advice.salaryNegotiationStrategy}
              </p>
            </div>

            {/* Artifacts */}
            {advice.portfolioOrArtifactSuggestions && advice.portfolioOrArtifactSuggestions.length > 0 && (
              <div className="bg-[#F3F6FB]/80 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#4338CA] font-bold text-xs uppercase tracking-wider font-mono">
                  <FolderGit2 className="w-4 h-4 text-[#6366F1]" />
                  <span>Recommended Supporting Artifacts</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#102A43]">
                  {advice.portfolioOrArtifactSuggestions.map((art, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug font-medium">
                      <span className="text-[#6366F1] font-bold">•</span>
                      <span>{art}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
