import React, { useState, useEffect } from 'react';
import {
  X,
  Compass,
  Check,
  Plus,
  MapPin,
  Briefcase,
  Target,
  Sparkles,
  UserCheck,
  DollarSign,
} from 'lucide-react';
import {
  CAREER_FIELD_OPTIONS,
  CAREER_STAGE_LABELS,
  CareerPreferences,
  CareerStage,
} from '../types/career';

interface CareerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  interestedFields: string[];
  openToExploring: boolean;
  careerStage: CareerStage;
  targetRoleFocus: string;
  preferences: CareerPreferences;
  isSignedIn: boolean;
  isFirstTimeOnboarding?: boolean;
  onSave: (data: {
    interestedFields: string[];
    openToExploring: boolean;
    careerStage: CareerStage;
    targetRoleFocus: string;
    preferences: CareerPreferences;
  }) => Promise<void> | void;
}

export const CareerProfileModal: React.FC<CareerProfileModalProps> = ({
  isOpen,
  onClose,
  interestedFields,
  openToExploring,
  careerStage,
  targetRoleFocus,
  preferences,
  isSignedIn,
  isFirstTimeOnboarding = false,
  onSave,
}) => {
  const [selectedFields, setSelectedFields] = useState<string[]>(interestedFields);
  const [exploring, setExploring] = useState<boolean>(openToExploring);
  const [stage, setStage] = useState<CareerStage>(careerStage);
  const [roleFocus, setRoleFocus] = useState<string>(targetRoleFocus);
  const [customField, setCustomField] = useState('');
  const [prefs, setPrefs] = useState<CareerPreferences>(preferences);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedFields(interestedFields);
      setExploring(openToExploring);
      setStage(careerStage);
      setRoleFocus(targetRoleFocus);
      setPrefs(preferences);
    }
  }, [isOpen, interestedFields, openToExploring, careerStage, targetRoleFocus, preferences]);

  if (!isOpen) return null;

  const toggleField = (fieldLabel: string) => {
    if (selectedFields.includes(fieldLabel)) {
      setSelectedFields((prev) => prev.filter((f) => f !== fieldLabel));
    } else if (selectedFields.length < 15) {
      setSelectedFields((prev) => [...prev, fieldLabel]);
    }
  };

  const handleAddCustomField = () => {
    const trimmed = customField.trim().slice(0, 80);
    if (trimmed && !selectedFields.includes(trimmed) && selectedFields.length < 15) {
      setSelectedFields((prev) => [...prev, trimmed]);
      setCustomField('');
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      await onSave({
        interestedFields: selectedFields,
        openToExploring: exploring,
        careerStage: stage,
        targetRoleFocus: roleFocus.trim(),
        preferences: prefs,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-white flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B192C] tracking-tight">
                {isFirstTimeOnboarding
                  ? 'Welcome! Tailor Your Career Discovery'
                  : 'Customize Your Career Fields & Preferences'}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                Pick industries you want to explore—or stay open and let Agent Roger show where you qualify best.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#475569] hover:text-[#0B192C] hover:bg-slate-200/70 transition-colors cursor-pointer"
            aria-label="Close customization modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-7 custom-scrollbar">
          {/* Step 1: Discovery Mode — Explorer vs Focused */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0052FF]" />
                <span>1. How broad should Agent Roger search for you?</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setExploring(true)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  exploring
                    ? 'border-[#0052FF] bg-blue-50/60 ring-1 ring-[#0052FF]/30'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0B192C]">Open to Exploring All Fields</span>
                  {exploring && <Check className="w-4 h-4 text-[#0052FF] shrink-0" />}
                </div>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  Great if you&apos;re unsure, early in your career, or switching paths. Agent Roger analyzes your transferable skills across every domain.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setExploring(false)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  !exploring
                    ? 'border-[#0052FF] bg-blue-50/60 ring-1 ring-[#0052FF]/30'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0B192C]">Focus on Selected Fields</span>
                  {!exploring && <Check className="w-4 h-4 text-[#0052FF] shrink-0" />}
                </div>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  Prioritize your Top 10 job matches and career path comparisons around the specific industries you choose below.
                </p>
              </button>
            </div>
          </section>

          {/* Step 2: Fields of Interest Multi-Select */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#0D9488]" />
                  <span>2. Career Fields & Domains You&apos;re Curious About</span>
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Select as many as you like ({selectedFields.length}/15 selected) — or leave unselected to let your resume guide the search.
                </p>
              </div>
              {selectedFields.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedFields([])}
                  className="text-xs font-semibold text-[#475569] hover:text-[#0B192C] cursor-pointer"
                >
                  Clear selections
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {CAREER_FIELD_OPTIONS.map((field) => {
                const active = selectedFields.includes(field.label);
                return (
                  <button
                    key={field.id}
                    type="button"
                    onClick={() => toggleField(field.label)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                      active
                        ? 'border-[#0052FF] bg-[#0052FF]/8 text-[#0B192C]'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-[#0B192C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B192C] leading-snug">{field.label}</div>
                      <div className="text-[11px] text-[#475569] mt-0.5 line-clamp-1">{field.description}</div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 border ${
                        active ? 'bg-[#0052FF] border-[#0052FF] text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom field input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customField}
                onChange={(e) => setCustomField(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomField();
                  }
                }}
                placeholder="Add another field (e.g. Clean Energy, Sports Analytics, Supply Chain)..."
                className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm text-[#0B192C] placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-[#0052FF]/15"
              />
              <button
                type="button"
                onClick={handleAddCustomField}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F8FAFC] hover:bg-slate-200 border border-slate-200 text-xs font-bold text-[#0B192C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Field</span>
              </button>
            </div>

            {/* Custom selected fields not in preset list */}
            {selectedFields.filter((f) => !CAREER_FIELD_OPTIONS.some((o) => o.label === f)).length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedFields
                  .filter((f) => !CAREER_FIELD_OPTIONS.some((o) => o.label === f))
                  .map((cf) => (
                    <button
                      key={cf}
                      type="button"
                      onClick={() => toggleField(cf)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-[#0052FF] cursor-pointer"
                    >
                      <span>{cf}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
              </div>
            )}
          </section>

          {/* Step 3: Career Stage & Optional Specific Target */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#059669]" />
              <span>3. Your Career Stage & Optional Target Role</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {(Object.keys(CAREER_STAGE_LABELS) as CareerStage[]).map((key) => {
                const info = CAREER_STAGE_LABELS[key];
                const active = stage === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStage(key)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#0052FF] bg-blue-50/60 ring-1 ring-[#0052FF]/25'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0B192C]">{info.label}</div>
                    <div className="text-[11px] text-[#475569] mt-0.5 leading-snug">{info.hint}</div>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B192C] mb-1.5 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#0052FF]" />
                <span>Optional Specific Role You&apos;re Curious About (You can leave this blank)</span>
              </label>
              <input
                type="text"
                value={roleFocus}
                onChange={(e) => setRoleFocus(e.target.value)}
                placeholder="e.g. Technical Product Manager, Customer Success Lead, Data Analyst — or leave empty"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-[#0B192C] placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-[#0052FF]/15"
              />
            </div>
          </section>

          {/* Step 4: Location, Work Style & Salary */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#0D9488]" />
              <span>4. Location, Work Style & Compensation Baseline</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Work Arrangement</label>
                <select
                  value={prefs.workLocationPreference}
                  onChange={(e) =>
                    setPrefs({
                      ...prefs,
                      workLocationPreference: e.target.value as CareerPreferences['workLocationPreference'],
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-medium text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                >
                  <option value="flexible">Flexible (Remote, Hybrid, or On-site)</option>
                  <option value="remote_only">Remote Only</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-site</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Preferred Location(s)</label>
                <input
                  type="text"
                  value={prefs.targetLocations}
                  onChange={(e) => setPrefs({ ...prefs, targetLocations: e.target.value })}
                  placeholder="e.g. United States, Austin TX, Remote"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Target Base Salary ({prefs.currency})</span>
                </label>
                <input
                  type="number"
                  value={prefs.targetSalary}
                  onChange={(e) => setPrefs({ ...prefs, targetSalary: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-mono tabular-nums font-semibold text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-[#475569]" />
                  <span>Minimum Acceptable Salary ({prefs.currency})</span>
                </label>
                <input
                  type="number"
                  value={prefs.minSalary}
                  onChange={(e) => setPrefs({ ...prefs, minSalary: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-mono tabular-nums font-semibold text-[#0B192C] focus:outline-none focus:border-[#0052FF]"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#475569]">
            {isSignedIn
              ? 'Your selections are securely saved to your personal account.'
              : 'Applied to your free trial session — sign in anytime to save permanently.'}
          </p>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#475569] hover:text-[#0B192C] hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              {isFirstTimeOnboarding ? 'Skip for Now' : 'Cancel'}
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSubmit}
              className="px-5 py-2 rounded-lg text-xs sm:text-sm font-bold text-white bg-[#0052FF] hover:bg-[#0041CC] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save Career Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
