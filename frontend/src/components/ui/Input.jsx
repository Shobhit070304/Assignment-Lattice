import React from 'react';

export function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-bold text-[#1A1A1A]">{label}</span>}
      <input
        className={`w-full px-3.5 py-2.5 bg-[#FFFBF2] border-[1.5px] ${
          error ? 'border-[#DC2626]' : 'border-[#1A1A1A]'
        } rounded-xl text-sm font-semibold text-[#1A1A1A] placeholder:text-[#7A7A7A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white transition-colors ${className}`}
        {...props}
      />
      {error && <span className="block text-xs font-bold text-[#DC2626]">{error}</span>}
    </label>
  );
}

export function Textarea({ label, error, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-bold text-[#1A1A1A]">{label}</span>}
      <textarea
        className={`w-full px-3.5 py-2.5 bg-[#FFFBF2] border-[1.5px] ${
          error ? 'border-[#DC2626]' : 'border-[#1A1A1A]'
        } rounded-xl text-sm font-semibold text-[#1A1A1A] placeholder:text-[#7A7A7A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white transition-colors ${className}`}
        {...props}
      />
      {error && <span className="block text-xs font-bold text-[#DC2626]">{error}</span>}
    </label>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-bold text-[#1A1A1A]">{label}</span>}
      <select
        className={`w-full px-3.5 py-2.5 bg-[#FFFBF2] border-[1.5px] ${
          error ? 'border-[#DC2626]' : 'border-[#1A1A1A]'
        } rounded-xl text-sm font-semibold text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="block text-xs font-bold text-[#DC2626]">{error}</span>}
    </label>
  );
}
