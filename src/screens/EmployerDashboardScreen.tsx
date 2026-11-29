import React from 'react';
import { Bell, Briefcase, LogOut, MessageSquare, Plus, Star, User, Users } from 'lucide-react';
import { t } from '../data/translations';
import { updateApplicationStatus } from '../services/firestoreService';
import { JobApplication, JobPosting, LanguageCode, ScreenId, UserProfile } from '../types';

interface EmployerDashboardScreenProps {
  userProfile: UserProfile;
  myJobs: JobPosting[];
  employerApplications: JobApplication[];
  unreadNotifications: number;
  lang: LanguageCode;
  isAdmin: boolean;
  onNavigate: (screen: ScreenId) => void;
  onViewJob: (job: JobPosting) => void;
  onSignOut: () => void;
}

export const EmployerDashboardScreen: React.FC<EmployerDashboardScreenProps> = ({
  userProfile,
  myJobs,
  employerApplications,
  unreadNotifications,
  lang,
  isAdmin,
  onNavigate,
  onViewJob,
  onSignOut,
}) => {
  const activeJobs = myJobs.filter((j) => j.status === 'open' || j.status === 'in_progress');
  const completedJobs = myJobs.filter((j) => j.status === 'completed');
  const pendingApps = employerApplications.filter((a) => a.status === 'pending');
  const hiredApps = employerApplications.filter((a) => a.status === 'hired' || a.status === 'completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">{t(lang, 'employerRole')}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A] mt-0.5">
            {userProfile.fullName}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {userProfile.area ? `${userProfile.area}, ` : ''}{userProfile.city} · {userProfile.phone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('post-job')}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t(lang, 'navPostJob')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('find-workers')}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            {t(lang, 'navFindWorkers')}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin-dashboard')}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#0F294A] text-[#0F294A] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Jobs</p>
          <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{activeJobs.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Pending Applicants</p>
          <p className="text-2xl font-bold text-amber-700 font-mono-num mt-1">{pendingApps.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Workers Hired</p>
          <p className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">{hiredApps.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Completed Jobs</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-num mt-1">{completedJobs.length}</p>
        </div>
      </div>

      {/* Quick Navigation Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('my-jobs')}
          className="min-h-[54px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] flex items-center gap-2.5 cursor-pointer"
        >
          <Briefcase className="w-4 h-4 text-[#0F294A]" />
          <span className="text-xs font-semibold text-slate-800">{t(lang, 'myPostedJobs')}</span>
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

      {/* Pending Applicants Queue */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#0F294A]">Pending Applicants ({pendingApps.length})</h2>
          <button
            type="button"
            onClick={() => onNavigate('my-jobs')}
            className="text-xs font-semibold text-[#0F294A] hover:underline cursor-pointer"
          >
            Manage All Jobs →
          </button>
        </div>

        {pendingApps.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {pendingApps.slice(0, 5).map((app) => (
              <div key={app.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {app.workerName} · <span className="font-normal text-slate-600">{app.jobTitle}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {app.workerArea}, {app.workerCity} · Proposed PKR {app.proposedWagePKR.toLocaleString()}/day
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateApplicationStatus(app, 'hired')}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                  >
                    Hire
                  </button>
                  <button
                    type="button"
                    onClick={() => updateApplicationStatus(app, 'rejected')}
                    className="px-3.5 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No pending applicants right now.</p>
        )}
      </section>

      {/* Recent Posted Jobs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#0F294A]">Your Recent Daily Jobs</h2>
          <button
            type="button"
            onClick={() => onNavigate('post-job')}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            + Post New Job
          </button>
        </div>
        {myJobs.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {myJobs.slice(0, 5).map((job) => (
              <div key={job.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">{job.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {job.city} · PKR {job.dailyWagePKR.toLocaleString()}/day · {job.hiredCount}/{job.requiredWorkers} hired · {job.status.replace('_', ' ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewJob(job)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-sm text-slate-500 mb-3">You haven't posted any daily jobs yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('post-job')}
              className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
            >
              Post Your First Job
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
