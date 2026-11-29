import React from 'react';
import { ArrowLeft, Bell, CheckCheck } from 'lucide-react';
import { markNotificationRead } from '../services/firestoreService';
import { AppNotification, ScreenId } from '../types';

interface NotificationsScreenProps {
  notifications: AppNotification[];
  onBack: () => void;
  onNavigateNotification: (notif: AppNotification) => void;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  notifications,
  onBack,
  onNavigateNotification,
}) => {
  const unread = notifications.filter((n) => !n.isRead);

  const handleMarkAllRead = async () => {
    for (const n of unread) {
      await markNotificationRead(n.id);
    }
  };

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

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F294A]">Notifications</h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time alerts for job applications, hiring confirmations, and messages.
          </p>
        </div>

        {unread.length > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4 text-emerald-600" />
            Mark All Read
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={async () => {
                if (!n.isRead) await markNotificationRead(n.id);
                onNavigateNotification(n);
              }}
              className={`w-full p-5 text-left transition-smooth flex items-start justify-between gap-4 cursor-pointer ${
                n.isRead ? 'bg-white hover:bg-slate-50' : 'bg-emerald-50/40 hover:bg-emerald-50/70'
              }`}
            >
              <div>
                <p className="text-xs font-semibold uppercase text-emerald-700">{n.type}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{n.title}</p>
                <p className="text-xs text-slate-600 mt-1">{n.body}</p>
              </div>
              {!n.isRead && (
                <span className="text-[11px] font-bold text-[#0F294A] shrink-0">Unread</span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-600">You have no notifications yet.</p>
        </div>
      )}
    </div>
  );
};
