import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Info,
  Award,
  Layers,
  FileCheck2,
  TrendingUp,
  Percent
} from 'lucide-react';
import { CareerIntelligenceReport, FitTier } from '../types/career';

interface FitScoreCardProps {
  report: CareerIntelligenceReport;
  onScrollToRequirements: () => void;
  onScrollToDimensions: () => void;
}

export const FitScoreCard: React.FC<FitScoreCardProps> = ({
  report,
  onScrollToRequirements,
  onScrollToDimensions,
}) => {
  const getTierDetails = (tier: FitTier) => {
    switch (tier) {
      case 'STRONG_MATCH':
        return {
          label: 'Strong Match',
          badgeClass: 'bg-emerald-950/80 text-emerald-400 border-emerald-700/80',
          gaugeColor: '#10b981',
          bgGradient: 'from-emerald-950/30 to-slate-900',
          icon: ShieldCheck,
        };
      case 'COMPETITIVE_MATCH':
        return {
          label: 'Competitive Match',
          badgeClass: 'bg-cyan-950/80 text-cyan-400 border-cyan-700/80',
          gaugeColor: '#06b6d4',
          bgGradient: 'from-cyan-950/30 to-slate-900',
          icon: CheckCircle2,
        };
      case 'DEVELOPING_MATCH':
        return {
          label: 'Developing Match',
          badgeClass: 'bg-amber-950/80 text-amber-400 border-amber-700/80',
          gaugeColor: '#f59e0b',
          bgGradient: 'from-amber-950/30 to-slate-900',
          icon: AlertTriangle,
        };
      case 'SIGNIFICANT_GAPS':
      default:
        return {
          label: 'Significant Gaps',
          badgeClass: 'bg-rose-950/80 text-rose-400 border-rose-700/80',
          gaugeColor: '#f43f5e',
          bgGradient: 'from-rose-950/30 to-slate-900',
          icon: ShieldAlert,
        };
    }
  };

  const tier = getTierDetails(report.fitTier);
  const TierIcon = tier.icon;
  const score = report.totalWeightedScore;

  // Circumference for 120px radius circle
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={`rounded-2xl border border-slate-800 bg-gradient-to-br ${tier.bgGradient} p-6 shadow-2xl relative overflow-hidden`}>
      {/* Background watermark icon */}
      <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-5 pointer-events-none">
        <TierIcon className="w-80 h-80 text-white" />
      </div>

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Score Radial & Classification */}
        <div className="flex items-center gap-5 sm:gap-7">
          <div className="relative w-32 h-32 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="text-slate-800"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke={tier.gaugeColor}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                {score}
              </span>
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
                / 100
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${tier.badgeClass}`}>
                <TierIcon className="w-3.5 h-3.5" />
                {tier.label}
              </span>

              {report.isProvisionalScore ? (
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-950/80 text-amber-300 font-mono border border-amber-700/80 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  Provisional Fit Score (Comp Excluded)
                </span>
              ) : (
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
                  Full 5-Dimension Weighted Fit
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {report.jobTitle}
            </h2>
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span>{report.companyName}</span>
              <span>•</span>
              <span>Candidate: <strong className="text-slate-200">{report.candidateName}</strong></span>
              {report.jobSalaryRangeProvided && (
                <>
                  <span>•</span>
                  <span className="text-emerald-400 font-mono">Range: {report.jobSalaryRangeProvided}</span>
                </>
              )}
            </div>

            {report.isProvisionalScore && (
              <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-900/60 text-[11px] text-amber-200 leading-snug">
                <strong>Compensation Not Disclosed:</strong> {report.provisionalReason}
              </div>
            )}

            <p className="text-xs text-slate-300 max-w-xl leading-relaxed pt-1">
              {report.tierRationale}
            </p>
          </div>
        </div>

        {/* Requirements Pass / Conditional / Blocked Quick Matrix */}
        <div className="w-full lg:w-auto bg-slate-950/70 border border-slate-800/90 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 text-xs font-mono">
          <div className="text-slate-400 text-[11px] font-sans font-medium flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-cyan-400" />
            <span>Mandatory Requirements:</span>
          </div>

          <div className="grid grid-cols-4 gap-2 flex-1">
            <div className="bg-slate-900 border border-emerald-900/60 p-2 rounded-lg text-center">
              <div className="text-emerald-400 font-bold text-base">{report.requirementsSummary.passed}</div>
              <div className="text-[10px] text-slate-400">PASS</div>
            </div>

            <div className="bg-slate-900 border border-amber-900/60 p-2 rounded-lg text-center">
              <div className="text-amber-400 font-bold text-base">{report.requirementsSummary.conditional}</div>
              <div className="text-[10px] text-slate-400">CONDITIONAL</div>
            </div>

            <div className="bg-slate-900 border border-rose-900/60 p-2 rounded-lg text-center">
              <div className="text-rose-400 font-bold text-base">{report.requirementsSummary.blocked}</div>
              <div className="text-[10px] text-slate-400">BLOCKED</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg text-center">
              <div className="text-slate-400 font-bold text-base">{report.requirementsSummary.missingInfo}</div>
              <div className="text-[10px] text-slate-500">INFO NEEDED</div>
            </div>
          </div>
        </div>
      </div>

      {/* Decision-Support Disclaimer Callout */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>
            <strong>Decision-Support Notice:</strong> Score is calculated programmatically across 5 weighted dimensions based strictly on resume evidence. It indicates alignment depth, not a statistical probability of employment.
          </span>
        </div>

        <div className="flex items-center gap-3 font-medium">
          <button
            onClick={onScrollToDimensions}
            className="text-cyan-400 hover:text-cyan-300 hover:underline flex items-center gap-1"
          >
            <Percent className="w-3.5 h-3.5" /> View Dimension Weights
          </button>
          <button
            onClick={onScrollToRequirements}
            className="text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1"
          >
            <Layers className="w-3.5 h-3.5" /> View Requirements Matrix
          </button>
        </div>
      </div>
    </div>
  );
};
