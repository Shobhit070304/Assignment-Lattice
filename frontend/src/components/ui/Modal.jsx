import React from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/50 backdrop-blur-[2px]">
      <div
        className={`w-full ${maxWidth} bg-[#FFFBF2] border-2 border-[#1A1A1A] rounded-3xl shadow-[8px_8px_0_#1A1A1A] p-6 max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b-2 border-[#1A1A1A]/15">
          <div>
            <h3 className="text-xl font-extrabold text-[#1A1A1A]">{title}</h3>
            {subtitle && <p className="text-sm text-[#4A4A4A] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border-2 border-[#1A1A1A] bg-white hover:bg-[#FFC531] cursor-pointer transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
