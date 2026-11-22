import React, { useState } from 'react';
import { X, SlidersHorizontal, Check, Plus, DollarSign, MapPin, Target } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-[#F3F6FB]/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#155EEF]/10 border border-[#155EEF]/20 text-[#155EEF]">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#102A43]">Career Alignment Preferences</h2>
              <p className="text-xs text-[#475569]">Configures compensation, location, and career advancement evaluation factors</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm custom-scrollbar">
          {/* Compensation Requirements */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#102A43] flex items-center gap-2 text-xs uppercase tracking-wider">
              <DollarSign className="w-4 h-4 text-[#059669]" />
              Compensation Parameters (15% Weight in Fit Score)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#102A43] mb-1">
                  Target Base Salary ({formData.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-[#475569] font-mono">$</span>
                  <input
                    type="number"
                    value={formData.targetSalary}
                    onChange={(e) => setFormData({ ...formData, targetSalary: Number(e.target.value) })}
                    className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-[#102A43] font-mono text-sm focus:outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15 font-semibold"
                    placeholder="185000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#102A43] mb-1">
                  Hard Minimum Salary ({formData.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-[#475569] font-mono">$</span>
                  <input
                    type="number"
                    value={formData.minSalary}
                    onChange={(e) => setFormData({ ...formData, minSalary: Number(e.target.value) })}
                    className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-[#102A43] font-mono text-sm focus:outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15 font-semibold"
                    placeholder="160000"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#102A43] mb-1">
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
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      formData.compensationFlexibility === item.value
                        ? 'border-[#155EEF] bg-[#155EEF]/10 text-[#102A43] ring-1 ring-[#155EEF]/30'
                        : 'border-slate-200 bg-[#F3F6FB] hover:bg-slate-100 text-[#475569]'
                    }`}
                  >
                    <div className="font-bold text-xs text-[#102A43]">{item.label}</div>
                    <div className="text-xs text-[#475569] mt-0.5 leading-snug">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Work Arrangement & Location */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="font-bold text-[#102A43] flex items-center gap-2 text-xs uppercase tracking-wider font-mono">
              <MapPin className="w-4 h-4 text-[#0891B2]" />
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
                  className={`py-2 px-3 rounded-lg border text-xs font-bold text-center transition-all cursor-pointer ${
                    formData.workLocationPreference === opt.value
                      ? 'border-[#155EEF] bg-[#155EEF] text-white shadow-2xs'
                      : 'border-slate-200 bg-[#F3F6FB] hover:bg-slate-100 text-[#475569]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#102A43] mb-1">
                Target Locations / Jurisdictions
              </label>
              <input
                type="text"
                value={formData.targetLocations}
                onChange={(e) => setFormData({ ...formData, targetLocations: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[#102A43] text-xs focus:outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15 font-semibold"
                placeholder="e.g. San Francisco, New York, or Remote (US/Canada)"
              />
            </div>
          </div>

          {/* Seniority & Career Goals */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="font-bold text-[#102A43] flex items-center gap-2 text-xs uppercase tracking-wider font-mono">
              <Target className="w-4 h-4 text-[#155EEF]" />
              Career Advancement Goals (15% Weight in Fit Score)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#102A43] mb-1">
                  Current Professional Level
                </label>
                <select
                  value={formData.currentLevel}
                  onChange={(e) => setFormData({ ...formData, currentLevel: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[#102A43] text-xs focus:outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15 font-bold"
                >
                  <option value="Junior / Associate">Junior / Associate (0-2 yrs)</option>
                  <option value="Mid-Level Software Engineer">Mid-Level (2-5 yrs)</option>
                  <option value="Senior Software Engineer (L5)">Senior (5-8 yrs)</option>
                  <option value="Staff / Lead Software Engineer (L6)">Staff / Tech Lead (8-11 yrs)</option>
                  <option value="Principal / Director / Architect (L7+)">Principal / Director (12+ yrs)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#102A43] mb-1">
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
                    className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[#102A43] text-xs focus:outline-none focus:border-[#155EEF] font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddGoal(customGoal)}
                    className="px-3 py-1.5 bg-[#F3F6FB] hover:bg-[#155EEF] hover:text-white text-[#102A43] text-xs font-bold rounded-lg flex items-center gap-1 border border-slate-200 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Active Goals Chips */}
            <div>
              <div className="text-xs font-bold text-[#102A43] mb-2">Selected Objectives:</div>
              <div className="flex flex-wrap gap-2">
                {formData.careerGoals.map((goal) => (
                  <span
                    key={goal}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-blue-50 border border-blue-200 text-[#155EEF] font-bold"
                  >
                    <span>{goal}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGoal(goal)}
                      className="hover:text-blue-900 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Common Suggestions */}
            <div>
              <div className="text-xs text-[#475569] mb-1.5 font-semibold">Quick add common goals:</div>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_GOALS.filter((g) => !formData.careerGoals.includes(g)).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleAddGoal(g)}
                    className="text-xs px-2.5 py-1 rounded-md bg-[#F3F6FB] hover:bg-slate-200 border border-slate-200 text-[#102A43] font-medium transition-colors cursor-pointer"
                  >
                    + {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-end gap-3 bg-[#F3F6FB]/80">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-bold text-[#475569] hover:text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#155EEF] hover:bg-[#1048C6] text-white shadow-xs transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Apply Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
