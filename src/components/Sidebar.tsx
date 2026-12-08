import React from 'react';
import {
  LayoutDashboard,
  Compass,
  Search,
  FileEdit,
  FileSearch,
  FileText,
  SlidersHorizontal,
  DollarSign,
  ChevronRight,
  LogIn,
  LogOut,
  Loader2,
  Cloud,
} from 'lucide-react';
import { CareerDiscoveryProfile, CareerIntelligenceReport } from '../types/career';

export type NavView = 'overview' | 'discover' | 'jobs' | 'resume' | 'analyze' | 'reports';

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenCareerProfile: () => void;
  onOpenPreferences: () => void;
  discovery: CareerDiscoveryProfile | null;
  report: CareerIntelligenceReport | null;
  interestedFields: string[];
  openToExploring: boolean;
  isSignedIn: boolean;
  userDisplayName?: string;
  userEmail?: string;
  userPhotoURL?: string;
  savedCount: number;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onOpenCareerProfile,
  onOpenPreferences,
  discovery,
  report,
  interestedFields,
  openToExploring,
  isSignedIn,
  userDisplayName,
  userEmail,
  userPhotoURL,
  savedCount,
  authBusy,
  onSignIn,
  onSignOut,
  isOpenMobile,
  onCloseMobile,
}) => {
  const navItems: {
    id: NavView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    {
      id: 'overview',
      label: 'Home',
      icon: LayoutDashboard,
    },
    {
      id: 'discover',
      label: 'Career Discovery',
      icon: Compass,
      badge: discovery ? `Top ${discovery.topMatchedJobs.length}` : undefined,
    },
    {
      id: 'jobs',
      label: 'Live Job Search',
      icon: Search,
    },
    {
      id: 'resume',
      label: 'Resume Studio',
      icon: FileEdit,
    },
    {
      id: 'analyze',
      label: 'Target Job Audit',
      icon: FileSearch,
    },
    {
      id: 'reports',
      label: 'Audit Dossier',
      icon: FileText,
      badge: report ? `${report.totalWeightedScore}/100` : undefined,
    },
  ];

  const fieldSummary =
    interestedFields.length > 0
      ? `${interestedFields.length}`
      : openToExploring
      ? 'Open'
      : undefined;

  const userInitial = (userDisplayName || userEmail || 'U').trim().charAt(0).toUpperCase();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1822]/60 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Deep Slate-Navy Editorial Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#1A2736] border-r border-[#2B3D52] flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar-subtle">
          {/* Brand header */}
          <button
            type="button"
            onClick={() => {
              onNavigate('overview');
              onCloseMobile();
            }}
            className="w-full p-5 border-b border-[#2B3D52] flex items-center justify-between bg-[#131E2A]/60 text-left hover:bg-[#131E2A] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#255A92] flex items-center justify-center text-white ring-1 ring-white/15 shrink-0">
                <Compass className="w-5 h-5 text-[#F4F2ED]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white tracking-tight text-sm whitespace-nowrap">
                    Agent Roger
                  </span>
                  <span className="text-[11px] font-semibold text-[#DCE7F3] bg-[#255A92]/40 px-1.5 py-0.5 rounded border border-[#C4A97C]/40 font-mono">
                    v2.0
                  </span>
                </div>
                <p className="text-xs text-[#C5D7EA] font-medium truncate">
                  AI Career Intelligence
                </p>
              </div>
            </div>
          </button>

          {/* Primary Navigation */}
          <div className="px-3 py-4 space-y-1">
            <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#A7B8CC]">
              Career Workspace
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#255A92] text-white font-semibold'
                      : 'text-[#DCE7F3] hover:text-white hover:bg-[#223246]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#A7B8CC]'}`} />
                    <span className="whitespace-nowrap truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[11px] font-mono tabular-nums font-bold px-2 py-0.5 rounded shrink-0 ${
                        isActive
                          ? 'bg-[#131E2A] text-white border border-white/20'
                          : 'bg-[#2B3D52] text-[#DCE7F3]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Personalization Section */}
            <div className="pt-4 mt-4 border-t border-[#2B3D52] space-y-1">
              <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A7B8CC]">
                Personalization
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenCareerProfile();
                  onCloseMobile();
                }}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#DCE7F3] hover:text-white hover:bg-[#223246] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <SlidersHorizontal className="w-4 h-4 text-[#A7B8CC] shrink-0" />
                  <span className="whitespace-nowrap truncate">Career Fields &amp; Goals</span>
                </div>
                {fieldSummary ? (
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[#2B3D52] text-[#DCE7F3] shrink-0">
                    {fieldSummary}
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#A7B8CC] shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenPreferences();
                  onCloseMobile();
                }}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#DCE7F3] hover:text-white hover:bg-[#223246] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <DollarSign className="w-4 h-4 text-[#A7B8CC] shrink-0" />
                  <span className="whitespace-nowrap truncate">Compensation Targets</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#A7B8CC] shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Account & Free Trial Footer */}
        <div className="p-4 border-t border-[#2B3D52] bg-[#131E2A]/70">
          {isSignedIn ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {userPhotoURL ? (
                  <img
                    src={userPhotoURL}
                    alt={userDisplayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-lg object-cover border border-[#2B3D52] shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-[#255A92]/40 border border-[#C4A97C]/40 text-[#DCE7F3] font-bold text-sm flex items-center justify-center shrink-0">
                    {userInitial}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">
                    {userDisplayName || 'Member Account'}
                  </p>
                  <p className="text-[11px] text-[#A7B8CC] truncate">{userEmail}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#DCE7F3] pt-1 border-t border-[#2B3D52]">
                <span className="inline-flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 text-[#C4A97C]" />
                  <span>{savedCount} saved in workspace</span>
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1 text-[#C4A97C] hover:text-white font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div>
                <p className="text-xs font-bold text-white">Free Trial Mode</p>
                <p className="text-[11px] text-[#A7B8CC] leading-snug mt-0.5">
                  Try every tool free. Sign in to save career fields, resumes, and Top 10 matches.
                </p>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                className="ar-btn-primary w-full px-3 py-2 text-xs whitespace-nowrap"
              >
                {authBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogIn className="w-3.5 h-3.5" />
                )}
                <span>Create Free Account</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
