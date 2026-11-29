import React, { useEffect, useRef, useState } from 'react';
import {
  ConfirmationResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
} from 'firebase/auth';
import { ArrowLeft, CheckCircle2, Info, Phone, Shield } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { isValidPakistaniPhone, normalizePakistaniPhone } from '../services/firestoreService';
import { LanguageCode, ScreenId } from '../types';
import { t } from '../data/translations';

interface AuthScreenProps {
  lang: LanguageCode;
  onNavigate: (screen: ScreenId) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ lang, onNavigate }) => {
  const [authTab, setAuthTab] = useState<'google' | 'phone'>('google');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupHint, setSetupHint] = useState(false);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      // Auth listener in App.tsx handles routing to role-select or dashboard
    } catch (err: any) {
      setError(err?.message || 'Google sign-in could not be completed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSetupHint(false);

    if (!isValidPakistaniPhone(phoneInput)) {
      setError('Enter a valid Pakistani mobile number (e.g., 03001234567 or +923001234567).');
      return;
    }

    const normalized = normalizePakistaniPhone(phoneInput);
    const e164 = '+92' + normalized.slice(1);

    setLoading(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }
      const result = await signInWithPhoneNumber(auth, e164, recaptchaRef.current);
      setConfirmationResult(result);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
        setSetupHint(true);
        setError('Phone OTP provider is not enabled yet in Firebase Console. Use "Quick Sign-In with Google + Mobile Number" or enable Phone Auth in Firebase Console.');
      } else {
        setError(err?.message || 'Failed to send SMS OTP. Try Google + Mobile Number sign-in.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setError('');
    setLoading(true);
    try {
      await confirmationResult.confirm(otpCode.trim());
    } catch (err: any) {
      setError(err?.message || 'Invalid OTP code. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10 sm:py-14 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('landing')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#0F294A]">Welcome to {t(lang, 'brandName')}</h1>
          <p className="text-sm text-slate-600 mt-1">
            Sign in or create your account. One Pakistani mobile number links to one account.
          </p>
        </div>

        {/* Method Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setAuthTab('google');
              setError('');
            }}
            className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold transition-smooth cursor-pointer ${
              authTab === 'google' ? 'bg-white text-[#0F294A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Instant Sign-In + Mobile
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('phone');
              setError('');
            }}
            className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold transition-smooth cursor-pointer ${
              authTab === 'phone' ? 'bg-white text-[#0F294A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mobile OTP (SMS)
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        {setupHint && (
          <div className="mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
            <p className="font-semibold flex items-center gap-1.5 text-[#0F294A]">
              <Info className="w-4 h-4" />
              To enable SMS OTP in Firebase Console:
            </p>
            <p>1. Open Firebase Console → Authentication → Sign-in method.</p>
            <p>2. Click "Add new provider" → Select "Phone" → Enable & Save.</p>
            <p>3. Meanwhile, use "Instant Sign-In + Mobile" tab — it works immediately and binds your unique Pakistani mobile number.</p>
          </div>
        )}

        {authTab === 'google' ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">How registration works:</p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Step 1: Verify your Google account securely in one tap.
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Step 2: Enter your unique Pakistani mobile number (03XX-XXXXXXX) and select Employer or Worker.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] disabled:opacity-60 transition-smooth flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Shield className="w-4 h-4 text-emerald-400" />
              {loading ? 'Connecting...' : 'Continue with Google Account'}
            </button>
          </div>
        ) : (
          <div>
            {!confirmationResult ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pakistani Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="03001234567"
                      className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A]"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Format: 03XXXXXXXXX or +923XXXXXXXXX
                  </p>
                </div>

                <div id="recaptcha-container" />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-smooth cursor-pointer"
                >
                  {loading ? 'Sending OTP...' : 'Send SMS Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Enter 6-Digit SMS OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-center font-mono-num text-lg tracking-widest focus:outline-none focus:border-[#0F294A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-smooth cursor-pointer"
                >
                  {loading ? 'Verifying...' : 'Verify & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmationResult(null)}
                  className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900 py-2 cursor-pointer"
                >
                  Change Mobile Number
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
