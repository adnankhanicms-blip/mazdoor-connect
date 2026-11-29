import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Briefcase, CheckCircle2, Hammer } from 'lucide-react';
import { LocationSelector } from '../components/LocationSelector';
import { isValidPakistaniPhone, registerUserAccount } from '../services/firestoreService';
import { LanguageCode, ScreenId, UserProfile, UserRole } from '../types';
import { t } from '../data/translations';

interface RoleSelectionScreenProps {
  firebaseUser: User;
  lang: LanguageCode;
  onComplete: (profile: UserProfile, nextScreen: ScreenId) => void;
}

export const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({
  firebaseUser,
  lang,
  onComplete,
}) => {
  const [role, setRole] = useState<UserRole>('employer');
  const [fullName, setFullName] = useState(firebaseUser.displayName || '');
  const [phone, setPhone] = useState(firebaseUser.phoneNumber || '');
  const [location, setLocation] = useState({
    province: 'Khyber Pakhtunkhwa',
    district: 'Peshawar',
    city: 'Peshawar',
    area: 'Hayatabad',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidPakistaniPhone(phone)) {
      setError('Please enter a valid Pakistani mobile number (e.g. 03001234567).');
      return;
    }

    setLoading(true);
    try {
      const profile = await registerUserAccount({
        uid: firebaseUser.uid,
        fullName: fullName.trim(),
        phone,
        email: firebaseUser.email || undefined,
        role,
        province: location.province,
        district: location.district,
        city: location.city,
        area: location.area,
        photoUrl: firebaseUser.photoURL || undefined,
        preferredLang: lang,
      });
      onComplete(profile, profile.role === 'worker' ? 'user-profile' : 'employer-dashboard');
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 pb-24">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#0F294A]">Complete Your Mazdoor Connect Account</h1>
        <p className="text-sm text-slate-600 mt-1">
          Choose how you want to use Mazdoor Connect and bind your unique Pakistani mobile number.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Role Selector Cards */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Your Role
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`p-5 rounded-xl border text-left transition-smooth cursor-pointer ${
                  role === 'employer'
                    ? 'border-[#0F294A] bg-[#0F294A]/5 ring-2 ring-[#0F294A]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Briefcase className="w-6 h-6 text-[#0F294A]" />
                  {role === 'employer' && <CheckCircle2 className="w-5 h-5 text-[#0F294A]" />}
                </div>
                <p className="text-base font-bold text-slate-900">{t(lang, 'employerRole')}</p>
                <p className="text-xs text-slate-600 mt-1">{t(lang, 'employerDesc')}</p>
              </button>

              <button
                type="button"
                onClick={() => setRole('worker')}
                className={`p-5 rounded-xl border text-left transition-smooth cursor-pointer ${
                  role === 'worker'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Hammer className="w-6 h-6 text-emerald-700" />
                  {role === 'worker' && <CheckCircle2 className="w-5 h-5 text-emerald-700" />}
                </div>
                <p className="text-base font-bold text-slate-900">{t(lang, 'workerRole')}</p>
                <p className="text-xs text-slate-600 mt-1">{t(lang, 'workerDesc')}</p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Muhammad Tariq"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F294A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mobile Number (One number = One account)
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm font-mono-num focus:outline-none focus:border-[#0F294A]"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">Your Location in Pakistan</p>
            <LocationSelector
              province={location.province}
              district={location.district}
              city={location.city}
              area={location.area}
              onChange={setLocation}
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
            {loading
              ? 'Creating Account...'
              : role === 'worker'
                ? 'Continue to Worker Profile Setup'
                : 'Continue to Employer Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};
