import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  variant: 'valid' | 'invalid' | 'duplicate' | 'historical';
  label?: string;
}

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  if (variant === 'valid') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
        {label ?? 'Valid format'}
      </span>
    );
  }

  if (variant === 'invalid') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
        {label ?? 'Invalid format'}
      </span>
    );
  }

  if (variant === 'duplicate') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
        {label ?? 'Duplicate'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
      <Info className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
      {label ?? 'Historical'}
    </span>
  );
}
