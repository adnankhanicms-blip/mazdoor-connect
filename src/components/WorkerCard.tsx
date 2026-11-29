import React, { useState } from 'react';
import { CheckCircle2, MapPin, MessageSquare, Phone, Star, User } from 'lucide-react';
import { LabourCategory, LanguageCode, WorkerProfile } from '../types';
import { getCategoryLabel } from '../data/categories';
import { t } from '../data/translations';
import { formatWhatsAppLink } from '../services/firestoreService';

interface WorkerCardProps {
  worker: WorkerProfile;
  lang: LanguageCode;
  categories: LabourCategory[];
  distanceKm?: number | null;
  contactPhone?: string | null;
  onViewProfile: (worker: WorkerProfile) => void;
  onMessage: (worker: WorkerProfile) => void;
  onRequestPhone?: (worker: WorkerProfile) => void;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({
  worker,
  lang,
  categories,
  distanceKm,
  contactPhone,
  onViewProfile,
  onMessage,
  onRequestPhone,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const primaryCategory = getCategoryLabel(worker.categories[0] || 'Worker', lang, categories);
  const isAvailable = worker.availability === 'available';

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-smooth">
      <div>
        {/* Top Row: Photo + Name + Primary Meta */}
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
            {worker.photoUrl && !imgFailed ? (
              <img
                src={worker.photoUrl}
                alt={worker.fullName}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0F294A]/10 to-emerald-600/10 flex items-center justify-center text-[#0F294A]">
                <User className="w-7 h-7" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 truncate">{worker.fullName}</h3>
              {worker.isApproved && (
                <span
                  title={t(lang, 'verified')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t(lang, 'verified')}
                </span>
              )}
            </div>

            {/* Zero-pill unboxed metadata with typographic separators */}
            <p className="text-sm font-medium text-[#0F294A] mt-0.5 truncate">{primaryCategory}</p>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {worker.area}, {worker.city}
              </span>
              {distanceKm !== null && distanceKm !== undefined && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-slate-600">{distanceKm} km</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {worker.experienceYears} {t(lang, 'yearsExp')}
              </span>
            </div>
          </div>
        </div>

        {/* Skills line (unboxed clean prose) */}
        {worker.skills.length > 0 && (
          <p className="text-xs text-slate-600 mt-3 line-clamp-2">
            {worker.skills.slice(0, 4).join(' · ')}
          </p>
        )}

        {/* Wage, Rating & Explicit Text Availability Row */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-lg font-bold text-slate-900 font-mono-num">
              PKR {worker.dailyWagePKR.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 ml-1">/ day</span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {worker.ratingCount > 0 ? worker.ratingAvg.toFixed(1) : 'New'}
              {worker.ratingCount > 0 && (
                <span className="text-slate-400 font-normal">({worker.ratingCount})</span>
              )}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <span className={`font-semibold ${isAvailable ? 'text-emerald-700' : 'text-amber-700'}`}>
              {isAvailable ? t(lang, 'available') : t(lang, 'busy')}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onViewProfile(worker)}
          className="col-span-2 sm:col-span-2 min-h-[40px] px-3 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] transition-smooth whitespace-nowrap cursor-pointer"
        >
          {t(lang, 'viewProfile')}
        </button>

        {contactPhone ? (
          <a
            href={`tel:${contactPhone}`}
            className="min-h-[40px] px-2.5 py-2 rounded-lg border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-smooth inline-flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-[#0F294A]" />
            {t(lang, 'callNow')}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => (onRequestPhone ? onRequestPhone(worker) : onViewProfile(worker))}
            className="min-h-[40px] px-2.5 py-2 rounded-lg border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-smooth inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5 text-[#0F294A]" />
            {t(lang, 'callNow')}
          </button>
        )}

        {contactPhone ? (
          <a
            href={formatWhatsAppLink(contactPhone, `Assalam-o-Alaikum ${worker.fullName}, I found your profile on Mazdoor Connect.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-2.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-smooth inline-flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {t(lang, 'whatsapp')}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onMessage(worker)}
            className="min-h-[40px] px-2.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-smooth inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {t(lang, 'messageBtn')}
          </button>
        )}
      </div>
    </article>
  );
};
