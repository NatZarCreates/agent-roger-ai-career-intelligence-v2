import React from 'react';
import {
  Cpu,
  TrendingUp,
  Shuffle,
  DollarSign,
  Compass,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Percent,
  AlertTriangle
} from 'lucide-react';
import { CareerIntelligenceReport, DimensionScore } from '../types/career';

interface DimensionBreakdownProps {
  report: CareerIntelligenceReport;
}

interface DimensionItem {
  id: keyof CareerIntelligenceReport['dimensions'];
  name: string;
  weightLabel: string;
  weightNum: number;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  data: DimensionScore;
  isExcluded?: boolean;
}

export const DimensionBreakdown: React.FC<DimensionBreakdownProps> = ({ report }) => {
  const { dimensions, totalWeightedScore, isProvisionalScore } = report;
  const isCompExcluded = !report.compensationDisclosed || dimensions.compensationAlignment.isExcluded;

  const items: DimensionItem[] = [
    {
      id: 'technicalCompetency',
      name: 'Technical Competency',
      weightLabel: isCompExcluded ? '35.3% Weight (Redistributed)' : '30% Weight',
      weightNum: dimensions.technicalCompetency.weight,
      icon: Cpu,
      description: 'Depth of hands-on technical knowledge, programming languages, system tooling, and domain frameworks.',
      data: dimensions.technicalCompetency,
    },
    {
      id: 'demonstratedScopeAndImpact',
      name: 'Demonstrated Scope & Impact',
      weightLabel: isCompExcluded ? '29.4% Weight (Redistributed)' : '25% Weight',
      weightNum: dimensions.demonstratedScopeAndImpact.weight,
      icon: TrendingUp,
      description: 'Verifiable business scale, system throughput metrics, architecture complexity, and organizational leadership.',
      data: dimensions.demonstratedScopeAndImpact,
    },
    {
      id: 'transferableSkills',
      name: 'Transferable Skills',
      weightLabel: isCompExcluded ? '17.6% Weight (Redistributed)' : '15% Weight',
      weightNum: dimensions.transferableSkills.weight,
      icon: Shuffle,
      description: 'Cross-functional communication, velocity, adaptive problem solving, and adjacent technology mastery.',
      data: dimensions.transferableSkills,
    },
    {
      id: 'compensationAlignment',
      name: 'Compensation Alignment',
      weightLabel: isCompExcluded ? 'EXCLUDED (0% Weight)' : '15% Weight',
      weightNum: dimensions.compensationAlignment.weight,
      icon: DollarSign,
      description: 'Alignment between candidate salary expectations, compensation flexibility, and position budget range.',
      data: dimensions.compensationAlignment,
      isExcluded: isCompExcluded,
    },
    {
      id: 'careerAdvancement',
      name: 'Career Advancement',
      weightLabel: isCompExcluded ? '17.6% Weight (Redistributed)' : '15% Weight',
      weightNum: dimensions.careerAdvancement.weight,
      icon: Compass,
      description: 'Strategic trajectory match, promotion velocity, and alignment with candidate stated career objectives.',
      data: dimensions.careerAdvancement,
    },
  ];

  const getBarColor = (score: number, excluded?: boolean) => {
    if (excluded) return 'bg-slate-300';
    if (score >= 85) return 'bg-[#059669]';
    if (score >= 70) return 'bg-[#155EEF]';
    if (score >= 55) return 'bg-[#D97706]';
    return 'bg-[#DC2626]';
  };

  return (
    <div id="dimension-breakdown" className="space-y-6">
      {/* Header with Formula Explanation */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#155EEF]" />
              <h3 className="text-base font-bold text-[#102A43] tracking-tight">
                Explainable Weighted Fit Dimensions
              </h3>
            </div>
            <p className="text-xs text-[#475569] mt-0.5 font-normal">
              {isCompExcluded
                ? 'Provisional 4-dimension evaluation with redistributed proportional weights (Compensation excluded)'
                : 'Transparent, programmatic scoring across 5 core career intelligence pillars'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isProvisionalScore && (
              <span className="text-[11px] px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-[#D97706] font-mono font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-[#D97706]" />
                Provisional Fit
              </span>
            )}
            <div className="px-3.5 py-1.5 rounded-lg bg-[#F3F6FB] border border-slate-200 text-xs font-mono text-[#102A43]">
              Total Score: <strong className="text-[#155EEF] font-bold">{totalWeightedScore} / 100</strong>
            </div>
          </div>
        </div>

        {/* Mathematical Formula Callout */}
        <div className="mt-4 p-3.5 bg-[#F3F6FB] rounded-xl border border-slate-200 text-xs text-[#102A43] font-mono overflow-x-auto custom-scrollbar-subtle space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] text-[#475569] font-sans font-bold flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>{isCompExcluded ? 'Provisional Redistributed Formula:' : 'Standard Approved Formula:'}</span>
            </div>
            {isCompExcluded && (
              <span className="text-[10px] text-[#D97706] bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-sans font-bold">
                Weights scaled from 85% base to 100% total
              </span>
            )}
          </div>

          {isCompExcluded ? (
            <div className="flex items-center gap-2 whitespace-nowrap text-[#102A43] text-xs">
              <span className="font-bold">Score =</span>
              <span className="text-[#155EEF] font-bold">({dimensions.technicalCompetency.score} × 30/85)</span>
              <span>+</span>
              <span className="text-[#0891B2] font-bold">({dimensions.demonstratedScopeAndImpact.score} × 25/85)</span>
              <span>+</span>
              <span className="text-[#059669] font-bold">({dimensions.transferableSkills.score} × 15/85)</span>
              <span>+</span>
              <span className="text-[#6366F1] font-bold">({dimensions.careerAdvancement.score} × 15/85)</span>
              <span>+</span>
              <span className="text-[#475569] line-through font-medium">Comp [Excluded]</span>
              <span>=</span>
              <strong className="text-[#102A43] text-sm bg-white px-2 py-0.5 rounded border border-slate-300 font-black">
                {totalWeightedScore}
              </strong>
            </div>
          ) : (
            <div className="flex items-center gap-2 whitespace-nowrap text-[#102A43] text-xs">
              <span className="font-bold">Score =</span>
              <span className="text-[#155EEF] font-bold">({dimensions.technicalCompetency.score} × 0.30)</span>
              <span>+</span>
              <span className="text-[#0891B2] font-bold">({dimensions.demonstratedScopeAndImpact.score} × 0.25)</span>
              <span>+</span>
              <span className="text-[#059669] font-bold">({dimensions.transferableSkills.score} × 0.15)</span>
              <span>+</span>
              <span className="text-[#D97706] font-bold">({dimensions.compensationAlignment.score} × 0.15)</span>
              <span>+</span>
              <span className="text-[#6366F1] font-bold">({dimensions.careerAdvancement.score} × 0.15)</span>
              <span>=</span>
              <strong className="text-[#102A43] text-sm bg-white px-2 py-0.5 rounded border border-slate-300 font-black">
                {totalWeightedScore}
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* Dimension Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          const Icon = item.icon;
          const isExcluded = item.isExcluded;
          const score = item.data.score;
          const earnedContrib = isExcluded ? 0 : item.data.weightedScore;
          const maxContrib = (item.weightNum * 100).toFixed(1);

          return (
            <div
              key={item.id}
              className={`rounded-2xl border bg-white p-5 shadow-xs flex flex-col justify-between transition-all ${
                isExcluded
                  ? 'border-amber-200 bg-amber-50/15'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Top header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg border ${
                      isExcluded
                        ? 'bg-amber-50 border-amber-200 text-[#D97706]'
                        : 'bg-blue-50 border-blue-200 text-[#155EEF]'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#102A43] tracking-tight">{item.name}</h4>
                      <span className={`text-xs font-mono font-bold ${
                        isExcluded ? 'text-[#D97706]' : 'text-[#155EEF]'
                      }`}>
                        {item.weightLabel}
                      </span>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    {isExcluded ? (
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-50 text-[#D97706] border border-amber-200 font-bold block">
                        NOT DISCLOSED
                      </span>
                    ) : (
                      <>
                        <span className="text-lg font-black text-[#102A43]">{score}</span>
                        <span className="text-xs text-[#475569] block font-bold">/ 100</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Contribution */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs font-mono text-[#475569]">
                    <span className="font-semibold">{isExcluded ? 'Scoring Status' : 'Contribution to Total'}</span>
                    <span className="text-[#102A43] font-bold">
                      {isExcluded ? '0 pts (Excluded)' : `+${earnedContrib} / ${maxContrib} pts`}
                    </span>
                  </div>

                  <div className="h-2.5 w-full bg-[#F3F6FB] border border-slate-200/60 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getBarColor(score, isExcluded)} transition-all duration-700`}
                      style={{ width: isExcluded ? '0%' : `${score}%` }}
                    />
                  </div>
                </div>

                {/* Description & Rationale */}
                <p className="mt-3.5 text-xs text-[#475569] leading-relaxed">
                  {item.data.rationale}
                </p>

                {/* Strengths */}
                {item.data.strengths && item.data.strengths.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#059669] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" /> Validated Strengths
                    </span>
                    <ul className="space-y-1">
                      {item.data.strengths.slice(0, 3).map((str, sIdx) => (
                        <li key={sIdx} className="text-xs text-[#102A43] flex items-start gap-1.5 leading-snug font-medium">
                          <span className="text-[#059669] font-bold">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Gaps */}
                {item.data.gaps && item.data.gaps.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D97706] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-[#D97706]" /> Identified Notes & Gaps
                    </span>
                    <ul className="space-y-1">
                      {item.data.gaps.slice(0, 3).map((gap, gIdx) => (
                        <li key={gIdx} className="text-xs text-[#475569] flex items-start gap-1.5 leading-snug">
                          <span className="text-[#D97706] font-bold">•</span>
                          <span>{gap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
