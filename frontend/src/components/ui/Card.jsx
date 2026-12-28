import React from 'react';

export function Card({ children, className = '', elevated = false }) {
  return (
    <div
      className={`bg-white border-2 border-[#1A1A1A] rounded-3xl ${
        elevated ? 'shadow-[6px_6px_0_#1A1A1A]' : 'shadow-[4px_4px_0_#1A1A1A]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 mb-4 ${className}`}>
      <div>
        <h3 className="text-xl font-bold text-[#1A1A1A] tracking-tight">{title}</h3>
        {subtitle && <p className="text-sm text-[#4A4A4A] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
