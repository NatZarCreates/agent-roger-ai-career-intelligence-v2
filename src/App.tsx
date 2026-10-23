/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  SlidersHorizontal,
  Share2,
  Lock,
  Layers,
  Calculator,
  UserCheck,
  Briefcase,
  FileText,
  ChevronDown,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { PreferencesModal } from './components/PreferencesModal';
import { FitScoreCard } from './components/FitScoreCard';
import { DimensionBreakdown } from './components/DimensionBreakdown';
import { RequirementsMatrix } from './components/RequirementsMatrix';
import { DualPerspectiveAssessments } from './components/DualPerspectiveAssessments';
import { StrengthsAndGaps } from './components/StrengthsAndGaps';
import { ApplicationAdviceCard } from './components/ApplicationAdviceCard';
import { ExportModal } from './components/ExportModal';
import { SAMPLE_PRESETS, SamplePreset } from './data/sampleData';
import { CareerIntelligenceReport, CareerPreferences } from './types/career';

export default function App() {
  // Pre-load with sample 1 so users can immediately hit "Run Career Intelligence Analysis" or edit!
  const defaultPreset = SAMPLE_PRESETS[0];

  const [resumeText, setResumeText] = useState(defaultPreset.resumeText);
  const [jobDescriptionText, setJobDescriptionText] = useState(defaultPreset.jobDescriptionText);
  const [jobTitle, setJobTitle] = useState(defaultPreset.jobTitle);
  const [companyName, setCompanyName] = useState(defaultPreset.companyName);
  const [manualJobSalaryRange, setManualJobSalaryRange] = useState('');
  const [preferences, setPreferences] = useState<CareerPreferences>(defaultPreset.preferences);
  const [activePresetId, setActivePresetId] = useState<string | undefined>(defaultPreset.id);

  const [report, setReport] = useState<CareerIntelligenceReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'overview' | 'dimensions' | 'requirements' | 'assessments' | 'playbook'>('overview');

  const handleSelectPreset = (preset: SamplePreset) => {
    setResumeText(preset.resumeText);
    setJobDescriptionText(preset.jobDescriptionText);
    setJobTitle(preset.jobTitle);
    setCompanyName(preset.companyName);
    setManualJobSalaryRange('');
    setPreferences(preset.preferences);
    setActivePresetId(preset.id);
    setError(null);
  };

  const handleReset = () => {
    setReport(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunAnalysis = async () => {
    if (!resumeText.trim() || !jobDescriptionText.trim()) {
      setError('Please provide both candidate resume and job description text.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingStep('Extracting candidate qualifications & evidence...');

    const stepTimer1 = setTimeout(() => {
      setLoadingStep('Auditing mandatory requirements (PASS/CONDITIONAL/BLOCKED)...');
    }, 2000);

    const stepTimer2 = setTimeout(() => {
      setLoadingStep('Formulating Recruiter & Hiring Manager dual perspectives...');
    }, 5000);

    const stepTimer3 = setTimeout(() => {
      setLoadingStep('Computing explainable weighted fit score...');
    }, 8000);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText,
          jobDescriptionText,
          jobTitle: jobTitle.trim() || undefined,
          companyName: companyName.trim() || undefined,
          manualJobSalaryRange: manualJobSalaryRange.trim() || undefined,
          preferences,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with HTTP ${response.status}`);
      }

      const reportData: CareerIntelligenceReport = await response.json();
      setReport(reportData);

      // Smooth scroll to results
      setTimeout(() => {
        const resultsEl = document.getElementById('report-results-view');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      console.error('Failed to run analysis:', err);
      setError(err?.message || 'An unexpected error occurred during intelligence evaluation.');
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-white flex flex-col">
      {/* Header */}
      <Header
        onSelectPreset={handleSelectPreset}
        onOpenPreferences={() => setIsPreferencesOpen(true)}
        onReset={handleReset}
        activePresetId={activePresetId}
        hasReport={Boolean(report)}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Error Notification */}
        {error && (
          <div className="rounded-2xl bg-rose-950/80 border border-rose-700 p-4 text-xs text-rose-200 flex items-start justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <div>
                <strong className="font-semibold block text-white">Evaluation Error</strong>
                <span>{error}</span>
              </div>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-rose-400 hover:text-white font-mono"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Input & Configuration Section */}
        <InputSection
          resumeText={resumeText}
          setResumeText={setResumeText}
          jobDescriptionText={jobDescriptionText}
          setJobDescriptionText={setJobDescriptionText}
          jobTitle={jobTitle}
          setJobTitle={setJobTitle}
          companyName={companyName}
          setCompanyName={setCompanyName}
          manualJobSalaryRange={manualJobSalaryRange}
          setManualJobSalaryRange={setManualJobSalaryRange}
          preferences={preferences}
          onOpenPreferences={() => setIsPreferencesOpen(true)}
          onRunAnalysis={handleRunAnalysis}
          isLoading={isLoading}
          loadingStep={loadingStep}
          onLoadPreset={handleSelectPreset}
        />

        {/* Analysis Results View */}
        {report && (
          <div id="report-results-view" className="space-y-8 pt-6 border-t border-slate-800 animate-fade-in">
            {/* Results Navigation Bar */}
            <div className="sticky top-16 z-30 bg-slate-900/90 backdrop-blur-md p-2 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                <button
                  onClick={() => scrollToSection('fit-score-card')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Fit Score ({report.totalWeightedScore})</span>
                </button>

                <button
                  onClick={() => scrollToSection('dimension-breakdown')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5 text-indigo-400" />
                  <span>5 Dimensions (100%)</span>
                </button>

                <button
                  onClick={() => scrollToSection('requirements-matrix')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Mandatory Matrix ({report.mandatoryRequirements.length})</span>
                </button>

                <button
                  onClick={() => scrollToSection('perspective-assessments')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Recruiter & HM</span>
                </button>

                <button
                  onClick={() => scrollToSection('strengths-gaps')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Strengths & Gaps</span>
                </button>

                <button
                  onClick={() => scrollToSection('application-advice')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                  <span>Action Playbook</span>
                </button>
              </div>

              <button
                onClick={() => setIsExportOpen(true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Export Dossier</span>
              </button>
            </div>

            {/* 1. Fit Score Card */}
            <div id="fit-score-card">
              <FitScoreCard
                report={report}
                onScrollToRequirements={() => scrollToSection('requirements-matrix')}
                onScrollToDimensions={() => scrollToSection('dimension-breakdown')}
              />
            </div>

            {/* Executive Summary Quote Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Executive Career Intelligence Summary
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed font-sans">
                {report.executiveSummary}
              </p>
            </div>

            {/* 2. Explainable 5-Dimension Weighted Score Breakdown */}
            <DimensionBreakdown report={report} />

            {/* 3. Mandatory Requirements Matrix (PASS / CONDITIONAL / BLOCKED / MISSING_INFO) */}
            <RequirementsMatrix requirements={report.mandatoryRequirements} />

            {/* 4. Dual Perspective Assessments (Recruiter vs Hiring Manager) */}
            <DualPerspectiveAssessments
              recruiterScreening={report.recruiterScreening}
              hiringManagerAssessment={report.hiringManagerAssessment}
            />

            {/* 5. Key Strengths & Critical Qualification Gaps */}
            <StrengthsAndGaps
              strengths={report.keyStrengths}
              gaps={report.qualificationGaps}
            />

            {/* 6. Strategic Application Advice & Playbook */}
            <ApplicationAdviceCard
              advice={report.applicationAdvice}
              onOpenExport={() => setIsExportOpen(true)}
            />
          </div>
        )}
      </main>

      {/* Footer & Privacy Notice */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold text-slate-300">Agent Roger 2.0 — AI Career Intelligence Engine</span>
            </div>

            <div className="flex items-center gap-4 text-slate-400">
              <span className="flex items-center gap-1 text-[11px]">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                Server-side Gemini 3.8 Flash evaluation
              </span>
              <span>•</span>
              <span className="text-[11px]">No client API keys exposed</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-900 text-[11px] text-slate-400 leading-relaxed">
            <p>
              <strong>Data Privacy & Retention Notice:</strong> Analysis is executed in real-time using server-side Gemini 3.8 Flash inference. Neither candidate resumes nor company job descriptions are retained for persistent user profiling or external model training. Evaluations are decision-support aids based on submitted textual evidence and do not constitute an offer, employment guarantee, or official screening decision.
            </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <PreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        preferences={preferences}
        onSave={(newPrefs) => setPreferences(newPrefs)}
      />

      {report && (
        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          report={report}
        />
      )}
    </div>
  );
}
