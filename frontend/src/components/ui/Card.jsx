import React from 'react';

export function Card({ children, className = '', elevated = false }) {
  return (
    <div
      className={`bg-white border-[1.5px] border-[#1A1A1A] rounded-3xl ${
        elevated ? 'shadow-[5px_5px_0_#1A1A1A]' : 'shadow-[3px_3px_0_#1A1A1A]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-4 mb-6 ${className}`}>
      <div>
        <h3 className="text-xl font-bold text-[#1A1A1A] tracking-tight">{title}</h3>
        {subtitle && <p className="text-sm text-[#4A4A4A] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
