import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Briefcase,
  CheckCircle2,
  Flag,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  User,
} from 'lucide-react';
import { getCategoryLabel } from '../data/categories';
import { t } from '../data/translations';
import {
  blockUser,
  directHireWorker,
  fetchContactPhone,
  formatWhatsAppLink,
  submitUserReport,
  unblockUser,
} from '../services/firestoreService';
import {
  JobPosting,
  LabourCategory,
  LanguageCode,
  ScreenId,
  UserProfile,
  WorkerProfile,
  WorkerReview,
} from '../types';

interface WorkerProfileScreenProps {
  worker: WorkerProfile;
  reviews: WorkerReview[];
  employerJobs: JobPosting[];
  userProfile: UserProfile | null;
  categories: LabourCategory[];
  lang: LanguageCode;
  isBlockedByMe: boolean;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onStartChat: (worker: WorkerProfile) => void;
}

export const WorkerProfileScreen: React.FC<WorkerProfileScreenProps> = ({
  worker,
  reviews,
  employerJobs,
  userProfile,
  categories,
  lang,
  isBlockedByMe,
  onBack,
  onNavigate,
  onStartChat,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [contactPhone, setContactPhone] = useState<string | null>(null);
  const [showHireModal, setShowHireModal] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>('new');
  const [newJobTitle, setNewJobTitle] = useState(`Daily Work: ${worker.categories[0] || 'Labour'}`);
  const [offeredWage, setOfferedWage] = useState(String(worker.dailyWagePKR));
  const [workingHours, setWorkingHours] = useState('8 hours (9 AM - 5 PM)');
  const [hireLoading, setHireLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Fake profile / Misrepresentation');
  const [reportDetails, setReportDetails] = useState('');
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (userProfile) {
      fetchContactPhone('worker', worker.uid)
        .then((phone) => {
          if (mounted) setContactPhone(phone);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [worker.uid, userProfile]);

  const openEmployerJobs = employerJobs.filter((j) => j.status === 'open');

  const handleHireSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) {
      onNavigate('auth');
      return;
    }
    setHireLoading(true);
    setFeedback('');
    try {
      const existingJob = openEmployerJobs.find((j) => j.id === selectedJobId);
      await directHireWorker({
        employer: userProfile,
        worker,
        existingJob,
        newJobTitle,
        offeredWagePKR: Number(offeredWage) || worker.dailyWagePKR,
        workingHours,
      });
      setShowHireModal(false);
      setFeedback(`Hire offer sent to ${worker.fullName}! They have been notified.`);
    } catch (err: any) {
      setFeedback(err?.message || 'Could not complete hire request.');
    } finally {
      setHireLoading(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    if (reportDetails.trim().length < 4) return;
    setReportLoading(true);
    try {
      await submitUserReport({
        reporterId: userProfile.uid,
        reportedUserId: worker.uid,
        reportedUserName: worker.fullName,
        reason: reportReason,
        details: reportDetails,
      });
      setShowReportModal(false);
      setReportDetails('');
      setFeedback('Report submitted to platform administrators for review.');
    } catch (err: any) {
      setFeedback(err?.message || 'Could not submit report.');
    } finally {
      setReportLoading(false);
    }
  };

  const handleToggleBlock = async () => {
    if (!userProfile) {
      onNavigate('auth');
      return;
    }
    if (isBlockedByMe) {
      await unblockUser(userProfile.uid, worker.uid);
      setFeedback(`Unblocked ${worker.fullName}.`);
    } else {
      await blockUser(userProfile.uid, worker.uid);
      setFeedback(`Blocked ${worker.fullName}. You will no longer see them in search results.`);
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
        Back to Workers
      </button>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Main Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
            {worker.photoUrl && !imgFailed ? (
              <img
                src={worker.photoUrl}
                alt={worker.fullName}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-[#0F294A]" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{worker.fullName}</h1>
                <p className="text-sm font-semibold text-[#0F294A] mt-1">
                  {worker.categories.map((c) => getCategoryLabel(c, lang, categories)).join(' · ')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#0F294A] font-mono-num">
                  PKR {worker.dailyWagePKR.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">Expected daily wage</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-slate-400" />
                {worker.area}, {worker.city}, {worker.province}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{worker.experienceYears} years experience</span>
              {worker.age && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Age {worker.age}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  worker.availability === 'available' ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {worker.availability === 'available' ? t(lang, 'available') : t(lang, 'busy')}
              </span>
              {worker.isApproved && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t(lang, 'verified')}
                  </span>
                </>
              )}
            </div>

            {worker.bio && <p className="mt-4 text-sm text-slate-700 leading-relaxed">{worker.bio}</p>}

            {worker.skills.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-1.5">Skills & Specialties</p>
                <p className="text-sm text-slate-800">{worker.skills.join(' · ')}</p>
              </div>
            )}

            {/* Stats Row */}
            <div className="mt-5 grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Rating</p>
                <p className="text-lg font-bold text-slate-900 inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {worker.ratingCount > 0 ? worker.ratingAvg.toFixed(1) : 'New'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Reviews</p>
                <p className="text-lg font-bold text-slate-900 font-mono-num">{worker.ratingCount}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Jobs Completed</p>
                <p className="text-lg font-bold text-slate-900 font-mono-num">{worker.completedJobsCount}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {userProfile?.uid !== worker.uid && (
                <button
                  type="button"
                  onClick={() => (userProfile ? setShowHireModal(true) : onNavigate('auth'))}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  {t(lang, 'hireNow')}
                </button>
              )}

              {userProfile?.uid !== worker.uid && (
                <button
                  type="button"
                  onClick={() => (userProfile ? onStartChat(worker) : onNavigate('auth'))}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 inline-flex items-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  {t(lang, 'messageBtn')}
                </button>
              )}

              {contactPhone ? (
                <>
                  <a
                    href={`tel:${contactPhone}`}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 inline-flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4 text-[#0F294A]" />
                    {contactPhone}
                  </a>
                  <a
                    href={formatWhatsAppLink(
                      contactPhone,
                      `Assalam-o-Alaikum ${worker.fullName}, I found your profile on Mazdoor Connect.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-emerald-600 text-emerald-700 text-sm font-semibold hover:bg-emerald-50 inline-flex items-center gap-2"
                  >
                    {t(lang, 'whatsapp')}
                  </a>
                </>
              ) : (
                !userProfile && (
                  <button
                    type="button"
                    onClick={() => onNavigate('auth')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Phone className="w-4 h-4" />
                    Sign in to View Phone & WhatsApp
                  </button>
                )
              )}

              {userProfile && userProfile.uid !== worker.uid && (
                <div className="ml-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(true)}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleBlock}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    {isBlockedByMe ? 'Unblock' : 'Block'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#0F294A] mb-4">
          Employer Ratings & Reviews ({reviews.length})
        </h2>
        {reviews.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{rev.employerName}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No employer reviews yet for this worker.</p>
        )}
      </div>

      {/* Direct Hire Modal */}
      {showHireModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#0F294A]">Hire {worker.fullName}</h3>
            <form onSubmit={handleHireSubmit} className="space-y-4">
              {openEmployerJobs.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign to Job
                  </label>
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="new">Create a Quick Direct Job</option>
                    {openEmployerJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} (PKR {j.dailyWagePKR}/day)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedJobId === 'new' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Job Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newJobTitle}
                      onChange={(e) => setNewJobTitle(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Working Hours
                    </label>
                    <input
                      type="text"
                      required
                      value={workingHours}
                      onChange={(e) => setWorkingHours(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offered Daily Wage (PKR)
                </label>
                <input
                  type="number"
                  required
                  min={200}
                  max={100000}
                  value={offeredWage}
                  onChange={(e) => setOfferedWage(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHireModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={hireLoading}
                  className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {hireLoading ? 'Hiring...' : 'Confirm Hire'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Report {worker.fullName}</h3>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                >
                  <option>Fake profile / Misrepresentation</option>
                  <option>No-show or unreliable work</option>
                  <option>Abusive behavior</option>
                  <option>Fraud or scam attempt</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Details</label>
                <textarea
                  required
                  minLength={4}
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe the issue clearly..."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportLoading}
                  className="px-5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                >
                  {reportLoading ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
