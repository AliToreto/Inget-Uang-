import React from 'react';

export function formatRibuan(value: number | string): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return '';
  const cleaned = digits.replace(/^0+(?=\d)/, '');
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseRibuan(formatted: string): number {
  const digits = formatted.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

interface RupiahInputProps {
  value: number;
  onValueChange: (numericValue: number) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  autoFocus?: boolean;
  showPrefix?: boolean;
}

export const RupiahInput: React.FC<RupiahInputProps> = ({
  value,
  onValueChange,
  placeholder = '0',
  className = '',
  required = false,
  autoFocus = false,
  showPrefix = false
}) => {
  const displayValue = value > 0 ? formatRibuan(value) : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onValueChange(parseRibuan(e.target.value));
  };

  if (showPrefix) {
    return (
      <div className="relative flex items-center">
        <span className="absolute left-3.5 text-sm font-extrabold text-slate-500 select-none pointer-events-none">
          Rp
        </span>
        <input
          type="text"
          inputMode="numeric"
          autoFocus={autoFocus}
          required={required}
          placeholder={placeholder}
          value={displayValue}
          onChange={handleChange}
          className={`pl-10 ${className}`}
        />
      </div>
    );
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      autoFocus={autoFocus}
      required={required}
      placeholder={placeholder}
      value={displayValue}
      onChange={handleChange}
      className={className}
    />
  );
};
