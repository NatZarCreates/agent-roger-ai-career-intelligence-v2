import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  FileCheck2,
  Layers,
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
          badgeClass: 'bg-emerald-50 text-[#059669] border-emerald-200',
          gaugeColor: '#059669',
          icon: ShieldCheck,
        };
      case 'COMPETITIVE_MATCH':
        return {
          label: 'Competitive Match',
          badgeClass: 'bg-blue-50 text-[#155EEF] border-blue-200',
          gaugeColor: '#155EEF',
          icon: CheckCircle2,
        };
      case 'DEVELOPING_MATCH':
        return {
          label: 'Developing Match',
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          gaugeColor: '#D97706',
          icon: AlertTriangle,
        };
      case 'SIGNIFICANT_GAPS':
      default:
        return {
          label: 'Significant Gaps',
          badgeClass: 'bg-red-50 text-[#DC2626] border-red-200',
          gaugeColor: '#DC2626',
          icon: ShieldAlert,
        };
    }
  };

  const tier = getTierDetails(report.fitTier);
  const TierIcon = tier.icon;
  const score = report.totalWeightedScore;

  // Circumference for 56px radius circle
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs relative overflow-hidden">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Score Radial & Classification */}
        <div className="flex items-center gap-5 sm:gap-7">
          <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="text-slate-100"
                strokeWidth="11"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                stroke={tier.gaugeColor}
                strokeWidth="11"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-black text-[#102A43] tracking-tight font-mono">
                {score}
              </span>
              <span className="text-xs text-[#475569] font-mono font-bold uppercase tracking-wider">
                / 100
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${tier.badgeClass}`}>
                <TierIcon className="w-3.5 h-3.5" />
                {tier.label}
              </span>

              {report.isProvisionalScore ? (
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-[#D97706] font-mono border border-amber-200 flex items-center gap-1 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                  Provisional Score (Comp Excluded)
                </span>
              ) : (
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#F3F6FB] text-[#102A43] font-mono border border-slate-200 font-semibold">
                  Full 5-Dimension Weighted Fit
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#102A43] tracking-tight">
              {report.jobTitle}
            </h2>
            <div className="text-xs sm:text-sm text-[#475569] flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#102A43]">{report.companyName}</span>
              <span>•</span>
              <span>Candidate: <strong className="text-[#102A43] font-semibold">{report.candidateName}</strong></span>
              {report.jobSalaryRangeProvided && (
                <>
                  <span>•</span>
                  <span className="text-[#059669] font-mono font-bold">Range: {report.jobSalaryRangeProvided}</span>
                </>
              )}
            </div>

            {report.isProvisionalScore && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-[#92400E] leading-snug font-medium">
                <strong>Compensation Not Disclosed:</strong> {report.provisionalReason}
              </div>
            )}

            <p className="text-xs sm:text-sm text-[#475569] max-w-xl leading-relaxed pt-1">
              {report.tierRationale}
            </p>
          </div>
        </div>

        {/* Requirements Pass / Conditional / Blocked Quick Matrix */}
        <div className="w-full lg:w-auto bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 text-xs font-mono">
          <div className="text-[#102A43] text-xs font-sans font-bold flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-[#155EEF]" />
            <span>Mandatory Requirements:</span>
          </div>

          <div className="grid grid-cols-4 gap-2 flex-1">
            <div className="bg-white border border-emerald-200 p-2.5 rounded-lg text-center shadow-2xs">
              <div className="text-[#059669] font-black text-base">{report.requirementsSummary.passed}</div>
              <div className="text-xs text-[#475569] font-sans font-bold">PASS</div>
            </div>

            <div className="bg-white border border-amber-200 p-2.5 rounded-lg text-center shadow-2xs">
              <div className="text-[#D97706] font-black text-base">{report.requirementsSummary.conditional}</div>
              <div className="text-xs text-[#475569] font-sans font-bold">COND</div>
            </div>

            <div className="bg-white border border-red-200 p-2.5 rounded-lg text-center shadow-2xs">
              <div className="text-[#DC2626] font-black text-base">{report.requirementsSummary.blocked}</div>
              <div className="text-xs text-[#475569] font-sans font-bold">BLOCK</div>
            </div>

            <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-center shadow-2xs">
              <div className="text-[#475569] font-black text-base">{report.requirementsSummary.missingInfo}</div>
              <div className="text-xs text-[#475569] font-sans font-bold">INFO</div>
            </div>
          </div>
        </div>
      </div>

      {/* Decision-Support Disclaimer Callout */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#475569]">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#155EEF] flex-shrink-0" />
          <span>
            <strong className="text-[#102A43]">Decision-Support Notice:</strong> Score is calculated programmatically across 5 weighted dimensions based strictly on resume evidence. It indicates alignment depth, not a statistical guarantee of hiring.
          </span>
        </div>

        <div className="flex items-center gap-3 font-bold flex-shrink-0">
          <button
            onClick={onScrollToDimensions}
            className="text-[#155EEF] hover:text-[#1048C6] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Percent className="w-3.5 h-3.5" /> View Dimension Weights
          </button>
          <button
            onClick={onScrollToRequirements}
            className="text-[#102A43] hover:text-[#155EEF] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" /> View Requirements Matrix
          </button>
        </div>
      </div>
    </div>
  );
};
