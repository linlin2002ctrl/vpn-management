import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">{label}</label>}
      <input
        className={`w-full bg-zinc-900 border ${error ? 'border-red-500 focus:ring-red-500' : 'border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500'} rounded-xl px-4 py-3 text-white placeholder-zinc-500 outline-none focus:ring-1 transition-all ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};