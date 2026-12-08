import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    if (isOpen) {
      setFormData(preferences);
      setCustomGoal('');
    }
  }, [isOpen, preferences]);

  if (!isOpen) return null;

  const safeCareerGoals = Array.isArray(formData.careerGoals) ? formData.careerGoals : [];

  const handleAddGoal = (goalToAdd: string) => {
    const trimmed = goalToAdd.trim();
    if (trimmed && !safeCareerGoals.includes(trimmed)) {
      setFormData({
        ...formData,
        careerGoals: [...safeCareerGoals, trimmed],
      });
      setCustomGoal('');
    }
  };

  const handleRemoveGoal = (goalToRemove: string) => {
    setFormData({
      ...formData,
      careerGoals: safeCareerGoals.filter((g) => g !== goalToRemove),
    });
  };

  const clampSalary = (value: number) =>
    Number.isFinite(value) ? Math.min(10000000, Math.max(0, Math.round(value))) : 0;

  const handleSave = () => {
    const safeMin = clampSalary(formData.minSalary);
    const safeTarget = Math.max(safeMin, clampSalary(formData.targetSalary));
    onSave({
      ...formData,
      minSalary: safeMin,
      targetSalary: safeTarget,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1822]/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-[#E5E2D9] w-full max-w-2xl rounded-2xl shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E5E2D9] flex items-center justify-between bg-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#EAF1F8] border border-[#C5D7EA] text-[#255A92]">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A2736]">Career Alignment Preferences</h2>
              <p className="text-xs text-[#52606D]">Configures compensation, location, and career advancement evaluation factors</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52606D] hover:text-[#1A2736] hover:bg-[#ECE9E1] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm custom-scrollbar">
          {/* Compensation Requirements */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1A2736] flex items-center gap-2 text-xs uppercase tracking-wider">
              <DollarSign className="w-4 h-4 text-[#235342]" />
              Compensation Parameters (15% Weight in Fit Score)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1A2736] mb-1">
                  Target Base Salary ({formData.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-[#52606D] font-mono">$</span>
                  <input
                    type="number"
                    min={0}
                    max={10000000}
                    value={formData.targetSalary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        targetSalary: clampSalary(Number(e.target.value)),
                      })
                    }
                    className="ar-input pl-8 pr-3 py-2 font-mono text-sm font-semibold"
                    placeholder="185000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A2736] mb-1">
                  Hard Minimum Salary ({formData.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-[#52606D] font-mono">$</span>
                  <input
                    type="number"
                    min={0}
                    max={10000000}
                    value={formData.minSalary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minSalary: clampSalary(Number(e.target.value)),
                      })
                    }
                    className="ar-input pl-8 pr-3 py-2 font-mono text-sm font-semibold"
                    placeholder="160000"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A2736] mb-1">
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
                        ? 'border-[#255A92] bg-[#EAF1F8]/60 text-[#1A2736] ring-1 ring-[#255A92]/25'
                        : 'border-[#E5E2D9] bg-[#FAF8F4] hover:bg-[#ECE9E1] text-[#52606D]'
                    }`}
                  >
                    <div className="font-bold text-xs text-[#1A2736]">{item.label}</div>
                    <div className="text-xs text-[#52606D] mt-0.5 leading-snug">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Work Arrangement & Location */}
          <div className="space-y-3 pt-4 border-t border-[#E5E2D9]">
            <h3 className="font-bold text-[#1A2736] flex items-center gap-2 text-xs uppercase tracking-wider font-mono">
              <MapPin className="w-4 h-4 text-[#255A92]" />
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
                      ? 'border-[#255A92] bg-[#255A92] text-white'
                      : 'border-[#E5E2D9] bg-[#FAF8F4] hover:bg-[#ECE9E1] text-[#52606D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A2736] mb-1">
                Target Locations / Jurisdictions
              </label>
              <input
                type="text"
                value={formData.targetLocations}
                onChange={(e) => setFormData({ ...formData, targetLocations: e.target.value })}
                className="ar-input py-2 text-xs font-semibold"
                placeholder="e.g. San Francisco, New York, or Remote (US/Canada)"
              />
            </div>
          </div>

          {/* Seniority & Career Goals */}
          <div className="space-y-3 pt-4 border-t border-[#E5E2D9]">
            <h3 className="font-bold text-[#1A2736] flex items-center gap-2 text-xs uppercase tracking-wider font-mono">
              <Target className="w-4 h-4 text-[#255A92]" />
              Career Advancement Goals (15% Weight in Fit Score)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1A2736] mb-1">
                  Current Professional Level
                </label>
                <select
                  value={formData.currentLevel}
                  onChange={(e) => setFormData({ ...formData, currentLevel: e.target.value })}
                  className="ar-input bg-white py-2 text-xs font-bold"
                >
                  <option value="Junior / Associate">Junior / Associate (0-2 yrs)</option>
                  <option value="Mid-Level Software Engineer">Mid-Level (2-5 yrs)</option>
                  <option value="Senior Software Engineer (L5)">Senior (5-8 yrs)</option>
                  <option value="Staff / Lead Software Engineer (L6)">Staff / Tech Lead (8-11 yrs)</option>
                  <option value="Principal / Director / Architect (L7+)">Principal / Director (12+ yrs)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A2736] mb-1">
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
                    className="ar-input flex-1 py-1.5 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddGoal(customGoal)}
                    className="px-3 py-1.5 bg-[#FAF8F4] hover:bg-[#255A92] hover:text-white text-[#1A2736] text-xs font-bold rounded-lg flex items-center gap-1 border border-[#E5E2D9] transition-all cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Active Goals Chips */}
            <div>
              <div className="text-xs font-bold text-[#1A2736] mb-2">Selected Objectives:</div>
              <div className="flex flex-wrap gap-2">
                {safeCareerGoals.map((goal) => (
                  <span
                    key={goal}
                    className="ar-badge ar-badge-positive"
                  >
                    <span>{goal}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGoal(goal)}
                      className="hover:text-[#1A2736] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Common Suggestions */}
            <div>
              <div className="text-xs text-[#52606D] mb-1.5 font-semibold">Quick add common goals:</div>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_GOALS.filter((g) => !safeCareerGoals.includes(g)).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleAddGoal(g)}
                    className="text-xs px-2.5 py-1 rounded-md bg-[#FAF8F4] hover:bg-[#EAF1F8] border border-[#E5E2D9] text-[#1A2736] font-medium transition-colors cursor-pointer"
                  >
                    + {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#E5E2D9] flex items-center justify-end gap-3 bg-[#FAF8F4]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-bold text-[#52606D] hover:text-[#1A2736] hover:bg-[#ECE9E1] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="ar-btn-primary px-4 py-2 text-xs font-bold"
          >
            <Check className="w-4 h-4" />
            Apply Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
