import React, { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, MapPin, Search, ShieldCheck, Users } from 'lucide-react';
import { JobCard } from '../components/JobCard';
import { WorkerCard } from '../components/WorkerCard';
import { getCategoryLabel } from '../data/categories';
import { PAKISTAN_CITIES } from '../data/pakistanLocations';
import { t } from '../data/translations';
import { JobPosting, LabourCategory, LanguageCode, ScreenId, UserProfile, WorkerProfile } from '../types';

interface LandingScreenProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  categories: LabourCategory[];
  workers: WorkerProfile[];
  jobs: JobPosting[];
  userProfile: UserProfile | null;
  onNavigate: (screen: ScreenId) => void;
  onSearchWorkers: (city: string, category: string) => void;
  onViewWorker: (worker: WorkerProfile) => void;
  onViewJob: (job: JobPosting) => void;
  onMessageWorker: (worker: WorkerProfile) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  lang,
  onChangeLang,
  categories,
  workers,
  jobs,
  userProfile,
  onNavigate,
  onSearchWorkers,
  onViewWorker,
  onViewJob,
  onMessageWorker,
}) => {
  const [quickCity, setQuickCity] = useState('');
  const [quickCategory, setQuickCategory] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchWorkers(quickCity, quickCategory);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Language & Regional Strip */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-600 font-medium">
            Pakistan Daily Labour Marketplace · Peshawar · Islamabad · Lahore · Karachi
          </p>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg" role="group" aria-label="Language Switcher">
            {([
              { code: 'en', label: 'English' },
              { code: 'ur', label: 'اردو' },
              { code: 'ps', label: 'پښتو' },
            ] as { code: LanguageCode; label: string }[]).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLang(item.code)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-smooth cursor-pointer ${
                  lang === item.code
                    ? 'bg-[#0F294A] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:py-6">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-3">
              {t(lang, 'brandName')} · Pakistan
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F294A] tracking-tight leading-[1.15] text-balance">
              {t(lang, 'tagline')}
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              {t(lang, 'heroSubtitle')}
            </p>

            {/* Primary CTA + Secondary Action */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('find-workers')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] transition-smooth inline-flex items-center gap-2 cursor-pointer"
              >
                {t(lang, 'ctaFindWorkers')}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    userProfile
                      ? userProfile.role === 'worker'
                        ? 'find-jobs'
                        : 'post-job'
                      : 'auth'
                  )
                }
                className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-smooth inline-flex items-center gap-2 cursor-pointer"
              >
                {userProfile?.role === 'worker' ? t(lang, 'ctaBrowseJobs') : t(lang, 'ctaRegisterWorker')}
              </button>
            </div>

            {/* Quick Search Bar */}
            <form
              onSubmit={handleQuickSearch}
              className="mt-8 bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
            >
              <div className="sm:col-span-5">
                <label className="sr-only">City</label>
                <select
                  value={quickCity}
                  onChange={(e) => setQuickCity(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#0F294A]"
                >
                  <option value="">{t(lang, 'allCities')}</option>
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.city} ({c.province})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="sr-only">Category</label>
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#0F294A]"
                >
                  <option value="">{t(lang, 'searchCategoryPlaceholder')}</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.name}>
                      {getCategoryLabel(cat.name, lang, categories)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="sm:col-span-3 min-h-[44px] px-4 rounded-lg bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] transition-smooth inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                {t(lang, 'searchBtn')}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_mazdoor_connect_1795959751853.jpg"
                  alt="Pakistani craftsmen and contractor reviewing construction site plans"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0F294A] to-emerald-800 flex items-center justify-center p-8 text-white text-center">
                  <div>
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-80" />
                    <p className="text-lg font-bold">{t(lang, 'brandName')}</p>
                    <p className="text-sm text-white/80 mt-1">{t(lang, 'tagline')}</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                <p className="text-sm font-semibold">
                  {t(lang, 'payDirectlyNote')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column Marketplace Summary Strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Verified Workers</p>
            <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{workers.length}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Open Daily Jobs</p>
            <p className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">{jobs.length}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Pakistani Cities</p>
            <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{PAKISTAN_CITIES.length}+</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Trade Categories</p>
            <p className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">{categories.length}</p>
          </div>
        </div>
      </section>

      {/* Labour Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-[#0F294A]">{t(lang, 'categoriesHeading')}</h2>
            <p className="text-sm text-slate-600 mt-1">
              Tap any trade to browse verified local workers in your area.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('find-workers')}
            className="text-sm font-semibold text-[#0F294A] hover:text-emerald-700 whitespace-nowrap cursor-pointer"
          >
            View All →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onSearchWorkers('', cat.name)}
              className="min-h-[60px] bg-white border border-slate-200 rounded-xl p-3.5 text-left hover:border-[#0F294A] hover:bg-slate-50 transition-smooth cursor-pointer flex flex-col justify-between"
            >
              <span className="text-sm font-semibold text-slate-900 leading-snug">
                {getCategoryLabel(cat.name, lang, categories)}
              </span>
              <span className="text-[11px] text-slate-500 mt-2">Browse workers →</span>
            </button>
          ))}
        </div>
      </section>

      {/* Verified Workers Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-[#0F294A]">{t(lang, 'featuredWorkersHeading')}</h2>
            <p className="text-sm text-slate-600 mt-1">
              Profiles approved by platform moderators for safety and reliability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('find-workers')}
            className="text-sm font-semibold text-[#0F294A] hover:text-emerald-700 whitespace-nowrap cursor-pointer"
          >
            All Workers →
          </button>
        </div>

        {workers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workers.slice(0, 6).map((worker) => (
              <WorkerCard
                key={worker.uid}
                worker={worker}
                lang={lang}
                categories={categories}
                onViewProfile={onViewWorker}
                onMessage={onMessageWorker}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">No verified workers listed yet</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Workers who register and receive admin approval appear here automatically.
            </p>
            <button
              type="button"
              onClick={() => onNavigate(userProfile ? 'user-profile' : 'auth')}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-smooth cursor-pointer"
            >
              {t(lang, 'ctaRegisterWorker')}
            </button>
          </div>
        )}
      </section>

      {/* Open Daily Jobs Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-[#0F294A]">{t(lang, 'latestJobsHeading')}</h2>
            <p className="text-sm text-slate-600 mt-1">
              Real-time daily wage openings posted by homeowners and contractors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('find-jobs')}
            className="text-sm font-semibold text-[#0F294A] hover:text-emerald-700 whitespace-nowrap cursor-pointer"
          >
            All Jobs →
          </button>
        </div>

        {jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.slice(0, 6).map((job) => (
              <JobCard
                key={job.id}
                job={job}
                lang={lang}
                categories={categories}
                onViewJob={onViewJob}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">No open daily jobs posted yet</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Need a mason, electrician, plumber, or helper today? Post your job in 60 seconds.
            </p>
            <button
              type="button"
              onClick={() => onNavigate(userProfile ? 'post-job' : 'auth')}
              className="px-5 py-2.5 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] transition-smooth cursor-pointer"
            >
              {t(lang, 'ctaPostJob')}
            </button>
          </div>
        )}
      </section>

      {/* How it works + Dual Role Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#0F294A] mb-6">{t(lang, 'howItWorksHeading')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b border-slate-200">
            <div>
              <MapPin className="w-5 h-5 text-emerald-600 mb-2" />
              <h3 className="text-base font-bold text-slate-900">{t(lang, 'step1Title')}</h3>
              <p className="text-sm text-slate-600 mt-1">{t(lang, 'step1Desc')}</p>
            </div>
            <div>
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-2" />
              <h3 className="text-base font-bold text-slate-900">{t(lang, 'step2Title')}</h3>
              <p className="text-sm text-slate-600 mt-1">{t(lang, 'step2Desc')}</p>
            </div>
            <div>
              <ShieldCheck className="w-5 h-5 text-emerald-600 mb-2" />
              <h3 className="text-base font-bold text-slate-900">{t(lang, 'step3Title')}</h3>
              <p className="text-sm text-slate-600 mt-1">{t(lang, 'step3Desc')}</p>
            </div>
          </div>

          <div className="pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0F294A]">{t(lang, 'employerRole')}</h3>
                <p className="text-sm text-slate-600 mt-1">{t(lang, 'employerDesc')}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(userProfile ? 'post-job' : 'auth')}
                className="self-start min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F294A] text-white text-sm font-semibold hover:bg-[#173a66] transition-smooth cursor-pointer"
              >
                {t(lang, 'ctaPostJob')}
              </button>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-emerald-800">{t(lang, 'workerRole')}</h3>
                <p className="text-sm text-slate-600 mt-1">{t(lang, 'workerDesc')}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(userProfile ? 'user-profile' : 'auth')}
                className="self-start min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-smooth cursor-pointer"
              >
                {t(lang, 'ctaRegisterWorker')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} {t(lang, 'brandName')} — {t(lang, 'tagline')}</p>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => onNavigate('find-workers')} className="hover:text-slate-800 cursor-pointer">
            {t(lang, 'navFindWorkers')}
          </button>
          <button type="button" onClick={() => onNavigate('find-jobs')} className="hover:text-slate-800 cursor-pointer">
            {t(lang, 'navFindJobs')}
          </button>
          <button type="button" onClick={() => onNavigate('auth')} className="hover:text-slate-800 cursor-pointer">
            {t(lang, 'navSignIn')}
          </button>
        </div>
      </footer>
    </div>
  );
};
