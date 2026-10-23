import React, { useState } from 'react';
import { X, SlidersHorizontal, Check, Plus, DollarSign, MapPin, Target, Briefcase } from 'lucide-react';
import { CareerPreferences } from '../types/career';

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: CareerPreferences;
  onSave: (preferences: CareerPreferences) => void;
}

const COMMON_GOALS = [
  'Staff / Principal Architecture',
  'Lead GenAI & ML Platform Engineering',
  'Scale High-Throughput Microservices',
  'Engineering People Management',
  'Cross-Functional Technical Strategy',
  'Equity Upside / High Growth Startup',
  'Work-Life Balance & Sustainable Pace',
  'Domain Transition / Modern Tech Stack',
];

export const PreferencesModal: React.FC<PreferencesModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onSave,
}) => {
  const [formData, setFormData] = useState<CareerPreferences>(preferences);
  const [customGoal, setCustomGoal] = useState('');

  if (!isOpen) return null;

  const handleAddGoal = (goalToAdd: string) => {
    const trimmed = goalToAdd.trim();
    if (trimmed && !formData.careerGoals.includes(trimmed)) {
      setFormData({
        ...formData,
        careerGoals: [...formData.careerGoals, trimmed],
      });
      setCustomGoal('');
    }
  };

  const handleRemoveGoal = (goalToRemove: string) => {
    setFormData({
      ...formData,
      careerGoals: formData.careerGoals.filter((g) => g !== goalToRemove),
    });
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Career Alignment Preferences</h2>
              <p className="text-xs text-slate-400">Configures compensation, location, and career advancement evaluation factors</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Compensation Requirements */}
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-400">
              <DollarSign className="w-4 h-4" />
              Compensation Parameters (15% Weight in Fit Score)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Target Base Salary ({formData.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-mono">$</span>
                  <input
                    type="number"
                    value={formData.targetSalary}
                    onChange={(e) => setFormData({ ...formData, targetSalary: Number(e.target.value) })}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-cyan-500"
                    placeholder="185000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Hard Minimum Salary ({formData.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-mono">$</span>
                  <input
                    type="number"
                    value={formData.minSalary}
                    onChange={(e) => setFormData({ ...formData, minSalary: Number(e.target.value) })}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-cyan-500"
                    placeholder="160000"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Compensation Flexibility Strategy
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { value: 'strict', label: 'Strict Minimum', desc: 'No concessions below floor' },
                  { value: 'moderate', label: 'Moderate', desc: 'Negotiable for right role' },
                  { value: 'highly_flexible', label: 'Highly Flexible', desc: 'Open to learning / title' },
                  { value: 'equity_leaning', label: 'Equity Leaning', desc: 'Accept lower base for high RSUs/options' },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, compensationFlexibility: item.value as any })}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      formData.compensationFlexibility === item.value
                        ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200 ring-1 ring-cyan-500/50'
                        : 'border-slate-800 bg-slate-950 hover:bg-slate-800/60 text-slate-400'
                    }`}
                  >
                    <div className="font-medium text-xs text-white">{item.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Work Arrangement & Location */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-400">
              <MapPin className="w-4 h-4" />
              Work Arrangement & Location
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { value: 'remote_only', label: 'Remote Only' },
                { value: 'hybrid', label: 'Hybrid' },
                { value: 'onsite', label: 'On-site' },
                { value: 'flexible', label: 'Flexible / Open' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, workLocationPreference: opt.value as any })}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium text-center transition-all ${
                    formData.workLocationPreference === opt.value
                      ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                      : 'border-slate-800 bg-slate-950 hover:bg-slate-800/60 text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Target Locations / Jurisdictions
              </label>
              <input
                type="text"
                value={formData.targetLocations}
                onChange={(e) => setFormData({ ...formData, targetLocations: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500"
                placeholder="e.g. San Francisco, New York, or Remote (US/Canada)"
              />
            </div>
          </div>

          {/* Seniority & Career Goals */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-400">
              <Target className="w-4 h-4" />
              Career Advancement Goals (15% Weight in Fit Score)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Current Professional Level
                </label>
                <select
                  value={formData.currentLevel}
                  onChange={(e) => setFormData({ ...formData, currentLevel: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="Junior / Associate">Junior / Associate (0-2 yrs)</option>
                  <option value="Mid-Level Software Engineer">Mid-Level (2-5 yrs)</option>
                  <option value="Senior Software Engineer (L5)">Senior (5-8 yrs)</option>
                  <option value="Staff / Lead Software Engineer (L6)">Staff / Tech Lead (8-11 yrs)</option>
                  <option value="Principal / Director / Architect (L7+)">Principal / Director (12+ yrs)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Add Custom Career Objective
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customGoal}
                    onChange={(e) => setCustomGoal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGoal(customGoal);
                      }
                    }}
                    placeholder="e.g. Lead GPU cluster scaling"
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddGoal(customGoal)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Active Goals Chips */}
            <div>
              <div className="text-xs font-medium text-slate-400 mb-2">Selected Objectives:</div>
              <div className="flex flex-wrap gap-2">
                {formData.careerGoals.map((goal) => (
                  <span
                    key={goal}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-cyan-950/70 border border-cyan-800 text-cyan-300"
                  >
                    <span>{goal}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGoal(goal)}
                      className="hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Common Suggestions */}
            <div>
              <div className="text-xs text-slate-500 mb-1.5">Quick add common goals:</div>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_GOALS.filter((g) => !formData.careerGoals.includes(g)).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleAddGoal(g)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    + {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-end gap-3 bg-slate-950/60">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-900/30 transition-colors"
          >
            <Check className="w-4 h-4" />
            Apply Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
