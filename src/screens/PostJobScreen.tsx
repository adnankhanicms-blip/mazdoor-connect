import React, { useState } from 'react';
import { ArrowLeft, LocateFixed } from 'lucide-react';
import { LocationSelector } from '../components/LocationSelector';
import { getCategoryLabel } from '../data/categories';
import { t } from '../data/translations';
import { createJobPosting } from '../services/firestoreService';
import { LabourCategory, LanguageCode, ScreenId, UserProfile } from '../types';

interface PostJobScreenProps {
  userProfile: UserProfile;
  categories: LabourCategory[];
  lang: LanguageCode;
  onJobPosted: (jobId: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const PostJobScreen: React.FC<PostJobScreenProps> = ({
  userProfile,
  categories,
  lang,
  onJobPosted,
  onNavigate,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Mason (Raj Mistri)');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState({
    province: userProfile.province || 'Khyber Pakhtunkhwa',
    district: userProfile.district || userProfile.city || 'Peshawar',
    city: userProfile.city || 'Peshawar',
    area: userProfile.area || 'Hayatabad',
  });
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  const [requiredWorkers, setRequiredWorkers] = useState('1');
  const [workingHours, setWorkingHours] = useState('8 hours (8:00 AM - 4:00 PM)');
  const [dailyWagePKR, setDailyWagePKR] = useState('2000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDetectGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3) {
      setError('Job title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please describe the work in at least 10 characters.');
      return;
    }

    setLoading(true);
    try {
      const jobId = await createJobPosting({
        employerId: userProfile.uid,
        employerName: userProfile.fullName,
        employerPhone: userProfile.phone,
        title,
        category,
        description,
        province: location.province,
        district: location.district,
        city: location.city,
        area: location.area,
        lat: gps?.lat,
        lng: gps?.lng,
        requiredWorkers: Number(requiredWorkers) || 1,
        workingHours,
        dailyWagePKR: Number(dailyWagePKR) || 1500,
      });
      onJobPosted(jobId);
    } catch (err: any) {
      setError(err?.message || 'Failed to post daily job.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('employer-dashboard')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#0F294A]">{t(lang, 'ctaPostJob')}</h1>
        <p className="text-sm text-slate-600 mt-1">
          Reach nearby daily-wage workers in {location.city || 'Pakistan'} with clear PKR wages.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Job Title</label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Need 2 Masons for Room Plastering"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Labour Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {getCategoryLabel(c.name, lang, categories)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Offered Daily Wage (PKR)
              </label>
              <input
                type="number"
                required
                min={200}
                max={100000}
                value={dailyWagePKR}
                onChange={(e) => setDailyWagePKR(e.target.value)}
                className={`${inputClass} font-mono-num`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Required Workers
              </label>
              <input
                type="number"
                required
                min={1}
                max={200}
                value={requiredWorkers}
                onChange={(e) => setRequiredWorkers(e.target.value)}
                className={`${inputClass} font-mono-num`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Working Hours
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                placeholder="e.g. 8 hours (8 AM - 4 PM)"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-700">Work Location</p>
              <button
                type="button"
                onClick={handleDetectGps}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                {gps ? 'GPS Pin Attached' : 'Attach GPS Pin (Optional)'}
              </button>
            </div>
            <LocationSelector
              province={location.province}
              district={location.district}
              city={location.city}
              area={location.area}
              onChange={setLocation}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Work Description & Site Instructions
            </label>
            <textarea
              required
              minLength={10}
              maxLength={1500}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the work scope, tools required, lunch/tea if provided, and site landmark..."
              className="w-full p-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]"
            />
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] disabled:opacity-60 transition-smooth cursor-pointer"
          >
            {loading ? 'Posting Job...' : 'Publish Daily Job'}
          </button>
        </form>
      </div>
    </div>
  );
};
