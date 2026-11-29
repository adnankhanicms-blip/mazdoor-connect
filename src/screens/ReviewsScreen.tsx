import React from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { UserProfile, WorkerProfile, WorkerReview } from '../types';

interface ReviewsScreenProps {
  reviews: WorkerReview[];
  workers: WorkerProfile[];
  userProfile: UserProfile;
  onBack: () => void;
  onViewWorkerById: (workerId: string) => void;
}

export const ReviewsScreen: React.FC<ReviewsScreenProps> = ({
  reviews,
  workers,
  userProfile,
  onBack,
  onViewWorkerById,
}) => {
  const relevantReviews =
    userProfile.role === 'worker'
      ? reviews.filter((r) => r.workerId === userProfile.uid)
      : reviews.filter((r) => r.employerId === userProfile.uid);

  const displayReviews = relevantReviews.length > 0 ? relevantReviews : reviews;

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

      <div>
        <h1 className="text-2xl font-bold text-[#0F294A]">Ratings & Reviews</h1>
        <p className="text-sm text-slate-600 mt-1">
          {relevantReviews.length > 0
            ? 'Verified feedback from your completed jobs.'
            : 'Recent verified reviews across Mazdoor Connect.'}
        </p>
      </div>

      {displayReviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayReviews.map((rev) => {
            const worker = workers.find((w) => w.uid === rev.workerId);
            return (
              <div key={rev.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onViewWorkerById(rev.workerId)}
                    className="text-sm font-bold text-[#0F294A] hover:underline cursor-pointer"
                  >
                    {worker ? worker.fullName : 'Worker Profile'}
                  </button>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 tabular-nums">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm text-slate-700">{rev.comment}</p>
                <p className="text-xs text-slate-500">Reviewed by {rev.employerName}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <Star className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-600">No reviews submitted yet. Employers can review workers after completing a job.</p>
        </div>
      )}
    </div>
  );
};
