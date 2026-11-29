import React, { useMemo, useState } from 'react';
import { LocateFixed, Search, SlidersHorizontal, X } from 'lucide-react';
import { WorkerCard } from '../components/WorkerCard';
import { getCategoryLabel } from '../data/categories';
import { getDistanceKm, PAKISTAN_CITIES } from '../data/pakistanLocations';
import { t } from '../data/translations';
import { LabourCategory, LanguageCode, WorkerProfile } from '../types';

interface FindWorkersScreenProps {
  lang: LanguageCode;
  categories: LabourCategory[];
  workers: WorkerProfile[];
  blockedIds: string[];
  initialCity?: string;
  initialCategory?: string;
  onViewWorker: (worker: WorkerProfile) => void;
  onMessageWorker: (worker: WorkerProfile) => void;
}

export const FindWorkersScreen: React.FC<FindWorkersScreenProps> = ({
  lang,
  categories,
  workers,
  blockedIds,
  initialCity = '',
  initialCategory = '',
  onViewWorker,
  onMessageWorker,
}) => {
  const [searchText, setSearchText] = useState('');
  const [city, setCity] = useState(initialCity);
  const [area, setArea] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [minWage, setMinWage] = useState('');
  const [maxWage, setMaxWage] = useState('');
  const [minExp, setMinExp] = useState('');
  const [availability, setAvailability] = useState<'' | 'available' | 'busy'>('');
  const [minRating, setMinRating] = useState('');
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState('');
  const [showFilters, setShowFilters] = useState(true);

  const selectedCityObj = PAKISTAN_CITIES.find((c) => c.city === city);
  const areaOptions = selectedCityObj ? selectedCityObj.areas : [];

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported on this device.');
      return;
    }
    setGpsStatus('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus('');
      },
      () => {
        setGpsStatus('Location permission denied. Please filter by City and Area.');
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const resetFilters = () => {
    setSearchText('');
    setCity('');
    setArea('');
    setCategory('');
    setMinWage('');
    setMaxWage('');
    setMinExp('');
    setAvailability('');
    setMinRating('');
    setGpsCoords(null);
    setGpsStatus('');
  };

  const filteredWorkers = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const minW = minWage ? Number(minWage) : 0;
    const maxW = maxWage ? Number(maxWage) : Infinity;
    const minE = minExp ? Number(minExp) : 0;
    const minR = minRating ? Number(minRating) : 0;

    const list = workers
      .filter((w) => !w.isBlocked && !blockedIds.includes(w.uid))
      .filter((w) => {
        if (city && w.city.toLowerCase() !== city.toLowerCase()) return false;
        if (area && !w.area.toLowerCase().includes(area.toLowerCase())) return false;
        if (category && !w.categories.some((c) => c.toLowerCase() === category.toLowerCase())) return false;
        if (w.dailyWagePKR < minW || w.dailyWagePKR > maxW) return false;
        if (w.experienceYears < minE) return false;
        if (availability && w.availability !== availability) return false;
        if (minR > 0 && w.ratingAvg < minR) return false;
        if (q) {
          const hay = `${w.fullName} ${w.city} ${w.area} ${w.categories.join(' ')} ${w.skills.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((w) => ({
        worker: w,
        distanceKm:
          gpsCoords && w.lat !== undefined && w.lng !== undefined
            ? getDistanceKm(gpsCoords.lat, gpsCoords.lng, w.lat, w.lng)
            : null,
      }));

    if (gpsCoords) {
      list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    } else {
      list.sort((a, b) => b.worker.ratingAvg - a.worker.ratingAvg);
    }

    return list;
  }, [workers, blockedIds, searchText, city, area, category, minWage, maxWage, minExp, availability, minRating, gpsCoords]);

  const inputClass =
    'w-full min-h-[42px] px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0F294A]';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      {/* Header & GPS Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A]">{t(lang, 'navFindWorkers')}</h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse admin-verified skilled and daily-wage workers across Pakistan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={gpsCoords ? () => setGpsCoords(null) : handleUseGps}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-smooth cursor-pointer ${
              gpsCoords
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <LocateFixed className="w-4 h-4" />
            {gpsCoords ? t(lang, 'gpsActive') : t(lang, 'useGps')}
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>
      </div>

      {gpsStatus && (
        <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
          {gpsStatus}
        </p>
      )}

      {/* Search & Advanced Filters */}
      {showFilters && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Name, skill (e.g. tiling, wiring)"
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
                  {c.city} ({c.province})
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
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Area / Locality"
                className={inputClass}
              />
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <input
              type="number"
              min={0}
              value={minWage}
              onChange={(e) => setMinWage(e.target.value)}
              placeholder={t(lang, 'minWage')}
              className={inputClass}
            />
            <input
              type="number"
              min={0}
              value={maxWage}
              onChange={(e) => setMaxWage(e.target.value)}
              placeholder={t(lang, 'maxWage')}
              className={inputClass}
            />
            <input
              type="number"
              min={0}
              value={minExp}
              onChange={(e) => setMinExp(e.target.value)}
              placeholder={t(lang, 'minExp')}
              className={inputClass}
            />
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as '' | 'available' | 'busy')}
              className={inputClass}
            >
              <option value="">Any Availability</option>
              <option value="available">{t(lang, 'available')}</option>
              <option value="busy">{t(lang, 'busy')}</option>
            </select>
            <select value={minRating} onChange={(e) => setMinRating(e.target.value)} className={inputClass}>
              <option value="">{t(lang, 'minRating')}</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="3">3.0+ Stars</option>
            </select>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[42px] px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {t(lang, 'clearFilters')}
            </button>
          </div>
        </div>
      )}

      {/* Result Count */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-medium tabular-nums">
          Showing {filteredWorkers.length} verified worker{filteredWorkers.length === 1 ? '' : 's'}
        </span>
        {gpsCoords && <span>Sorted by nearest GPS distance</span>}
      </div>

      {/* Results Grid */}
      {filteredWorkers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkers.map(({ worker, distanceKm }) => (
            <WorkerCard
              key={worker.uid}
              worker={worker}
              lang={lang}
              categories={categories}
              distanceKm={distanceKm}
              onViewProfile={onViewWorker}
              onMessage={onMessageWorker}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">{t(lang, 'noWorkersFound')}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] cursor-pointer"
          >
            {t(lang, 'clearFilters')}
          </button>
        </div>
      )}
    </div>
  );
};
