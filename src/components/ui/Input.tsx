import React, { InputHTMLAttributes, forwardRef } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, icon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-sm font-bold text-slate-700">{label}</label>}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 shrink-0">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors ${icon ? 'pl-10' : ''} ${error ? 'border-red-500 focus:border-red-500 bg-red-50/20' : ''} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs font-bold text-red-500 mt-0.5">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
