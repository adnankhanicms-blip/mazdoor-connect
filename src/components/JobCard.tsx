import React from 'react';
import { Clock, MapPin, Users } from 'lucide-react';
import { JobPosting, LabourCategory, LanguageCode } from '../types';
import { getCategoryLabel } from '../data/categories';
import { t } from '../data/translations';

interface JobCardProps {
  job: JobPosting;
  lang: LanguageCode;
  categories: LabourCategory[];
  distanceKm?: number | null;
  hasApplied?: boolean;
  onViewJob: (job: JobPosting) => void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  lang,
  categories,
  distanceKm,
  hasApplied,
  onViewJob,
}) => {
  const categoryLabel = getCategoryLabel(job.category, lang, categories);
  const statusColor =
    job.status === 'open'
      ? 'text-emerald-700'
      : job.status === 'in_progress'
        ? 'text-amber-700'
        : job.status === 'completed'
          ? 'text-[#0F294A]'
          : 'text-slate-500';

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-smooth">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-700">{categoryLabel}</p>
            <h3 className="text-base font-bold text-slate-900 mt-1 line-clamp-2">{job.title}</h3>
          </div>
          <span className={`text-xs font-semibold uppercase tracking-wide shrink-0 ${statusColor}`}>
            {job.status.replace('_', ' ')}
          </span>
        </div>

        <p className="text-sm text-slate-600 mt-2 line-clamp-2">{job.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.area}, {job.city}
          </span>
          {distanceKm !== null && distanceKm !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-600">{distanceKm} km</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {job.workingHours}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {job.hiredCount}/{job.requiredWorkers} hired
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-lg font-bold text-slate-900 font-mono-num">
            PKR {job.dailyWagePKR.toLocaleString()}
          </span>
          <span className="text-xs text-slate-500 ml-1">/ day</span>
        </div>

        <button
          type="button"
          onClick={() => onViewJob(job)}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-smooth whitespace-nowrap cursor-pointer ${
            hasApplied
              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              : 'bg-[#0F294A] text-white hover:bg-[#173a66]'
          }`}
        >
          {hasApplied ? t(lang, 'alreadyApplied') : 'View & Apply'}
        </button>
      </div>
    </article>
  );
};
