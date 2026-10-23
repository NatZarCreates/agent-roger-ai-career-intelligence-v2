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
  HelpCircle,
  AlertTriangle,
  Info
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
    if (excluded) return 'from-slate-700 to-slate-800';
    if (score >= 85) return 'from-emerald-500 to-teal-400';
    if (score >= 70) return 'from-cyan-500 to-blue-500';
    if (score >= 55) return 'from-amber-500 to-yellow-400';
    return 'from-rose-500 to-red-400';
  };

  return (
    <div id="dimension-breakdown" className="space-y-6">
      {/* Header with Formula Explanation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white tracking-tight">
                Explainable Weighted Fit Dimensions
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isCompExcluded
                ? 'Provisional 4-dimension evaluation with redistributed proportional weights (Compensation excluded)'
                : 'Transparent, programmatic scoring across 5 core career intelligence pillars'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isProvisionalScore && (
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-950/80 border border-amber-800/80 text-amber-300 font-mono flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                Provisional Fit
              </span>
            )}
            <div className="px-3.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300">
              Total Score: <strong>{totalWeightedScore} / 100</strong>
            </div>
          </div>
        </div>

        {/* Mathematical Formula Callout */}
        <div className="mt-4 p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 text-xs text-slate-300 font-mono overflow-x-auto space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] text-slate-400 font-sans font-medium flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isCompExcluded ? 'Provisional Redistributed Formula:' : 'Standard Approved Formula:'}</span>
            </div>
            {isCompExcluded && (
              <span className="text-[10px] text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/80 font-sans">
                Weights scaled from 85% base to 100% total
              </span>
            )}
          </div>

          {isCompExcluded ? (
            <div className="flex items-center gap-2 whitespace-nowrap text-slate-300 text-xs">
              <span>Score =</span>
              <span className="text-cyan-300">({dimensions.technicalCompetency.score} × 30/85)</span>
              <span>+</span>
              <span className="text-indigo-300">({dimensions.demonstratedScopeAndImpact.score} × 25/85)</span>
              <span>+</span>
              <span className="text-sky-300">({dimensions.transferableSkills.score} × 15/85)</span>
              <span>+</span>
              <span className="text-purple-300">({dimensions.careerAdvancement.score} × 15/85)</span>
              <span>+</span>
              <span className="text-slate-500 line-through">Comp [Excluded]</span>
              <span>=</span>
              <strong className="text-white text-sm bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                {totalWeightedScore}
              </strong>
            </div>
          ) : (
            <div className="flex items-center gap-2 whitespace-nowrap text-slate-300 text-xs">
              <span>Score =</span>
              <span className="text-cyan-300">({dimensions.technicalCompetency.score} × 0.30)</span>
              <span>+</span>
              <span className="text-indigo-300">({dimensions.demonstratedScopeAndImpact.score} × 0.25)</span>
              <span>+</span>
              <span className="text-sky-300">({dimensions.transferableSkills.score} × 0.15)</span>
              <span>+</span>
              <span className="text-emerald-300">({dimensions.compensationAlignment.score} × 0.15)</span>
              <span>+</span>
              <span className="text-purple-300">({dimensions.careerAdvancement.score} × 0.15)</span>
              <span>=</span>
              <strong className="text-white text-sm bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                {totalWeightedScore}
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* Dimension Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, idx) => {
          const Icon = item.icon;
          const isExcluded = item.isExcluded;
          const score = item.data.score;
          const earnedContrib = isExcluded ? 0 : item.data.weightedScore;
          const maxContrib = (item.weightNum * 100).toFixed(1);

          return (
            <div
              key={item.id}
              className={`rounded-2xl border bg-slate-900/90 p-5 shadow-lg flex flex-col justify-between transition-all ${
                isExcluded
                  ? 'border-amber-900/40 bg-slate-950/80'
                  : 'border-slate-800 hover:border-slate-700'
              } ${idx === 0 && !isExcluded ? 'md:col-span-2 lg:col-span-1 ring-1 ring-cyan-500/20' : ''}`}
            >
              <div>
                {/* Top header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl border ${
                      isExcluded
                        ? 'bg-amber-950/40 border-amber-900/60 text-amber-400'
                        : 'bg-slate-950 border-slate-800 text-cyan-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white tracking-tight">{item.name}</h4>
                      <span className={`text-[11px] font-mono font-medium ${
                        isExcluded ? 'text-amber-400' : 'text-cyan-400'
                      }`}>
                        {item.weightLabel}
                      </span>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    {isExcluded ? (
                      <span className="text-xs px-2 py-1 rounded bg-amber-950/80 text-amber-300 border border-amber-800/80 font-bold block">
                        NOT DISCLOSED
                      </span>
                    ) : (
                      <>
                        <span className="text-lg font-extrabold text-white">{score}</span>
                        <span className="text-[10px] text-slate-500 block">/ 100</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Contribution */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>{isExcluded ? 'Scoring Status' : 'Contribution to Total'}</span>
                    <span className="text-slate-200 font-bold">
                      {isExcluded ? '0 pts (Excluded)' : `+${earnedContrib} / ${maxContrib} pts`}
                    </span>
                  </div>

                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${getBarColor(score, isExcluded)} transition-all duration-700`}
                      style={{ width: isExcluded ? '0%' : `${score}%` }}
                    />
                  </div>
                </div>

                {/* Description & Rationale */}
                <p className="mt-3.5 text-xs text-slate-300 leading-relaxed">
                  {item.data.rationale}
                </p>

                {/* Strengths */}
                {item.data.strengths && item.data.strengths.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-800/80 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Validated Strengths
                    </span>
                    <ul className="space-y-1">
                      {item.data.strengths.slice(0, 3).map((str, sIdx) => (
                        <li key={sIdx} className="text-[11px] text-slate-300 flex items-start gap-1.5 leading-snug">
                          <span className="text-emerald-400 font-mono">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Gaps */}
                {item.data.gaps && item.data.gaps.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800/60 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Identified Notes & Gaps
                    </span>
                    <ul className="space-y-1">
                      {item.data.gaps.slice(0, 3).map((gap, gIdx) => (
                        <li key={gIdx} className="text-[11px] text-slate-400 flex items-start gap-1.5 leading-snug">
                          <span className="text-amber-400 font-mono">•</span>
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
