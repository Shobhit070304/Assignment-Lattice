import React from 'react';

const VARIANTS = {
  primary:
    'bg-[#0D9488] text-white border-2 border-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1A1A1A] active:translate-x-0 active:translate-y-0 active:shadow-[1px_1px_0_#1A1A1A]',
  secondary:
    'bg-[#FFF6E8] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] hover:bg-[#FFC531] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1A1A1A]',
  ghost:
    'bg-transparent text-[#1A1A1A] border-2 border-transparent hover:bg-[#FFF6E8] hover:border-[#1A1A1A]',
  danger:
    'bg-[#FF6B6B] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1A1A1A]',
  mint:
    'bg-[#6BCB77] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1A1A1A]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-2xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-bold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
