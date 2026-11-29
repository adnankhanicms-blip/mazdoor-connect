import React, { useState } from 'react';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { JobApplication, JobPosting, ScreenId } from '../types';

interface MyApplicationsScreenProps {
  applications: JobApplication[];
  jobs: JobPosting[];
  onBack: () => void;
  onViewJob: (job: JobPosting) => void;
  onStartChatWithUser: (otherUid: string, otherName: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const MyApplicationsScreen: React.FC<MyApplicationsScreenProps> = ({
  applications,
  jobs,
  onBack,
  onViewJob,
  onStartChatWithUser,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'hired' | 'completed' | 'rejected'>('all');

  const filtered = applications.filter((a) => (filter === 'all' ? true : a.status === filter));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F294A]">My Job Applications</h1>
          <p className="text-sm text-slate-600 mt-1">Track your daily work offers and application statuses.</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('find-jobs')}
          className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
        >
          Browse More Jobs
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {(['all', 'pending', 'hired', 'completed', 'rejected'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
              filter === tab ? 'bg-white text-[#0F294A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((app) => {
            const linkedJob = jobs.find((j) => j.id === app.jobId);
            return (
              <div
                key={app.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{app.jobTitle}</h3>
                    <span
                      className={`text-xs font-bold uppercase ${
                        app.status === 'hired' || app.status === 'completed'
                          ? 'text-emerald-700'
                          : app.status === 'rejected'
                            ? 'text-red-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Employer: {app.employerName} · Offered: PKR {app.proposedWagePKR.toLocaleString()}/day
                  </p>
                  {app.coverNote && <p className="text-xs text-slate-600 mt-1.5">Note: {app.coverNote}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartChatWithUser(app.employerId, app.employerName)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Message
                  </button>
                  {linkedJob && (
                    <button
                      type="button"
                      onClick={() => onViewJob(linkedJob)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      Job Details
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">No applications found in this category.</p>
        </div>
      )}
    </div>
  );
};
