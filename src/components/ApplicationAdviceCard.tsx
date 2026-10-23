import React from 'react';
import {
  Sparkles,
  FileEdit,
  MessageSquare,
  DollarSign,
  Briefcase,
  Check,
  FolderGit2,
  Share2,
  Printer,
  Copy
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
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white tracking-tight">
                Strategic Application & Negotiation Playbook
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Tactical actions to maximize interview conversion and compensation leverage
            </p>
          </div>

          <button
            onClick={onOpenExport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-900/30 transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Export & Share Intelligence Report</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
          {/* Resume Adjustments */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <FileEdit className="w-4 h-4" />
                <span>Targeted Resume Tweaks</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {advice.resumeAdjustments.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed">
                    <span className="text-cyan-400 font-mono font-bold mt-0.5">#{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interview Talking Points */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
                <MessageSquare className="w-4 h-4" />
                <span>High-Leverage Interview Talking Points</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {advice.interviewTalkingPoints.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed">
                    <span className="text-indigo-400 font-mono font-bold mt-0.5">#{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Salary Negotiation & Artifacts */}
          <div className="space-y-4">
            {/* Salary Negotiation */}
            <div className="bg-slate-950/70 border border-emerald-900/40 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <DollarSign className="w-4 h-4" />
                <span>Compensation Negotiation Strategy</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {advice.salaryNegotiationStrategy}
              </p>
            </div>

            {/* Artifacts */}
            {advice.portfolioOrArtifactSuggestions && advice.portfolioOrArtifactSuggestions.length > 0 && (
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
                  <FolderGit2 className="w-4 h-4" />
                  <span>Recommended Supporting Artifacts</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {advice.portfolioOrArtifactSuggestions.map((art, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug">
                      <span className="text-purple-400 font-mono">•</span>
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
