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
import { DESIGN_TOKENS } from '../styles/designTokens';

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
          badgeClass: 'ar-badge-positive',
          gaugeColor: DESIGN_TOKENS.colors.positiveText,
          icon: ShieldCheck,
        };
      case 'COMPETITIVE_MATCH':
        return {
          label: 'Competitive Match',
          badgeClass: 'bg-[#EAF1F8] text-[#1D4672] border-[#C5D7EA]',
          gaugeColor: DESIGN_TOKENS.colors.primaryAction,
          icon: CheckCircle2,
        };
      case 'DEVELOPING_MATCH':
        return {
          label: 'Developing Match',
          badgeClass: 'ar-badge-caution',
          gaugeColor: DESIGN_TOKENS.colors.caution,
          icon: AlertTriangle,
        };
      case 'SIGNIFICANT_GAPS':
      default:
        return {
          label: 'Significant Gaps',
          badgeClass: 'ar-badge-danger',
          gaugeColor: DESIGN_TOKENS.colors.danger,
          icon: ShieldAlert,
        };
    }
  };

  const tier = getTierDetails(report.fitTier);
  const TierIcon = tier.icon;
  const score = report.totalWeightedScore ?? 0;
  const reqSummary = report.requirementsSummary || {
    total: 0,
    passed: 0,
    conditional: 0,
    blocked: 0,
    missingInfo: 0,
  };

  // Circumference for 56px radius circle
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="ar-card rounded-2xl p-6 sm:p-7 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Score Radial & Classification */}
        <div className="flex items-center gap-5 sm:gap-7">
          <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                strokeWidth="11"
                stroke={DESIGN_TOKENS.colors.border}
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
              <span className="text-4xl font-black text-[#1A2736] tracking-tight font-mono">
                {score}
              </span>
              <span className="text-xs text-[#52606D] font-mono font-bold uppercase tracking-wider">
                / 100
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`ar-badge ${tier.badgeClass}`}>
                <TierIcon className="w-3.5 h-3.5" />
                {tier.label}
              </span>

              {report.isProvisionalScore ? (
                <span className="ar-badge ar-badge-caution font-mono">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#A66B20]" />
                  Provisional Score (Pay Not Listed)
                </span>
              ) : (
                <span className="ar-badge ar-badge-neutral font-mono">
                  Full Match Score
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#1A2736] tracking-tight">
              {report.jobTitle}
            </h2>
            <div className="text-xs sm:text-sm text-[#52606D] flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#1A2736]">{report.companyName}</span>
              <span>•</span>
              <span>Candidate: <strong className="text-[#1A2736] font-semibold">{report.candidateName}</strong></span>
              {report.jobSalaryRangeProvided && (
                <>
                  <span>•</span>
                  <span className="text-[#235342] font-mono font-bold">Pay Range: {report.jobSalaryRangeProvided}</span>
                </>
              )}
            </div>

            {report.isProvisionalScore && (
              <div className="p-2.5 rounded-lg bg-[#FBF5EB] border border-[#E9D6B6] text-xs text-[#7D4E15] leading-snug font-medium">
                <strong>Pay Not Listed:</strong> {report.provisionalReason}
              </div>
            )}

            <p className="text-xs sm:text-sm text-[#52606D] max-w-xl leading-relaxed pt-1">
              {report.tierRationale}
            </p>
          </div>
        </div>

        {/* Requirements Met / Partial / Missing Quick Matrix */}
        <div className="w-full lg:w-auto bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 text-xs font-mono">
          <div className="text-[#1A2736] text-xs font-sans font-bold flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-[#255A92]" />
            <span>Job Requirements:</span>
          </div>

          <div className="grid grid-cols-4 gap-2 flex-1">
            <div className="bg-white border border-[#C5DDD0] p-2.5 rounded-lg text-center">
              <div className="text-[#235342] font-black text-base tabular-nums">{reqSummary.passed}</div>
              <div className="text-xs text-[#52606D] font-sans font-bold">MET</div>
            </div>

            <div className="bg-white border border-[#E9D6B6] p-2.5 rounded-lg text-center">
              <div className="text-[#A66B20] font-black text-base tabular-nums">{reqSummary.conditional}</div>
              <div className="text-xs text-[#52606D] font-sans font-bold">PARTIAL</div>
            </div>

            <div className="bg-white border border-[#EFCACA] p-2.5 rounded-lg text-center">
              <div className="text-[#B43C3C] font-black text-base tabular-nums">{reqSummary.blocked}</div>
              <div className="text-xs text-[#52606D] font-sans font-bold">MISSING</div>
            </div>

            <div className="bg-white border border-[#E5E2D9] p-2.5 rounded-lg text-center">
              <div className="text-[#52606D] font-black text-base tabular-nums">{reqSummary.missingInfo}</div>
              <div className="text-xs text-[#52606D] font-sans font-bold">UNCLEAR</div>
            </div>
          </div>
        </div>
      </div>

      {/* Helpful Context Callout */}
      <div className="mt-5 pt-4 border-t border-[#E5E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#52606D]">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#255A92] flex-shrink-0" />
          <span>
            <strong className="text-[#1A2736]">How to read this score:</strong> Built strictly from what&apos;s written on your resume compared to this job posting—use it to see where you shine and what to highlight before applying.
          </span>
        </div>

        <div className="flex items-center gap-3 font-bold flex-shrink-0">
          <button
            onClick={onScrollToDimensions}
            className="ar-link text-xs"
          >
            <Percent className="w-3.5 h-3.5" /> See Score Breakdown
          </button>
          <button
            onClick={onScrollToRequirements}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#1A2736] hover:text-[#255A92] hover:underline cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" /> See Requirements Checklist
          </button>
        </div>
      </div>
    </div>
  );
};
