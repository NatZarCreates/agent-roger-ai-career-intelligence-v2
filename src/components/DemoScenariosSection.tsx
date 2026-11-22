import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Info,
} from 'lucide-react';
import { SAMPLE_PRESETS, SamplePreset } from '../data/sampleData';

interface DemoScenariosSectionProps {
  onSelectPreset: (preset: SamplePreset) => void;
  activePresetId?: string;
  defaultExpanded?: boolean;
  onPresetLoaded?: () => void;
}

export const DemoScenariosSection: React.FC<DemoScenariosSectionProps> = ({
  onSelectPreset,
  activePresetId,
  defaultExpanded = false,
  onPresetLoaded,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const getPresetMeta = (presetId: string) => {
    switch (presetId) {
      case 'sample-ai-staff-strong':
        return { label: 'Strong Match', textClass: 'text-[#059669]' };
      case 'sample-stretch-principal':
        return { label: 'Competitive Stretch', textClass: 'text-[#0052FF]' };
      case 'sample-pivot-mismatch':
      default:
        return { label: 'Career Pivot / Gaps', textClass: 'text-[#D97706]' };
    }
  };

  const handleSelect = (preset: SamplePreset) => {
    onSelectPreset(preset);
    if (onPresetLoaded) {
      onPresetLoaded();
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-colors">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full px-6 py-4 sm:py-5 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer select-none"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#F0F5FF] text-[#0052FF] flex items-center justify-center shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-sm sm:text-base font-bold text-[#0B192C] tracking-tight">
                Demo &amp; Test Scenarios
              </h3>
              <span className="text-xs text-[#64748B]">· 3 calibrated benchmark profiles</span>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
              Try a pre-configured resume and job description without uploading your own file
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-4">
          <span className="text-xs sm:text-sm font-semibold text-[#0052FF] hidden sm:inline whitespace-nowrap">
            {isExpanded ? 'Hide' : 'Explore Scenarios'}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#0052FF]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-6 pb-6 pt-4 border-t border-slate-100 bg-[#F8FAFC]/60 space-y-5">
          <div className="text-xs sm:text-sm text-[#475569] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#0052FF] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#0B192C] font-semibold">Benchmark reference only:</strong>{' '}
              Selecting a scenario pre-fills the Target Job Audit inputs so you can test the engine. Reference targets (86, 72, 44) are not displayed as your actual results until you run an analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SAMPLE_PRESETS.map((preset) => {
              const meta = getPresetMeta(preset.id);
              const isSelected = activePresetId === preset.id;

              return (
                <div
                  key={preset.id}
                  className={`p-5 rounded-2xl border bg-white flex flex-col justify-between gap-4 transition-colors ${
                    isSelected
                      ? 'border-[#0052FF] bg-[#FAFBFD]'
                      : 'border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#475569]">
                        Target {preset.expectedScore}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-[#0B192C] leading-snug">
                        {preset.jobTitle}
                      </h4>
                      <p className="text-xs text-[#64748B] mt-1">
                        {preset.companyName} · {preset.candidateName}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-3">
                      {preset.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelect(preset)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0052FF] text-white hover:bg-[#0041CC]'
                        : 'bg-[#F8FAFC] hover:bg-[#0052FF] hover:text-white text-[#0B192C] border border-slate-200 hover:border-[#0052FF]'
                    }`}
                  >
                    <span>{isSelected ? 'Reload Scenario' : 'Load Scenario'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
