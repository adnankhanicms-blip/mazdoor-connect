import React, { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { JobApplication, JobPosting, ScreenId } from '../types';

interface MyPostedJobsScreenProps {
  myJobs: JobPosting[];
  applications: JobApplication[];
  onBack: () => void;
  onViewJob: (job: JobPosting) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const MyPostedJobsScreen: React.FC<MyPostedJobsScreenProps> = ({
  myJobs,
  applications,
  onBack,
  onViewJob,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'completed' | 'cancelled'>('all');
  const filtered = myJobs.filter((j) => (filter === 'all' ? true : j.status === filter));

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
          <h1 className="text-2xl font-bold text-[#0F294A]">My Posted Jobs</h1>
          <p className="text-sm text-slate-600 mt-1">Manage applicants, hire workers, and mark completed work.</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('post-job')}
          className="px-4 py-2.5 rounded-lg bg-[#0F294A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Post New Job
        </button>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {(['all', 'open', 'in_progress', 'completed', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
              filter === tab ? 'bg-white text-[#0F294A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((job) => {
            const appCount = applications.filter((a) => a.jobId === job.id).length;
            return (
              <div
                key={job.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <span className="text-xs font-semibold uppercase text-emerald-700">
                      {job.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {job.area}, {job.city} · PKR {job.dailyWagePKR.toLocaleString()}/day · {job.hiredCount}/{job.requiredWorkers} hired · {appCount} applicant{appCount === 1 ? '' : 's'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onViewJob(job)}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] cursor-pointer"
                >
                  Manage Applicants
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">No jobs found in this status.</p>
        </div>
      )}
    </div>
  );
};
