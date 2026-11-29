import React, { useMemo, useState } from 'react';
import { LocateFixed, Plus, Search, X } from 'lucide-react';
import { JobCard } from '../components/JobCard';
import { getCategoryLabel } from '../data/categories';
import { getDistanceKm, PAKISTAN_CITIES } from '../data/pakistanLocations';
import { t } from '../data/translations';
import { JobApplication, JobPosting, LabourCategory, LanguageCode, ScreenId, UserProfile } from '../types';

interface FindJobsScreenProps {
  lang: LanguageCode;
  categories: LabourCategory[];
  jobs: JobPosting[];
  myApplications: JobApplication[];
  userProfile: UserProfile | null;
  onViewJob: (job: JobPosting) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const FindJobsScreen: React.FC<FindJobsScreenProps> = ({
  lang,
  categories,
  jobs,
  myApplications,
  userProfile,
  onViewJob,
  onNavigate,
}) => {
  const [searchText, setSearchText] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('');
  const [minWage, setMinWage] = useState('');
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);

  const selectedCityObj = PAKISTAN_CITIES.find((c) => c.city === city);
  const areaOptions = selectedCityObj ? selectedCityObj.areas : [];

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const appliedJobIds = useMemo(
    () => new Set(myApplications.map((a) => a.jobId)),
    [myApplications]
  );

  const filteredJobs = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const minW = minWage ? Number(minWage) : 0;

    const list = jobs
      .filter((j) => j.status === 'open')
      .filter((j) => {
        if (city && j.city.toLowerCase() !== city.toLowerCase()) return false;
        if (area && !j.area.toLowerCase().includes(area.toLowerCase())) return false;
        if (category && j.category.toLowerCase() !== category.toLowerCase()) return false;
        if (j.dailyWagePKR < minW) return false;
        if (q) {
          const hay = `${j.title} ${j.description} ${j.category} ${j.city} ${j.area}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((j) => ({
        job: j,
        distanceKm:
          gpsCoords && j.lat !== undefined && j.lng !== undefined
            ? getDistanceKm(gpsCoords.lat, gpsCoords.lng, j.lat, j.lng)
            : null,
      }));

    if (gpsCoords) {
      list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }
    return list;
  }, [jobs, searchText, city, area, category, minWage, gpsCoords]);

  const inputClass =
    'w-full min-h-[42px] px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A]">{t(lang, 'navFindJobs')}</h1>
          <p className="text-sm text-slate-600 mt-1">
            Find active daily-wage work postings and apply directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={gpsCoords ? () => setGpsCoords(null) : handleUseGps}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
              gpsCoords
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <LocateFixed className="w-4 h-4" />
            {gpsCoords ? t(lang, 'gpsActive') : t(lang, 'useGps')}
          </button>

          {userProfile?.role !== 'worker' && (
            <button
              type="button"
              onClick={() => onNavigate(userProfile ? 'post-job' : 'auth')}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t(lang, 'navPostJob')}
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search job title or work type..."
            className={`${inputClass} pl-9`}
          />
        </div>

        <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
          <option value="">{t(lang, 'searchCategoryPlaceholder')}</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.name}>
              {getCategoryLabel(c.name, lang, categories)}
            </option>
          ))}
        </select>

        <select
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setArea('');
          }}
          className={inputClass}
        >
          <option value="">{t(lang, 'allCities')}</option>
          {PAKISTAN_CITIES.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city}
            </option>
          ))}
        </select>

        {areaOptions.length > 0 ? (
          <select value={area} onChange={(e) => setArea(e.target.value)} className={inputClass}>
            <option value="">{t(lang, 'allAreas')}</option>
            {areaOptions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="number"
            min={0}
            value={minWage}
            onChange={(e) => setMinWage(e.target.value)}
            placeholder={t(lang, 'minWage')}
            className={inputClass}
          />
        )}

        <button
          type="button"
          onClick={() => {
            setSearchText('');
            setCity('');
            setArea('');
            setCategory('');
            setMinWage('');
            setGpsCoords(null);
          }}
          className="min-h-[42px] px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          {t(lang, 'clearFilters')}
        </button>
      </div>

      <p className="text-xs text-slate-500 font-medium tabular-nums">
        {filteredJobs.length} open daily job{filteredJobs.length === 1 ? '' : 's'} available
      </p>

      {filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map(({ job, distanceKm }) => (
            <JobCard
              key={job.id}
              job={job}
              lang={lang}
              categories={categories}
              distanceKm={distanceKm}
              hasApplied={appliedJobIds.has(job.id)}
              onViewJob={onViewJob}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">{t(lang, 'noJobsFound')}</p>
        </div>
      )}
    </div>
  );
};
