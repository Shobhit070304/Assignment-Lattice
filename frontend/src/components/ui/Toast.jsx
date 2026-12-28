import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-[#1A1A1A] shadow-[4px_4px_0_#1A1A1A] ${
          isError ? 'bg-[#FF6B6B] text-[#1A1A1A]' : 'bg-[#6BCB77] text-[#1A1A1A]'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-5 h-5 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 shrink-0" />
        )}
        <p className="text-sm font-bold flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
