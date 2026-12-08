import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  SlidersHorizontal,
  DollarSign,
  LogOut,
  Loader2,
  ChevronDown,
  Share2,
  RefreshCw,
  FileSearch,
} from 'lucide-react';
import { CareerDiscoveryProfile, CareerIntelligenceReport } from '../types/career';
import { NavView } from './Sidebar';
import { BrandMark } from './ui/EditorialUI';

interface TopNavbarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenCareerProfile: () => void;
  onOpenPreferences: () => void;
  onReset: () => void;
  onOpenExport: () => void;
  discovery: CareerDiscoveryProfile | null;
  report: CareerIntelligenceReport | null;
  isSignedIn: boolean;
  userDisplayName?: string;
  userEmail?: string;
  userPhotoURL?: string;
  savedCount: number;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_LINKS: { id: NavView; label: string }[] = [
  { id: 'discover', label: 'Career Matches' },
  { id: 'jobs', label: 'Browse Jobs' },
  { id: 'resume', label: 'Resume Studio' },
];

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentView,
  onNavigate,
  onOpenCareerProfile,
  onOpenPreferences,
  onReset,
  onOpenExport,
  discovery,
  report,
  isSignedIn,
  userDisplayName,
  userEmail,
  userPhotoURL,
  savedCount,
  authBusy,
  onSignIn,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const firstName = (userDisplayName || userEmail?.split('@')[0] || 'Account').trim().split(/\s+/)[0];
  const initial = firstName.charAt(0).toUpperCase();

  const handleNavClick = (view: NavView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E2D9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Compass emblem + clean wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer rounded-lg py-1"
          aria-label="Agent Roger Home"
        >
          <BrandMark size="md" />
        </button>

        {/* Zone 2: 3 clear, non-overlapping navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive =
              currentView === link.id ||
              (link.id === 'jobs' && (currentView === 'analyze' || currentView === 'reports'));
            const subtleCount =
              link.id === 'discover' && discovery
                ? ` (${discovery.topMatchedJobs.length})`
                : '';

            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#1A2736] font-semibold'
                    : 'text-[#52606D] hover:text-[#1A2736]'
                }`}
              >
                <span>
                  {link.label}
                  {subtleCount && (
                    <span className="font-mono tabular-nums text-xs text-[#255A92] font-semibold">{subtleCount}</span>
                  )}
                </span>
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#255A92]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Get Started Free / Signed-in Account Menu) */}
        <div className="flex items-center gap-3 shrink-0">
          {isSignedIn ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-[#E5E2D9] hover:border-[#D2CDC0] bg-white text-sm font-semibold text-[#1A2736] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                aria-expanded={accountMenuOpen}
              >
                {userPhotoURL ? (
                  <img
                    src={userPhotoURL}
                    alt={userDisplayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#255A92] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {initial}
                  </span>
                )}
                <span className="hidden sm:inline max-w-[110px] truncate">{firstName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#52606D]" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-[#E5E2D9] shadow-sm py-2 z-50 animate-fade-in">
                  <div className="px-4 py-2.5 border-b border-[#E5E2D9]">
                    <p className="text-sm font-bold text-[#1A2736] truncate">
                      {userDisplayName || 'Member Account'}
                    </p>
                    <p className="text-xs text-[#52606D] truncate">{userEmail}</p>
                    <p className="text-xs text-[#255A92] font-medium mt-1 font-mono tabular-nums">
                      {savedCount} saved in workspace
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenCareerProfile();
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-[#364454] hover:bg-[#FAF8F4] hover:text-[#1A2736] flex items-center gap-2.5 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-[#52606D]" />
                      <span>Career Fields &amp; Goals</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenPreferences();
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-[#364454] hover:bg-[#FAF8F4] hover:text-[#1A2736] flex items-center gap-2.5 cursor-pointer"
                    >
                      <DollarSign className="w-4 h-4 text-[#52606D]" />
                      <span>Pay &amp; Work Preferences</span>
                    </button>

                    {report && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleNavClick('reports')}
                          className="w-full px-4 py-2 text-left text-sm text-[#364454] hover:bg-[#FAF8F4] hover:text-[#1A2736] flex items-center gap-2.5 cursor-pointer"
                        >
                          <FileSearch className="w-4 h-4 text-[#255A92]" />
                          <span>Open Last Match Report</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenExport();
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-[#364454] hover:bg-[#FAF8F4] hover:text-[#1A2736] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Share2 className="w-4 h-4 text-[#52606D]" />
                          <span>Export Match Report</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onReset();
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-[#364454] hover:bg-[#FAF8F4] hover:text-[#1A2736] flex items-center gap-2.5 cursor-pointer"
                        >
                          <RefreshCw className="w-4 h-4 text-[#52606D]" />
                          <span>Clear Match Report</span>
                        </button>
                      </>
                    )}
                  </div>

                  <div className="pt-1 mt-1 border-t border-[#E5E2D9]">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSignOut();
                      }}
                      disabled={authBusy}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-[#B43C3C] hover:bg-[#FDF3F3] flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="ar-btn-primary px-4 py-2 text-sm disabled:opacity-60"
            >
              {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Get Started Free</span>
            </button>
          )}

          {/* Mobile hamburger toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#1A2736] hover:bg-[#FAF8F4] rounded-lg transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5E2D9] bg-white px-4 py-3 space-y-1 shadow-sm animate-fade-in">
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
              currentView === 'overview'
                ? 'bg-[#EAF1F8] text-[#1D4672] font-semibold'
                : 'text-[#364454] hover:bg-[#FAF8F4]'
            }`}
          >
            Home
          </button>
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNavClick(link.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                currentView === link.id
                  ? 'bg-[#EAF1F8] text-[#1D4672] font-semibold'
                  : 'text-[#364454] hover:bg-[#FAF8F4]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 mt-2 border-t border-[#E5E2D9] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCareerProfile();
              }}
              className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold text-[#1A2736] bg-[#FAF8F4] border border-[#E5E2D9] cursor-pointer"
            >
              Customize Fields
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPreferences();
              }}
              className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold text-[#1A2736] bg-[#FAF8F4] border border-[#E5E2D9] cursor-pointer"
            >
              Salary Targets
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
