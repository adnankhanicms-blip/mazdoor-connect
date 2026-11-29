import React from 'react';
import { LanguageCode, ScreenId, UserProfile } from '../types';
import { t } from '../data/translations';

interface NavbarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  userProfile: UserProfile | null;
  lang: LanguageCode;
  unreadNotifications: number;
  isAdmin: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  userProfile,
  lang,
  unreadNotifications,
  isAdmin,
}) => {
  const dashboardScreen: ScreenId = isAdmin
    ? 'admin-dashboard'
    : userProfile?.role === 'worker'
      ? 'worker-dashboard'
      : 'employer-dashboard';

  const primaryActionScreen: ScreenId = !userProfile
    ? 'auth'
    : userProfile.role === 'worker'
      ? 'find-jobs'
      : 'post-job';

  const primaryActionLabel = !userProfile
    ? t(lang, 'navSignIn')
    : userProfile.role === 'worker'
      ? t(lang, 'navFindJobs')
      : t(lang, 'navPostJob');

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-smooth py-1 border-b-2 ${
      active
        ? 'text-[#0F294A] border-emerald-600'
        : 'text-slate-600 border-transparent hover:text-[#0F294A] hover:border-slate-300'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="text-xl font-extrabold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t(lang, 'brandName')}
        </button>

        {/* Zone 2: 4–5 single-line nav links */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className={navLinkClass(currentScreen === 'landing')}
          >
            {t(lang, 'navHome')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('find-workers')}
            className={navLinkClass(currentScreen === 'find-workers' || currentScreen === 'worker-profile')}
          >
            {t(lang, 'navFindWorkers')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('find-jobs')}
            className={navLinkClass(currentScreen === 'find-jobs' || currentScreen === 'job-details')}
          >
            {t(lang, 'navFindJobs')}
          </button>
          {userProfile && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('messages')}
                className={navLinkClass(currentScreen === 'messages')}
              >
                {t(lang, 'navMessages')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(dashboardScreen)}
                className={navLinkClass(
                  currentScreen === 'employer-dashboard' ||
                    currentScreen === 'worker-dashboard' ||
                    currentScreen === 'admin-dashboard' ||
                    currentScreen === 'notifications' ||
                    currentScreen === 'user-profile'
                )}
              >
                {t(lang, 'navDashboard')}
                {unreadNotifications > 0 ? ` (${unreadNotifications})` : ''}
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(primaryActionScreen)}
            className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] transition-smooth whitespace-nowrap shrink-0 cursor-pointer"
          >
            {primaryActionLabel}
          </button>
        </div>
      </div>
    </header>
  );
};
