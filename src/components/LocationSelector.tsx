import React from 'react';
import { PAKISTAN_CITIES, PAKISTAN_PROVINCES } from '../data/pakistanLocations';

interface LocationSelectorProps {
  province: string;
  district: string;
  city: string;
  area: string;
  onChange: (next: { province: string; district: string; city: string; area: string }) => void;
  allowAll?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  province,
  district,
  city,
  area,
  onChange,
  allowAll = false,
}) => {
  const citiesInProvince = province
    ? PAKISTAN_CITIES.filter((c) => c.province === province)
    : PAKISTAN_CITIES;

  const selectedCityObj = PAKISTAN_CITIES.find((c) => c.city === city);
  const availableAreas = selectedCityObj ? selectedCityObj.areas : [];

  const handleProvinceChange = (nextProvince: string) => {
    const firstCity = PAKISTAN_CITIES.find((c) => c.province === nextProvince);
    if (allowAll) {
      onChange({ province: nextProvince, district: '', city: '', area: '' });
    } else if (firstCity) {
      onChange({
        province: nextProvince,
        district: firstCity.district,
        city: firstCity.city,
        area: firstCity.areas[0] || '',
      });
    } else {
      onChange({ province: nextProvince, district: '', city: '', area: '' });
    }
  };

  const handleCityChange = (nextCity: string) => {
    const cityObj = PAKISTAN_CITIES.find((c) => c.city === nextCity);
    if (cityObj) {
      onChange({
        province: cityObj.province,
        district: cityObj.district,
        city: cityObj.city,
        area: allowAll ? '' : cityObj.areas[0] || '',
      });
    } else {
      onChange({ province, district: '', city: nextCity, area: '' });
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20 focus:border-[#0F294A]';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Province</label>
        <select
          value={province}
          onChange={(e) => handleProvinceChange(e.target.value)}
          className={inputClass}
        >
          {allowAll && <option value="">All Provinces</option>}
          {PAKISTAN_PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">District</label>
        <input
          type="text"
          value={district}
          onChange={(e) => onChange({ province, district: e.target.value, city, area })}
          placeholder={allowAll ? 'Any District' : 'District'}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
        <select
          value={city}
          onChange={(e) => handleCityChange(e.target.value)}
          className={inputClass}
        >
          {allowAll && <option value="">All Cities</option>}
          {citiesInProvince.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Town / Area</label>
        {availableAreas.length > 0 ? (
          <select
            value={area}
            onChange={(e) => onChange({ province, district, city, area: e.target.value })}
            className={inputClass}
          >
            {allowAll && <option value="">All Areas</option>}
            {availableAreas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={area}
            onChange={(e) => onChange({ province, district, city, area: e.target.value })}
            placeholder="Area / Mohalla"
            className={inputClass}
          />
        )}
      </div>
    </div>
  );
};
