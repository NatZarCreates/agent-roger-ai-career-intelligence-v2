import React from 'react';
import { ShieldCheck, RefreshCw, SlidersHorizontal, BookOpen } from 'lucide-react';
import { SAMPLE_PRESETS, SamplePreset } from '../data/sampleData';

interface HeaderProps {
  onSelectPreset: (preset: SamplePreset) => void;
  onOpenPreferences: () => void;
  onReset: () => void;
  activePresetId?: string;
  hasReport: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onSelectPreset,
  onOpenPreferences,
  onReset,
  activePresetId,
  hasReport,
}) => {
  return (
    <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#155EEF] flex items-center justify-center shadow-xs text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-[#102A43] flex items-center gap-2">
                Agent Roger <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-[#155EEF] border border-blue-200 font-mono font-bold">v2.0</span>
              </h1>
              <span className="hidden sm:inline-block text-xs text-[#475569] font-normal">| AI Career Intelligence</span>
            </div>
            <p className="text-xs text-[#475569]">Evidence-based qualification evaluation & explainable weighted fit</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Preset Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#F3F6FB] border border-slate-200 rounded-lg p-1">
            <span className="text-xs text-[#475569] px-2 flex items-center gap-1 font-bold">
              <BookOpen className="w-3.5 h-3.5 text-[#0891B2]" />
              <span>Presets:</span>
            </span>
            {SAMPLE_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectPreset(preset)}
                  className={`text-xs px-2.5 py-1.5 rounded-md font-bold transition-all ${
                    isSelected
                      ? 'bg-[#155EEF] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#102A43] hover:bg-slate-100'
                  }`}
                  title={`${preset.name} (${preset.expectedScore})`}
                >
                  {preset.id === 'sample-ai-staff-strong' && 'Staff AI (86)'}
                  {preset.id === 'sample-stretch-principal' && 'Principal Stretch (72)'}
                  {preset.id === 'sample-pivot-mismatch' && 'MLOps Pivot (44)'}
                </button>
              );
            })}
          </div>

          {/* Preferences Button */}
          <button
            onClick={onOpenPreferences}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#102A43] shadow-2xs transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#475569]" />
            <span>Preferences</span>
          </button>

          {/* Reset Button */}
          {hasReport && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#475569] hover:text-[#102A43] shadow-2xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#475569]" />
              <span>New Analysis</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
