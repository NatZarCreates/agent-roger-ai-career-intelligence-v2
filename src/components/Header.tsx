import React from 'react';
import { ShieldCheck, Sparkles, RefreshCw, FileText, SlidersHorizontal, BookOpen } from 'lucide-react';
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
    <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-900/20 ring-1 ring-cyan-400/30">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Agent Roger <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono font-medium">v2.0</span>
              </h1>
              <span className="hidden sm:inline-block text-xs text-slate-400 font-normal">| AI Career Intelligence</span>
            </div>
            <p className="text-xs text-slate-400">Evidence-based qualification evaluation & explainable weighted fit</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Preset Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg p-1">
            <span className="text-xs text-slate-400 px-2 flex items-center gap-1 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>Presets:</span>
            </span>
            {SAMPLE_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => onSelectPreset(preset)}
                  className={`text-xs px-2.5 py-1.5 rounded-md font-medium transition-all ${
                    isSelected
                      ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-900/40'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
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
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-200 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Preferences</span>
          </button>

          {/* Reset Button */}
          {hasReport && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span>New Analysis</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
