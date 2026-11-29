import React, { useState } from 'react';
import { ArrowLeft, Camera, LocateFixed, User } from 'lucide-react';
import { LocationSelector } from '../components/LocationSelector';
import { getCategoryLabel } from '../data/categories';
import { uploadProfilePhoto } from '../firebase';
import { saveWorkerProfile, updateUserProfileFields } from '../services/firestoreService';
import {
  AvailabilityStatus,
  LabourCategory,
  LanguageCode,
  UserProfile,
  UserRole,
  WorkerProfile,
} from '../types';

interface UserProfileScreenProps {
  userProfile: UserProfile;
  workerProfile: WorkerProfile | null;
  categories: LabourCategory[];
  lang: LanguageCode;
  isAdmin: boolean;
  onChangeLang: (lang: LanguageCode) => void;
  onBack: () => void;
}

export const UserProfileScreen: React.FC<UserProfileScreenProps> = ({
  userProfile,
  workerProfile,
  categories,
  lang,
  isAdmin,
  onChangeLang,
  onBack,
}) => {
  const [role, setRole] = useState<UserRole>(userProfile.role === 'admin' ? 'employer' : userProfile.role);
  const [fullName, setFullName] = useState(workerProfile?.fullName || userProfile.fullName);
  const [age, setAge] = useState(workerProfile?.age ? String(workerProfile.age) : '');
  const [photoUrl, setPhotoUrl] = useState(workerProfile?.photoUrl || userProfile.photoUrl || '');
  const [location, setLocation] = useState({
    province: workerProfile?.province || userProfile.province || 'Khyber Pakhtunkhwa',
    district: workerProfile?.district || userProfile.district || userProfile.city || 'Peshawar',
    city: workerProfile?.city || userProfile.city || 'Peshawar',
    area: workerProfile?.area || userProfile.area || 'Hayatabad',
  });
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(
    workerProfile?.lat && workerProfile?.lng
      ? { lat: workerProfile.lat, lng: workerProfile.lng }
      : null
  );

  // Worker-specific fields
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    workerProfile?.categories || [categories[0]?.name || 'Mason (Raj Mistri)']
  );
  const [skillsText, setSkillsText] = useState((workerProfile?.skills || []).join(', '));
  const [experienceYears, setExperienceYears] = useState(String(workerProfile?.experienceYears ?? 2));
  const [dailyWagePKR, setDailyWagePKR] = useState(String(workerProfile?.dailyWagePKR ?? 2000));
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    workerProfile?.availability || 'available'
  );
  const [bio, setBio] = useState(workerProfile?.bio || '');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    try {
      const url = await uploadProfilePhoto(userProfile.uid, file);
      setPhotoUrl(url);
    } catch (err: any) {
      setError(err?.message || 'Could not process image. Please choose a smaller JPG or PNG.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const toggleCategory = (catName: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(catName)) {
        return prev.length > 1 ? prev.filter((c) => c !== catName) : prev;
      }
      if (prev.length >= 5) return prev;
      return [...prev, catName];
    });
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateUserProfileFields(userProfile.uid, {
        fullName,
        province: location.province,
        district: location.district,
        city: location.city,
        area: location.area,
        photoUrl: photoUrl || undefined,
        preferredLang: lang,
        role: userProfile.role === 'admin' ? undefined : role,
      });

      if (role === 'worker') {
        const skills = skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        await saveWorkerProfile({
          uid: userProfile.uid,
          fullName,
          age: age ? Number(age) : undefined,
          phone: userProfile.phone,
          province: location.province,
          district: location.district,
          city: location.city,
          area: location.area,
          lat: gps?.lat,
          lng: gps?.lng,
          categories: selectedCategories,
          skills,
          experienceYears: Number(experienceYears) || 0,
          dailyWagePKR: Number(dailyWagePKR) || 1500,
          availability,
          bio,
          photoUrl: photoUrl || undefined,
          isAdminUser: isAdmin,
        });
      }

      setSuccess('Profile saved successfully!');
    } catch (err: any) {
      setError(err?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-bold text-[#0F294A]">My Profile & Settings</h1>
            <p className="text-xs text-slate-500 mt-1">Mobile: {userProfile.phone} (Verified Account)</p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {([
              { code: 'en', label: 'English' },
              { code: 'ur', label: 'اردو' },
              { code: 'ps', label: 'پښتو' },
            ] as { code: LanguageCode; label: string }[]).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => onChangeLang(l.code)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === l.code ? 'bg-[#0F294A] text-white' : 'text-slate-600'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          {/* Photo Upload */}
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
              {photoUrl ? (
                <img src={photoUrl} alt={fullName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-slate-400" />
              )}
            </div>
            <div>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer">
                <Camera className="w-4 h-4 text-[#0F294A]" />
                {uploadingPhoto ? 'Uploading...' : 'Upload Profile Photo'}
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
              <p className="text-[11px] text-slate-500 mt-1">Clear photo helps employers trust and hire faster.</p>
            </div>
          </div>

          {/* Account Role Toggle (non-admin) */}
          {userProfile.role !== 'admin' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Account Mode</label>
              <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    role === 'employer' ? 'bg-white text-[#0F294A] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Employer / Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('worker')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    role === 'worker' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Worker / Mazdoor
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>

            {role === 'worker' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age (Optional)</label>
                <input
                  type="number"
                  min={16}
                  max={90}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 32"
                  className={`${inputClass} font-mono-num`}
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-700">Location</p>
              {role === 'worker' && (
                <button
                  type="button"
                  onClick={handleDetectGps}
                  className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  {gps ? 'GPS Coordinates Saved' : 'Use Current GPS Location'}
                </button>
              )}
            </div>
            <LocationSelector
              province={location.province}
              district={location.district}
              city={location.city}
              area={location.area}
              onChange={setLocation}
            />
          </div>

          {role === 'worker' && (
            <div className="pt-4 border-t border-slate-200 space-y-5">
              <h2 className="text-base font-bold text-[#0F294A]">Worker Trade & Wage Details</h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Select Work Categories (1 to 5)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((cat) => {
                    const active = selectedCategories.includes(cat.name);
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => toggleCategory(cat.name)}
                        className={`min-h-[40px] px-3 py-2 rounded-lg border text-xs font-medium text-left transition-smooth cursor-pointer ${
                          active
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {getCategoryLabel(cat.name, lang, categories)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={70}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className={`${inputClass} font-mono-num`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expected Daily Wage (PKR)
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

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Current Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                    className={inputClass}
                  >
                    <option value="available">Available for Work</option>
                    <option value="busy">Busy</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="e.g. Brickwork, Plastering, Marble Fixing"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Work Bio (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your tools, experience, and areas you cover..."
                  className="w-full p-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto min-h-[46px] px-8 py-2.5 rounded-xl bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};
