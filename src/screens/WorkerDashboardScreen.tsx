import React, { useState } from 'react';
import { Bell, Briefcase, CheckCircle2, Clock, LogOut, MessageSquare, Star, User } from 'lucide-react';
import { t } from '../data/translations';
import { toggleWorkerAvailability } from '../services/firestoreService';
import { JobApplication, JobPosting, LanguageCode, ScreenId, UserProfile, WorkerProfile } from '../types';

interface WorkerDashboardScreenProps {
  userProfile: UserProfile;
  workerProfile: WorkerProfile | null;
  myApplications: JobApplication[];
  openJobs: JobPosting[];
  unreadNotifications: number;
  lang: LanguageCode;
  isAdmin: boolean;
  onNavigate: (screen: ScreenId) => void;
  onViewJob: (job: JobPosting) => void;
  onSignOut: () => void;
}

export const WorkerDashboardScreen: React.FC<WorkerDashboardScreenProps> = ({
  userProfile,
  workerProfile,
  myApplications,
  openJobs,
  unreadNotifications,
  lang,
  isAdmin,
  onNavigate,
  onViewJob,
  onSignOut,
}) => {
  const [toggling, setToggling] = useState(false);

  const hiredCount = myApplications.filter((a) => a.status === 'hired' || a.status === 'completed').length;
  const pendingCount = myApplications.filter((a) => a.status === 'pending').length;

  const matchingJobs = openJobs.filter(
    (j) =>
      j.city.toLowerCase() === (workerProfile?.city || userProfile.city).toLowerCase() ||
      (workerProfile?.categories || []).includes(j.category)
  );

  const handleToggleAvailability = async () => {
    if (!workerProfile) return;
    setToggling(true);
    try {
      const next = workerProfile.availability === 'available' ? 'busy' : 'available';
      await toggleWorkerAvailability(workerProfile.uid, next);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">{t(lang, 'workerRole')}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A] mt-0.5">
            {userProfile.fullName}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {workerProfile ? `${workerProfile.categories.join(' · ')} · ` : ''}
            {userProfile.city} · {userProfile.phone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {workerProfile && (
            <button
              type="button"
              disabled={toggling}
              onClick={handleToggleAvailability}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-smooth cursor-pointer ${
                workerProfile.availability === 'available'
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-amber-600 text-white hover:bg-amber-700'
              }`}
            >
              Status: {workerProfile.availability === 'available' ? t(lang, 'available') : t(lang, 'busy')} (Tap to Switch)
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('find-jobs')}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] cursor-pointer"
          >
            {t(lang, 'navFindJobs')}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin-dashboard')}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#0F294A] text-[#0F294A] text-xs font-semibold cursor-pointer"
            >
              {t(lang, 'adminPanel')}
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t(lang, 'signOut')}
          </button>
        </div>
      </div>

      {/* Worker Profile Setup / Approval Notice */}
      {!workerProfile ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-amber-900">Complete Your Worker Profile</h2>
            <p className="text-sm text-amber-800 mt-1">
              Add your trade category, skills, experience, photo, and expected daily wage in PKR so employers can find and hire you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('user-profile')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F294A] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Setup Worker Profile
          </button>
        </div>
      ) : !workerProfile.isApproved ? (
        <div className="bg-slate-100 border border-slate-300 rounded-2xl p-5 flex items-center gap-3">
          <Clock className="w-5 h-5 text-amber-700 shrink-0" />
          <div className="text-sm text-slate-800">
            <span className="font-bold">{t(lang, 'pendingApproval')}:</span> Your profile is saved and awaits admin approval before appearing in public worker search. You can still browse and apply for daily jobs now!
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-sm text-emerald-900">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>Your worker profile is verified and live in public search.</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Pending Applications</p>
          <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Hired / Active Work</p>
          <p className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">{hiredCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Daily Wage</p>
          <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">
            PKR {(workerProfile?.dailyWagePKR || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rating</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-num mt-1">
            {workerProfile && workerProfile.ratingCount > 0 ? `${workerProfile.ratingAvg.toFixed(1)} / 5` : 'New'}
          </p>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('my-applications')}
          className="min-h-[54px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] flex items-center gap-2.5 cursor-pointer"
        >
          <Briefcase className="w-4 h-4 text-[#0F294A]" />
          <span className="text-xs font-semibold text-slate-800">{t(lang, 'myApplications')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('messages')}
          className="min-h-[54px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] flex items-center gap-2.5 cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-semibold text-slate-800">{t(lang, 'navMessages')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('notifications')}
          className="min-h-[54px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] flex items-center gap-2.5 cursor-pointer"
        >
          <Bell className="w-4 h-4 text-[#0F294A]" />
          <span className="text-xs font-semibold text-slate-800">
            {t(lang, 'notifications')} {unreadNotifications > 0 ? `(${unreadNotifications})` : ''}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('reviews')}
          className="min-h-[54px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] flex items-center gap-2.5 cursor-pointer"
        >
          <Star className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-semibold text-slate-800">{t(lang, 'ratingsReviews')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('user-profile')}
          className="min-h-[54px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] flex items-center gap-2.5 cursor-pointer"
        >
          <User className="w-4 h-4 text-[#0F294A]" />
          <span className="text-xs font-semibold text-slate-800">{t(lang, 'myProfile')}</span>
        </button>
      </div>

      {/* Matching Nearby Jobs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#0F294A]">Nearby & Matching Daily Jobs</h2>
          <button
            type="button"
            onClick={() => onNavigate('find-jobs')}
            className="text-xs font-semibold text-[#0F294A] hover:underline cursor-pointer"
          >
            Browse All Jobs →
          </button>
        </div>

        {matchingJobs.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {matchingJobs.slice(0, 5).map((job) => (
              <div key={job.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">{job.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {job.area}, {job.city} · {job.category} · PKR {job.dailyWagePKR.toLocaleString()}/day
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewJob(job)}
                  className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] cursor-pointer"
                >
                  View & Apply
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No matching open jobs in your city right now. Browse all cities to find work.</p>
        )}
      </section>
    </div>
  );
};
