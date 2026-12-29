import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/pixora';

interface ToastHostProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastHost: React.FC<ToastHostProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-20 right-4 left-4 z-[80] flex flex-col items-end gap-2 sm:left-auto sm:w-full sm:max-w-sm lg:bottom-6 lg:right-6"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-violet-500 shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pixora-toast pointer-events-auto flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#161A26]/95 px-4 py-3 text-sm text-slate-900 dark:text-[#F4F6FA] shadow-xl backdrop-blur-md"
          >
            {icon}
            <p className="flex-1 text-xs sm:text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
