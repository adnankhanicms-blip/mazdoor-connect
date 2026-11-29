import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, MapPin, MessageSquare, Phone, Star, Users } from 'lucide-react';
import { getCategoryLabel } from '../data/categories';
import { t } from '../data/translations';
import {
  applyForJob,
  fetchContactPhone,
  formatWhatsAppLink,
  submitWorkerReview,
  updateApplicationStatus,
  updateJobStatus,
} from '../services/firestoreService';
import {
  JobApplication,
  JobPosting,
  LabourCategory,
  LanguageCode,
  ScreenId,
  UserProfile,
  WorkerProfile,
} from '../types';

interface JobDetailsScreenProps {
  job: JobPosting;
  applications: JobApplication[];
  userProfile: UserProfile | null;
  myWorkerProfile: WorkerProfile | null;
  categories: LabourCategory[];
  lang: LanguageCode;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onStartChatWithUser: (otherUid: string, otherName: string) => void;
  onViewWorkerById: (workerId: string) => void;
}

export const JobDetailsScreen: React.FC<JobDetailsScreenProps> = ({
  job,
  applications,
  userProfile,
  myWorkerProfile,
  categories,
  lang,
  onBack,
  onNavigate,
  onStartChatWithUser,
  onViewWorkerById,
}) => {
  const [proposedWage, setProposedWage] = useState(String(job.dailyWagePKR));
  const [coverNote, setCoverNote] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [employerPhone, setEmployerPhone] = useState<string | null>(null);

  const [reviewTarget, setReviewTarget] = useState<JobApplication | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const isOwner = userProfile?.uid === job.employerId;
  const myApplication = applications.find(
    (a) => a.jobId === job.id && a.workerId === userProfile?.uid
  );
  const jobApplications = applications.filter((a) => a.jobId === job.id);

  useEffect(() => {
    let mounted = true;
    if (userProfile && !isOwner) {
      fetchContactPhone('employer', job.employerId)
        .then((p) => {
          if (mounted) setEmployerPhone(p);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [job.employerId, userProfile, isOwner]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    if (!userProfile) {
      onNavigate('auth');
      return;
    }
    if (!myWorkerProfile) {
      setError('Please create your Worker Profile in My Profile before applying for jobs.');
      return;
    }

    setApplyLoading(true);
    try {
      await applyForJob({
        job,
        worker: myWorkerProfile,
        coverNote,
        proposedWagePKR: Number(proposedWage) || job.dailyWagePKR,
      });
      setFeedback('Your application was sent to the employer!');
    } catch (err: any) {
      setError(err?.message || 'Could not submit application.');
    } finally {
      setApplyLoading(false);
    }
  };

  const handleMarkJobCompleted = async () => {
    try {
      await updateJobStatus(job.id, 'completed');
      for (const app of jobApplications.filter((a) => a.status === 'hired')) {
        await updateApplicationStatus(app, 'completed');
      }
      setFeedback('Job marked as completed! You can now rate and review hired workers.');
    } catch (err: any) {
      setError(err?.message || 'Could not update job status.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !reviewTarget) return;
    setReviewLoading(true);
    setError('');
    try {
      await submitWorkerReview({
        jobId: job.id,
        workerId: reviewTarget.workerId,
        employerId: userProfile.uid,
        employerName: userProfile.fullName,
        rating: reviewRating,
        comment: reviewComment.trim() || 'Good daily work performance.',
      });
      setReviewTarget(null);
      setReviewComment('');
      setFeedback(`Review submitted for ${reviewTarget.workerName}.`);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit review.');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Daily Jobs
      </button>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {feedback}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Job Detail Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {getCategoryLabel(job.category, lang, categories)} · {job.status.replace('_', ' ').toUpperCase()}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{job.title}</h1>
            <p className="text-sm text-slate-600 mt-1">Posted by {job.employerName}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-2xl font-bold text-[#0F294A] font-mono-num">
              PKR {job.dailyWagePKR.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">per day</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-600 pb-5 border-b border-slate-100">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-slate-400" />
            {job.area}, {job.city}, {job.province}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            {job.workingHours}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Users className="w-4 h-4 text-slate-400" />
            {job.hiredCount} of {job.requiredWorkers} workers hired
          </span>
        </div>

        <div className="mt-5">
          <h2 className="text-sm font-bold text-slate-900 mb-2">Work Description</h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.description}</p>
        </div>

        {/* Employer Contact / Chat Actions for Workers */}
        {!isOwner && userProfile && (
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartChatWithUser(job.employerId, job.employerName)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              Message Employer
            </button>
            {employerPhone && (
              <>
                <a
                  href={`tel:${employerPhone}`}
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#0F294A]" />
                  {employerPhone}
                </a>
                <a
                  href={formatWhatsAppLink(employerPhone, `Assalam-o-Alaikum ${job.employerName}, regarding your job "${job.title}" on Mazdoor Connect.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-emerald-600 text-emerald-700 text-xs font-semibold hover:bg-emerald-50 inline-flex items-center gap-2"
                >
                  WhatsApp
                </a>
              </>
            )}
          </div>
        )}

        {/* Employer Controls */}
        {isOwner && job.status !== 'completed' && job.status !== 'cancelled' && (
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleMarkJobCompleted}
              className="min-h-[42px] px-5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {t(lang, 'markCompleted')}
            </button>
            {job.status === 'open' && (
              <button
                type="button"
                onClick={() => updateJobStatus(job.id, 'cancelled')}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel Job
              </button>
            )}
          </div>
        )}
      </div>

      {/* Worker Application Box */}
      {!isOwner && job.status === 'open' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          {myApplication ? (
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F294A]">Application Submitted</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Status: <span className="font-semibold uppercase text-emerald-700">{myApplication.status}</span> · Offered Wage: PKR {myApplication.proposedWagePKR.toLocaleString()}/day
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('my-applications')}
                className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
              >
                View My Applications
              </button>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              <h2 className="text-lg font-bold text-[#0F294A]">{t(lang, 'applyNow')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Expected Daily Wage (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={200}
                    max={100000}
                    value={proposedWage}
                    onChange={(e) => setProposedWage(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Note to Employer (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="e.g. Available tomorrow 8 AM with my tools"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={applyLoading}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] disabled:opacity-60 cursor-pointer"
              >
                {applyLoading ? 'Submitting...' : userProfile ? 'Submit Application' : 'Sign In to Apply'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Employer Applicants List */}
      {isOwner && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#0F294A] mb-4">
            Applicants ({jobApplications.length})
          </h2>
          {jobApplications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {jobApplications.map((app) => (
                <div key={app.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewWorkerById(app.workerId)}
                        className="text-base font-bold text-[#0F294A] hover:underline cursor-pointer"
                      >
                        {app.workerName}
                      </button>
                      <span className="text-xs font-semibold uppercase text-emerald-700">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {app.workerCategory} · {app.workerArea}, {app.workerCity} · Proposed: PKR {app.proposedWagePKR.toLocaleString()}/day
                    </p>
                    {app.coverNote && <p className="text-sm text-slate-700 mt-1.5">"{app.coverNote}"</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartChatWithUser(app.workerId, app.workerName)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Message
                    </button>

                    {app.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateApplicationStatus(app, 'hired')}
                          className="min-h-[38px] px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          Hire
                        </button>
                        <button
                          type="button"
                          onClick={() => updateApplicationStatus(app, 'rejected')}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {(app.status === 'hired' || app.status === 'completed') && (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(app)}
                        className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" />
                        {t(lang, 'rateWorker')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No workers have applied to this job yet.</p>
          )}
        </div>
      )}

      {/* Rating & Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#0F294A]">Rate & Review {reviewTarget.workerName}</h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Star Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className="p-2 rounded-lg border border-slate-200 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          num <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Review Comment</label>
                <textarea
                  required
                  minLength={2}
                  maxLength={600}
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share punctuality, work quality, and attitude..."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="px-5 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] cursor-pointer"
                >
                  {reviewLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
