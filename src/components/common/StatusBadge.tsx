import { statusLabels, statusColors } from '../../mock/data';
import type { SimulationStatus } from '../../types';

interface StatusBadgeProps {
  status: SimulationStatus;
  showLabel?: boolean;
}

export default function StatusBadge({ status, showLabel = true }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}
    >
      <span className={`w-2 h-2 rounded-full ${
        status === 'completed' ? 'bg-accent-green status-pulse' :
        status === 'error' ? 'bg-accent-red animate-pulse' :
        status === 'decomposition' ? 'bg-accent-green status-pulse' :
        'bg-current'
      }`} />
      {showLabel && statusLabels[status]}
    </span>
  );
}
