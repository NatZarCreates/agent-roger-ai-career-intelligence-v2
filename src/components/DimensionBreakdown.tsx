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

const EMPTY_DIM: DimensionScore = {
  score: 0,
  weight: 0,
  weightedScore: 0,
  rationale: '',
  strengths: [],
  gaps: [],
};

export const DimensionBreakdown: React.FC<DimensionBreakdownProps> = ({ report }) => {
  const totalWeightedScore = report.totalWeightedScore ?? 0;
  const isProvisionalScore = report.isProvisionalScore;
  const rawDims = report.dimensions || ({} as CareerIntelligenceReport['dimensions']);
  const tech = rawDims.technicalCompetency || { ...EMPTY_DIM, weight: 0.3 };
  const scope = rawDims.demonstratedScopeAndImpact || { ...EMPTY_DIM, weight: 0.25 };
  const transfer = rawDims.transferableSkills || { ...EMPTY_DIM, weight: 0.15 };
  const comp = rawDims.compensationAlignment || { ...EMPTY_DIM, weight: 0.15 };
  const careerAdv = rawDims.careerAdvancement || { ...EMPTY_DIM, weight: 0.15 };

  const isCompExcluded = !report.compensationDisclosed || Boolean(comp.isExcluded);

  const items: DimensionItem[] = [
    {
      id: 'technicalCompetency',
      name: 'Core Skills & Tools',
      weightLabel: isCompExcluded ? '35% of Score' : '30% of Score',
      weightNum: tech.weight ?? 0.3,
      icon: Cpu,
      description: 'Hands-on skills, tools, software, and job-specific knowledge.',
      data: tech,
    },
    {
      id: 'demonstratedScopeAndImpact',
      name: 'Experience & Impact',
      weightLabel: isCompExcluded ? '29% of Score' : '25% of Score',
      weightNum: scope.weight ?? 0.25,
      icon: TrendingUp,
      description: 'Real results, project ownership, leadership, and scale of your work.',
      data: scope,
    },
    {
      id: 'transferableSkills',
      name: 'Transferable Skills',
      weightLabel: isCompExcluded ? '18% of Score' : '15% of Score',
      weightNum: transfer.weight ?? 0.15,
      icon: Shuffle,
      description: 'Adaptable strengths like communication, problem solving, and related experience.',
      data: transfer,
    },
    {
      id: 'compensationAlignment',
      name: 'Pay & Expectations',
      weightLabel: isCompExcluded ? 'Pay Not Listed' : '15% of Score',
      weightNum: comp.weight ?? 0.15,
      icon: DollarSign,
      description: 'How the listed pay range lines up with your target salary.',
      data: comp,
      isExcluded: isCompExcluded,
    },
    {
      id: 'careerAdvancement',
      name: 'Career Growth Fit',
      weightLabel: isCompExcluded ? '18% of Score' : '15% of Score',
      weightNum: careerAdv.weight ?? 0.15,
      icon: Compass,
      description: 'Whether this role is a natural step forward for your career path.',
      data: careerAdv,
    },
  ];

  const getBarColor = (score: number, excluded?: boolean) => {
    if (excluded) return 'bg-[#D2CDC0]';
    if (score >= 85) return 'bg-[#235342]';
    if (score >= 70) return 'bg-[#255A92]';
    if (score >= 55) return 'bg-[#A66B20]';
    return 'bg-[#B43C3C]';
  };

  return (
    <div id="dimension-breakdown" className="space-y-6">
      {/* Header with Plain-English Score Explanation */}
      <div className="ar-card rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5E2D9]">
          <div>
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#255A92]" />
              <h3 className="text-base font-bold text-[#1A2736] tracking-tight">
                How Your Score Was Calculated
              </h3>
            </div>
            <p className="text-xs text-[#52606D] mt-0.5 font-normal">
              {isCompExcluded
                ? 'Since this job didn’t list pay, your score is calculated across the 4 areas below.'
                : 'Your overall match score broken down into 5 clear areas.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isProvisionalScore && (
              <span className="ar-badge ar-badge-caution font-mono">
                <AlertTriangle className="w-3 h-3 text-[#A66B20]" />
                Provisional Score
              </span>
            )}
            <div className="px-3.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E5E2D9] text-xs font-mono text-[#1A2736]">
              Total Match: <strong className="text-[#255A92] font-bold">{totalWeightedScore} / 100</strong>
            </div>
          </div>
        </div>

        {/* Simple Calculation Summary */}
        <div className="mt-4 p-3.5 bg-[#FAF8F4] rounded-xl border border-[#E5E2D9] text-xs text-[#1A2736] font-mono overflow-x-auto custom-scrollbar-subtle space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] text-[#52606D] font-sans font-bold flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-[#255A92]" />
              <span>{isCompExcluded ? 'Score Breakdown (Pay Excluded):' : 'Score Breakdown:'}</span>
            </div>
            {isCompExcluded && (
              <span className="text-[10px] text-[#A66B20] bg-[#FBF5EB] px-2 py-0.5 rounded border border-[#E9D6B6] font-sans font-bold">
                Rebalanced across 4 areas
              </span>
            )}
          </div>

          {isCompExcluded ? (
            <div className="flex items-center gap-2 whitespace-nowrap text-[#1A2736] text-xs">
              <span className="font-bold">Score =</span>
              <span className="text-[#255A92] font-bold">({tech.score ?? 0} × 30/85)</span>
              <span>+</span>
              <span className="text-[#1A2736] font-bold">({scope.score ?? 0} × 25/85)</span>
              <span>+</span>
              <span className="text-[#235342] font-bold">({transfer.score ?? 0} × 15/85)</span>
              <span>+</span>
              <span className="text-[#7A633E] font-bold">({careerAdv.score ?? 0} × 15/85)</span>
              <span>+</span>
              <span className="text-[#52606D] line-through font-medium">Comp [Excluded]</span>
              <span>=</span>
              <strong className="text-[#1A2736] text-sm bg-white px-2 py-0.5 rounded border border-[#D2CDC0] font-black">
                {totalWeightedScore}
              </strong>
            </div>
          ) : (
            <div className="flex items-center gap-2 whitespace-nowrap text-[#1A2736] text-xs">
              <span className="font-bold">Score =</span>
              <span className="text-[#255A92] font-bold">({tech.score ?? 0} × 0.30)</span>
              <span>+</span>
              <span className="text-[#1A2736] font-bold">({scope.score ?? 0} × 0.25)</span>
              <span>+</span>
              <span className="text-[#235342] font-bold">({transfer.score ?? 0} × 0.15)</span>
              <span>+</span>
              <span className="text-[#A66B20] font-bold">({comp.score ?? 0} × 0.15)</span>
              <span>+</span>
              <span className="text-[#7A633E] font-bold">({careerAdv.score ?? 0} × 0.15)</span>
              <span>=</span>
              <strong className="text-[#1A2736] text-sm bg-white px-2 py-0.5 rounded border border-[#D2CDC0] font-black">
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
              className={`ar-card rounded-2xl p-5 flex flex-col justify-between transition-all ${
                isExcluded
                  ? 'border-[#E9D6B6] bg-[#FBF5EB]/40'
                  : 'hover:border-[#D2CDC0]'
              }`}
            >
              <div>
                {/* Top header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg border ${
                      isExcluded
                        ? 'bg-[#FBF5EB] border-[#E9D6B6] text-[#A66B20]'
                        : 'bg-[#EAF1F8] border-[#C5D7EA] text-[#255A92]'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#1A2736] tracking-tight">{item.name}</h4>
                      <span className={`text-xs font-mono font-bold ${
                        isExcluded ? 'text-[#A66B20]' : 'text-[#255A92]'
                      }`}>
                        {item.weightLabel}
                      </span>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    {isExcluded ? (
                      <span className="text-xs px-2 py-0.5 rounded bg-[#FBF5EB] text-[#A66B20] border border-[#E9D6B6] font-bold block">
                        NOT LISTED
                      </span>
                    ) : (
                      <>
                        <span className="text-lg font-black text-[#1A2736]">{score}</span>
                        <span className="text-xs text-[#52606D] block font-bold">/ 100</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Contribution */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs font-mono text-[#52606D]">
                    <span className="font-semibold">{isExcluded ? 'Status' : 'Points Earned'}</span>
                    <span className="text-[#1A2736] font-bold">
                      {isExcluded ? 'Not counted' : `+${earnedContrib} / ${maxContrib} pts`}
                    </span>
                  </div>

                  <div className="h-2.5 w-full bg-[#ECE9E1] border border-[#E5E2D9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getBarColor(score, isExcluded)} transition-all duration-700`}
                      style={{ width: isExcluded ? '0%' : `${score}%` }}
                    />
                  </div>
                </div>

                {/* Description & Rationale */}
                <p className="mt-3.5 text-xs text-[#52606D] leading-relaxed">
                  {item.data.rationale}
                </p>

                {/* Strengths */}
                {item.data.strengths && item.data.strengths.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-[#E5E2D9] space-y-1.5">
                    <span className="text-xs font-bold text-[#235342] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#235342]" /> What You Have
                    </span>
                    <ul className="space-y-1">
                      {item.data.strengths.slice(0, 3).map((str, sIdx) => (
                        <li key={sIdx} className="text-xs text-[#1A2736] flex items-start gap-1.5 leading-snug font-medium">
                          <span className="text-[#235342] font-bold">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Gaps */}
                {item.data.gaps && item.data.gaps.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#E5E2D9] space-y-1.5">
                    <span className="text-xs font-bold text-[#A66B20] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-[#A66B20]" /> Notes &amp; Gaps
                    </span>
                    <ul className="space-y-1">
                      {item.data.gaps.slice(0, 3).map((gap, gIdx) => (
                        <li key={gIdx} className="text-xs text-[#52606D] flex items-start gap-1.5 leading-snug">
                          <span className="text-[#A66B20] font-bold">•</span>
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
