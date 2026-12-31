import React from 'react';
import { Bell, Crown, Megaphone, PackageCheck, ShieldCheck, X } from 'lucide-react';
import { useT } from '../i18n/translations';
import { AppNotification, Language } from '../types/pixora';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  userMobile: string;
  lang: Language;
  onMarkAllRead: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  onClose,
  notifications,
  userMobile,
  lang,
  onMarkAllRead,
}) => {
  const t = useT(lang);

  if (!open) return null;

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'broadcast':
        return <Megaphone className="h-4 w-4 text-p-accent" />;
      case 'vip':
        return <Crown className="h-4 w-4 text-[#EAB308]" />;
      case 'admin':
        return <ShieldCheck className="h-4 w-4 text-p-accent dark:text-p-accent-soft" />;
      default:
        return <PackageCheck className="h-4 w-4 text-emerald-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        aria-label="Close notifications"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-p-border bg-p-bg shadow-md">
        <div className="flex items-center justify-between gap-4 border-b border-p-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 text-p-accent dark:text-p-accent-soft" />
            <h2 className="font-display text-lg font-semibold text-p-text">
              {t.notificationsTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-medium text-p-accent dark:text-p-accent-soft hover:underline whitespace-nowrap shrink-0"
              >
                {t.markAllRead}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-p-muted hover:bg-slate-200/70 dark:hover:bg-white/10"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Bell className="h-8 w-8 text-slate-400/70" />
              <p className="mt-3 text-sm text-p-muted">{t.noNotifications}</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const isRead =
                notif.readBy?.includes('__local__') || notif.readBy?.includes(userMobile);
              return (
                <article
                  key={notif.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isRead
                      ? 'border-p-border/80 dark:border-p-border bg-white/70 dark:bg-white/[0.02]'
                      : 'border-p-accent/30 dark:border-p-accent/45 bg-white dark:bg-p-surface'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5">
                      {getIcon(notif.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-semibold text-p-text truncate">
                          {notif.title}
                        </h3>
                        {!isRead && (
                          <span className="text-[11px] font-medium text-p-accent dark:text-p-accent-soft shrink-0">
                            New
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-p-muted">
                        {notif.message}
                      </p>
                      <p className="mt-2 text-[11px] text-slate-400 dark:text-p-muted tabular-nums">
                        {new Date(notif.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
