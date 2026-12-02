import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { SeverityLevel } from '../types/geriatria';

interface SeverityIndicatorProps {
  severity: SeverityLevel;
  label: string;
  compact?: boolean;
}

export function SeverityIndicator({ severity, label, compact = false }: SeverityIndicatorProps) {
  const styles: Record<SeverityLevel, string> = {
    normal: 'text-emerald-700',
    atencao: 'text-amber-700',
    critico: 'text-red-700',
    pendente: 'text-slate-500',
  };

  const Icon =
    severity === 'normal'
      ? CheckCircle2
      : severity === 'atencao'
        ? AlertTriangle
        : severity === 'critico'
          ? ShieldAlert
          : Clock;

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${compact ? 'text-xs' : 'text-sm'} ${styles[severity]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
