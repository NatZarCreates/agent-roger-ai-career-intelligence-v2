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
        return { label: 'Strong Match', textClass: 'text-[#235342]' };
      case 'sample-stretch-principal':
        return { label: 'Competitive Stretch', textClass: 'text-[#255A92]' };
      case 'sample-pivot-mismatch':
      default:
        return { label: 'Career Pivot / Gaps', textClass: 'text-[#A66B20]' };
    }
  };

  const handleSelect = (preset: SamplePreset) => {
    onSelectPreset(preset);
    if (onPresetLoaded) {
      onPresetLoaded();
    }
  };

  return (
    <div className="ar-card overflow-hidden transition-colors">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full px-6 py-4 sm:py-5 flex items-center justify-between text-left hover:bg-[#FAF8F4] transition-colors cursor-pointer select-none"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#EAF1F8] text-[#255A92] flex items-center justify-center shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="text-sm sm:text-base font-bold text-[#1A2736] tracking-tight">
                Try a sample resume &amp; job
              </h3>
              <span className="text-xs text-[#52606D]">· 3 quick examples</span>
            </div>
            <p className="text-xs sm:text-sm text-[#52606D] mt-0.5">
              Want to see how it works first? Load an example resume and job post in one click.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-4">
          <span className="text-xs sm:text-sm font-semibold text-[#255A92] hidden sm:inline whitespace-nowrap">
            {isExpanded ? 'Hide' : 'Show Examples'}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#255A92]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#52606D]" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-6 pb-6 pt-4 border-t border-[#E5E2D9] bg-[#FAF8F4]/70 space-y-5">
          <div className="text-xs sm:text-sm text-[#52606D] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#255A92] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Picking an example below pre-fills the resume and job posting boxes so you can test the matcher right away before uploading your own.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SAMPLE_PRESETS.map((preset) => {
              const meta = getPresetMeta(preset.id);
              const isSelected = activePresetId === preset.id;

              return (
                <div
                  key={preset.id}
                  className={`p-5 rounded-xl border bg-white flex flex-col justify-between gap-4 transition-colors ${
                    isSelected
                      ? 'border-[#255A92] bg-[#FAF8F4]'
                      : 'border-[#E5E2D9] hover:border-[#D2CDC0]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#52606D]">
                        ~{preset.expectedScore}% match
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-[#1A2736] leading-snug">
                        {preset.jobTitle}
                      </h4>
                      <p className="text-xs text-[#52606D] mt-1">
                        {preset.companyName} · {preset.candidateName}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#52606D] leading-relaxed line-clamp-3">
                      {preset.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelect(preset)}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#255A92] text-white hover:bg-[#1C4570]'
                        : 'bg-[#FAF8F4] hover:bg-[#255A92] hover:text-white text-[#1A2736] border border-[#E5E2D9] hover:border-[#255A92]'
                    }`}
                  >
                    <span>{isSelected ? 'Reload Example' : 'Use This Example'}</span>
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
