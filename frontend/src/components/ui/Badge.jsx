import React from 'react';

const STATUS_STYLES = {
  REQUESTED: 'bg-[#FFC531]/30 text-[#1A1A1A] border-[#1A1A1A]',
  ACCEPTED: 'bg-[#6BCB77]/35 text-[#1A1A1A] border-[#1A1A1A]',
  REJECTED: 'bg-[#FF6B6B]/30 text-[#1A1A1A] border-[#1A1A1A]',
  COMPLETED: 'bg-[#4D96FF]/25 text-[#1A1A1A] border-[#1A1A1A]',
  PATIENT: 'bg-[#FFF6E8] text-[#1A1A1A] border-[#1A1A1A]',
  DOCTOR: 'bg-[#CCFBF1] text-[#0F766E] border-[#1A1A1A]',
  NEUTRAL: 'bg-[#F3F4F6] text-[#1A1A1A] border-[#1A1A1A]',
};

export function Badge({ children, tone = 'NEUTRAL', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold tracking-wide border-2 ${
        STATUS_STYLES[tone] || STATUS_STYLES.NEUTRAL
      } ${className}`}
    >
      {children}
    </span>
  );
}
