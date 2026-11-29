import React from 'react';
import { Briefcase, Home, LayoutDashboard, MessageSquare, Users } from 'lucide-react';
import { LanguageCode, ScreenId, UserProfile } from '../types';
import { t } from '../data/translations';

interface MobileBottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  userProfile: UserProfile | null;
  lang: LanguageCode;
  isAdmin: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
  userProfile,
  lang,
  isAdmin,
}) => {
  const dashScreen: ScreenId = !userProfile
    ? 'auth'
    : isAdmin
      ? 'admin-dashboard'
      : userProfile.role === 'worker'
        ? 'worker-dashboard'
        : 'employer-dashboard';

  const items: { id: ScreenId; label: string; icon: React.ReactNode; active: boolean }[] = [
    {
      id: 'landing',
      label: t(lang, 'navHome'),
      icon: <Home className="w-5 h-5" />,
      active: currentScreen === 'landing',
    },
    {
      id: 'find-workers',
      label: t(lang, 'navFindWorkers'),
      icon: <Users className="w-5 h-5" />,
      active: currentScreen === 'find-workers' || currentScreen === 'worker-profile',
    },
    {
      id: 'find-jobs',
      label: t(lang, 'navFindJobs'),
      icon: <Briefcase className="w-5 h-5" />,
      active: currentScreen === 'find-jobs' || currentScreen === 'job-details',
    },
    {
      id: 'messages',
      label: t(lang, 'navMessages'),
      icon: <MessageSquare className="w-5 h-5" />,
      active: currentScreen === 'messages',
    },
    {
      id: dashScreen,
      label: userProfile ? t(lang, 'navDashboard') : t(lang, 'navSignIn'),
      icon: <LayoutDashboard className="w-5 h-5" />,
      active:
        currentScreen === 'employer-dashboard' ||
        currentScreen === 'worker-dashboard' ||
        currentScreen === 'admin-dashboard' ||
        currentScreen === 'auth',
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-smooth ${
              item.active ? 'text-[#0F294A] font-semibold' : 'text-slate-500'
            }`}
          >
            <span className={item.active ? 'text-emerald-600' : ''}>{item.icon}</span>
            <span className="text-[11px] leading-tight truncate max-w-full">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
