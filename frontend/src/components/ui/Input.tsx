import { AlertCircle } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  id,
  label,
  error = '',
  hint = '',
  startAdornment = null,
  endAdornment = null,
  className = '',
  required,
  ref,
  ...props
}: InputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <label
          htmlFor={id}
          className="shrink-0 text-sm font-medium text-slate-800"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ms-1 text-[#1449a8]">
              *
            </span>
          )}
        </label>

        {error && (
          <p
            id={errorId}
            className="flex items-center gap-1 text-right text-xs font-medium text-red-700"
          >
            <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {hint && (
        <p id={hintId} className="text-xs text-slate-600">
          {hint}
        </p>
      )}

      <div className="relative">
        {startAdornment && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-slate-500"
          >
            {startAdornment}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`form-control block min-h-12 w-full rounded-lg border bg-white py-2.5 text-base text-slate-900 placeholder:text-slate-500 transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
            startAdornment ? 'ps-11' : 'ps-3.5'
          } ${endAdornment ? 'pe-12' : 'pe-3.5'} ${
            error
              ? 'border-red-700 bg-red-50/40 focus-visible:outline-red-700'
              : 'border-slate-500 hover:border-slate-700 focus-visible:border-[#1449a8] focus-visible:outline-[#1449a8]'
          } ${className}`}
          {...props}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 end-1.5 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>
    </div>
  );
}
