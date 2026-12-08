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
  const safeAdvice = advice || ({} as ApplicationAdvice);
  const resumeAdjustments = Array.isArray(safeAdvice.resumeAdjustments)
    ? safeAdvice.resumeAdjustments
    : [];
  const interviewTalkingPoints = Array.isArray(safeAdvice.interviewTalkingPoints)
    ? safeAdvice.interviewTalkingPoints
    : [];
  const portfolioSuggestions = Array.isArray(safeAdvice.portfolioOrArtifactSuggestions)
    ? safeAdvice.portfolioOrArtifactSuggestions
    : [];

  return (
    <div id="application-advice" className="space-y-6">
      <div className="ar-card rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E2D9]">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#255A92]" />
              <h3 className="text-base font-bold text-[#1A2736] tracking-tight">
                Next Steps to Stand Out &amp; Prepare
              </h3>
            </div>
            <p className="text-xs text-[#52606D] mt-0.5 font-normal">
              Practical updates for your resume, interview talking points, and salary prep
            </p>
          </div>

          <button
            onClick={onOpenExport}
            className="ar-btn-primary px-3.5 py-2 text-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Save or Print Report</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
          {/* Resume Adjustments */}
          <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#255A92] font-bold text-xs">
                <FileEdit className="w-4 h-4" />
                <span>Quick Resume Updates</span>
              </div>
              <ul className="space-y-2 text-xs text-[#1A2736]">
                {resumeAdjustments.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-[#E5E2D9] leading-relaxed font-medium">
                    <span className="text-[#255A92] font-mono font-bold mt-0.5">#{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interview Talking Points */}
          <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#235342] font-bold text-xs">
                <MessageSquare className="w-4 h-4" />
                <span>What to Highlight in Interviews</span>
              </div>
              <ul className="space-y-2 text-xs text-[#1A2736]">
                {interviewTalkingPoints.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-[#E5E2D9] leading-relaxed font-medium">
                    <span className="text-[#235342] font-mono font-bold mt-0.5">#{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Salary Negotiation & Artifacts */}
          <div className="space-y-4">
            {/* Salary Negotiation */}
            <div className="bg-[#E5EFE8]/60 border border-[#C5DDD0] rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#235342] font-bold text-xs">
                <DollarSign className="w-4 h-4 text-[#235342]" />
                <span>Pay &amp; Offer Tips</span>
              </div>
              <p className="text-xs text-[#1A2736] leading-relaxed font-medium">
                {safeAdvice.salaryNegotiationStrategy}
              </p>
            </div>

            {/* Artifacts */}
            {portfolioSuggestions.length > 0 && (
              <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#7A633E] font-bold text-xs">
                  <FolderGit2 className="w-4 h-4 text-[#7A633E]" />
                  <span>Helpful Work Samples to Share</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#1A2736]">
                  {portfolioSuggestions.map((art, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug font-medium">
                      <span className="text-[#C4A97C] font-bold">•</span>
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
