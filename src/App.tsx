/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Share2,
  Lock,
  Layers,
  Calculator,
  UserCheck,
  FileText,
  RefreshCw,
  FileSearch,
  Bookmark,
  Check,
  Cloud,
  Trash2,
} from 'lucide-react';
import { NavView } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { DashboardOverview } from './components/DashboardOverview';
import { CareerDiscoveryView } from './components/CareerDiscoveryView';
import { JobSearchView } from './components/JobSearchView';
import { ResumeStudioView } from './components/ResumeStudioView';
import { InputSection } from './components/InputSection';
import { CareerProfileModal } from './components/CareerProfileModal';
import { PreferencesModal } from './components/PreferencesModal';
import { FitScoreCard } from './components/FitScoreCard';
import { DimensionBreakdown } from './components/DimensionBreakdown';
import { RequirementsMatrix } from './components/RequirementsMatrix';
import { DualPerspectiveAssessments } from './components/DualPerspectiveAssessments';
import { StrengthsAndGaps } from './components/StrengthsAndGaps';
import { ApplicationAdviceCard } from './components/ApplicationAdviceCard';
import { ExportModal } from './components/ExportModal';
import { SAMPLE_PRESETS, SamplePreset } from './data/sampleData';
import {
  CareerDiscoveryProfile,
  CareerIntelligenceReport,
  CareerPreferences,
  CareerStage,
  LiveJobOpening,
  TopMatchedJob,
} from './types/career';
import {
  DEFAULT_PREFERENCES,
  SavedDiscoveryItem,
  SavedJobAuditItem,
  SavedResumeDraftItem,
  useAuth,
} from './contexts/AuthContext';
import { anonymizeResume } from './utils/resumeAnonymizer';

export default function App() {
  const {
    user,
    authBusy,
    authError,
    profile,
    savedDiscoveries,
    savedResumes,
    savedAudits,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
    updateCareerProfile,
    syncActiveResume,
    saveDiscoveryToAccount,
    deleteSavedDiscovery,
    saveResumeDraftToAccount,
    deleteSavedResumeDraft,
    saveJobAuditToAccount,
    deleteSavedJobAudit,
  } = useAuth();

  const [currentView, setCurrentView] = useState<NavView>('overview');

  // Career profile customization state (Guest Free Trial + Signed-In Account)
  const [interestedFields, setInterestedFields] = useState<string[]>([]);
  const [openToExploring, setOpenToExploring] = useState<boolean>(true);
  const [careerStage, setCareerStage] = useState<CareerStage>('mid_level');
  const [targetRoleFocus, setTargetRoleFocus] = useState<string>('');
  const [preferences, setPreferences] = useState<CareerPreferences>(DEFAULT_PREFERENCES);

  // Resume & Career Discovery state
  const [resumeText, setResumeText] = useState('');
  const [discovery, setDiscovery] = useState<CareerDiscoveryProfile | null>(null);
  const [isAnonymizeEnabled, setIsAnonymizeEnabled] = useState(true);

  // Live Job Search handoff state
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [jobSearchLocation, setJobSearchLocation] = useState('United States');
  const [jobSearchWorkMode, setJobSearchWorkMode] = useState('any');
  const [jobSearchNonce, setJobSearchNonce] = useState(0);

  // Resume Studio handoff state
  const [resumeStudioMode, setResumeStudioMode] = useState<'improve' | 'build'>('improve');
  const [resumeStudioTargetRole, setResumeStudioTargetRole] = useState('');

  // Targeted 5-Dimension Job Audit state
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [manualJobSalaryRange, setManualJobSalaryRange] = useState('');
  const [activePresetId, setActivePresetId] = useState<string | undefined>(undefined);
  const [report, setReport] = useState<CareerIntelligenceReport | null>(null);
  const [isAuditSaved, setIsAuditSaved] = useState(false);
  const [isSavingAudit, setIsSavingAudit] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isCareerProfileOpen, setIsCareerProfileOpen] = useState(false);
  const [isFirstTimeOnboarding, setIsFirstTimeOnboarding] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const hydratedUidRef = useRef<string | null>(null);
  const promptedOnboardingUidRef = useRef<string | null>(null);

  // Hydrate workspace preferences & active resume when user signs in
  useEffect(() => {
    if (!user || !profile) {
      hydratedUidRef.current = null;
      return;
    }

    if (hydratedUidRef.current !== user.uid) {
      hydratedUidRef.current = user.uid;
      setInterestedFields(profile.interestedFields || []);
      setOpenToExploring(profile.openToExploring);
      setCareerStage(profile.careerStage);
      setTargetRoleFocus(profile.targetRoleFocus || '');
      if (profile.preferences) {
        setPreferences(profile.preferences);
        if (profile.preferences.targetLocations) {
          setJobSearchLocation(profile.preferences.targetLocations);
        }
        if (profile.preferences.workLocationPreference === 'remote_only') {
          setJobSearchWorkMode('remote');
        } else if (profile.preferences.workLocationPreference === 'hybrid') {
          setJobSearchWorkMode('hybrid');
        } else if (profile.preferences.workLocationPreference === 'onsite') {
          setJobSearchWorkMode('onsite');
        }
      }
      if (profile.activeResumeText && !resumeText.trim()) {
        setResumeText(profile.activeResumeText);
      }
    }

    if (!profile.onboardingCompleted && promptedOnboardingUidRef.current !== user.uid) {
      promptedOnboardingUidRef.current = user.uid;
      setIsFirstTimeOnboarding(true);
      setIsCareerProfileOpen(true);
    }
  }, [user, profile, resumeText]);

  const handleSaveCareerProfile = async (data: {
    interestedFields: string[];
    openToExploring: boolean;
    careerStage: CareerStage;
    targetRoleFocus: string;
    preferences: CareerPreferences;
  }) => {
    setInterestedFields(data.interestedFields);
    setOpenToExploring(data.openToExploring);
    setCareerStage(data.careerStage);
    setTargetRoleFocus(data.targetRoleFocus);
    setPreferences(data.preferences);

    if (data.preferences.targetLocations) {
      setJobSearchLocation(data.preferences.targetLocations);
    }
    if (data.preferences.workLocationPreference === 'remote_only') {
      setJobSearchWorkMode('remote');
    } else if (data.preferences.workLocationPreference === 'hybrid') {
      setJobSearchWorkMode('hybrid');
    } else if (data.preferences.workLocationPreference === 'onsite') {
      setJobSearchWorkMode('onsite');
    } else {
      setJobSearchWorkMode('any');
    }

    if (user && profile) {
      await updateCareerProfile({
        interestedFields: data.interestedFields,
        openToExploring: data.openToExploring,
        careerStage: data.careerStage,
        targetRoleFocus: data.targetRoleFocus,
        preferences: data.preferences,
        onboardingCompleted: true,
      });
    }

    setIsFirstTimeOnboarding(false);
    setIsCareerProfileOpen(false);
  };

  const handleSavePreferencesModal = async (newPrefs: CareerPreferences) => {
    setPreferences(newPrefs);
    if (user && profile) {
      await updateCareerProfile({ preferences: newPrefs });
    }
  };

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
    setIsAuditSaved(false);
    setError(null);
    setCurrentView('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cross-view handoffs
  const handleHeroJobSearch = (query: string, location: string) => {
    setJobSearchQuery(query);
    setJobSearchLocation(location || 'United States');
    setJobSearchNonce((n) => n + 1);
    setCurrentView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreLiveJobsForRole = (job: TopMatchedJob) => {
    setJobSearchQuery(job.searchQuery || job.jobTitle);
    setJobSearchNonce((n) => n + 1);
    setCurrentView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreLiveJobsForField = (field: string) => {
    setJobSearchQuery(field);
    setJobSearchNonce((n) => n + 1);
    setCurrentView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenResumeStudio = (mode: 'improve' | 'build', targetRole?: string) => {
    setResumeStudioMode(mode);
    setResumeStudioTargetRole(targetRole || targetRoleFocus || '');
    setCurrentView('resume');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuditSpecificRole = (roleTitle: string) => {
    setJobTitle(roleTitle);
    setCompanyName('');
    setJobDescriptionText('');
    setManualJobSalaryRange('');
    setActivePresetId(undefined);
    setCurrentView('analyze');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuditLiveOpening = (opening: LiveJobOpening) => {
    setJobTitle(opening.title);
    setCompanyName(opening.company);
    const hasDisclosedSalary =
      Boolean(opening.salaryRange) &&
      !opening.salaryRange.toLowerCase().includes('not listed') &&
      !opening.salaryRange.toLowerCase().includes('not specified');
    setManualJobSalaryRange(hasDisclosedSalary ? opening.salaryRange : '');
    const composedSummary = [
      `Position: ${opening.title}`,
      `Company: ${opening.company}`,
      `Location: ${opening.location} (${opening.workType})`,
      opening.salaryRange ? `Compensation: ${opening.salaryRange}` : '',
      opening.sourceName ? `Source: ${opening.sourceName}` : '',
      opening.applyUrl ? `Listing URL: ${opening.applyUrl}` : '',
      '',
      'Role Summary:',
      opening.summary,
      opening.whyItFits ? `\nFit Highlights:\n${opening.whyItFits}` : '',
      '',
      '(Tip: For the most comprehensive 5-dimension audit, you can paste the full job description text from the employer page above.)',
    ]
      .filter(Boolean)
      .join('\n');

    setJobDescriptionText(composedSummary);
    setActivePresetId(undefined);
    setCurrentView('analyze');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyResumeAndDiscover = (finalText: string) => {
    setResumeText(finalText);
    if (user && profile) {
      syncActiveResume(finalText, 'Resume Studio Draft');
    }
    setCurrentView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSavedDiscovery = (item: SavedDiscoveryItem) => {
    setDiscovery(item.profileData);
    setCurrentView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSavedResume = (item: SavedResumeDraftItem) => {
    setResumeText(item.content);
    setResumeStudioMode('improve');
    setResumeStudioTargetRole(item.targetRole || '');
    setCurrentView('resume');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSavedAudit = (item: SavedJobAuditItem) => {
    setReport(item.reportData);
    setIsAuditSaved(true);
    setCurrentView('reports');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunAnalysis = async () => {
    if (isLoading) return;

    if (!resumeText.trim() || !jobDescriptionText.trim()) {
      setError('Please provide both candidate resume and job description text.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsAuditSaved(false);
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
      const payloadResumeText = isAnonymizeEnabled
        ? anonymizeResume(resumeText).anonymizedText
        : resumeText;

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: payloadResumeText,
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
      setCurrentView('reports');

      if (user && profile) {
        syncActiveResume(resumeText, 'Target Audit Resume');
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleSaveCurrentAudit = async () => {
    if (!report) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setIsSavingAudit(true);
    try {
      const id = await saveJobAuditToAccount(report);
      if (id) setIsAuditSaved(true);
    } finally {
      setIsSavingAudit(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const totalSavedCount = savedDiscoveries.length + savedResumes.length + savedAudits.length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B192C] flex flex-col font-sans selection:bg-[#0052FF]/15 selection:text-[#0B192C]">
      {/* Sleek 3-Zone WayUp-Style Consumer Top Navigation */}
      <TopNavbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenCareerProfile={() => {
          setIsFirstTimeOnboarding(false);
          setIsCareerProfileOpen(true);
        }}
        onOpenPreferences={() => setIsPreferencesOpen(true)}
        onReset={handleReset}
        onOpenExport={() => setIsExportOpen(true)}
        discovery={discovery}
        report={report}
        isSignedIn={Boolean(user)}
        userDisplayName={profile?.displayName || user?.displayName || undefined}
        userEmail={profile?.email || user?.email || undefined}
        userPhotoURL={profile?.photoURL || user?.photoURL || undefined}
        savedCount={totalSavedCount}
        authBusy={authBusy}
        onSignIn={signInWithGoogle}
        onSignOut={signOutUser}
      />

      {/* Airy Full-Width Consumer Content Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Auth Notice */}
        {authError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3.5 text-sm text-[#92400E] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>{authError}</span>
            </div>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-xs font-semibold text-[#92400E] hover:text-[#0B192C] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Evaluation Error Banner */}
        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-[#DC2626] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0" />
              <div>
                <strong className="font-bold block text-[#0B192C]">Evaluation Error</strong>
                <span className="text-[#475569] text-xs sm:text-sm">{error}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleRunAnalysis}
                disabled={isLoading}
                className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Retry Analysis</span>
              </button>
              <button
                type="button"
                onClick={() => setError(null)}
                className="px-3 py-2 text-[#475569] hover:text-[#0B192C] text-xs font-medium rounded-xl hover:bg-red-100/60 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* View 1: Home / Discovery Landing */}
        {currentView === 'overview' && (
          <div className="animate-fade-in">
            <DashboardOverview
              discovery={discovery}
              report={report}
              interestedFields={interestedFields}
              openToExploring={openToExploring}
              careerStage={careerStage}
              targetRoleFocus={targetRoleFocus}
              isSignedIn={Boolean(user)}
              userDisplayName={profile?.displayName || user?.displayName || undefined}
              authBusy={authBusy}
              savedDiscoveries={savedDiscoveries}
              savedResumes={savedResumes}
              savedAudits={savedAudits}
              onNavigate={(view) => setCurrentView(view)}
              onSelectPreset={handleSelectPreset}
              onOpenCareerProfile={() => {
                setIsFirstTimeOnboarding(false);
                setIsCareerProfileOpen(true);
              }}
              onSignIn={signInWithGoogle}
              onOpenExport={() => setIsExportOpen(true)}
              onHeroJobSearch={handleHeroJobSearch}
              onExploreLiveJobsForRole={handleExploreLiveJobsForRole}
              onExploreLiveJobsForField={handleExploreLiveJobsForField}
              onOpenResumeStudio={handleOpenResumeStudio}
              onLoadSavedDiscovery={handleLoadSavedDiscovery}
              onLoadSavedResume={handleLoadSavedResume}
              onLoadSavedAudit={handleLoadSavedAudit}
              activePresetId={activePresetId}
            />
          </div>
        )}

        {/* View 2: Career Discovery & Top 10 Matched Roles */}
        {currentView === 'discover' && (
          <div className="animate-fade-in">
            <CareerDiscoveryView
              resumeText={resumeText}
              setResumeText={setResumeText}
              discovery={discovery}
              setDiscovery={setDiscovery}
              interestedFields={interestedFields}
              openToExploring={openToExploring}
              careerStage={careerStage}
              targetRoleFocus={targetRoleFocus}
              preferences={preferences}
              isAnonymizeEnabled={isAnonymizeEnabled}
              setIsAnonymizeEnabled={setIsAnonymizeEnabled}
              isSignedIn={Boolean(user)}
              savedDiscoveries={savedDiscoveries}
              onSaveDiscovery={async (disc) => {
                await saveDiscoveryToAccount(disc);
              }}
              onDeleteDiscovery={deleteSavedDiscovery}
              onOpenCustomizeProfile={() => {
                setIsFirstTimeOnboarding(false);
                setIsCareerProfileOpen(true);
              }}
              onExploreLiveJobsForRole={handleExploreLiveJobsForRole}
              onExploreLiveJobsForField={handleExploreLiveJobsForField}
              onImproveResumeForRole={(role) => handleOpenResumeStudio('improve', role)}
              onBuildResumeFromScratch={() => handleOpenResumeStudio('build')}
              onAuditSpecificRole={handleAuditSpecificRole}
              onPromptSignIn={signInWithGoogle}
              onSyncResumeToAccount={(text, filename) => {
                if (user && profile) {
                  syncActiveResume(text, filename);
                }
              }}
            />
          </div>
        )}

        {/* View 3: Live Public Job Search */}
        {currentView === 'jobs' && (
          <div className="animate-fade-in">
            <JobSearchView
              initialQuery={jobSearchQuery}
              initialLocation={jobSearchLocation}
              initialWorkMode={jobSearchWorkMode}
              autoSearchNonce={jobSearchNonce}
              discovery={discovery}
              resumeText={resumeText}
              onAuditOpening={handleAuditLiveOpening}
              onGoToDiscovery={() => setCurrentView('discover')}
            />
          </div>
        )}

        {/* View 4: AI Resume Studio */}
        {currentView === 'resume' && (
          <div className="animate-fade-in">
            <ResumeStudioView
              initialMode={resumeStudioMode}
              initialTargetRole={resumeStudioTargetRole}
              resumeText={resumeText}
              setResumeText={setResumeText}
              interestedFields={interestedFields}
              careerStage={careerStage}
              discovery={discovery}
              isSignedIn={Boolean(user)}
              savedResumes={savedResumes}
              onSaveResumeDraft={async (draft) => {
                await saveResumeDraftToAccount(draft);
              }}
              onDeleteResumeDraft={deleteSavedResumeDraft}
              onApplyAndDiscover={handleApplyResumeAndDiscover}
              onSyncResumeToAccount={(text, filename) => {
                if (user && profile) {
                  syncActiveResume(text, filename);
                }
              }}
              onPromptSignIn={signInWithGoogle}
            />
          </div>
        )}

        {/* View 5: Targeted 5-Dimension Job Audit */}
        {currentView === 'analyze' && (
          <div className="animate-fade-in space-y-6">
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
              isAnonymizeEnabled={isAnonymizeEnabled}
              setIsAnonymizeEnabled={setIsAnonymizeEnabled}
            />
          </div>
        )}

        {/* View 6: Qualification Audit Dossier */}
        {currentView === 'reports' && (
          <div className="animate-fade-in space-y-6">
            {/* Saved Audits Switcher for Signed-In Accounts */}
            {user && savedAudits.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B192C]">
                  <Cloud className="w-4 h-4 text-[#0052FF]" />
                  <span>Saved Job Audits ({savedAudits.length})</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {savedAudits.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F8FAFC] pl-2.5 pr-1 py-1 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSavedAudit(item)}
                        className="font-semibold text-[#0B192C] hover:text-[#0052FF] cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="max-w-[160px] truncate">{item.jobTitle}</span>
                        <span className="font-mono font-bold text-[#0052FF] tabular-nums">
                          {item.totalWeightedScore}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedJobAudit(item.id)}
                        className="p-1 text-slate-400 hover:text-[#DC2626] rounded cursor-pointer"
                        title="Delete saved audit"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {report ? (
              <div id="report-results-view" className="space-y-6">
                {/* Clean Sticky Report Navigation Toolbar */}
                <div className="sticky top-[72px] z-20 bg-white/95 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => scrollToSection('fit-score-card')}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0052FF]" />
                      <span className="font-mono tabular-nums">
                        Fit Score ({report.totalWeightedScore})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('dimension-breakdown')}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Calculator className="w-3.5 h-3.5 text-[#0D9488]" />
                      <span>5 Dimensions</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('requirements-matrix')}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Requirements ({report.mandatoryRequirements.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('perspective-assessments')}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#0052FF]" />
                      <span>Recruiter &amp; HM</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('strengths-gaps')}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Strengths &amp; Gaps</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('application-advice')}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F5FF] text-[#0B192C] hover:text-[#0052FF] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#4F46E5]" />
                      <span>Action Playbook</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={handleSaveCurrentAudit}
                      disabled={isSavingAudit || isAuditSaved}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        isAuditSaved
                          ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                          : 'bg-white hover:bg-slate-50 text-[#0B192C] border-slate-200'
                      }`}
                    >
                      {isAuditSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5 text-[#0052FF]" />
                          <span>{user ? 'Save Audit' : 'Sign In to Save'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsExportOpen(true)}
                      className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Print / Export PDF</span>
                    </button>
                  </div>
                </div>

                {/* 1. Fit Score Card */}
                <div id="fit-score-card">
                  <FitScoreCard
                    report={report}
                    onScrollToRequirements={() => scrollToSection('requirements-matrix')}
                    onScrollToDimensions={() => scrollToSection('dimension-breakdown')}
                  />
                </div>

                {/* Executive Summary */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6">
                  <h3 className="text-xs font-semibold text-[#0052FF] mb-2">
                    Executive Career Intelligence Summary
                  </h3>
                  <p className="text-base text-[#0B192C] leading-relaxed">
                    {report.executiveSummary}
                  </p>
                </div>

                {/* 2. 5-Dimension Breakdown */}
                <DimensionBreakdown report={report} />

                {/* 3. Mandatory Requirements Matrix */}
                <RequirementsMatrix requirements={report.mandatoryRequirements} />

                {/* 4. Dual Perspective Assessments */}
                <DualPerspectiveAssessments
                  recruiterScreening={report.recruiterScreening}
                  hiringManagerAssessment={report.hiringManagerAssessment}
                />

                {/* 5. Key Strengths & Gaps */}
                <StrengthsAndGaps
                  strengths={report.keyStrengths}
                  gaps={report.qualificationGaps}
                />

                {/* 6. Strategic Application Advice */}
                <ApplicationAdviceCard
                  advice={report.applicationAdvice}
                  onOpenExport={() => setIsExportOpen(true)}
                />
              </div>
            ) : (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-10 sm:p-14 text-center max-w-xl mx-auto space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-[#F0F5FF] text-[#0052FF] mx-auto flex items-center justify-center">
                  <FileSearch className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-[#0B192C]">
                    No Qualification Dossier Yet
                  </h2>
                  <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                    Benchmark your resume against a specific job posting to generate a weighted 5-dimension report and recruiter-ready printable PDF.
                  </p>
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrentView('analyze')}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0052FF] hover:bg-[#0041CC] text-white transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <FileSearch className="w-4 h-4" />
                    <span>Run a Targeted Job Audit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectPreset(SAMPLE_PRESETS[0]);
                      setCurrentView('analyze');
                    }}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#F8FAFC] hover:bg-slate-100 text-[#0B192C] border border-slate-200 transition-colors cursor-pointer"
                  >
                    Try Sample Scenario
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Quiet, Refined Consumer Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="text-base font-extrabold font-display tracking-tight text-[#0B192C]">
                Agent Roger
              </p>
              <p className="text-xs text-[#64748B]">
                AI Career Intelligence for job seekers, career switchers, and hiring teams.
              </p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm text-[#475569]">
              <button
                type="button"
                onClick={() => setCurrentView('discover')}
                className="hover:text-[#0052FF] transition-colors cursor-pointer"
              >
                Career Discovery
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('jobs')}
                className="hover:text-[#0052FF] transition-colors cursor-pointer"
              >
                Live Job Search
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('resume')}
                className="hover:text-[#0052FF] transition-colors cursor-pointer"
              >
                Resume Studio
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('analyze')}
                className="hover:text-[#0052FF] transition-colors cursor-pointer"
              >
                Targeted Audit
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFirstTimeOnboarding(false);
                  setIsCareerProfileOpen(true);
                }}
                className="hover:text-[#0052FF] transition-colors cursor-pointer"
              >
                Career Fields
              </button>
            </nav>
          </div>

          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#64748B]">
            <p className="max-w-3xl leading-relaxed">
              Guest free trials run strictly in-memory. Signed-in accounts privately save only the career profiles, discoveries, resume drafts, and audits you choose to store. Client-side anonymization removes direct personal contact details before analysis.
            </p>
            <span className="inline-flex items-center gap-1.5 text-[#334155] font-medium whitespace-nowrap shrink-0">
              <Lock className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>{user ? 'Private Cloud Workspace' : 'Guest Privacy Mode'}</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CareerProfileModal
        isOpen={isCareerProfileOpen}
        onClose={() => {
          setIsCareerProfileOpen(false);
          setIsFirstTimeOnboarding(false);
        }}
        interestedFields={interestedFields}
        openToExploring={openToExploring}
        careerStage={careerStage}
        targetRoleFocus={targetRoleFocus}
        preferences={preferences}
        isSignedIn={Boolean(user)}
        isFirstTimeOnboarding={isFirstTimeOnboarding}
        onSave={handleSaveCareerProfile}
      />

      <PreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        preferences={preferences}
        onSave={handleSavePreferencesModal}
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
